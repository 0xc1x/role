# Endurecimiento del PIN de staff — runbook operativo

Fecha: 2026-11-16. Alcance: **verificación y configuración externa**. No cambia el
modelo de autenticación (ADR-0002): el móvil sigue haciendo login directo contra
Supabase Auth.

## Modelo de amenaza

El PIN de staff es una credencial de **baja entropía por diseño**:

- 6 dígitos generados server-side con `randomInt(0, 10 ** 6)` → **10⁶ combinaciones**.
- Se entrega **una sola vez** en la tarjeta; no hay columna que lo guarde. Vive como
  contraseña del usuario de Supabase Auth (bcrypt) en `auth.users.encrypted_password`.
- El alias identifica al miembro; el PIN es el secreto. Son dos hechos independientes.
- El login lo hace el móvil con `supabase.auth.signInWithPassword()`
  (`apps/mobile/src/features/auth/data/repository.ts:85`). **El `@Throttle` de NestJS
  no está en ese camino.**
- `POST /staff/session` se llama *después* del login y solo sella `last_authenticated_at`.
  No ve intentos fallidos: no sirve como detector de fuerza bruta.
- El TTL de `business_members` limita **operar** después de entrar, no **adivinar**
  durante el login. Son dos promesas distintas.

Conclusión: la expiración de sesión, la rotación y RLS no bajan el riesgo de
adivinación online. La única frontera real es la configuración de Supabase Auth.

## Lo que Supabase ya hace por defecto

Según la documentación oficial de Supabase (ver fuentes al final):

| Superficie | Comportamiento por defecto |
| --- | --- |
| `POST /auth/v1/token` (password grant) | **150 req / 5 min por IP**, burst 30. Es el límite que realmente frena probar PINes. |
| Contraseñas | bcrypt con salt en `auth.users.encrypted_password`. |
| Refresh tokens | un solo uso (con tolerancia de reintento corta por diseño). |
| Access tokens | 1 hora por defecto. |

Ese límite es **por IP**, no por usuario: un atacante con una sola IP tiene un
presupuesto de ~1800 intentos/hora (≈23 días para cubrir 10⁶), y varias oficinas
legítimas bajo NAT comparten cubo. No es una garantía, es una barrera.

## Controles a verificar

Ordenados por valor. Los que el script puede leer se marcan **script**; los demás
son comprobación manual en el dashboard.

| # | Control | Dónde | Valor esperado | Si falta |
| --- | --- | --- | --- | --- |
| 1 | Rate limit del token endpoint | Authentication → Rate Limits | default (150/5 min) o menor | Fuerza bruta barata desde una IP. **script** (vuelca todos los `rate_limit_*`). |
| 2 | CAPTCHA (Cloudflare Turnstile) | Auth → Protection → *Enable CAPTCHA protection* | activo, provider `turnstile` | El atacante solo paga el coste de las requests. **script** (solo lectura del valor). ⚠️ Ver sequencing abajo. |
| 3 | Time-box / inactivity timeout de sesión (Pro+) | Auth → Sessions | acotados | Un PIN robado sirve mientras la sesión viva. **script** (solo lectura). Afecta a TODOS los usuarios, no solo staff. |
| 4 | Reglas de longitud/fuerza de contraseña | Auth → Providers → Email | **NO activar** | Ver la trampa de abajo. Rompe el login de todo el staff existente. |
| 5 | Leaked password protection (Pro+) | Auth → Providers → Email | irrelevante acá | Un PIN aleatorio de 6 dígitos no está en listas de filtraciones. No compensa el riesgo del punto 4. |
| 6 | Ban de usuario | `auth.users.banned_until` | procedimiento documentado | No hay lockout automático por intentos fallidos configurable desde Postgres. El ban es manual. **script** (consulta SQL). |
| 7 | Rotación del PIN | `POST /businesses/:id/staff/:memberId/rotate` | usarlo ante sospecha | Es la respuesta a incidente: emite PIN nuevo y el viejo deja de autenticar. Ya implementado. |

### ⚠️ No activar reglas de fuerza de contraseña

