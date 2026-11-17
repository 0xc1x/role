// Verifica la configuración de Supabase Auth que protege el login por PIN.
//
// POR QUÉ EXISTE
//
// El PIN de staff es una credencial de 6 dígitos y el móvil hace login directo
// contra Supabase Auth (ADR-0002). El rate limiting de NestJS no está en ese
// camino, así que la frontera real es la config del proyecto. Esa config NO está
// en Postgres: solo se lee por el Management API. Ver docs/pin-hardening.md.
//
// Uso:
//   export SUPABASE_ACCESS_TOKEN='sbp_...'   // personal access token, NO service_role
//   export SUPABASE_PROJECT_REF='<ref>'
//   bun scripts/verify-supabase-auth.mjs [--strict]
//
// `--strict` convierte cada WARN en exit 1 (gate previo a release).
// Solo lectura: no hace PATCH de ninguna configuración.

const RELEVANT = /captcha|breach|leak|password|session|rate_limit/i;

/** Claves rate_limit_* de la config v1, tal cual vienen del API. */
export function rateLimits(config) {
  if (!config || typeof config !== 'object') return {};
  return Object.fromEntries(
    Object.entries(config).filter(([key]) => key.startsWith('rate_limit_')),
  );
}

/** Pares ruta=valor de cualquier profundidad cuyo nombre interese al runbook. */
export function relevantKeys(config, prefix = '') {
  const found = [];
  if (!config || typeof config !== 'object') return found;
  for (const [key, value] of Object.entries(config)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object') {
      found.push(...relevantKeys(value, path));
    } else if (RELEVANT.test(path)) {
      found.push([path, value]);
    }
  }
  return found;
}

async function getJson(url, token) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al leer ${new URL(url).pathname}`);
  }
  return res.json();
}

export async function main(argv = process.argv.slice(2)) {
  const strict = argv.includes('--strict');
  const unknown = argv.filter((a) => a !== '--strict');
  if (unknown.length) {
    console.error(`usage: verify-supabase-auth.mjs [--strict]`);
    return 2;
  }

  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const ref = process.env.SUPABASE_PROJECT_REF;
  if (!token) {
    console.error('FAIL: falta SUPABASE_ACCESS_TOKEN (personal access token de Supabase)');
    return 1;
  }
  if (!ref) {
    console.error('FAIL: falta SUPABASE_PROJECT_REF');
    return 1;
  }

  const base = `https://api.supabase.com/v1/projects/${ref}`;
  let authConfig;
  try {
    authConfig = await getJson(`${base}/config/auth`, token);
  } catch (err) {
    console.error(`FAIL: no se pudo leer /config/auth (${err.message})`);
    return 1;
  }

  let warns = 0;
  const warn = (msg) => {
    console.log(`WARN:  ${msg}`);
    warns += 1;
  };
  const ok = (msg) => console.log(`OK:    ${msg}`);
  const info = (msg) => console.log(`INFO:  ${msg}`);
  const manual = (msg) => console.log(`MANUAL:${msg}`);

  console.log('== Rate limits (GET /v1/projects/<ref>/config/auth) ==');
  const rates = rateLimits(authConfig);
  const rateKeys = Object.keys(rates);
  if (rateKeys.length === 0) {
    warn('no aparece ninguna clave rate_limit_*; verificar en el dashboard');
  } else {
    console.log(JSON.stringify(rates, null, 2));
    ok('rate limits legibles; contrastar el del token endpoint con el default documentado (150 req/5 min por IP)');
  }

  console.log('\n== Claves de seguridad / contraseña / sesión en config/auth ==');
  const fromV1 = relevantKeys(authConfig);
  if (fromV1.length === 0) {
    info('config/auth no expone estas claves (esperado en algunas versiones del API)');
  } else {
    for (const [path, value] of fromV1) console.log(`${path} = ${value}`);
  }

  console.log('\n== Config efectiva (GET /v2/projects/<ref>/config, alpha) ==');
  try {
    const v2 = await getJson(`https://api.supabase.com/v2/projects/${ref}/config`, token);
    const fromV2 = relevantKeys(v2);
    if (fromV2.length === 0) {
      info('el config v2 no expone claves coincidentes');
    } else {
      for (const [path, value] of fromV2) console.log(`${path} = ${value}`);
    }
  } catch (err) {
    manual(` el endpoint v2 (alpha) no respondió (${err.message}); usar el dashboard`);
  }

  console.log('\n== Comprobaciones manuales (no verificables por Management API) ==');
  manual(` rate limits:      https://supabase.com/dashboard/project/${ref}/auth/rate-limits`);
  manual(` CAPTCHA Turnstile: https://supabase.com/dashboard/project/${ref}/auth/protection`);
  manual(` sesiones:         https://supabase.com/dashboard/project/${ref}/auth/sessions`);
  manual(` providers/Email:  https://supabase.com/dashboard/project/${ref}/auth/providers?provider=Email`);
  console.log();
  manual(' NO activen reglas de fuerza de contraseña: los PINes existentes son de 6');
  manual(' dígitos y Supabase devolvería WeakPasswordError en signInWithPassword.');
  manual(' Antes de activar CAPTCHA, el móvil debe enviar options.captchaToken.');

  if (strict && warns > 0) {
    console.error('\nFAIL: hay advertencias y se pidió --strict');
    return 1;
  }
  console.log(`\nVerificación terminada ${warns === 0 ? 'sin advertencias' : `con ${warns} advertencia(s)`}.`);
  return 0;
}

if (import.meta.main) {
  process.exit(await main());
}
