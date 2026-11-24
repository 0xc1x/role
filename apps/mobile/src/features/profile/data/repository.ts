import type {
	AddressType,
	ConsumerNotificationPreferences,
	SavedAddress,
	UserPreferences,
} from "@0xc1x/role-commons";
import * as SecureStore from "expo-secure-store";

import { api } from "@/src/core/api/client";
import { supabase } from "@/src/core/supabase/client";
import { toAppError } from "@/src/core/error/mapper";
import { Errors } from "@/src/core/error/app-error";

import type { PaymentMethodModel, UserStats } from "../domain/profile";
import {
	DEFAULT_NOTIFICATION_PREFS,
	DEFAULT_PREFERENCES,
} from "../domain/profile";

const CO2_KG_PER_ORDER = 1.2;

type Row = Record<string, unknown>;

export const profileRepository = {
	// ─── Saved addresses ──────────────────────────────────────────────
	async getSavedAddresses(userId: string): Promise<SavedAddress[]> {
		const { data, error } = await supabase
			.from("saved_addresses")
			.select("*")
			.eq("user_id", userId)
			.order("is_default", { ascending: false })
			.order("created_at", { ascending: false });
		if (error) throw toAppError(error, "Error al cargar direcciones");
		return (data ?? []) as unknown as SavedAddress[];
	},

	async saveAddress(input: {
		userId: string;
		label: string;
		address: string;
		latitude: number;
		longitude: number;
		type: AddressType;
		references?: string | null;
		housingType?: string | null;
	}): Promise<void> {
		const { data: current } = await supabase
			.from("saved_addresses")
			.select("id")
			.eq("user_id", input.userId)
			.limit(1);
		const { error } = await supabase.from("saved_addresses").insert({
			user_id: input.userId,
			label: input.label,
			address: input.address,
			latitude: input.latitude,
			longitude: input.longitude,
			is_default: !current || current.length === 0,
			type: input.type,
			references: input.references ?? null,
			housing_type: input.housingType ?? null,
		});
		if (error) throw toAppError(error, "Error al guardar la dirección");
	},

	async deleteAddress(id: string): Promise<void> {
		const { error } = await supabase
			.from("saved_addresses")
			.delete()
			.eq("id", id);
		if (error) throw toAppError(error, "Error al eliminar la dirección");
	},

	async updateAddress(input: {
		id: string;
		userId: string;
		label: string;
		address: string;
		latitude: number;
		longitude: number;
		type: AddressType;
		references?: string | null;
		housingType?: string | null;
		isDefault: boolean;
	}): Promise<void> {
		if (input.isDefault) {
			await supabase
				.from("saved_addresses")
				.update({ is_default: false })
				.eq("user_id", input.userId);
		}
		const { error } = await supabase
			.from("saved_addresses")
			.update({
				label: input.label,
				address: input.address,
				latitude: input.latitude,
				longitude: input.longitude,
				is_default: input.isDefault,
				type: input.type,
				references: input.references ?? null,
				housing_type: input.housingType ?? null,
			})
			.eq("id", input.id);
		if (error) throw toAppError(error, "Error al actualizar la dirección");
	},

	async setDefaultAddress(id: string, userId: string): Promise<void> {
		await supabase
			.from("saved_addresses")
			.update({ is_default: false })
			.eq("user_id", userId);
		const { error } = await supabase
			.from("saved_addresses")
			.update({ is_default: true })
			.eq("id", id);
		if (error) throw toAppError(error, "Error al actualizar la dirección");
	},

	// ─── User preferences ─────────────────────────────────────────────
	async getPreferences(userId: string): Promise<UserPreferences> {
		const { data, error } = await supabase
			.from("user_preferences")
			.select("*")
			.eq("user_id", userId)
			.maybeSingle();
		if (error) throw toAppError(error, "Error al cargar preferencias");
		if (!data) return { ...DEFAULT_PREFERENCES, user_id: userId };
		return { ...DEFAULT_PREFERENCES, ...(data as unknown as UserPreferences) };
	},

	async updatePreferences(
		userId: string,
		prefs: Partial<UserPreferences>,
	): Promise<void> {
		const { error } = await supabase
			.from("user_preferences")
			.upsert({ user_id: userId, ...prefs }, { onConflict: "user_id" });
		if (error) throw toAppError(error, "Error al guardar preferencias");
	},

	// ─── Marketing preferences ────────────────────────────────────────
	async getMarketingPreferences(userId: string): Promise<{
		is_subscribed: boolean;
		unsubscribed_at: string | null;
	}> {
		const { data, error } = await supabase
			.from("marketing_preferences")
			.select("is_subscribed, unsubscribed_at")
			.eq("user_id", userId)
			.maybeSingle();
		if (error) throw toAppError(error, "Error al cargar preferencias");
		return {
			is_subscribed: data?.is_subscribed ?? true,
			// La fecha de baja es la constancia de que el derecho se ejerció:
			// sin ella la revocación no se puede demostrar (LOPDP art. 8).
			unsubscribed_at: (data?.unsubscribed_at as string | null) ?? null,
		};
	},

	/**
	 * La baja de marketing pasa por el API (segunda excepción acotada a
	 * ADR-0002): el servidor estampa `unsubscribed_at` y conserva la PRIMERA
	 * revocación en reintentos. Un `upsert` del cliente sobrescribiría esa
	 * prueba con el reloj del dispositivo — exactamente lo que el repositorio
	 * del API evita (`apps/api/src/modules/me/me.repository.ts`).
	 */
	async setMarketingSubscribed(
		_userId: string,
		isSubscribed: boolean,
	): Promise<void> {
		await api.patch<void>("/me/marketing-preferences", {
			is_subscribed: isSubscribed,
		});
	},

	// ─── Consumer notification preferences ────────────────────────────
	async getNotificationPreferences(
		userId: string,
	): Promise<ConsumerNotificationPreferences> {
		const { data, error } = await supabase
			.from("consumer_notification_preferences")
			.select("*")
			.eq("user_id", userId)
			.maybeSingle();
		if (error)
			throw toAppError(error, "Error al cargar preferencias de notificación");
		if (!data) return { ...DEFAULT_NOTIFICATION_PREFS, user_id: userId };
		return {
			...DEFAULT_NOTIFICATION_PREFS,
			...(data as unknown as ConsumerNotificationPreferences),
		};
	},

	async updateNotificationPreferences(
		userId: string,
		prefs: Partial<ConsumerNotificationPreferences>,
	): Promise<void> {
		const { error } = await supabase
			.from("consumer_notification_preferences")
			.upsert({ user_id: userId, ...prefs }, { onConflict: "user_id" });
		if (error)
			throw toAppError(error, "Error al guardar preferencias de notificación");
	},

	// ─── Profile ──────────────────────────────────────────────────────
	async updateProfile(
		userId: string,
		patch: {
			full_name?: string;
			email?: string;
			phone?: string | null;
			city?: string | null;
		},
	): Promise<void> {
		const { error } = await supabase
			.from("profiles")
			.update(patch)
			.eq("id", userId);
		if (error) throw toAppError(error, "Error al actualizar el perfil");
	},

	// ─── Stats & order history ────────────────────────────────────────
	async getUserStats(userId: string): Promise<UserStats> {
		const { data, error } = await supabase.rpc("user_order_stats", {
			p_user_id: userId,
		});
		if (error) throw toAppError(error, "Error al calcular estadísticas");
		const row = Array.isArray(data) ? ((data[0] ?? {}) as Row) : {};
		const count = num(row.orders_count) ?? 0;
		return {
			total_saved: num(row.total_saved) ?? 0,
			total_orders: count,
			co2_saved_kg: count * CO2_KG_PER_ORDER,
		};
	},

	// ─── Payment methods (Supabase tokenized — PCI: never PAN) ───────
	async getPaymentMethods(userId: string): Promise<PaymentMethodModel[]> {
		const { data, error } = await supabase
			.from("payment_methods")
			.select(
				"id, brand, last4, exp_month, exp_year, holder_name, is_default, created_at",
			)
			.eq("user_id", userId)
			.is("deleted_at", null)
			.eq("active", true)
			.order("is_default", { ascending: false })
			.order("created_at", { ascending: false });
		if (error) throw toAppError(error, "Error al cargar métodos de pago");
		return (data ?? []).map((r: Record<string, unknown>) => ({
			id: String(r.id),
			brand: String(r.brand ?? "card"),
			last4: String(r.last4 ?? "0000"),
			cardHolder: String(r.holder_name ?? "—"),
			expiryMonth: String(r.exp_month ?? "").padStart(2, "0"),
			expiryYear: String(r.exp_year ?? "").slice(-2),
			isDefault: Boolean(r.is_default),
			createdAt: String(r.created_at ?? ""),
		}));
	},

	async savePaymentMethod(
		userId: string,
		method: PaymentMethodModel,
	): Promise<void> {
		// ponytail: scaffold only — gateway SDK will supply token + brand/last4/exp.
		// This path creates a simulated tokenized row (never PAN) for continuity.
		if (method.isDefault) {
			await supabase
				.from("payment_methods")
				.update({ is_default: false })
				.eq("user_id", userId);
		}
		const randomSuffix =
			typeof globalThis.crypto?.randomUUID === "function"
				? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 8)
				: `${Date.now().toString(36)}`;
		const { error } = await supabase.from("payment_methods").insert({
			user_id: userId,
			gateway: "place_to_pay",
			gateway_token: `tok_sim_${Date.now()}_${randomSuffix}`,
			brand: method.brand || "visa",
			last4: method.last4,
			exp_month: Number(method.expiryMonth) || 12,
			exp_year: Number(`20${method.expiryYear}`) || 2030,
			holder_name: method.cardHolder,
			is_default: method.isDefault,
		});
		if (error) throw toAppError(error, "Error al guardar método de pago");
	},

	async deletePaymentMethod(_userId: string, id: string): Promise<void> {
		const { error } = await supabase
			.from("payment_methods")
			.update({ active: false, deleted_at: new Date().toISOString() })
			.eq("id", id);
		if (error) throw toAppError(error, "Error al eliminar método de pago");
	},

	async setDefaultPaymentMethod(userId: string, id: string): Promise<void> {
		await supabase
			.from("payment_methods")
			.update({ is_default: false })
			.eq("user_id", userId);
		const { error } = await supabase
			.from("payment_methods")
			.update({ is_default: true })
			.eq("id", id);
		if (error) throw toAppError(error, "Error al actualizar método de pago");
	},

	/**
	 * Portabilidad (LOPDP art. 17): copia de los datos del titular en un
	 * objeto JSON. Cada tabla se lee con Supabase directo bajo RLS y se filtra
	 * por el id del token — nunca por un id que venga en la petición.
	 */
	async exportMyData(
		userId: string,
	): Promise<Record<string, unknown> & { exported_at: string; user_id: string }> {
		const own = async (table: string): Promise<unknown[]> => {
			const { data, error } = await supabase
				.from(table)
				.select("*")
				.eq("user_id", userId);
			if (error) throw toAppError(error, "Error al exportar tus datos");
			return (data ?? []) as unknown[];
		};

		const { data: profile, error: profileError } = await supabase
			.from("profiles")
			.select("id, email, full_name, phone, city, created_at")
			.eq("id", userId)
			.maybeSingle();
		if (profileError) throw toAppError(profileError, "Error al exportar tus datos");

		const [preferences, consents, marketing, notifications, addresses, favorites, reviews, orders] =
			await Promise.all([
				own("user_preferences"),
				own("user_consents"),
				own("marketing_preferences"),
				own("consumer_notification_preferences"),
				own("saved_addresses"),
				own("favorites"),
				own("reviews"),
				own("orders"),
			]);

		return {
			exported_at: new Date().toISOString(),
			user_id: userId,
			profile: profile ?? null,
			preferences,
			consents,
			marketing,
			notification_preferences: notifications,
			addresses,
			favorites,
			reviews,
			orders,
		};
	},

	// ─── Platform stats (public, real counts) ───────────────────────
	// Counts only. get_platform_stats() is now service_role-only because it is a
	// SECURITY DEFINER function; public surfaces use the count-only variant that
	// exposes no rows and no platform fields.
	async getPlatformStats(): Promise<{
		users: number;
		businesses: number;
		meals: number;
	}> {
		const { data, error } = await supabase.rpc("get_platform_public_stats");
		if (error) throw toAppError(error, "Error al cargar estadísticas");
		const row = data as unknown as {
			users: number;
			businesses: number;
			meals: number;
		};
		return {
			users: Number(row.users ?? 0),
			businesses: Number(row.businesses ?? 0),
			meals: Number(row.meals ?? 0),
		};
	},
};

function num(value: unknown): number | null {
	if (typeof value === "number") return value;
	if (typeof value === "string" && value.trim() !== "") {
		const n = Number(value);
		return Number.isNaN(n) ? null : n;
	}
	return null;
}

export { SecureStore, Errors };
