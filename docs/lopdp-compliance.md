# Auditoría de cumplimiento LOPDP (Ecuador) — Rolé

> **Estado:** 2026-11-24. **Alcance:** revisión de código + fuentes primarias oficiales.
> **No es un dictamen legal:** los puntos 7, 8, 10 y 11 dependen de decisiones y
> gestiones del operador que no son verificables desde el repositorio.
> Los plazos de transición de la LOPDP vencieron en 2023: las obligaciones y el
> régimen sancionatorio están **vigentes hoy**.

## 1. Veredicto ejecutivo

**El proyecto NO cumple plenamente.** Tiene una base técnica sólida (RLS,
consentimientos por defecto desactivados, baja de cuenta con anonimización,
banner de cookies), pero hay brechas de cumplimiento con exposición directa a
multa. Ninguna de las brechas P0 es imposible de cerrar; la identidad del
responsable es la única que requiere una decisión de negocio previa.

| Área | Estado | Base legal |
| --- | --- | --- |
| Aviso de privacidad | ✅ identidad real publicada (H-01 cerrado) | LOPDP art. 12 |
| Consentimiento | ⚠️ Parcial — analytics sí; marketing sin UI de revocación | LOPDP art. 8; RGLOPDP arts. 5–6 |
| Derechos ARCO | ⚠️ Parcial — acceso/rectificación/baja en API, sin portabilidad ni baja en móvil | LOPDP arts. 13–17, 24, 62 |
| Seguridad técnica | ✅ Fuerte en código; ⚠️ sin evidencia organizativa | LOPDP arts. 37–42, 47 |
| Notificación de brechas | ❌ Sin runbook; copy con plazo erróneo | LOPDP arts. 43, 46; R-BREACH |
| Transferencias internacionales | ❌ Declaradas sin sustancia verificable | LOPDP arts. 55–61; R-TRANS |
| Retención / minimización | ⚠️ Declarada, no aplicada | LOPDP art. 10.e,i; RGLOPDP arts. 8–11 |
| Interés legítimo | ❌ Sin evaluación de ponderación documentada | R-INTERES arts. 5–6 |
| DPD (delegado) | ⚠️ Sin análisis de umbrales | LOPDP art. 48; R-DPD; R-ESCALA |
| RNPD / RAT | ⚠️ Sin evidencia en repo (gestión externa) | LOPDP art. 51; RGLOPDP arts. 38–39, 86 |
| Menores de edad | ⚠️ Sin control de edad ni flujo de representante | LOPDP arts. 21, 24; RGLOPDP arts. 19–20 |
| Cookies / analítica | ⚠️ Banner correcto; copy móvil promete una configuración inexistente | LOPDP arts. 8, 16.2 |

**Exposición a multa:** infracciones *leves* = 0.1 %–0.7 % del volumen de negocio
(art. 71); *graves* = 0.7 %–1 % (art. 72), calculadas sobre el volumen de
negocio **global** del último ejercicio, sin limitación a Ecuador
(CONS-0302, 2026). Son graves, entre otras, la falta de notificación de
brecha (art. 68.7/.8), el RNPD desactualizado (art. 68.10/.11), no nombrar DPD
cuando toca (art. 68.12), no tener contratos de confidencialidad con
encargados (art. 68.9), no hacer la evaluación de impacto cuando toca
(art. 68.5) y usar datos para fines no declarados (art. 68.2).

### 1.1 Estado tras la remediación (2026-11-24)

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| H-01 identidad del responsable | ✅ cerrado el 2026-11-28 | migración `20261128070610`; FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados |
| H-02 plazos y citas del copy | ✅ cerrado | landing + móvil, con tests |
| H-03 portabilidad y baja en móvil | ⚠️ parcial | `/profile/export-data`; `DELETE /auth/account` desde Ajustes. Falta la bitácora de solicitudes del RGLOPDP art. 15 (ver ruling abajo) |
| H-04 interés legítimo | ⚠️ borrador, pero el copy ya no invoca esa base | `docs/lopdp-legitimate-interest.md` sigue pendiente de aprobación; el aviso habla de seguridad del servicio (art. 37) |
| H-05 runbook de brechas | ✅ documento; ⚠️ dueños por nombrar | `docs/breach-notification.md` |
| H-06 retención | ⚠️ copy honesto; ❌ sin job de purga | ver ruling en §1.1 y en el pre-flight del ledger |
| H-07 transferencias | ⚠️ inventario; ❌ mecanismo externo | `docs/lopdp-transfers.md` |
| H-08 promesa de categorías | ✅ cerrado | copy móvil corregido |
| H-09 DPD | ⚠️ evaluación sin decidir | `docs/lopdp-dpd-assessment.md` |
| H-10 RNPD/RAT | ⚠️ insumo listo; ❌ inscripción externa | `docs/lopdp-treatment-inventory.md` |
| H-11 revocación de marketing | ✅ cerrado | toggle en Ajustes con `unsubscribed_at` |
| H-12 menores | ❌ abierto | sin control de edad |
| H-13/H-14 contratos y EIPD | ❌ externos | sin evidencia en repo |

