import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { strings } from "@/src/core/i18n/strings";
import { AppText } from "@/src/core/ui";
import { Alert } from "react-native";

/**
 * La baja es una operación irreversible: se pide confirmación explícita y se
 * ejecuta solo desde el botón destructivo. El API decide entre suprimir y
 * anonimizar según las guardas de órdenes, reseñas y negocios ajenos.
 */
export interface DeleteAccountCardProps {
	busy: boolean;
	onConfirm: () => Promise<void>;
}

export function DeleteAccountCard({ busy, onConfirm }: DeleteAccountCardProps) {
	function askConfirmation(): void {
		Alert.alert(
			strings.settings.deleteAccountTitle,
			strings.settings.deleteAccountMessage,
			[
				{ text: strings.settings.deleteAccountCancel, style: "cancel" },
				{
					text: strings.settings.deleteAccountConfirm,
					style: "destructive",
					onPress: () => void onConfirm(),
				},
			],
		);
	}

	return (
		<Card>
			<CardContent>
				<AppText variant="bodySmall">
					{strings.settings.deleteAccountHint}
				</AppText>
				<Button
					variant="destructive"
					disabled={busy}
					onPress={askConfirmation}
					accessibilityLabel={strings.settings.deleteAccount}
				>
					{strings.settings.deleteAccount}
				</Button>
			</CardContent>
		</Card>
	);
}
