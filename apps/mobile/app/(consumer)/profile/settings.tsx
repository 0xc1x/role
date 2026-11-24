import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Moon, Smartphone, Sun, type LucideIcon } from "lucide-react-native";
import Slider from "@react-native-community/slider";
import { toast } from "sonner-native";

import { supabase } from "@/src/core/supabase/client";

import { strings } from "@/src/core/i18n/strings";
import {
	AppText,
	Screen,
	ScreenHeader,
	SectionTitle,
	ThemeOptionCard,
} from "@/src/core/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/src/features/auth/store";
import { authRepository } from "@/src/features/auth/data/repository";
import { useTheme, type ThemeMode } from "@/src/core/theme";
import {
	useMarketingPreferences,
	usePreferences,
	useUpdateMarketingPreferences,
	useUpdatePreferences,
} from "@/src/features/profile/hooks";
import { MarketingConsentRow } from "@/src/features/profile/components/MarketingConsentRow";
import { DeleteAccountCard } from "@/src/features/profile/components/DeleteAccountCard";
import { ExportDataCard } from "@/src/features/profile/components/ExportDataCard";
import { spacing, radii } from "@/src/core/theme/spacing";
import { withAlpha } from "@/src/core/theme/alpha";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

const MODES: Array<{ key: ThemeMode; label: string; icon: LucideIcon }> = [
	{ key: "light", label: strings.settings.light, icon: Sun },
	{ key: "dark", label: strings.settings.dark, icon: Moon },
	{ key: "system", label: strings.settings.system, icon: Smartphone },
];

function SectionLabel({ children }: { children: string }) {
	const { colors } = useTheme();
	return (
		<View style={styles.sectionLabelRow}>
			<AppText
				variant="bodyMedium"
				weight="semiBold"
				style={{ color: colors.foreground }}
			>
				{children}
			</AppText>
		</View>
	);
}

