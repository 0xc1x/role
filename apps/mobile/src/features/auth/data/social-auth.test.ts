import { describe, expect, test } from "bun:test";

import { extractOAuthCode } from "./social-auth";

describe("retorno de OAuth", () => {
	test("acepta el código del scheme propio y del Universal Link", () => {
		expect(extractOAuthCode("role://callback?code=abc123_-XYZ")).toBe(
			"abc123_-XYZ",
		);
		expect(
			extractOAuthCode("https://role.ec/oauth/callback?code=abc123_-XYZ"),
		).toBe("abc123_-XYZ");
	});

	test("rechaza un dominio o esquema ajeno aunque traiga código", () => {
		// Cualquier app puede registrar `role://`: un atacante podría intentar
		// inyectar el codes aquí si no validamos el destino exacto.
		expect(extractOAuthCode("role://callback.evil.com?code=abc123")).toBeNull();
		expect(
			extractOAuthCode("https://evil.example/oauth/callback?code=abc123"),
		).toBeNull();
		expect(
			extractOAuthCode("https://role.ec.attacker.test/oauth/callback?code=abc123"),
		).toBeNull();
	});

	test("rechaza un código ausente, vacío o con caracteres extraños", () => {
		expect(extractOAuthCode("role://callback")).toBeNull();
		expect(extractOAuthCode("role://callback?code=")).toBeNull();
		expect(extractOAuthCode("role://callback?code=a%20b")).toBeNull();
		expect(extractOAuthCode("not-a-url")).toBeNull();
	});
});
