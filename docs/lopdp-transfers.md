# Inventario de transferencias internacionales (LOPDP)

> Estado: 2026-11-24 — **borrador para verificación con la SPDP**. El aviso
> público dejó de afirmar «DPAs vigentes y cláusulas tipo» porque el repo no
> contiene prueba del mecanismo (hallazgo H-07 de `docs/lopdp-compliance.md`).
> Este documento es el punto de partida para el registro exigido.

## Transferencias declaradas por el producto

| Encargado / destinatario | Dato | Finalidad | Región | Mecanismo (a verificar) |
| --- | --- | --- | --- | --- |
| Supabase | Cuenta, perfiles, órdenes, consentimientos, Storage | Base de datos y Auth | **sin verificar** (leer región del proyecto; el pooler de `apps/api/.env.example` apunta a `aws-0-*`) | ¿Adecuación o garantías RIPD art. 20/21? |
| Vercel | Cabeceras e IP de la web | Hosting de landing/PWA | EE. UU. (declarado en el aviso) | ¿DPA + garantías? |
| Sentry | Eventos de error y, con consentimiento, usuario | Observabilidad | EE. UU. (declarado en el aviso) | ¿DPA + garantías? |
| Firebase / Google | Token de dispositivo, mapas | Push y geografía | EE. UU. (declarado en el aviso) | ¿DPA + garantías? |
| Comercios | Datos de la reserva | Ejecución del contrato | Ecuador (esperado) | Comunicación al titular, no transferencia internacional |

**Nota jurídica relevante:** un **encargo de tratamiento** no es una
«transferencia/comunicación» a efectos de la LOPDP (R-TRANS art. 23). Lo que se
registra son las transferencias y comunicaciones a terceros; el acceso de un
encargado se rige por el contrato del art. 47.10 y los RGLOPDP arts. 41–46.

## Qué hay que hacer (fuera del repo)

1. **Verificar la región real** de Supabase y de cada proveedor. No asumir
   «EE. UU./UE» porque el copy lo diga.
2. **Consultar la lista de adecuación** de la SPDP (LOPDP arts. 56 y 61). En
   esta auditoría **no se encontró** resolución que declare adecuados a
   EE. UU. ni a la UE; por eso el mecanismo está marcado como pendiente.
3. **Si no hay adecuación**, suscribir garantías adecuadas: cláusulas modelo
   RIPD reconocidas por la SPDP, reglas corporativas vinculantes, códigos de
   conducta aprobados o certificaciones (R-TRANS arts. 20–21). Las cláusulas
   deben incluir **aceptación expresa de la jurisdicción de la SPDP y de los
   tribunales ecuatorianos** (art. 21.6) y procedimiento de derechos del
   titular. Para encargados, las cláusulas RIPD son buena práctica, no
   obligación (art. 24).
4. **Si no hay adecuación ni garantías**, se necesita autorización previa de
   la SPDP (LOPDP art. 59; R-TRANS arts. 49–56), con análisis de riesgo y
   evaluación de impacto, contrato y prueba de consentimiento. Vigencia máxima
   de un año en los casos excepcionales.
5. **Registro en RNPD:** las transferencias bajo adecuación o garantías se
   reportan en un **informe anual consolidado durante el primer trimestre**
   (R-TRANS art. 64.3). Las autorizaciones excepcionales se inscriben al menos
   **10 días antes** de la operación (art. 64.1–64.2).
6. **Conservar la documentación ≥ 3 años** y tenerla a disposición de la SPDP
   (R-TRANS art. 4). La inscripción es condición para probar la legalidad
   (art. 65).

## Excepción contractual — no exime del registro

La ejecución del contrato con el titular (LOPDP art. 60.4) puede servir de base
para una transferencia concreta, pero **no elimina** la obligación de
registrarla en RNPD (R-TRANS art. 64). Tampoco sustituye al consentimiento
cuando se usa la excepción del art. 60.2, que exige información previa sobre
los riesgos de la ausencia de adecuación o garantías.

## Fuentes

- LOPDP arts. 55–61: <https://www.spdp.gob.ec/wp-content/uploads/2026/10/02-Ley-Organica-de-Proteccion-de-Datos-Personales-2021_compressed.pdf>
- RGLOPDP arts. 71–78: <https://www.spdp.gob.ec/wp-content/uploads/2025/10/REGLAMENTO-GENERAL-A-LA-LEY-ORGANICA-DE-PROTECCION-DE-DATOS-PERSONALES_compressed-1.pdf>
- R-TRANS: <https://www.spdp.gob.ec/wp-content/uploads/2026/08/04.01.01-SPSP-SPD-2026-0004-R-Norma-general-de-transferencias-signed.pdf>
