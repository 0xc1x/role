import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { toast } from "sonner-native";

import { Button } from "@/components/ui/button";
import { strings } from "@/src/core/i18n/strings";
import { useAuthStore } from "@/src/features/auth/store";
import { profileRepository } from "@/src/features/profile/data/repository";
import { AppText, Screen, ScreenHeader, SectionTitle } from "@/src/core/ui";

/**
 * Portabilidad (LOPDP art. 17): la copia se muestra como JSON — formato
 * estructurado, de uso común e interoperable— y se puede copiar al portapapeles
 * para guardarla o entregarla a otro responsable.
 */
export default function ExportDataScreen() {
	const userId = useAuthStore((state) => state.profile?.id ?? "");
	const [json, setJson] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	const exportData = async () => {
		setBusy(true);
		try {
			const payload = await profileRepository.exportMyData(userId);
			setJson(JSON.stringify(payload, null, 2));
		} catch {
			toast.error(strings.common.error);
		} finally {
			setBusy(false);
		}
	};

	const copy = async () => {
		if (!json) return;
		await Clipboard.setStringAsync(json);
		toast.success(strings.settings.exportMyDataCopied);
	};

	return (
		<Screen scroll>
			<ScreenHeader
				title={strings.settings.exportMyData}
				fallback="/profile/settings"
			/>
			<SectionTitle>{strings.settings.exportMyData}</SectionTitle>
			<AppText variant="bodySmall">{strings.settings.exportMyDataHint}</AppText>
			<Button disabled={busy || !userId} onPress={() => void exportData()}>
				{json ? strings.settings.exportMyDataAgain : strings.settings.exportMyDataAction}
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