export default function SettingsScreen() {
	const { mode, setMode, colors } = useTheme();
	const { profile, status, initialized } = useAuthStore();
	const userId = profile?.id ?? "";
	const { data: prefs, isLoading: prefsLoading } = usePreferences(userId);
	const updatePrefs = useUpdatePreferences(userId);
	const { data: marketingPrefs } = useMarketingPreferences(userId);
	const updateMarketing = useUpdateMarketingPreferences(userId);
	const [radius, setRadius] = useState(5);
	const [analyticsConsent, setAnalyticsConsentState] = useState(false);
	const [analyticsSaving, setAnalyticsSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);

	// Sync radius from persisted preferences.
	useEffect(() => {
		setRadius(prefs?.notification_radius_km ?? 5);
	}, [prefs?.notification_radius_km]);

	useEffect(() => {
		if (!userId) return;
		void authRepository
			.fetchAnalyticsConsent(userId)
			.then(setAnalyticsConsentState)
			.catch(() => {
				setAnalyticsConsentState(profile?.analyticsConsentGranted === true);
			});
	}, [profile?.analyticsConsentGranted, userId]);

	const toggleAnalyticsConsent = async (granted: boolean) => {
		const previous = analyticsConsent;
		setAnalyticsConsentState(granted);
		setAnalyticsSaving(true);
		try {
			await authRepository.setAnalyticsConsent(userId, granted);
			useAuthStore.setState((state) =>
				state.profile
					? { profile: { ...state.profile, analyticsConsentGranted: granted } }
					: state,
			);
		} catch {
			setAnalyticsConsentState(previous);
		} finally {
			setAnalyticsSaving(false);
		}
	};

	const deleteAccount = async () => {
		setDeleting(true);
		try {
			await authRepository.deleteAccount();
			await supabase.auth.signOut();
			useAuthStore.getState().clear();
			toast.success(strings.settings.deleteAccountSuccess);
			router.replace("/login");
		} catch {
			toast.error(strings.common.error);
		} finally {
			setDeleting(false);
		}
	};

	// Redirect guests to login
	useEffect(() => {
		if (initialized && status === "guest") {
			router.replace("/login");
		}
	}, [status, initialized]);

	if (!initialized || status === "guest") return null;

	const persistRadius = (value: number) => {
		updatePrefs.mutate({ notification_radius_km: value });
	};

	return (
		<Screen scroll>
			<View style={styles.container}>
				<ScreenHeader
					title={strings.settings.title}
					fallback="/(consumer)/profile"
				/>

				<SectionTitle>{strings.settings.appearance}</SectionTitle>
				<View style={styles.themeRow}>
					{MODES.map((m) => (
						<ThemeOptionCard
							key={m.key}
							label={m.label}
							icon={m.icon}
							isSelected={mode === m.key}
							onPress={() => setMode(m.key)}
						/>
					))}
				</View>

				<SectionTitle>{strings.settings.searchRadius}</SectionTitle>
				{prefsLoading ? (
					<Skeleton style={{ height: 148, borderRadius: radii.lg }} />
				) : (
					<Card>
						<CardHeader style={styles.radiusHeader}>
							<SectionLabel>{strings.settings.maxDistance}</SectionLabel>
							<View
								style={[
									styles.radiusPill,
									{ backgroundColor: withAlpha(colors.primary, 0.078) },
								]}
							>
								<AppText
									variant="labelSmall"
									weight="bold"
									style={{ color: colors.primary }}
								>
									{radius} {strings.settings.km}
								</AppText>
							</View>
						</CardHeader>
						<CardContent>
							<Slider
								value={radius}
								minimumValue={1}
								maximumValue={50}
								step={1}
								minimumTrackTintColor={colors.primary}
								maximumTrackTintColor={colors.muted}
								thumbTintColor={colors.primary}
								onValueChange={setRadius}
								onSlidingComplete={persistRadius}
							/>
						</CardContent>
						<CardFooter>
							<AppText
								variant="bodySmall"
								style={{ color: colors.mutedForeground, lineHeight: 18 }}
							>
								{strings.settings.searchRadiusHint}
							</AppText>
						</CardFooter>
					</Card>
				)}

				<SectionTitle>{strings.settings.analytics}</SectionTitle>
				<Card>
					<CardContent style={styles.analyticsRow}>
						<AppText variant="bodyMedium" style={{ flex: 1 }}>
							{strings.auth.consentAnalytics}
						</AppText>
						<Switch
							checked={analyticsConsent}
							disabled={analyticsSaving}
							onCheckedChange={(value) => void toggleAnalyticsConsent(value)}
							accessibilityLabel={strings.auth.consentAnalytics}
						/>
					</CardContent>
				</Card>

				<SectionTitle>{strings.settings.marketingLabel}</SectionTitle>
				<MarketingConsentRow
					subscribed={marketingPrefs?.is_subscribed ?? true}
					unsubscribedAt={marketingPrefs?.unsubscribed_at ?? null}
					saving={updateMarketing.isPending}
					onToggle={(value) =>
						updateMarketing.mutate(value, {
							onError: () => toast.error(strings.common.error),
						})
					}
				/>

				<SectionTitle>{strings.settings.exportMyData}</SectionTitle>
				<ExportDataCard
					busy={false}
					onExport={() => router.push("/profile/export-data")}
				/>

				<SectionTitle>{strings.settings.about}</SectionTitle>
				<DeleteAccountCard busy={deleting} onConfirm={deleteAccount} />
			</View>
		</Screen>
	);
}

const styles = StyleSheet.create({
	container: { padding: spacing.xl, gap: spacing.lg },
	analyticsRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
	themeRow: { flexDirection: "row", gap: spacing.sm },
	radiusHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	radiusPill: {
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: radii.sm,
	},
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
		paddingVertical: spacing.sm,
	},
	sectionLabelRow: {},
});
