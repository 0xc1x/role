# Runbook — notificación de vulneraciones de datos (LOPDP)

> Estado del runbook: 2026-11-24. Aplica a Rolé como **responsable** del
> tratamiento y a Supabase/Vercel/Sentry/Firebase como **encargados**.
> Antes de operar, el responsable debe nombrar a los dueños de cada paso.

## Plazos (no negociables)

| Desde | Hacia | Plazo | Fuente |
| --- | --- | --- | --- |
| Encargado que detecta | Responsable (Rolé) | **2 días** | LOPDP art. 43; R-BREACH art. 11 |
| Responsable que tiene constancia | SPDP **y** ARCOTEL | **5 días** | LOPDP art. 43; R-BREACH art. 8 |
| Responsable que conoce el riesgo | Titular afectado | **3 días** | LOPDP art. 46; RGLOPDP arts. 27–28 |

Si la notificación a la SPDP llega tarde, se deben explicar las razones
(art. 43). La **ausencia** de notificación a la SPDP y la falta de notificación
al titular son **infracciones graves** (LOPDP art. 68.7/.8; R-BREACH arts. 8 y
9.4). La notificación a la SPDP se hace por **SISPDP**
(<https://servicios.spdp.gob.ec>).

> Ojo con el copiado de plazos: el plazo de **2 días** es encargado → responsable,
> **no** responsable → titular. El plazo al titular es de **3 días**.

## Señales de una vulneración

- Acceso no autorizado a `profiles`, `orders`, `user_consents`, `saved_addresses`
  o a los buckets de Storage (políticas RLS alteradas, `service_role` usado
  fuera de la API, export accidental).
- Fuga de credenciales o del anon/service key; PIN de staff comprometido
  (ver `docs/pin-hardening.md` para la rotación).
- Envío de campaña o push a destinatarios equivocados (fuga por segmentación).
- Error de Sentry con PII en el payload, o export de datos entregado a otro
  titular.
- Cualquier reporte de un titular que indique que sus datos quedaron expuestos.

## Procedimiento

1. **Día 0 — detectar y acotar.** Quien detecta abre el incidente y avisa al
   responsable el mismo día. Si quien detecta es un encargado, corre el plazo de
   2 días. Acciones inmediatas: rotar credenciales, cerrar sesiones, revocar
   tokens, congelar la política ofensiva, preservar logs. No borrar evidencia.
2. **Día 0–1 — evaluar el riesgo.** ¿Hubo acceso real? ¿Qué categorías y cuántos
   titulares? ¿Datos sensibles? ¿Menores? ¿Consecuencias probables? Documentar
   la decisión de notificar o no (la carga de la prueba es del responsable).
3. **Día 1–3 — notificar al titular** si hay probabilidad de riesgo
   significativo. Contenido mínimo (RGLOPDP arts. 27–28; R-BREACH art. 10):
   - naturaleza de la vulneración;
   - fecha de detección y período estimado en que ocurrió;
   - medidas adoptadas o previstas;
   - recomendaciones para la persona afectada.
   Canal: el habitual de la relación (email push in-app) y aviso en la web.
   Solo se usa comunicación por medios masivos si no hay canal oficial.
   Las exenciones del art. 46 (medidas protectoras eficaces, riesgo que no se
   materializará, esfuerzo desproporcionado) deben estar **calificadas por la
   SPDP** salvo la tercera, que se resuelve con comunicación pública.
4. **Antes del día 5 — notificar a SPDP y ARCOTEL** por SISPDP, con el contenido
   del RGLOPDP art. 26 (8 ítems: hechos, datos y categorías afectadas,
   titulares, riesgo, medidas, contacto, fechas y demás información
   relevante). Si faltan datos, se presenta la información disponible y se
   completa; la notificación tardía se justifica por escrito.
5. **Después — registrar y cerrar.** La bitácora queda en el expediente del
   incidente: fecha de detección, decisión de riesgo, copia de las
   notificaciones, hora de envío y medidas correctivas. Un incidente sin
   bitácora no se puede demostrar ante la SPDP.

## Dueños (a nombrar por el responsable)

| Paso | Rol | Suplente |
| --- | --- | --- |
| Detección y acotación técnico | pendiente de nombrar | pendiente de nombrar |
| Evaluación de riesgo y decisión | pendiente de nombrar (DPD si existe) | pendiente de nombrar |
| Notificación al titular | pendiente de nombrar | pendiente de nombrar |
| Notificación SISPDP / ARCOTEL | pendiente de nombrar | pendiente de nombrar |

## Fuentes

- LOPDP arts. 43, 46, 68: <https://www.spdp.gob.ec/wp-content/uploads/2026/10/02-Ley-Organica-de-Proteccion-de-Datos-Personales-2021_compressed.pdf>
- RGLOPDP arts. 24–28: <https://www.spdp.gob.ec/wp-content/uploads/2025/10/REGLAMENTO-GENERAL-A-LA-LEY-ORGANICA-DE-PROTECCION-DE-DATOS-PERSONALES_compressed-1.pdf>
- R-BREACH (Res. SPDP-SPD-2026-0040-R): <https://www.spdp.gob.ec/wp-content/uploads/2026/10/SPDP-SPD-2026-0040-r.pdf>
