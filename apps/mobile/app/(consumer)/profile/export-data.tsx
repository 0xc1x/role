import * as Clipboard from "expo-clipboard";
import { toast } from "sonner-native";

import { Button } from "@/components/ui/button";
import { strings } from "@/src/core/i18n/strings";
import { useAuthStore } from "@/src/features/auth/store";
import { useExportMyData } from "@/src/features/profile/hooks";
import { AppText, Screen, ScreenHeader, SectionTitle } from "@/src/core/ui";

/**
 * Portabilidad (LOPDP art. 17): la copia se muestra como JSON — formato
 * estructurado, de uso común e interoperable— y se puede copiar al portapapeles
 * para guardarla o entregarla a otro responsable. El estado de la exportación
 * vive en el hook, no en la pantalla (AGENTS.md: capa de hooks).
 */
export default function ExportDataScreen() {
	const userId = useAuthStore((state) => state.profile?.id ?? "");
	const { json, busy, exportData } = useExportMyData(userId);

	const copy = async () => {
		if (!json) return;
		try {
			await Clipboard.setStringAsync(json);
			toast.success(strings.settings.exportMyDataCopied);
		} catch {
			toast.error(strings.common.error);
		}
	};

	return (
		<Screen scroll>
			<ScreenHeader
				title={strings.settings.exportMyData}
				fallback="/profile/settings"
			/>
			<SectionTitle>{strings.settings.exportMyData}</SectionTitle>
			<AppText variant="bodySmall">{strings.settings.exportMyDataHint}</AppText>
			<Button
				disabled={busy || !userId}
				onPress={() => void exportData()}
			>
				{json
					? strings.settings.exportMyDataAgain
					: strings.settings.exportMyDataAction}
			</Button>
			{json ? (
				<>
					<Button variant="outline" onPress={() => void copy()}>
						{strings.settings.exportMyDataCopy}
					</Button>
					<AppText variant="bodySmall">{json}</AppText>
				</>
			) : null}
		</Screen>
	);
}
