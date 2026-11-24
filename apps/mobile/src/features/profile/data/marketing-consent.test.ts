import { beforeEach, describe, expect, jest, mock, test } from "bun:test";

/**
 * La revocación necesita PRUEBA: la fila `unsubscribed_at` es la constancia de
 * cuándo se ejerció el derecho (LOPDP art. 8 y RGLOPDP art. 6). Si la app solo
 * leyera `is_subscribed`, la persona no podría verificar su propia baja.
 */
const fromMock = jest.fn();

mock.module("@/src/core/supabase/client", () => ({
	supabase: { from: (table: string) => fromMock(table) },
}));
mock.module("expo-secure-store", () => ({
	getItemAsync: async () => null,
	setItemAsync: async () => undefined,
	deleteItemAsync: async () => undefined,
}));

const patchMock = jest.fn(async (_path: string, _body: unknown) => undefined);
mock.module("@/src/core/api/client", () => ({ api: { patch: patchMock } }));

const { profileRepository } = await import("./repository");

function chainReturning(row: Record<string, unknown> | null) {
	const chain: Record<string, unknown> = {};
	chain.select = () => chain;
	chain.eq = () => chain;
	chain.maybeSingle = async () => ({ data: row, error: null });
	chain.upsert = async () => ({ error: null });
	return chain;
}

describe("prueba de la revocación de marketing", () => {
	beforeEach(() => {
		fromMock.mockClear();
		patchMock.mockClear();
	});

	test("lee unsubscribed_at junto al estado de suscripción", async () => {
		fromMock.mockReturnValue(
			chainReturning({
				is_subscribed: false,
				unsubscribed_at: "2026-11-24T10:00:00.000Z",
			}),
		);

		const prefs = await profileRepository.getMarketingPreferences("user-1");

		expect(prefs).toEqual({
			is_subscribed: false,
			unsubscribed_at: "2026-11-24T10:00:00.000Z",
		});
	});

	test("sin fila devuelve suscripción activa y sin fecha de baja", async () => {
		fromMock.mockReturnValue(chainReturning(null));

		const prefs = await profileRepository.getMarketingPreferences("user-1");

		expect(prefs).toEqual({ is_subscribed: true, unsubscribed_at: null });
	});

	test("la revocación la decide el servidor, no el reloj del dispositivo", async () => {
		await profileRepository.setMarketingSubscribed("user-1", false);

		expect(patchMock).toHaveBeenCalledTimes(1);
		const [path, body] = patchMock.mock.calls[0] ?? [];
		expect(path).toBe("/me/marketing-preferences");
		expect(body).toEqual({ is_subscribed: false });
		// El API deriva unsubscribed_at y conserva la PRIMERA baja en reintentos;
		// si el cliente enviara la fecha, un reintento podría borrar la prueba.
		expect(body).not.toHaveProperty("unsubscribed_at");
		expect(body).not.toHaveProperty("source");
	});

	test("resuscribirse también pasa por el API sin fecha del cliente", async () => {
		await profileRepository.setMarketingSubscribed("user-1", true);

		expect(patchMock).toHaveBeenCalledWith("/me/marketing-preferences", {
			is_subscribed: true,
		});
	});
});