> **Ruling (H-03, bitácora):** el RGLOPDP art. 15 exige registrar toda
> solicitud de derechos y la atención dada. No se crea una tabla ni una
> migración en esta rama: eso sería un cambio de esquema en producción sin la
> aprobación del operador. La baja y la exportación ya son autocatalogadas en la
> app, pero la constancia centralizada queda como **control operativo
> pendiente** (bitácora del buzón `privacidad@role.ec` o registro en SISPDP).
> Costo: una fiscalización podría pedir el registro y no haberlo. Por eso H-03
> baja a parcial.

## 2. Fuentes primarias

Normativa base:

- **LOPDP** — Ley Orgánica de Protección de Datos Personales, R.O. Suplemento
  459 (26/05/2021): <https://www.spdp.gob.ec/wp-content/uploads/2026/10/02-Ley-Organica-de-Proteccion-de-Datos-Personales-2021_compressed.pdf>
- **RGLOPDP** — Reglamento General, Decreto Ejecutivo 904, R.O. Suplemento 435
  (13/11/2023): <https://www.spdp.gob.ec/wp-content/uploads/2025/10/REGLAMENTO-GENERAL-A-LA-LEY-ORGANICA-DE-PROTECCION-DE-DATOS-PERSONALES_compressed-1.pdf>
- Índice normativo oficial de la SPDP:
  <https://www.spdp.gob.ec/docs/proteccion-de-datos-personales/general/normativa/>

Normativa secundaria vigente (2025–2026):

- **R-TRANS** — Res. SPDP-SPD-2026-0004-R, Norma General de Transferencias:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/08/04.01.01-SPSP-SPD-2026-0004-R-Norma-general-de-transferencias-signed.pdf>
- **R-BREACH** — Res. SPDP-SPD-2026-0040-R, Notificación de Vulneraciones:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/10/SPDP-SPD-2026-0040-r.pdf>
- **R-ESCALA** — Res. SPDP-SPD-2026-0005-R, Tratamiento a Gran Escala:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/08/Resolucion0005.pdf>
- **R-DPD** — Res. SPDP-SPD-2025-0028-R, Reglamento del Delegado:
  <https://www.spdp.gob.ec/wp-content/uploads/2025/12/028-R_compressed.pdf>
- **R-MULTAS** — Res. SPDP-SPD-2025-0022-R, Cálculo de multas:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/11/22.01.01-SPSP-SPD-2025-0022-R-Calculo-de-multas-aplicables-a-infracciones-leves-y-graves-signed.pdf>
- **R-INTERES** — Res. SPDP-SPD-2025-0041-R, Interés legítimo:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/11/41.01.01-SPSP-SPD-2025-0041-R-Normativa-general-para-la-aplicacion-del-interes-legitimo-signed.pdf>
- **R-GRAL** — Res. SPDP-SPD-2025-0024-R, aplicación de los capítulos V y IX:
  <https://www.spdp.gob.ec/wp-content/uploads/2026/11/24.01.01-SPSP-SPD-2025-0024-R-Normativa-General-Aplicacion-de-la-LOPDP-y-su-Reglamento55-signed.pdf>
- **CONS-0302** — Oficio SPDP-IRD-2026-0302-O, volumen de negocio:
  <https://www.spdp.gob.ec/docs/consultas-absueltas/2026-2/oficio-n-spdp-ird-2026-0302-o/>
