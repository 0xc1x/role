# ADR-0002: La app móvil se comunica directo con Supabase

- **Estado**: Aceptado
- **Fecha**: 2026-08-11

## Contexto

El móvil consume Supabase directamente (queries + RLS). La API NestJS existe como BFF para admin/landing. La pregunta era si el móvil debía pasar por la API como intermediaria.

## Decisión

**El móvil consume Supabase directo** (mismas queries y RLS). La API es BFF de admin/landing y NO intermediaria del móvil. Supabase sigue siendo la fuente de verdad de schema Postgres y Auth.

### Excepciones acotadas (no generalizables)

El móvil llama al API **solo** en dos operaciones donde la regla que protege los
datos vive en el servidor y no puede replicarse con RLS en el cliente:

| Operación | Por qué no puede hacerse directo |
| --- | --- |
| Panel de equipo (`/staff/session`, altas/roles/PIN) | Entitlement del plan y alcance por sucursal: `docs/decisions/ADR-0013` |
| Baja de cuenta (`DELETE /auth/account`) | `service_role` con guardas que impiden destruir órdenes, reseñas y negocios de terceros |
| Revocación de marketing (`PATCH /me/marketing-preferences`) | El servidor estampa `unsubscribed_at` y conserva la primera baja en reintentos; el reloj del dispositivo no es prueba fiable |

Cualquier otra consulta del móvil sigue yendo a Supabase bajo RLS. La
portabilidad (exportación JSON) es directa a Supabase: solo lee filas propias.

## Consecuencias

- Zero rediseño de datos: las queries/RLS se mantienen en supabase-js en Expo.
- La API posee las reglas de negocio que no deben vivir en cliente (stock, ciclo de órdenes, pagos futuros).
- Los contratos de `commons` sirven para validación client-side y tipos; el `openapi.json` queda disponible si algún día se generan clientes.
- El cliente HTTP del móvil (`apps/mobile/src/core/api/client.ts`) existe para esas tres rutas, no como un cliente genérico del API.
- Revisar esta decisión si el móvil necesita lógica transaccional que no puede ir en RLS/función de borde.
