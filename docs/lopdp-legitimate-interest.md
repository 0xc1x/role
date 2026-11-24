# Evaluación de ponderación — interés legítimo (LOPDP)

> **Borrador técnico de 2026-11-24. No es una evaluación firmada.** Debe ser
> revisada y aprobada por el responsable del tratamiento antes de invocar la
> base legal en el aviso de privacidad. Sin la evaluación documentada, invocar
> interés legítimo es **infracción grave** (Res. SPDP-SPD-2025-0041-R,
> R-INTERES, art. 6 in fine).

## Tratamiento evaluado

- **Finalidad:** seguridad de la plataforma y prevención de fraude.
- **Base legal:** interés legítimo (LOPDP art. 7.6), apoyada en obligación legal
  y ejecución del contrato para los tratamientos vecinos.
- **Datos implicados:** identificador de cuenta, IP y cabeceras de la
  petición al API, marca de tiempo, ruta de petición, estado de la sesión,
  registros de error (Sentry, solo con consentimiento de analítica en móvil).
- **Titulares:** consumidores, negocios y staff.

## Prueba de tres pasos (R-INTERES arts. 4–6)

### 1. ¿El interés es legítimo, real y concreto?

Sí: proteger las órdenes y saldos de los comercios, impedir el abuso del
código de recogida y evitar el acceso no autorizado a cuentas ajenas. No es un
interés comercial abstracto: hay reglas de negocio concretas en
`apps/api/src/modules/orders/order-status.machine.ts`,
`apps/api/src/modules/businesses/`, y control de acceso por RLS en Supabase.

### 2. ¿Es necesario (no hay medio menos intrusivo)?

Los controles se aplican en la capa que puede ver los datos completos, no en
el cliente:

- `helmet()` y `ThrottlerGuard` con almacenamiento Redis en
  `apps/api/src/main.ts` y `apps/api/src/common/rate-limit/`.
- Verificación de JWT con `jose` y guards por rol en la API
  (`docs/architecture.md` §Límites y fronteras).
- RLS como frontera de datos en Supabase; la API usa `service_role` solo para
  reglas que RLS no puede expresar (`docs/decisions/ADR-0008`).
- Rotación de PIN ante sospecha (`docs/pin-hardening.md`).
- Sentry se inicializa con consentimiento de analítica y se apaga sin DSN
  (`apps/mobile/src/core/analytics/index.ts`).

No se conservan logs de navegación propios en la app; por eso el aviso de
privacidad ya no afirma un plazo de 12 meses para esa categoría.

### 3. ¿Es proporcionado (ponderación frente a los derechos)?

| Factor de la ponderación | Resultado |
| --- | --- |
| Naturaleza de los datos | Identificadores y metadatos de seguridad; no categorías especiales (LOPDP art. 26) |
| Expectativa razonable | La persona espera que una app con reservas y códigos de recogida proteja su cuenta |
| Alcance | Limitado a lo necesario para autorizar, limitar tasas y detectar abuso |
| Impacto | Bajo: no hay perfilado con efectos legales ni decisiones automatizadas (LOPDP art. 20) |
| Menores | El tratamiento NO se dirige a menores; si se abre ese público, cae la excepción (R-INTERES art. 16.4) |
| Salvaguardas | HTTPS, RLS, roles, limitación de tasa, minimización, consentimiento previo para Sentry |
| Derecho de oposición | Disponible por escrito a `privacidad@role.ec` y, para marketing, desde Ajustes |

**Conclusión preliminar:** el equilibrio parece favorable al tratamiento, con
las salvedades de (a) aprobación del responsable, (b) exclusión de menores y
(c) exclusión de cualquier uso de esta base para perfilado con efectos legales.

## Información al titular

R-INTERES arts. 4.4, 6 y 9 exigen que este tratamiento se mencione
claramente en la política de privacidad, disponible de forma permanente, y que
la evaluación esté a disposición del titular y de la SPDP. El aviso publicado
en `apps/landing/src/lib/legal/privacy-content.ts` y
`apps/mobile/src/core/i18n/strings.ts` dice «interés legítimo documentado
(seguridad y prevención de fraude)» y remite a `privacidad@role.ec`.

## Fuente

R-INTERES: <https://www.spdp.gob.ec/wp-content/uploads/2026/11/41.01.01-SPSP-SPD-2025-0041-R-Normativa-general-para-la-aplicacion-del-interes-legitimo-signed.pdf>