- **CONS-0485** — Oficio SPDP-IGRD-2026-485-O, responsables extranjeros, DPD y
  apoderado: <https://www.spdp.gob.ec/docs/consultas-absueltas/2026-2/oficio-n-spdp-igrd-2026-485-o/>
- Autoridad operativa: **Superintendencia de Protección de Datos Personales
  (SPDP)**, <https://www.spdp.gob.ec/>; portal de trámites SISPDP:
  <https://servicios.spdp.gob.ec>; resoluciones sancionatorias:
  <https://www.spdp.gob.ec/padsan/>.

> Nota metodológica: el PDF del RGLOPDP publicado en 2026 es una imagen
> escaneada; los artículos citados se verificaron contra la copia oficial en
> texto de la SPDP y contra el texto literal reproducido en sus resoluciones.
> Los oficios de consulta son criterio oficial **no vinculante**.

## 3. Qué está bien (evidencia en código)

- **Consentimiento por defecto desactivado:** `create_default_consents()` deja
  `analytics=false`, `marketing=false`, `notifications=true` (trigger en
  `supabase/migrations/20260507194816_create_sql_functions_and_triggers.sql`,
  espejo en `apps/api/src/modules/users/user-defaults.service.ts:68-70`). El
  checkbox de analítica en `apps/mobile/app/(auth)/signup.tsx:40` y
  `business-signup.tsx:34` empieza sin marcar.
- **Revocación de analítica:** toggle en
  `apps/mobile/app/(consumer)/profile/settings.tsx:79-91`, con escritura de
  `granted_at`/`revoked_at` en `user_consents`
  (`apps/mobile/src/features/auth/data/repository.ts:164-190`). Encaja con
  LOPDP art. 8 y RGLOPDP art. 6.
- **Autogestión de cuenta (API):** `GET /me`, `PATCH /me`, `GET/PUT /me/consents`,
  `GET/PATCH /me/marketing-preferences` (`apps/api/src/modules/me/me.controller.ts`)
  y `DELETE /auth/account` con ramas de supresión y anonimización
  (`apps/api/src/modules/auth/auth-account.repository.ts`), con guardas para no
  destruir órdenes, reseñas ni negocios de terceros.
- **RLS como frontera de datos** y hardening de funciones `security definer`
  (`supabase/migrations/*`, specs en `apps/api/src/database/security/`),
  coherente con LOPDP arts. 37, 39 y 47.
- **Cookies:** `apps/landing/src/components/cookie-banner.tsx` carga Google
  Fonts solo tras aceptar; «rechazar» persiste `rejected` en localStorage.
  Art. 8 (consentimiento previo) y art. 16.2 (oposición) cubiertos para ese
  tratamiento.

## 4. Hallazgos priorizados

### P0 — Corregir antes de cualquier lanzamiento

**H-01 · Identidad del responsable publicada como placeholder** · LOPDP art. 12
(identidad, domicilio legal, teléfono y correo del responsable); RGLOPDP art. 5;
infracción leve art. 67.3 (política de privacidad no disponible).
**Cerrado el 2026-11-28.**

`apps/landing/src/lib/legal/privacy-content.ts:22` mantiene el placeholder
`{controllerIdentity}` en la plantilla, pero los valores que lo sustituyen —en
landing y móvil, en términos y privacidad— son ahora reales: **FUDI S.A.S., RUC
2390654221001, Santo Domingo de los Colorados, Ecuador**. Los cuatro fallbacks
offline contienen la misma identidad, para que un arranque sin red no publique
un responsable distinto.

La corrección se aplicó en base con la migración
`20261128070610_publish_operator_legal_identity.sql` (vía `apply_migration`,
confirmada por `md5sum` contra `md5(statements[1])` del ledger). La migración
actualiza `legal.company_name`, `legal.ruc`, `legal.address`,
`legal.controller_identity` y las dos fechas de actualización, y lleva una
guarda `do $verify$` que falla si alguno de los seis valores no quedó activo.
Datos de registro adicionales: constitución 23/11/2026, CIIU J6311.03 y ficha
pública en Datacil. `docs/security-debt.md` §6 refleja el cierre.

**H-02 · Plazos y cita normativa incorrectos en el copy legal** · LOPDP arts. 13–16
(15 días para ARCO), art. 62 (10 días para petición directa), art. 46 (3 días
para notificar al titular).

