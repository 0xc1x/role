import { beforeEach, describe, expect, jest, mock, test } from "bun:test";

import { applyTestEnv } from "@/src/test-utils/test-env";

applyTestEnv();

/**
 * El móvil no puede borrar por su cuenta: la baja tiene guardas de negocio
 * (órdenes, reseñas, negocios ajenos) que viven en el API con service_role.
 * La excepción a ADR-0002 es esta única llamada, no una generalización.
 */
const deleteMock = jest.fn(async (_path: string) => undefined);

mock.module("@/src/core/api/client", () => ({ api: { delete: deleteMock } }));
mock.module("@/src/core/supabase/client", () => ({
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null }, error: null }),
			onAuthStateChange: () => ({
				data: { subscription: { unsubscribe: () => undefined } },
			}),
			signOut: async () => ({ error: null }),
		},
	},
}));

const { authRepository } = await import("./repository");

describe("baja de cuenta desde el móvil", () => {
	beforeEach(() => deleteMock.mockClear());

	test("pide DELETE /auth/account sin cuerpo ni identificador", async () => {
		await authRepository.deleteAccount();

		expect(deleteMock).toHaveBeenCalledTimes(1);
		expect(deleteMock).toHaveBeenCalledWith("/auth/account");
	});
});
