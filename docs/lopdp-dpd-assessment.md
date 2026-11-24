# Evaluación de umbral — Delegado de Protección de Datos (LOPDP)

> Estado: 2026-11-24 — **evaluación incompleta a la espera de datos del
> responsable**. No se puede afirmar que Rolé deba o no nombrar DPD sin el
> volumen de tratamientos, el número de personas y el detalle de las
> finalidades. Lo que sí se puede hacer es documentar el criterio y decidir.

## Criterio legal

- **LOPDP art. 48:** DPD obligatorio en el sector público; cuando la actividad
  exija **control permanente y sistemático** por su volumen, naturaleza,
  alcance o fines (criterios del RGLOPDP art. 53); y para tratamiento a gran
  escala de categorías especiales.
- **RGLOPDP arts. 48–55:** independencia, funciones, requisitos (nivel
  tercero, ≥5 años de experiencia) y confidencialidad. El encargo externo está
  permitido; una empresa de grupo puede compartir DPD.
- **R-DPD (Res. 2025-0028-R) art. 10:** obligaciones adicionales, entre otras
  (10.6) **publicidad, prospección comercial o investigación de mercado con
  preferencias/comportamientos o perfilado**, y (10.13) **geolocalización,
  tecnologías de la información e IA**. El art. 5 exige registrar el
  nombramiento en la SPDP en **15 días**. La formación obligatoria (art. 11)
  entra en vigor el **1 de enero de 2029** (DT Séptima).
- **R-ESCALA (Res. 2026-0005-R):** entre los supuestos de gran escala están la
  geolocalización, las transferencias sistemáticas y el tratamiento de menores;
  exige RAT con criterios y puntuación MTGE, actualización al menos anual y
  auditorías internas/externas cada 12 meses con informe conservado 5 años.
- No nombrar DPD cuando corresponde es **infracción grave** (LOPDP art. 68.12).
- Si el responsable no está domiciliado en Ecuador, necesita además un
  **apoderado especial** (RGLOPDP art. 3); el apoderado **no sustituye** al DPD
  (oficio CONS-0485 de la SPDP).

## Hechos verificables en el repo

| Hecho | Evidencia | ¿Empuja a DPD? |
| --- | --- | --- |
| Marketplace con cuentas, órdenes, reservas y códigos de recogida | `docs/architecture.md` | Sí, por volumen/naturaleza |
| Geolocalización y ofertas cercanas | `apps/mobile/src/features/explore`, ADR-0010 | Sí (R-DPD 10.13 / R-ESCALA) |
| Envío de campañas y push | `apps/api/src/modules/email-marketing`, `notifications` | Sí si hay perfilado (R-DPD 10.6) |
| Transferencias sistemáticas a proveedores cloud | `docs/lopdp-transfers.md` | Sí (R-ESCALA) |
| Sentry y analítica supeditados al consentimiento | `apps/mobile/src/core/analytics` | Mitiga, no elimina |
| Sin tratamiento de categorías especiales declarado | `apps/landing/src/lib/legal/privacy-content.ts` | Mitiga |
| Sin público menor declarado | aviso y flujos de registro | Mitiga, pero verificar |

## Datos que faltan para decidir

1. Número de titulares activos y volumen mensual de tratamientos.
2. Número de personas empleadas (define RAT por RGLOPDP art. 39).
3. ¿Las campañas usan preferencias/comportamiento para segmentar? (R-DPD 10.6).
4. ¿La geolocalización es sistemática o solo bajo demanda del usuario?
5. ¿Hay usuario menores de 15 años? (R-DPD 10.1 / R-ESCALA art. 14.5).
6. ¿El responsable es ecuatoriano o extranjero? (apoderado especial).

## Decisión pendiente

- [ ] Completar los seis datos anteriores.
- [ ] Aplicar la fórmula MTGE de R-ESCALA y archivar el cálculo.
- [ ] Si algún umbral se cumple: nombrar, registrar en 15 días, publicar el
      contacto del DPD en el aviso de privacidad (LOPDP art. 12) y actualizar el
      inventario RNPD.
- [ ] Si no se cumple: archivar esta evaluación con la conclusión negativa;
      la evaluación documentada es la defensa ante una fiscalización.

## Fuentes

- LOPDP arts. 48–50: <https://www.spdp.gob.ec/wp-content/uploads/2026/10/02-Ley-Organica-de-Proteccion-de-Datos-Personales-2021_compressed.pdf>
- RGLOPDP arts. 48–55: <https://www.spdp.gob.ec/wp-content/uploads/2025/10/REGLAMENTO-GENERAL-A-LA-LEY-ORGANICA-DE-PROTECCION-DE-DATOS-PERSONALES_compressed-1.pdf>
- R-DPD: <https://www.spdp.gob.ec/wp-content/uploads/2025/12/028-R_compressed.pdf>
- R-ESCALA: <https://www.spdp.gob.ec/wp-content/uploads/2026/08/Resolucion0005.pdf>
