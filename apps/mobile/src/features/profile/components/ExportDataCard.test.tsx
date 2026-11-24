import { expect, mock, test } from "bun:test";
import { createElement, type ReactNode } from "react";
// @ts-expect-error react-dom is installed without declarations in this workspace.
import { renderToStaticMarkup } from "react-dom/server";

type CapturedButton = {
	onPress?: () => void;
	children?: ReactNode;
	disabled?: boolean;
};
const buttons: CapturedButton[] = [];
mock.module("@/components/ui/button", () => ({
	Button: (props: CapturedButton) => {
		buttons.push(props);
		return createElement("button", null, props.children);
	},
}));
mock.module("@/components/ui/card", () => ({
	Card: ({ children }: { children?: ReactNode }) =>
		createElement("section", null, children),
	CardContent: ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children),
}));
mock.module("@/src/core/ui", () => ({
	AppText: ({ children }: { children?: ReactNode }) =>
		createElement("span", null, children),
}));

const { ExportDataCard } = await import("./ExportDataCard");

test("ofrece descargar los datos y deshabilita la acción mientras exporta", () => {
	let requested = 0;
	buttons.length = 0;

	const html = renderToStaticMarkup(
		createElement(ExportDataCard, {
			busy: true,
			onExport: () => {
				requested += 1;
			},
		}),
	);

	expect(html).toContain("Descargar mis datos");
	expect(buttons[0]?.disabled).toBe(true);
	buttons[0]?.onPress?.();
	expect(requested).toBe(1);
});