- `apps/landing/src/lib/legal/privacy-content.ts:50` y
  `apps/mobile/src/core/i18n/strings.ts:2037` dicen «Respondemos en máximo 15
  días (**Art. 26 Reglamento LOPDP**)». El plazo de 15 días está en la LOPDP
  arts. 13–16; el art. 26 del Reglamento regula el **contenido** de la
  notificación de brecha. La cita es falsa. Además, la petición directa al
  responsable tiene plazo de 10 días (art. 62), no 15.
- `apps/mobile/src/core/i18n/strings.ts:2042` afirma «notificamos a la SPDP en
  máximo 5 días y a ti en **2 días**». El plazo al titular es **3 días**
  (art. 46); 2 días es el plazo *encargado → responsable* (R-BREACH art. 11).

**Corrección:** ajustar ambos textos y la cita; alinear landing y móvil.

**H-03 · Portabilidad sin mecanismo y baja de cuenta sin superficie móvil** ·
LOPDP arts. 15, 17, 24 (derechos irrenunciables); RGLOPDP arts. 12–16.

La política anuncia «portabilidad» (`privacy-content.ts:50`,
`strings.ts:2037`), pero no existe endpoint de exportación de datos del
titular: el único `exportar` del repo es el CSV de administración
(`apps/admin/src/components/data-table/export-csv-button.tsx`). El test
`apps/landing/src/lib/__tests__/legal-copy.test.ts:28` comprueba que el copy
**no** diga «eliminar o exportar» — coherente con que no hay flujo.

`DELETE /auth/account` existe en la API (`auth.controller.ts:244-255`), pero no
hay **ningún** consumidor en `apps/mobile` (búsqueda de `deleteAccount` y
`/auth/account` sin resultados). El derecho de eliminación (15 días, gratuito)
no es ejercitable desde la app consumer.

**Corrección:** endpoint `GET /me/export` (JSON estructurado, legible por
máquina, art. 17) y pantalla de baja en `profile/settings.tsx` que llame a
`DELETE /auth/account`; bitácora de solicitudes con fecha y respuesta
(RGLOPDP art. 15).

**H-04 · «Interés legítimo (mejora y seguridad)» sin ponderación documentada** ·
R-INTERES arts. 4–6: evaluación de ponderación **previa, razonada y
documentada**, disponible para la SPDP y el titular; su omisión es
**infracción grave** (art. 6 in fine).

`apps/landing/src/lib/legal/privacy-content.ts:38` y
`apps/mobile/src/core/i18n/strings.ts:2022` invocan esa base legal sin que
exista en el repo ninguna evaluación por tratamiento. **Corrección:** reducir
el copy a las bases realmente usadas, o documentar la ponderación de cada
tratamiento (mejora y seguridad) antes de seguir invocándola.

### P1 — Riesgo de sanción grave

**H-05 · Sin runbook de notificación de brechas** · LOPDP arts. 43 y 46;
RGLOPDP arts. 24–28; R-BREACH arts. 8–11 (2026).

Plazos exigidos: **encargado → responsable en 2 días**; **responsable → SPDP y
ARCOTEL en 5 días** vía SISPDP; **titular en 3 días** cuando haya riesgo. La
falta de notificación a la SPDP **y** al titular es grave (art. 68.7/.8);
R-BREACH art. 8 la califica expresamente como grave. `docs/operations.md` tiene
cierre de incidentes, pero no este flujo, ni responsable designado, ni
bitácora, ni contenido de los 8 ítems del RGLOPDP art. 26. **Corrección:**
runbook `docs/breach-notification.md` con plazos, dueños, plantilla y registro.

**H-06 · Retención declarada pero no aplicada** · LOPDP art. 10.e,i; RGLOPDP
arts. 8–11 y 38.8.

El copy fija «logs 12 meses / cuenta y reservas 24 meses tras la baja»
(`privacy-content.ts:42`, `strings.ts:2027`). En código solo existe limpieza
programada de device tokens (`cleanup_old_device_tokens`, cron en
`supabase/migrations/20260615211014_setup_push_cron.sql`). No hay job de purga
de logs, ni de anonimización a los 24 meses; `deleted_at` no equivale a
eliminación segura. **Corrección:** job de retención por categoría y campo de
«plazo de conservación» en el RNPD/RAT.

