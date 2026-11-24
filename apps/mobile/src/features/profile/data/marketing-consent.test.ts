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
	beforeEach(() => fromMock.mockClear());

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

	test("dar de baja estampa la fecha y la fuente, y resuscribir la limpia", async () => {
		const chain = chainReturning(null);
		const upsert = jest.fn(
			async (_payload: Record<string, unknown>) => ({ error: null }),
		);
		chain.upsert = upsert;
		fromMock.mockReturnValue(chain);

		await profileRepository.setMarketingSubscribed("user-1", false);

		const payload = upsert.mock.calls[0]?.[0];
		expect(payload?.user_id).toBe("user-1");
		expect(payload?.is_subscribed).toBe(false);
		expect(payload?.source).toBe("app");
		expect(typeof payload?.unsubscribed_at).toBe("string");

		await profileRepository.setMarketingSubscribed("user-1", true);
		const resubscribe = upsert.mock.calls[1]?.[0];
		expect(resubscribe?.unsubscribed_at).toBeNull();
	});
});
