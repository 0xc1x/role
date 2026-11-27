import { beforeEach, describe, expect, jest, mock, test } from "bun:test";

const alertMock = jest.fn();
mock.module("react-native", () => ({ Alert: { alert: alertMock } }));

const getPermissions = jest.fn(async () => ({ status: "undetermined" }));
const requestPermissions = jest.fn(async () => ({ status: "granted" }));
mock.module("expo-location", () => ({
	getForegroundPermissionsAsync: getPermissions,
	requestForegroundPermissionsAsync: requestPermissions,
}));

const { ensureForegroundLocation } = await import("./location-permission");

describe("permiso de ubicación en el mapa", () => {
	beforeEach(() => {
		alertMock.mockClear();
		getPermissions.mockClear();
		requestPermissions.mockClear();
		getPermissions.mockResolvedValue({ status: "undetermined" });
		requestPermissions.mockResolvedValue({ status: "granted" });
	});

	test("no vuelve a preguntar si ya está concedido", async () => {
		getPermissions.mockResolvedValue({ status: "granted" });

		expect(await ensureForegroundLocation()).toBe(true);
		expect(alertMock).not.toHaveBeenCalled();
		expect(requestPermissions).not.toHaveBeenCalled();
	});

	test("explica antes de pedir y pide solo si la persona continúa", async () => {
		const promise = ensureForegroundLocation();
		await Promise.resolve();
		const buttons = alertMock.mock.calls[0]?.[2] as Array<{
			text: string;
			onPress?: () => void;
		}>;

		expect(alertMock).toHaveBeenCalledTimes(1);
		expect(buttons[0]?.text).toBe("Ahora no");
		buttons[1]?.onPress?.();

		expect(await promise).toBe(true);
		expect(requestPermissions).toHaveBeenCalledTimes(1);
	});

	test("si rechaza el aviso no se lanza el diálogo del sistema", async () => {
		const promise = ensureForegroundLocation();
		await Promise.resolve();
		const buttons = alertMock.mock.calls[0]?.[2] as Array<{
			onPress?: () => void;
		}>;
		buttons[0]?.onPress?.();

		expect(await promise).toBe(false);
		expect(requestPermissions).not.toHaveBeenCalled();
	});
});
