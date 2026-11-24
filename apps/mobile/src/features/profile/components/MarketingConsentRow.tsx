import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { strings } from "@/src/core/i18n/strings";
import { spacing } from "@/src/core/theme/spacing";
import { AppText } from "@/src/core/ui";

/**
 * La revocación de marketing se ejerce aquí, con el mismo gesto con el que se
 * dio el consentimiento (LOPDP art. 8). La fecha de baja se muestra porque es
 * la prueba de cuándo se ejercitó el derecho, no un adorno del estado.
 */
export interface MarketingConsentRowProps {
	subscribed: boolean;
	unsubscribedAt: string | null;
	saving: boolean;
	onToggle: (subscribed: boolean) => void;
}

export function MarketingConsentRow({
	subscribed,
	unsubscribedAt,
	saving,
	onToggle,
}: MarketingConsentRowProps) {
	return (
		<Card>
			<CardContent
				style={{
					flexDirection: "row",
					alignItems: "center",
					gap: spacing.md,
				}}
			>
				<AppText variant="bodySmall" style={{ flex: 1 }}>
					{strings.settings.marketingHint}
				</AppText>
				<Switch
					checked={subscribed}
					disabled={saving}
					onCheckedChange={onToggle}
					accessibilityLabel={strings.settings.marketingLabel}
				/>
			</CardContent>
			{unsubscribedAt ? (
				<AppText variant="bodySmall">
					{strings.settings.marketingUnsubscribedAt.replace(
						"{date}",
						unsubscribedAt.slice(0, 10),
					)}
				</AppText>
			) : null}
		</Card>
	);
}
