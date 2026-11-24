import { expect, jest, mock, test } from "bun:test";
import { createElement, type ReactNode } from "react";
// @ts-expect-error react-dom is installed without declarations in this workspace.
import { renderToStaticMarkup } from "react-dom/server";

const alertMock = jest.fn();
mock.module("react-native", () => ({
	Alert: { alert: alertMock },
	StyleSheet: { create: (styles: unknown) => styles },
}));

type CapturedButton = {
	onPress?: () => void;
	children?: ReactNode;
	disabled?: boolean;
};
const buttonProps: CapturedButton[] = [];
mock.module("@/components/ui/card", () => ({
	Card: ({ children }: { children?: ReactNode }) =>
		createElement("section", null, children),
	CardContent: ({ children }: { children?: ReactNode }) =>
		createElement("div", null, children),
}));
mock.module("@/components/ui/button", () => ({
	Button: (props: CapturedButton) => {
		buttonProps.push(props);
		return createElement("button", null, props.children);
	},
}));
mock.module("@/src/core/ui", () => ({
	AppText: ({ children }: { children?: ReactNode }) =>
		createElement("span", null, children),
}));

const { DeleteAccountCard } = await import("./DeleteAccountCard");

test("pide confirmación antes de borrar y solo confirma tras el aviso", async () => {
	let confirmed = 0;
	buttonProps.length = 0;
	alertMock.mockClear();

	renderToStaticMarkup(
		createElement(DeleteAccountCard, {
			busy: false,
			onConfirm: async () => {
				confirmed += 1;
			},
		}),
	);

	expect(buttonProps).toHaveLength(1);
	buttonProps[0]?.onPress?.();

	expect(alertMock).toHaveBeenCalledTimes(1);
	const [title, message, buttons] = alertMock.mock.calls[0] as [
		string,
		string,
		Array<{ text: string; style?: string; onPress?: () => void }>,
	];
	expect(title).toBe("¿Eliminar tu cuenta?");
	expect(message).toContain("No se puede deshacer");
	expect(buttons).toHaveLength(2);
	expect(buttons[1]?.style).toBe("destructive");

	await buttons[1]?.onPress?.();
	expect(confirmed).toBe(1);
});

test("el botón queda deshabilitado mientras se procesa la baja", () => {
	buttonProps.length = 0;
	renderToStaticMarkup(
		createElement(DeleteAccountCard, {
			busy: true,
			onConfirm: async () => undefined,
		}),
	);

	expect(buttonProps[0]?.disabled).toBe(true);
});
