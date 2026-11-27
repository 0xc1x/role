import * as Location from "expo-location";
import { Alert } from "react-native";

import { strings } from "@/src/core/i18n/strings";

/**
 * Explicación antes del diálogo del sistema (App Store 5.1.1(iv) y Play:
 * la app debe seguir funcionando si la persona rechaza el permiso).
 * El botón previo dice «Continuar», nunca «Permitir», y ofrece «Ahora no».
 */
export async function ensureForegroundLocation(): Promise<boolean> {
	const { status } = await Location.getForegroundPermissionsAsync();
	if (status === "granted") return true;

	const accepted = await new Promise<boolean>((resolve) => {
		Alert.alert(
			strings.explore.locationPermissionTitle,
			strings.explore.locationPermissionBody,
			[
				{
					text: strings.explore.locationPermissionCancel,
					style: "cancel",
					onPress: () => resolve(false),
				},
				{
					text: strings.explore.locationPermissionContinue,
					onPress: () => resolve(true),
				},
			],
		);
	});
	if (!accepted) return false;

	const requested = await Location.requestForegroundPermissionsAsync();
	return requested.status === "granted";
}
