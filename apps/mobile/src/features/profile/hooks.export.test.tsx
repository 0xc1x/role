import { expect, jest, mock, test } from "bun:test";
import { createElement } from "react";
// @ts-expect-error react-dom is installed without declarations in this workspace.
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { mockNativeUi } from "@/src/test-utils/native-mocks";
import { applyTestEnv } from "@/src/test-utils/test-env";

applyTestEnv();
mockNativeUi();

const exportMyData = jest.fn(async (_userId: string) => ({
	exported_at: "2026-11-27T00:00:00.000Z",
	user_id: "user-1",
	profile: { email: "ana@role.ec" },
}));

mock.module("@/src/features/profile/data/repository", () => ({
	profileRepository: { exportMyData },
}));
mock.module("@/src/features/auth/data/repository", () => ({
	authRepository: {},
}));
mock.module("@/src/features/auth/store", () => ({
	useAuthStore: () => null,
}));
mock.module("sonner-native", () => ({
	toast: { success: () => undefined, error: () => undefined },
}));

const { useExportMyData } = await import("./hooks");

test("useExportMyData guarda el JSON en el hook, no en la pantalla", async () => {
	const client = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	});
	let hook: ReturnType<typeof useExportMyData> | null = null;
	function Probe() {
		hook = useExportMyData("user-1");
		return null;
	}
	renderToStaticMarkup(
		createElement(QueryClientProvider, { client }, createElement(Probe)),
	);

	const h = hook as unknown as ReturnType<typeof useExportMyData>;
	expect(h.json).toBeNull();
	const payload = await h.exportData();

	expect(exportMyData).toHaveBeenCalledWith("user-1");
	expect(payload).toHaveProperty("profile.email", "ana@role.ec");
	expect(payload).toHaveProperty("exported_at");
});