La documentación de Supabase es explícita: al endurecer los requisitos, **los
usuarios existentes cuyas contraseñas no cumplen reciben `WeakPasswordError` en
`signInWithPassword`**. En este proyecto las contraseñas del staff son PINes de
6 dígitos. Activar "mínimo 8 caracteres" o "letras + números + símbolos" deja a
**todo el equipo —y a cualquier consumidor con contraseña corta— sin poder entrar**
hasta que se rote cada credencial individualmente.

Tampoco sirve activar la protección de contraseñas filtradas "para compensar":
un PIN generado con `randomInt` no aparece en HaveIBeenPwned. El control útil es
el límite de intentos y CAPTCHA, no la calidad de la contraseña.

### ⚠️ Sequencing de CAPTCHA

Activar CAPTCHA en el dashboard **sin antes** enviar `options.captchaToken` desde
el móvil bloquea todos los logins. Hoy `apps/mobile` no envía ese token; las
variables `TURNSTILE_*` del API son para un verificador server-side futuro, no
para la config de Supabase Auth. Por eso el punto 2 está documentado como
**configuración pendiente con prerequisite**, no como un toggle suelto.

## Procedimiento de verificación

Script: `scripts/verify-supabase-auth.mjs` (bun, sin dependencias: usa `fetch`).
Requiere un **personal access token** de Supabase
(`https://supabase.com/dashboard/account/tokens`) y el project ref.
No usa ni necesita `service_role`. Es de solo lectura.

```sh
export SUPABASE_ACCESS_TOKEN='sbp_...'
export SUPABASE_PROJECT_REF='<ref>'
bun scripts/verify-supabase-auth.mjs          # diagnóstico (exit 0)
bun scripts/verify-supabase-auth.mjs --strict # exit 1 si hay advertencias
```

El endpoint `GET /v1/projects/{ref}/config/auth` devuelve la config efectiva;
`GET /v2/projects/{ref}/config` (alpha) expone el resto. El script vuelca las
claves relevantes en vez de asumir una forma fija de JSON, porque esa forma
cambia entre versiones del Management API. Lo que no se puede leer se imprime
como `MANUAL` con el enlace al dashboard.

**No guardar el token en el repo ni en `.env`.** Es una credencial de Management
API con acceso a la configuración del proyecto.

## Monitoreo

`auth.audit_log_entries` está **vacía** en este proyecto: no es una fuente confiable
de intentos fallidos. La fuente útil es la unified logs con `source = 'auth_logs'`
(columnas verificadas: `timestamp`, `event_message`, `log_attributes`):

```sql
-- En el MCP: query_logs. Ventana máxima 24 h.
select
  timestamp,
  log_attributes['level']  as level,
  log_attributes['path']   as path,
  log_attributes['status'] as status,
  log_attributes['msg']    as msg
from logs
where source = 'auth_logs'
  and (
    log_attributes['path'] like '%token%'
    or log_attributes['msg'] like '%credential%'
    or log_attributes['msg'] like '%password%'
  )
order by timestamp desc
limit 100
```

En un período tranquilo devuelve cero filas —eso es esperado, no un error de query.
Para una pesquisa puntual, revisar durante 24 h tras un reporte de acceso raro.

Bans activos y miembros con sesión configurada:

```sql
select id, email, banned_until from auth.users
where banned_until is not null order by banned_until desc;

select b.id, b.role, b.status, b.session_ttl_hours, b.last_authenticated_at
from public.business_members b
where b.deleted_at is null order by b.session_ttl_hours desc;
```

## Riesgo residual (decisión pendiente)

Con la config actual el atacante necesita una IP fija y días de intentos; con
CAPTCHA el coste sube, pero sin él **no hay lockout automático por intentos
fallidos**. Cerrar esa brecha del todo exige una de estas dos decisiones, que
este runbook **no toma**:

1. Enviar `captchaToken` desde el móvil y activar Turnstile en Supabase Auth; o
2. Enrutinar el login staff por un endpoint de NestJS con `@Throttle` (excepción
   a ADR-0002 para ese flujo).

## Fuentes

- https://supabase.com/docs/guides/auth/rate-limits — límites del token endpoint y Management API.
- https://supabase.com/docs/guides/auth/auth-captcha — CAPTCHA y su prerequisite en el frontend.
- https://supabase.com/docs/guides/auth/password-security — `WeakPasswordError` en usuarios existentes; HIBP es Pro+.
- https://supabase.com/docs/guides/auth/sessions — time-box / inactivity / single session (Pro+).
