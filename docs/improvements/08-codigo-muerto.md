# 08 — Código muerto y deuda eliminada

**Estado: aplicado en mobile y landing (la app Flutter original no se toca).**

## Qué se eliminó en la reescritura (vs. el original)

1. **Pantallas de pago ficticio**: el original mostraba métodos de pago inventados
   (tarjetas de ejemplo). Rolé usa **pago en recogida** (pay-at-pickup) y el modelo
   local `PaymentMethodModel` solo para prefs de dispositivo — sin backend de pagos
   falso. Ver [01-tipado-y-contratos.md](./01-tipado-y-contratos.md).
2. **`String.fromEnvironment` + config duplicada** → `env.ts` con Zod
   (ver [05-entorno.md](./05-entorno.md)).
3. **Spinners/error-handling por pantalla** → `LoadingView`/`ErrorState`/`EmptyState`
   compartidos.
4. **Literales de color/fuente inline** → tokens (ver [06-tema.md](./06-tema.md)).
5. **Texto duplicado entre landing y app** → catálogo `strings.ts` compartido
   (ver [04-i18n.md](./04-i18n.md)).
6. **Ceros de tests** → vitest sobre lógica de dominio pura:
   `discountPercentage`, `haversineKm`, `isOfferAvailable/OutOfStock/Expired`,
   transiciones de estado de órdenes, helpers de cupones.

## Lo que NO se portó (deliberado, no olvidado)

| Elemento original | Decisión |
| --- | --- |
| Login social (Google/Apple) | En implementación (Flow A: OAuth hospedado PWA+nativo, ADR-0012; reemplaza el plan de SDKs nativos de ADR-0009). Requiere credenciales de proveedor en dashboards |
| Push de Supabase (Realtime) para órdenes | El móvil usa polling de Query + notificaciones locales; Realtime requiere config de Supabase Realtime — no activo en el entorno actual |
| Pantalla de "lugares guardados" con mapa | Se portó CRUD de direcciones sin mapa (react-native-maps instalado, mapa diferido a cuando haya geocoding real) |
| i18n multi-idioma | Catálogo es-ES único; el producto opera en Ecuador (ver [04-i18n.md](./04-i18n.md)) |

## Deuda conocida (con `ponytail:` o comentario en código)

- `payment-methods` local: se reemplaza cuando exista proveedor de pagos.
- Polling de órdenes: revisar a Realtime cuando Supabase Realtime esté habilitado.

## Deuda antes no documentada, inventariada el 2026-11-28

Cerrar una deuda no siempre significa borrarla: cuando la decisión es
deliberada, lo que falta es el registro con motivo y consecuencia. Estas no
aparecían en ningún documento antes de esa fecha.

| Ítem | Evidencia | Disposición |
| --- | --- | --- |
| Canales SMS y WhatsApp marcados «Próximamente» | `apps/mobile/src/core/i18n/strings.ts:1187-1190` | **Cerrado el 2026-11-28:** las cuatro claves se borraron; no tenían consumidor. Test que prohíbe reintroducirlas |
| `sameAs` ausente en el JSON-LD | `apps/landing/src/lib/seo.ts` | **Pendiente acotado.** Las seis filas `social.*_url` sí existen en `app_config`; `head()` no puede leer `useConfig`. Requiere un `loader` en la ruta raíz que pase los valores al `head`. Copiar las URLs al código duplicaría config editable del admin. Dueño: frontend |
| `visibility_plus` sin comportamiento | `packages/commons/src/subscription/enums/business-plan.ts:49-52` | **Definido e implementado:** desempata `active_businesses_near` a favor de `pro_plus` después de la distancia y antes del número de ofertas (migración `20261128081346`); el espejo del API usa el mismo key y hay test de DB |
| Chip de ETA omitido en detalle de orden | `OrderProgressHeader.tsx:110-111`, `features/orders/domain/order.ts` | **Cerrado:** `OrderDetail` proyecta `pickup_start`/`pickup_end` de la oferta y `pickupWindowLabel` compone el chip sin inventar tiempos |
| Export CSV sin selección de filas | `export-csv-button.tsx:33-36` | **Cerrado:** `ExportCsvButton` acepta `selectedRows`; `DataTable` notifica la selección y `negocios` exporta las filas marcadas sin recorrer el filtro |
| Origen `web` filtrado en reportes del panel | `bug-reports-list.tsx:186-191`, `20261128081520_allow_web_bug_report_origin.sql` | **Cerrado:** la policy de INSERT admite los cuatro orígenes, el móvil reporta `web` como tal y el panel ofrece la opción |
| Comentario «Task 10» en baja de cuenta | `auth-account.repository.ts:130-133` | **Cerrado:** el comentario dice en presente que la tabla ya no existe y que la propiedad se lee de `business_members` |
| Push web sin Firebase env | `apps/mobile/src/features/notifications/web-push.web.ts:52` | **Configuración externa.** Sin `EXPO_PUBLIC_FIREBASE_*` el registro lanza un error explícito, no un fallo silencioso; la PWA sigue funcionando sin push |
| Hack cónico del spinner | `apps/admin/src/components/ui/spinner.tsx:6-17` | **Cerrado:** arco SVG con `strokeDasharray`, mismas accesibilidad y animación |
| Clave compuesta sin manejo real | `features/business/data/repository.ts:404-414` | **Cerrado:** eliminado el árbitro redundante; `unique (business_id, user_id)` garantiza una fila y el Map es sólo proyección |
| `data-stats-source` «pendiente de arreglar» | `apps/landing/src/lib/use-announcements.ts` | **Cerrado-el-2026-11-28.** El defecto ya estaba corregido en `use-config.ts`; solo el comentario era viejo y se actualizó |
| Domicilio/sociales ausentes en SEO | `apps/landing/src/lib/seo.ts` | **Parcialmente cerrado.** El domicilio registrado ya se publica en el JSON-LD; `sameAs` queda como el pendiente acotado de arriba |

Fuera de este archivo: la semántica de `delivery_status` de contactos y el
reintento del correo están en `docs/operations.md` §"Deduplicación de
contactos"; el canal residual de `forgot-password` está en
`docs/security-debt.md` §6; y el reporte FCM sin credenciales ya se corrige en
código (`notifications.service.ts`, `push_fcm_not_configured`).
