# Pre-publicación App Store / Google Play — Rolé

> **Fecha:** 2026-11-27. **Fuente primaria:** repositorio
> [`mjmirza/app-store-compliance`](https://github.com/mjmirza/app-store-compliance),
> commit `324de71`, versión del rule pack `2.5.3` (117 fuentes verificadas entre
> 2026-07-13 y 2026-11-26). **No es una garantía de aprobación** — el propio
> playbook lo dice (`README.md:5-7`).
>
> **Licencia:** el playbook usa *OpenRoots Agent License 2.3*, no MIT. Este
> documento solo referencia sus hallazgos; **no** copia su contenido ni instala
> su skill/hook. Si se decide instalar el guard como hook de OpenCode, antes
> hay que aceptar esa licencia.

## 1. Qué es ese repo y cómo se usa

No es una librería: es un **playbook + skill para agentes + guard de shell**
(`README.md:5-7`, `AGENTS.md`, `agent-os/skill/SKILL.md`). Flujo previsto:

1. `bash agent-os/hooks/app-store-compliance-guard.sh <ruta-de-la-app>`.
2. `BLOCKED.` (exit 2) → corregir cada línea `[CRITICAL]`; `CLEAR.` (exit 0) →
   todavía hay que caminar el checklist humano; `NOT CHECKED.` (exit 1) → no
   encontró proyecto nativo.
3. Registrar la verificación humana en `templates/app-review-readiness.json`
   (`pass`/`fail`/`n/a` con razón y `checked_on`). Un `fail` bloquea igual que
   un critical (`docs/WHAT-THE-SCAN-PROVES.md:16-23`).
4. Opcional: `metadata-audit.py`, `validate-privacy-manifest.py`,
   `deadline-checker.py`, `accessibility-audit.py` y las 6 secciones de
   `templates/REVIEW-NOTES-TEMPLATE.md:7-42`.

Límite importante para nosotros (`docs/CROSS-PLATFORM-FRAMEWORKS.md:154-158`):
en **Expo managed**, sin `ios/`/`android/`, el guard solo lee `app.json`, no el
código nativo. La cobertura real del IPA solo se confirma tras `expo prebuild` +
build de EAS — y eso **no** está permitido en el flujo de desarrollo según
`AGENTS.md`. Por eso lo que sigue combina el guard con revisión manual de
código.

## 2. Resultado del guard sobre `apps/mobile`

```sh
bash /tmp/opencode/app-store-compliance/agent-os/hooks/app-store-compliance-guard.sh \
  /home/leonardo/Repositories/role/apps/mobile
```

Salida: **`BLOCKED.` critical=1 high=4 medium=1**. Cobertura:
`incomplete ios=0 android=0 web=1` (Expo managed, sin carpetas nativas).
Rule pack v2.5.3, 2 de 117 fuentes con más de 60 días.

| Guard | Hallazgo | Veredicto de esta auditoría |
| --- | --- | --- |
| `WEB-COOKIE-CONSENT` (CRITICAL) | `document.cookie` en el bundle web de la PWA | **Falso positivo sustantivo**: es `__FIREBASE_DEFAULTS__`, cookie de configuración del SDK de Firebase (`.vercel/output/static/.../__common-*.js:263`), no de seguimiento. Aun así, la PWA no tiene banner de cookies propio; el banner existe solo en landing (`apps/landing/src/components/cookie-banner.tsx`). |
| `BOTH-PLACEHOLDER` (HIGH) | texto dummy | Falso positivo: `src/features/notifications/notification-routing.test.ts:27` (test). |
| `WEB-LOCAL-STORAGE` / `WEB-SESSION-STORAGE` (HIGH) | datos en storage | Parcialmente real: la sesión web de Supabase usa `localStorage` (`apps/mobile/src/core/supabase/client.ts:20`, `storage.ts:13-14`); el flag sobre `e2e-agent/boot.e2e.ts` es test. Nativo usa SecureStore, correcto. Afecta a la PWA, no al binario iOS/Android. |
| `WEB-TRACKING-TECHNOLOGIES` (HIGH) | scripts de tracking | Falso positivo: `playwright-report/index.html` (artefacto de test). |
| `RN-PRIVACY-MANIFEST-MISSING` (MEDIUM) | módulos de required-reason sin `ios.privacyManifests` | **Real**: `expo-file-system`, `expo-application`, Firebase están instalados y `apps/mobile/app.json` no declara `ios.privacyManifests`. El guard lo baja a MEDIUM por ser Expo managed; el repo lo califica como critical en `data/rejection-patterns.json:1319`. |

## 3. Problemas reales antes de publicar

### P0 — bloqueantes

**A. Falta el plugin de `expo-image-picker` → `NSPhotoLibraryUsageDescription` ausente.** Critico.
`apps/mobile/package.json:52` instala `expo-image-picker` y el código abre la
galería en tres flujos: `features/bug-report/components/ReportProblemSheet.tsx:66`,
`features/business/components/products/ProductForm.tsx:122` y
`features/business/components/BusinessForm.tsx:52`. Pero `apps/mobile/app.json`
no incluye el plugin `expo-image-picker`, que es justo el que inyecta
`NSPhotoLibraryUsageDescription` (ver `node_modules/expo-image-picker/plugin/build/withImagePicker.js:50-54`).
Sin esa clave, iOS puede crashear al abrir el picker y el uploader puede
rechazar el binario. El playbook exige purpose strings específicos
(`docs/PRE-SUBMISSION-CHECKLIST.md:35` y patrón
`APPLE-5.1.1-MISSING-USAGE-DESCRIPTION`, critical).
**Fix:** agregar el plugin con un `photosPermission` que nombre el uso real
(fotos de productos y capturas de reportes), y verificar el `Info.plist`
resultante en el build.

**B. Demo account, backend vivo y notas de revisión.** Crítico pero externo al repo.
`docs/PRE-SUBMISSION-CHECKLIST.md:10-15,25-29` y el patrón
`APPLE-2.1-MISSING-DEMO-ACCOUNT` (`data/rejection-patterns.json:308`). La app
requiere login para casi todo. No hay credenciales de demo en el repo.
**Fix:** cuenta consumer + negocio con ofertas activas, sin 2FA, vigente al
menos dos semanas, backend reachable desde la red del reviewer, y las 6
secciones del template de notas con la ruta de taps (incluida la baja de
cuenta). Verificar que RLS no bloquee al revisor.

**C. Declaración de privacidad == datos reales de runtime, con todos los SDK.**
Crítico, externo. `agent-os/skill/SKILL.md:96-99` lo llama «the single biggest
cause on both stores»; `GOOGLE-DATASAFETY-MISMATCH` es la primera causa de
rechazo en Google (`data/rejection-patterns.json:1094`). Inventario para declarar:
Supabase Auth/Postgres/Storage, Firebase Cloud Messaging, Sentry (consent-gated),
expo-location + PostGIS, expo-camera, image picker, login de Google/Apple y la
PWA. Reutilizar `docs/lopdp-treatment-inventory.md` y
`docs/lopdp-transfers.md` como insumo.

**D. Baja de cuenta: in-app ya existe, falta la URL web de Play.** Alto/crítico.
En móvil está `DELETE /auth/account` con confirmación (implementado en esta
rama); pero `docs/PRE-SUBMISSION-CHECKLIST.md:168` y el patrón
`ANDROID-ACCOUNT-DELETION-URL` exigen además una URL pública de eliminación en
la ficha de Play. Hoy `/privacy` explica cómo escribir a `privacidad@role.ec`
(`apps/landing/src/lib/legal/privacy-content.ts:50`) pero no hay un
formulario/destino dedicado. **Fix:** página pública con acción de solicitud de baja y declararla
en Play Console; probar en dispositivo que el re-login no resurrecta la cuenta.

### P1 — arreglar antes del submit

**E. Privacy manifest de iOS.** `data/rejection-patterns.json:806,1319` y
`docs/ADVANCED-2026.md:9-19`. Declarar `ios.privacyManifests` en `app.json` para
las APIs de required-reason que usan las dependencias y confirmar que cada SDK
nativo del IPA trae su manifest firmado (esto último solo se ve en el build).
`ITSAppUsesNonExemptEncryption` tampoco está en `app.json`: sin él, el build
se queda en «Missing Compliance» (`APPLE-EXPORT-COMPLIANCE-MISSING`, high).
Con HTTPS estándar la respuesta *exempt* suele bastar.

**F. OAuth de Google/Apple vuelve por `role://callback` (custom scheme).** Alto.
`apps/mobile/src/features/auth/data/social-auth.ts:10` y
`social-oauth.ts:39-66`: el código PKCE `?code=` regresa por un esquema propio.
El playbook lo considera inseguro (`BOTH-UNSAFE-DEEPLINK`, high;
`docs/MOBILE-SECURITY-2026.md:239-247`) porque cualquier app puede registrar el
mismo esquema. **Fix:** Universal Links (`apple-app-site-association`) y App
Links (`assetlinks.json`), o al menos documentar mitigación; el código PKCE
debe canjearse con el `code_verifier` correcto (verificar en Supabase).

**G. Sign in with Apple: botón y dominios de relay.** Alto. Tenemos Apple OAuth
por el flujo alojado de Supabase (`SocialAuthButtons.tsx`), no el botón nativo
estándar de SIWA. El playbook exige alternativa equivalente y botón estándar
tan visible como Google (`APPLE-4.8-SOCIAL-LOGIN-ONLY`, `APPLE-4.0-SIWA-UX`),
y aceptar `privaterelay.appleid.com` **y** `private.icloud.com` en cualquier
validación de email (`APPLE-4.0-SIWA-RELAY-DOMAIN`, critical). Verificar en
Supabase Auth y en los schemas de `commons`.

**H. UGC sin reporte/bloqueo ni EULA de tolerancia cero.** Alto. Hay fotos de
producto y capturas de bugs subidas por usuarios, y reseñas (`reviews`), pero
no hay flujo in-app de reportar contenido/usuario ni bloqueo. Los términos
(`apps/landing/src/lib/legal/terms-content.ts`) dicen «uso indebido habilita
baja y acciones legales», que no cubre lo que pide
`APPLE-1.2-UGC-24H-ACTION` (critical): EULA, filtrado, reporte in-app, bloqueo,
contacto público y proceso de acción rápida. Hay moderación server-side en
`apps/api/src/modules/reviews/` pero eso no basta para el revisor.

**I. Hidden/dormant features y OTA.** Alto. El panel de negocio vive en el
mismo binario; hay que explicarlo en las notas para que no parezca una feature
oculta (`APPLE-2.5.19-HIDDEN-OR-DORMANT-FEATURE`, critical). No encontré
`expo-updates` ni code-push en `package.json`, así que el punto OTA es N/A
con razón documentada.

**J. Restricciones de permisos y flujo de denegación.** Alto. Android declara
`ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` y `CAMERA` (dos veces) en
`app.json`; iOS declara location y cámara. La cámara se usa de verdad en
`features/business/components/orders/PickupScannerSheet.tsx:90`. Pero el botón
«mi ubicación» del mapa consumer llama `Location.getCurrentPositionAsync`
(`ExploreMapView.native.tsx:143`) **sin pedir permiso antes**, y traga el error
en silencio. El playbook exige explicación previa, denegación graceful y que la
app siga funcionando (`docs/PRE-SUBMISSION-CHECKLIST.md:38-40`).

### P2 — capa legal / operativa

- **Trader status DSA** en App Store Connect y Play Console (EEA/UK, crítico
  2027-02-01) — Rolé es marketplace con comercios; muy probablemente trader.
- **Age rating / social media capability**: desde 2026-09 toda versión debe
  declarar si tiene capacidades de redes sociales; desde 2027-01-12 hay que
  responder los descriptores **Shared Location** y **Dating and Relationships**
  (nuestro uso de geolocalización hace relevante el primero).
- **GPSR** si se distribuye en la UE: identidad del fabricante y advertencias
  en el listing (`BOTH-GPSR-COMPLIANCE-MISSING`). Aplicabilidad a alimentos:
  no verificada.
- **Accessibility**: no es gate de review hoy, pero Nutrition Labels y
  VoiceOver/Dynamic Type importan para EAA; `docs/ACCESSIBILITY.md`.
- **PWA**: `docs/app-store-compliance.md` debe leerse junto con
  `docs/lopdp-compliance.md`; el localStorage de sesión de Supabase en web y
  la ausencia de banner de cookies en la PWA son de esa capa, no del binario.

## 4. Deadlines cercanos del rule pack (recalcular al submit)

| Fecha | Ítem | Relevancia para Rolé |
| --- | --- | --- |
| 2026-12-01 | Play Console payments authorization (Japón) | Solo si vendemos en Japón |
| 2026-12-02 | EU AI Act art. 111(4)/5(1) | Si hay IA en el producto |
| 2027-01-01 | Verificación de desarrollador Android (global) | Crítico: registrar el paquete `com.fudi.role` |
| 2027-01-12 | Apple: descriptores Shared Location / Dating | Geolocalización del marketplace |
| 2027-02-01 | Play Console trader status EEA/UK | Marketplace con comercios |

No sabemos los países de distribución; la mayoría de los deadlines US/UK/CN son
N/A **si no se distribuye ahí**, pero hay que declarar la razón en el
readiness file.

## 5. Plan sugerido

1. Corregir A (plugin image-picker) y E (`privacyManifests` + export compliance)
   en `app.json` — son cambios de config, sin build de store.
2. Preparar fuera del repo: demo account, backend vivo, notas de revisión y
   el readiness file con cada check `pass`/`fail`/`n/a`.
3. Alinear privacy labels / Data Safety con el inventario de tratamientos.
4. Decidir OAuth seguro (F) y SIWA (G) con el equipo.
5. Añadir reporte/bloqueo de UGC y EULA (H), y la URL web de baja (D).
6. Solo entonces: `expo prebuild` en copia, build de EAS, guard sobre el
   proyecto nativo generado y verificación en dispositivo.

## 6. Estado tras la remediación (2026-11-27)

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| A · purpose string de galería | ✅ cerrado | plugin `expo-image-picker` + `NSPhotoLibraryUsageDescription` en `apps/mobile/app.json`, fijado por `store-config.test.ts` |
| E · privacy manifest / export compliance | ✅ cerrado en config | `ios.privacyManifests` con los reason codes de los manifests reales de los SDK instalados, incluidos `1C8F.1` y `35F9.1` del bundle de Google Maps; `ios.config.usesNonExemptEncryption: false` |
| F · retorno OAuth | ⚠️ parcial | `extractOAuthCode` valida esquema/host/código; `ios.associatedDomains` y `android.intentFilters` declarados. El redirect activo sigue siendo `role://callback` |
| G · SIWA | ❌ pendiente externo | el botón nativo estándar y los dominios relay se verifican en Supabase/Apple |
| D · URL web de baja | ⚠️ parcial | `/account-deletion` público, enlazado en el footer, con instrucciones y `mailto:`. Falta declarar la URL en Play Console y probar el re-login en dispositivo; el plazo se corrigió a 10 días (art. 62 LOPDP) |
| H · UGC | ✅ código cerrado | `ReviewItem` abre su propio sheet (las 4 superficies reportan); tolerancia cero en términos sin prometer bloqueo no implementado. Falta política de RLS para bloquear autores |
| J · permisos | ✅ código cerrado | `ensureForegroundLocation()` explica antes de pedir y la app sigue funcionando si se rechaza; verificado en dispositivo queda pendiente |
| Guard `RN-PRIVACY-MANIFEST-MISSING` | ✅ resuelto | el guard ya no lo reporta |
| Guard `WEB-COOKIE-CONSENT` y compañeros | ⚠️ sin cambio | falsos positivos de artefactos de build/test documentados en §2 |

**Ruling (F, enmendado tras la revisión):** no cambié el redirect activo a
Universal Link porque la verificación depende de dos valores externos que no
están en el repo (Apple Team ID para `apple-app-site-association` y la huella
SHA-256 del certificado de firma para `assetlinks.json`) y porque Supabase debe
allowlistear la nueva URL antes de que el login siga funcionando. El cambio no
se limitó a la constante `UNIVERSAL_OAUTH_REDIRECT_URL`: también se declararon
`ios.associatedDomains` y `android.intentFilters` con `autoVerify` para
`role.ec`. Esa declaración no publica los archivos de verificación ni cambia
el destino usado en runtime, así que no rompe el login; el validador ya acepta
ambos destinos. Costo:
mientras no se publique la verificación, el esquema propio sigue expuesto a
secuestro por otra app, mitigado solo por la validación estricta del destino.

**Ruling (H):** no creé tabla ni migración para un sistema de reportes nuevo;
el reporte entra por el buzón `app_store` existente, que ya tiene moderación y
registro. Costo: no hay un campo estructurado `reason`, y el bloqueo de autor
depende del equipo de operación.

**Ruling (estándares tras la revisión):** las pantallas ya no llaman repos ni
Supabase: la baja pasa por `useDeleteAccount()` y la exportación por
`useExportMyData()`. No reescribo el historial para partir el PR en piezas
atómicas — eso sería una operación destructiva sobre commits ya creados—; el
costo es una rama grande. El copy legal duplicado entre `strings.ts` y
`legal/*-content.ts` se deja sin mover a `commons`: hoy lo protege un test de
sincronía y un cambio de SSOT no estaba en el alcance.

Pendientes externos para el submit: demo account + notas de revisión (6
secciones), privacy labels / Data Safety, allowlist de Supabase y archivos de
verificación de dominio, DSA trader status, age rating y los deadlines de §4.

## 7. No verificado

- No ejecuté `expo prebuild`, builds de EAS ni la app en dispositivo: el
  `AGENTS.md` lo prohíbe en el flujo de desarrollo y algunos ítems
  (account deletion real, permisos, demo, privacy labels) solo los prueba una
  persona sobre el build final.
- No verifiqué App Store Connect / Play Console (membership, ADPLA, age rating,
  Data Safety, trader status, screenshots): el guard no puede verlos.
- No fui a las páginas oficiales de Apple/Google: reporto lo que el playbook
  dice, con sus fechas de verificación. Los números de guideline pueden cambiar.
- No confirmé countries de distribución, entidad legal, si hay chat/feed, ni si
  se vende algo digital; esos datos cambian varias respuestas.
- La cookie `__FIREBASE_DEFAULTS__` se leyó del bundle construido; no hay
  tests que demuestren su comportamiento en el PWA publicado.
