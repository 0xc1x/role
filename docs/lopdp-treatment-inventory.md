# Inventario de tratamientos para RNPD / RAT (LOPDP)

> Estado: 2026-11-24 — **borrador derivado del código**. Es la fuente de datos
> para cargar cada tratamiento en el Registro Nacional de Protección de Datos
> (SISPDP) y, si aplica, para el Registro de Actividades de Tratamiento.
> **No sustituye la inscripción real**: el RGLOPDP art. 86 da **10 días** desde
> el inicio del tratamiento y la omisión es infracción grave (LOPDP
> art. 68.10/.11). Verificar la fecha de alta real en el portal.

## Contenido exigido por el LOPDP art. 51 (9 ítems)

Para cada fila de abajo se debe reportar: identificación del tratamiento;
nombre, domicilio y contacto del responsable y del encargado; características y
finalidad; naturaleza de los datos; destinatarios (incluidos encargados e
interrelación); medidas que implementan principios y derechos; medidas de
seguridad administrativas, técnicas, físicas, organizativas y legales; y
**plazo de conservación**.

## Tratamientos identificados en el código

| # | Tratamiento | Datos | Finalidad / base | Destinatarios | Conservación (declarada / aplicada) | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Cuenta y perfil | email, nombre, teléfono, ciudad, avatar | Contrato (LOPDP art. 7.5) | Supabase (encargado) | Mientras la cuenta exista; supresión/anonimización en la baja | `apps/api/src/modules/auth/auth-account.repository.ts`; `apps/api/src/database/schema/profiles.ts` |
| 2 | Consentimientos | tipo, granted, granted_at, revoked_at | Cumplimiento legal / prueba (art. 7.2 y 8) | Supabase; la API los lee | Se conserva como prueba; no se borra en la baja | `supabase/migrations/20260507194301_create_user_data_tables.sql`; `auth-account.repository.ts` |
| 3 | Reservas y órdenes | oferta, comercio, horario, precio, comisión | Contrato | Comercio; Supabase; admin | Anonimizado tras la baja, 24 meses como plazo máximo declarado por obligaciones contables | `apps/api/src/database/schema/orders.ts` |
| 4 | Direcciones guardadas | etiqueta, dirección, ciudad | Contrato / comodidad (art. 7.5) | Supabase | Hasta que la persona la borra | `apps/api/src/database/schema/saved-addresses.ts` |
| 5 | Favoritos y reseñas | oferta, valoración, texto | Contrato / interés legítimo ponderado | Supabase; el comercio ve la valoración | Hasta la baja; la reseña se anonimiza | `apps/api/src/database/schema/favorites.ts`, `reviews.ts` |
| 6 | Preferencias y marketing | categorías, suscripción, `unsubscribed_at`, `source` | Consentimiento (art. 8) | Supabase; encargado de email | Hasta revocar; la fecha de baja queda como constancia | `apps/api/src/database/schema/email-marketing.ts`; `apps/mobile/src/features/profile/components/MarketingConsentRow.tsx` |
| 7 | Notificaciones push | device token, canales, franjas | Consentimiento | Supabase; Firebase/Google (encargado) | Token inactivo: limpieza semanal | `supabase/migrations/20260615211014_setup_push_cron.sql` |
| 8 | Onboarding de negocio | razón social, RUC, representante, documentos | Contrato / verificación manual | API (service_role), admin | Mientras el negocio esté activo | `docs/architecture.md` §Flujos de datos |
| 9 | Accesos de staff | alias, PIN, rol, alcance por sucursal | Contrato / seguridad | API, Supabase | Mientras la membresía esté activa; la baja es lógica | `docs/decisions/ADR-0013` |
| 10 | Contacto y reportes de error | email, mensaje, capturas | Consentimiento / interés legítimo | API, Supabase Storage | Hasta revocar consentimiento | `apps/api/src/modules/contact-inbox`, `bug-report-inbox` |
| 11 | Web: cookies técnicas y fuentes | elección del banner, IP/cabeceras | Consentimiento para no esenciales | Vercel, Google Fonts | Según política del proveedor | `apps/landing/src/components/cookie-banner.tsx` |
| 12 | Portabilidad | copia JSON de los datos del titular | Derecho del titular (art. 17) | Solo el titular | No se conserva en servidor; se entrega en el dispositivo | `apps/mobile/src/features/profile/data/repository.ts` |

## RAT (RGLOPDP arts. 38–39)

Obligatorio con **≥100 trabajadores**; también con menos si el tratamiento no
es ocasional, hay riesgo según análisis, o hay categorías especiales. Debe
contener: responsable/encargados y DPD, finalidades, destinatarios, categorías
de titulares y datos, perfilado, transferencias, bases legales, plazos de
conservación y medidas generales de seguridad. Si hay tratamiento a gran
escala, añadir los criterios y la puntuación MTGE y actualizarlo al menos una
vez al año (R-ESCALA arts. 4–7 y 15).

> Los plazos de conservación de esta tabla son los que el producto **declara y
> aplica**. El RNPD debe reflejarlos exactamente; si el responsable decide un
> plazo distinto, primero se ajusta el sistema y luego el registro.

## Salvedad

No hay evidencia en el repo de que estas filas estén inscritas en SISPDP. La
inscripción es una gestión externa y su fecha real solo se puede verificar en
el portal de la SPDP. Esta tabla es el insumo, no la prueba.

## Fuentes

- LOPDP arts. 51, 59: <https://www.spdp.gob.ec/wp-content/uploads/2026/10/02-Ley-Organica-de-Proteccion-de-Datos-Personales-2021_compressed.pdf>
- RGLOPDP arts. 38–39, 84–86: <https://www.spdp.gob.ec/wp-content/uploads/2025/10/REGLAMENTO-GENERAL-A-LA-LEY-ORGANICA-DE-PROTECCION-DE-DATOS-PERSONALES_compressed-1.pdf>
