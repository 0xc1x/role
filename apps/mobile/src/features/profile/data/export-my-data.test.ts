import { beforeEach, describe, expect, jest, mock, test } from "bun:test";

import { applyTestEnv } from "@/src/test-utils/test-env";

applyTestEnv();

/**
 * Portabilidad (LOPDP art. 17): formato estructurado, común e interoperable.
 * El export se lee directo de Supabase bajo RLS — el móvil no pasa por el API
 * para datos del marketplace (ADR-0002).
 */
const rows: Record<string, unknown[]> = {
	profiles: [
		{
			id: "user-1",
			email: "ana@role.ec",
			full_name: "Ana",
			phone: "0999999999",
			city: "Quito",
		},
	],
	user_preferences: [{ user_id: "user-1", notification_radius_km: 5 }],
	user_consents: [{ user_id: "user-1", consent_type: "analytics", granted: true }],
	marketing_preferences: [{ user_id: "user-1", is_subscribed: false }],
	consumer_notification_preferences: [{ user_id: "user-1", push_enabled: true }],
	saved_addresses: [{ user_id: "user-1", label: "Casa" }],
	favorites: [{ user_id: "user-1", offer_id: "offer-1" }],
	reviews: [{ user_id: "user-1", order_id: "order-1", rating: 5 }],
	orders: [{ user_id: "user-1", id: "order-1", status: "completed" }],
};
const queries: string[] = [];

const fromMock = jest.fn((table: string) => {
	const result = () => {
		const promise = Promise.resolve({
			data: rows[table] ?? [],
			error: null,
		}) as Promise<{ data: unknown[]; error: null }> & {
			maybeSingle: () => Promise<{ data: unknown; error: null }>;
		};
		promise.maybeSingle = async () => ({
			data: rows[table]?.[0] ?? null,
			error: null,
		});
		return promise;
	};
	const chain = {
		select: () => chain,
		eq: (column: string, value: string) => {
			queries.push(`${table}.${column}=${value}`);
			return result();
		},
	};
	return chain;
});

mock.module("@/src/core/supabase/client", () => ({
	supabase: { from: fromMock },
}));
mock.module("expo-secure-store", () => ({
	getItemAsync: async () => null,
	setItemAsync: async () => undefined,
	deleteItemAsync: async () => undefined,
}));

const { profileRepository } = await import("./repository");

describe("exportación de datos del titular", () => {
	beforeEach(() => {
		fromMock.mockClear();
		queries.length = 0;
	});

	test("reúne los datos personales en un objeto legible por máquina", async () => {
		const payload = await profileRepository.exportMyData("user-1");

		expect(payload.exported_at).toEqual(expect.any(String));
		expect(payload.user_id).toBe("user-1");
		expect(payload.profile).toEqual(rows.profiles?.[0]);
		expect(payload.consents).toEqual(rows.user_consents);
		expect(payload.addresses).toEqual(rows.saved_addresses);
		expect(payload.orders).toEqual(rows.orders);
	});

	test("toda consulta filtra por el titular, nunca por un id del cuerpo", async () => {
		await profileRepository.exportMyData("user-1");

		expect(queries.length).toBeGreaterThan(5);
		for (const query of queries) {
			expect(query).toMatch(/=(user-1)$/);
		}
		expect(queries).toContain("profiles.id=user-1");
		expect(queries).not.toContain("profiles.user_id=user-1");
	});
});
