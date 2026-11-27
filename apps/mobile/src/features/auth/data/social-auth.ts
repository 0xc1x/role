/**
 * Pure OAuth helpers for the hosted social-login flow (Flow A).
 *
 * Supabase owns the provider handshake; the app only opens the authorize URL
 * and comes back with `?code=`. These helpers stay dependency-free (no
 * react-native, no Linking) so they run in `bun test` with zero mocks.
 */

/**
 * Deep-link return for native (must be allowlisted in Supabase redirect URLs).
 *
 * `role://` is a custom scheme: any other app can register it. While the
 * Universal Link verification files and the Supabase allowlist entry are not
 * published, this remains the active redirect — but the destination is
 * validated below, so an injected URL from another app cannot supply a code.
 * Once `https://role.ec/oauth/callback` is verified and allowlisted, flip this
 * single constant; `extractOAuthCode` already accepts both.
 */
export const NATIVE_OAUTH_REDIRECT_URL = "role://callback";
export const UNIVERSAL_OAUTH_REDIRECT_URL = "https://role.ec/oauth/callback";

function targetOf(url: string): string | null {
	try {
		const parsed = new URL(url);
		return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/$/, "")}`;
	} catch {
		return null;
	}
}

const ALLOWED_TARGETS = new Set(
	[NATIVE_OAUTH_REDIRECT_URL, UNIVERSAL_OAUTH_REDIRECT_URL]
		.map(targetOf)
		.filter((target): target is string => target !== null),
);

/**
 * Extracts the PKCE `code` Supabase appends to the return URL, ONLY when the
 * URL points at a redirect we own and the code has the expected shape.
 * Returns null on anything else — the caller maps that to a user-facing
 * error, never a crash and never an exchange with an attacker-supplied code.
 */
export function extractOAuthCode(url: string): string | null {
	try {
		const parsed = new URL(url);
		const target = targetOf(url);
		if (!target || !ALLOWED_TARGETS.has(target)) return null;
		const code = parsed.searchParams.get("code");
		if (!code || !/^[A-Za-z0-9._~-]{6,512}$/.test(code)) return null;
		return code;
	} catch {
		return null;
	}
}
