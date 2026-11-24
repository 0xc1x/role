import { expect, mock, test } from "bun:test";
import { createElement, type ReactNode } from "react";
// @ts-expect-error react-dom is installed without declarations in this workspace.
import { renderToStaticMarkup } from "react-dom/server";

/**
 * El control de marketing es la única superficie donde la persona revoca el
 * consentimiento con la misma facilidad con la que lo dio (LOPDP art. 8). El
 * test lo monta con primitivas sustituidas: lo que importa es el etiquetado y
 * el estado que llegan al Switch, no el look del componente.
 */
mock.module("@/components/ui/card", () => ({
	Card: ({ children }: { children?: ReactNode }) =>
		createElement("section", null, children),
	CardContent: ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children),
}));
mock.module("@/components/ui/switch", () => ({
	Switch: ({
		accessibilityLabel,
		checked,
		disabled,
	}: {
		accessibilityLabel?: string;
		checked?: boolean;
		disabled?: boolean;
	}) =>
		createElement("input", {
			type: "checkbox",
			"aria-label": accessibilityLabel,
			checked,
			disabled,
			readOnly: true,
		}),
}));
mock.module("@/src/core/ui", () => ({
	AppText: ({ children }: { children?: ReactNode }) =>
		createElement("span", null, children),
}));

const { MarketingConsentRow } = await import("./MarketingConsentRow");

test("muestra el estado de baja y un interruptor etiquetado", () => {
	const html = renderToStaticMarkup(
		createElement(MarketingConsentRow, {
			subscribed: false,
			unsubscribedAt: "2026-11-24T10:00:00.000Z",
			saving: false,
			onToggle: () => undefined,
		}),
	);

	expect(html).toContain('aria-label="Novedades y anuncios"');
	expect(html).toContain("2026-11-24");
});

test("deshabilita el interruptor mientras se guarda la revocación", () => {
	const html = renderToStaticMarkup(
		createElement(MarketingConsentRow, {
			subscribed: true,
			unsubscribedAt: null,
			saving: true,
			onToggle: () => undefined,
		}),
	);

	expect(html).toContain("disabled");
	expect(html).not.toContain("2026-11-24");
});
