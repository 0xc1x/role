import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { strings } from "@/src/core/i18n/strings";
import { AppText } from "@/src/core/ui";

/**
 * Portabilidad (LOPDP art. 17): la persona pide su copia con el mismo gesto
 * con el que gestiona el resto de sus datos.
 */
export function ExportDataCard({ onExport }: { onExport: () => void }) {
	return (
		<Card>
			<CardContent>
				<AppText variant="bodySmall">{strings.settings.exportMyDataHint}</AppText>
				<Button
					onPress={onExport}
					accessibilityLabel={strings.settings.exportMyData}
				>
					{strings.settings.exportMyData}
				</Button>
			</CardContent>
		</Card>
	);
}
