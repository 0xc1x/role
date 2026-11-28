import { strings } from "@/src/core/i18n/strings";
import { buildControllerIdentity } from "@/src/core/i18n/operator-identity";
import LegalScreen from "@/src/core/ui/LegalScreen";
import { useConfigValue } from "@/src/features/config";

export default function TermsScreen() {
	const controllerIdentity = useConfigValue(
		"legal.controller_identity",
		"FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados, Ecuador",
	);
	const companyName = useConfigValue("legal.company_name", "FUDI S.A.S.");
	const ruc = useConfigValue("legal.ruc", "2390654221001");
	const address = useConfigValue(
		"legal.address",
		"Santo Domingo de los Colorados, Ecuador",
	);
	const contactEmail = useConfigValue(
		"legal.contact_email",
		strings.termsScreen.contactEmail,
	);
	const identity = buildControllerIdentity({
		companyName,
		ruc,
		address,
		controllerIdentity,
	});
	const sections = strings.termsScreen.sections.map((section) => ({
		...section,
		content: section.content
			.replace("{controllerIdentity}", identity)
			.replace("{contactEmail}", contactEmail),
	}));

	return (
		<LegalScreen
			title={strings.termsScreen.title}
			updatedAt={strings.termsScreen.updatedAt}
			sections={sections}
		/>
	);
}