**H-07 · Transferencias internacionales declaradas sin garantías verificables** ·
LOPDP arts. 55–61; RGLOPDP arts. 71–78; R-TRANS arts. 4, 18–21, 64.

`privacy-content.ts:46` y `strings.ts:2032` dicen «cláusulas tipo u otras
garantías adecuadas y DPAs vigentes» para Supabase, Vercel, Sentry y
Firebase/Google en EE. UU./UE. No hay en el repo: región real del proyecto,
resolución de adecuación aplicable, cláusulas RIPD con **aceptación expresa de
jurisdicción ecuatoriana** (R-TRANS art. 21.6), registro anual en RNPD
(art. 64.3, primer trimestre) ni evidencia conservada 3 años (art. 4). Ni
siquiera se pueden dar por buenas las cláusulas estándar de un DPA de EE. UU.
sin verificar el mecanismo. **Corrección:** inventario de transferencias,
verificar adecuación en la SPDP, suscribir CCMs/RIPD si hace falta y reportar
en RNPD. La exoneración por «ejecución del contrato con el titular»
(art. 60.4) **no** exime del registro (art. 64).

**H-08 · Copy móvil promete una configuración de cookies inexistente** ·
LOPDP art. 8 (consentimiento específico) y art. 12 (información veraz).

`apps/mobile/src/core/i18n/strings.ts:2047` afirma «Verás banner para aceptar,
rechazar **o configurar por categoría** (Art. 8 LOPDP)». El único banner del
repo es el de landing, y su propio copy dice «No hay un panel de configuración
por categorías en esta versión» (`privacy-content.ts:58`). Prometer un
mecanismo que no existe es inexactitud en el aviso. **Corrección:** quitar la
promesa o implementar el panel por categorías.

**H-09 · Sin análisis de DPD (delegado de protección de datos)** · LOPDP art. 48;
RGLOPDP arts. 48–55; R-DPD arts. 5, 10; R-ESCALA arts. 14 y DT.

No hay documento en `docs/decisions/` con el análisis de umbrales (RGLOPDP
art. 53 / fórmula MTGE de R-ESCALA). Un marketplace con cuentas, geolocalización
y transferencias sistemáticas a EE. UU. puede caer en el art. 48.2 (control
permanente y sistemático) o en R-DPD art. 10.6/.10.13. No nombrarlo cuando
toca es **infracción grave** (art. 68.12); el nombramiento se registra en SPDP
en 15 días (R-DPD art. 5). **Corrección:** hacer y archivar el análisis; si
aplica, nombrar y registrar. Si el responsable es extranjero, además necesita
**apoderado especial** en Ecuador (RGLOPDP art. 3) — no sustituye al DPD
(CONS-0485).

**H-10 · RNPD / RAT sin evidencia** · LOPDP art. 51; RGLOPDP arts. 38–39, 84–86;
R-TRANS art. 64.

Cada base o tratamiento se reporta al RNPD **dentro de 10 días** desde el
inicio (RGLOPDP art. 86), con los 9 contenidos del art. 51 (incluido el plazo
de conservación). El RAT es obligatorio con ≥100 trabajadores, o con menos si
el tratamiento no es ocasional, hay riesgo o hay categorías especiales
(art. 39). No hay artefacto en el repo; es gestión en SISPDP, así que **no se
puede afirmar que esté incumplido**, solo que no hay prueba. Omisión = grave
(art. 68.10/.11). **Corrección:** inventario de tratamientos derivado del
código y carga en SISPDP; verificar fecha de alta real.

**H-11 · Consentimiento de marketing sin revocación en la app** · LOPDP art. 8;
RGLOPDP art. 6; R-INTERES art. 11.4 (oposición visible, gratuita y efectiva en
**cada** comunicación comercial).

Existen `useMarketingPreferences` y `useUpdateMarketingPreferences` en
`apps/mobile/src/features/profile/hooks.ts:90-98`, pero **ninguna pantalla los
usa**. La API sí expone `/me/marketing-preferences` con `unsubscribed_at`. Hoy
la revocación de marketing depende de escribir al correo de privacidad, no de
un mecanismo «similar al que se usó para recabarlo» (art. 8). **Corrección:**
exponer el toggle en `profile/settings.tsx` y respetar `unsubscribed_at`.

### P2 — Completar antes de escalar

