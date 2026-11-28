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
| Canales SMS y WhatsApp marcados «Próximamente» | `apps/mobile/src/core/i18n/strings.ts:1188-1190` | **Deliberado.** No hay proveedor de SMS/WhatsApp ni política de consentimiento para esos canales; mostrarlos activos sería mentir. Se conservan como copy de canal no disponible, igual que el chat de soporte |
| `sameAs` ausente en el JSON-LD | `apps/landing/src/lib/seo.ts` | **Pendiente acotado.** Las seis filas `social.*_url` sí existen en `app_config`; `head()` no puede leer `useConfig`. Requiere un `loader` en la ruta raíz que pase los valores al `head`. Copiar las URLs al código duplicaría config editable del admin. Dueño: frontend |
| `visibility_plus` en el enum de planes sin comportamiento | `packages/commons/src/subscription/enums/business-plan.ts:49-52` | **Deliberado.** Fuera de alcance de la especificación de suscripciones; no se anuncia en el panel. Se activa cuando se defina el beneficio |
| Chip de ETA omitido en detalle de orden | `apps/mobile/src/features/orders/components/order-detail/OrderProgressHeader.tsx:110-111` | **Pendiente de contrato.** El DTO no expone el campo; agregarlo implica tocar `commons` y todos sus consumidores en el mismo PR |
| Export CSV sin selección de filas | `apps/admin/src/components/data-table/export-csv-button.tsx:33-36` | **Deliberado.** Falta `getRowId` y una barra de acciones confirmada; exportar la página visible como si fuera todo sería engañoso |
| Origen `web` filtrado en reportes del panel | `apps/admin/src/features/bug-reports/components/bug-reports-list.tsx:186-191` | **Pendiente.** Hasta que la landing migre su policy de RLS, los reportes web no son legibles por el panel; mostrarlos vacíos sería peor que ocultarlos |
| Comentario «Task 10» en baja de cuenta | `apps/api/src/modules/auth/auth-account.repository.ts:130-133` | **Residuo documental.** La tabla `business_ownership` ya no existe; el comentario explica por qué no se lee, no una acción pendiente |
| Push web sin Firebase env | `apps/mobile/src/features/notifications/web-push.web.ts:52` | **Configuración externa.** Sin `EXPO_PUBLIC_FIREBASE_*` el registro lanza un error explícito, no un fallo silencioso; la PWA sigue funcionando sin push |
| Hack cónico del spinner | `apps/admin/src/components/ui/spinner.tsx:6` | **Estético, aceptado.** Funciona y está marcado en el propio archivo; reemplazarlo por un arco SVG no cambia comportamiento |
| Clave compuesta sin manejo real | `apps/mobile/src/features/business/data/repository.ts:411` | **Menor, aceptado.** El no-op evita un doble alta; se revisaría solo al cambiar ese flujo |
| `data-stats-source` «pendiente de arreglar» | `apps/landing/src/lib/use-announcements.ts` | **Cerrado-el-2026-11-28.** El defecto ya estaba corregido en `use-config.ts`; solo el comentario era viejo y se actualizó |
| Domicilio/sociales ausentes en SEO | `apps/landing/src/lib/seo.ts` | **Parcialmente cerrado.** El domicilio registrado ya se publica en el JSON-LD; `sameAs` queda como el pendiente acotado de arriba |

Fuera de este archivo: la semántica de `delivery_status` de contactos y el
reintento del correo están en `docs/operations.md` §"Deduplicación de
contactos"; el canal residual de `forgot-password` está en
`docs/security-debt.md` §6; y el reporte FCM sin credenciales ya se corrige en
código (`notifications.service.ts`, `push_fcm_not_configured`).
