import { beforeEach, describe, expect, mock, test } from "bun:test";
import { createElement } from "react";
// @ts-expect-error react-dom is installed without declarations in this workspace.
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * La baja es una mutación: la pantalla solo llama al hook. El hook limpia la
 * sesión LOCAL aunque `signOut()` falle, y navega al login.
 */
const deleteAccount = mock(async () => undefined);
const signOut = mock(async () => ({ error: new Error("red caída") }));
const replace = mock((_path: string) => undefined);
const success = mock((_msg: string) => undefined);
const errorToast = mock((_msg: string) => undefined);
const clear = mock(() => undefined);

mock.module("@/src/features/auth/data/repository", () => ({
	authRepository: { deleteAccount },
}));
mock.module("@/src/core/supabase/client", () => ({
	supabase: { auth: { signOut } },
}));
mock.module("@/src/features/auth/store", () => ({
	useAuthStore: { getState: () => ({ clear }) },
}));
mock.module("expo-router", () => ({ useRouter: () => ({ replace }) }));
mock.module("sonner-native", () => ({
	toast: { success, error: errorToast },
}));

const { useDeleteAccount } = await import("./hooks");

async function runHook(): Promise<void> {
	const client = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	});
	let mutate: (() => Promise<void>) | null = null;
	function Probe() {
		mutate = useDeleteAccount().mutateAsync;
		return null;
	}
	renderToStaticMarkup(
		createElement(QueryClientProvider, { client }, createElement(Probe)),
	);
	await (mutate as unknown as () => Promise<void>)();
}

describe("useDeleteAccount", () => {
	beforeEach(() => {
		deleteAccount.mockClear();
		signOut.mockClear();
		replace.mockClear();
		success.mockClear();
		clear.mockClear();
		errorToast.mockClear();
	});

	test("borra, limpia el estado local y vuelve al login aunque signOut falle", async () => {
		await runHook();

		expect(deleteAccount).toHaveBeenCalledTimes(1);
		expect(signOut).toHaveBeenCalledTimes(1);
		expect(clear).toHaveBeenCalledTimes(1);
		expect(replace).toHaveBeenCalledWith("/login");
		expect(success).toHaveBeenCalledTimes(1);
		expect(errorToast).not.toHaveBeenCalled();
	});
});