**H-12 · Menores sin control de edad** · LOPDP arts. 21, 24; RGLOPDP arts. 19–20.

Menor de 15: consentimiento del representante legal; 15–18: consentimiento
explícito del adolescente, con información clara y apropiada para su edad; la
oposición no puede vulnerar el interés superior del niño. No hay campo de
fecha de nacimiento ni verificación de edad en los schemas de `commons`, ni
flujo de representante. Si Rolé es de público general, hace falta al menos una
declaración de mayoría de edad y un procedimiento para el caso de menores.
Además, el tratamiento sistemático de datos de menores dispara DPD/R-ESCALA.

**H-13 · Contratos de confidencialidad con encargados sin evidencia** · LOPDP
art. 47.10; infracción grave art. 68.9; RGLOPDP arts. 41–46.

Depende de documentos fuera del repo (DPAs de Supabase, Vercel, Sentry,
Google/Firebase y contratos con personal). **Verificar** que estén firmados y
que incluyan delete/return al terminar el encargo.

**H-14 · Evaluación de impacto (EIPD) sin evidencia** · LOPDP art. 42; RGLOPDP
arts. 29–32.

Obligatoria **antes** de empezar el tratamiento si hay alto riesgo (perfilado
con efectos legales, categorías especiales a gran escala, observación
sistemática). El repo no registra ninguna. Hacer el análisis de riesgos y
decidir si aplica; si aplica, entregarla a la SPDP (RGLOPDP art. 32).

## 5. Verificación externa (fuera del alcance del repo)

| Ítem | Dónde verificar | Por qué |
| --- | --- | --- |
| Inscripción de bases/tratamientos en RNPD y fecha real | SISPDP | RGLOPDP art. 86; plazo 10 días |
| Registro de DPD y apoderado especial, si aplica | SPDP (registro DPD) | R-DPD art. 5; CONS-0485 |
| Resolución de adecuación de EE. UU. / UE | Índice de resoluciones SPDP | LOPDP arts. 56, 61 |
| Registro anual de transferencias (Q1) | RNPD / SISPDP | R-TRANS art. 64.3 |
| DPA y contratos de confidencialidad vigentes | Contratos con proveedores | LOPDP art. 47.10 |
| Región real de Supabase y de los buckets Storage | Dashboard Supabase | Define el régimen de transferencia |
| Volumen de negocio global del último ejercicio | Contabilidad | Base de cálculo de multas (CONS-0302) |

## 6. Lo que NO se pudo verificar desde fuentes primarias

1. **Adecuación de EE. UU. o la UE:** no se encontró resolución de la SPDP que
   los declare países con nivel adecuado. **No se afirma que sean o no
   adecuados**: debe consultarse antes de elegir el mecanismo de transferencia.
2. **Normativa de cookies aplicable a privados:** la LOPDP no menciona cookies
   y no aparece una resolución específica en el índice 2024–2026. La política
   de cookies publicada en `spdp.gob.ec` es la del sitio institucional, no una
   regla vinculante para terceros.
3. **Estado real del RNPD, del DPD, de los DPAs y de las sanciones concretas:**
   son gestiones externas; el repo no contiene evidencia en ningún sentido.
4. **Fórmulas MPRIV-1 / MPUB-1** del Anexo I de R-MULTAS: la resolución anuncia
   los modelos en `/modelos/`, pero no se verificó el archivo descargable.
5. Los oficios de consulta citados (CONS-0302, CONS-0485) son **criterio
   oficial no vinculante**, no ley.

## 7. Orden sugerido de remediación

1. ~~H-01 (identidad legal real)~~ — cerrado el 2026-11-28 con la migración
   `20261128070610`.
2. **H-02 + H-08** (copy legal veraz, plazos y citas correctas) — mismo PR,
   toca landing y móvil a la vez.
3. **H-03** (exportación y baja en móvil) + **H-11** (revocación de marketing).
4. **H-04 + H-05 + H-06** (ponderación, runbook de brechas, retención) —
   documentación y jobs; closes las graves más probables.
5. **H-07 + H-09 + H-10 + H-13 + H-14** — gestiones externas con la SPDP y
   los encargados.
6. **H-12** — decidir la política de menores del producto.

Verificación obligatoria al cerrar cada PR: `bun run typecheck`, `bun run test`
y `bun run build` en la raíz (AGENTS.md).
