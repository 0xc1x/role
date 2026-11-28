import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// The legal copy is plain data in lib/legal, so this spec needs no router,
// component or module mocks. It used to import it from the route files, which
// meant mocking createFileRoute, the navbar, the footer and the hero just to
// read a string array.
import { PRIVACY_SECTIONS } from "../legal/privacy-content";
import { TERMS_SECTIONS } from "../legal/terms-content";

const helpSource = readFileSync(
	new URL("../../routes/help-center.tsx", import.meta.url),
	"utf8",
);
const deletionRouteSource = readFileSync(
	new URL("../../routes/account-deletion.tsx", import.meta.url),
	"utf8",
);
const privacyRouteSource = readFileSync(
	new URL("../../routes/privacy.tsx", import.meta.url),
	"utf8",
);
const termsRouteSource = readFileSync(
	new URL("../../routes/terms.tsx", import.meta.url),
	"utf8",
);

describe("legal copy accuracy", () => {
	test("does not publish fabricated legal identifiers or account actions", () => {
		const privacyCopy = PRIVACY_SECTIONS.map((section) => section.body).join(
			" ",
		);
		const termsCopy = TERMS_SECTIONS.map((section) => section.body).join(" ");

		expect(privacyCopy).not.toContain("1799999999001");
		expect(termsCopy).not.toContain("1799999999001");
		expect(privacyCopy).not.toContain("+52");
		expect(privacyCopy).toContain("{controllerIdentity}");
		expect(termsCopy).toContain("{controllerIdentity}");
	});

	test("publishes the ARCO deadlines and the real self-service actions", () => {
		const privacyCopy = PRIVACY_SECTIONS.map((section) => section.body).join(
			" ",
		);

		expect(privacyCopy).toContain("exportar tus datos");
		expect(privacyCopy).toContain("baja de tu cuenta");
		expect(privacyCopy).toContain("arts. 13–16");
		expect(privacyCopy).toContain("art. 62");
		expect(privacyCopy).not.toContain("Art. 26 Reglamento");
		expect(privacyCopy).not.toContain("interés legítimo");
		expect(helpSource).toContain("exportar tus datos");
	});

	test("describes the retention that is actually applied", () => {
		const retention = PRIVACY_SECTIONS.find(
			(section) => section.title === "Conservación",
		)?.body;

		expect(retention).toContain("anonimizan");
		expect(retention).toContain("device tokens");
	});

	test("falls back to the registered controller when config is unavailable", () => {
		for (const source of [privacyRouteSource, termsRouteSource]) {
			expect(source).toContain("FUDI S.A.S.");
			expect(source).toContain("2390654221001");
			expect(source).not.toContain("pendiente de publicación");
		}
	});

	test("publishes the UGC zero-tolerance rule and the public deletion URL", () => {
		const termsCopy = TERMS_SECTIONS.map((section) => section.body).join(" ");
		expect(termsCopy).toContain("tolerancia cero");
		expect(termsCopy).toContain("reportar");
		expect(termsCopy).not.toContain("bloqueamos al autor");
		expect(deletionRouteSource).toContain("createFileRoute(\"/account-deletion\")");
		expect(deletionRouteSource).toContain("mailto:");
		expect(deletionRouteSource).toContain("10 días");
		expect(deletionRouteSource).not.toContain("15 días");
	});

	test("does not claim transfer safeguards that are not evidenced", () => {
		const transfers = PRIVACY_SECTIONS.find(
			(section) => section.title === "Destinatarios y transferencias",
		)?.body;

		expect(transfers).not.toContain("DPAs vigentes");
		expect(transfers).toContain("{contactEmail}");
	});

	test("describes the actual accept/reject consent behavior", () => {
		const cookieCopy = PRIVACY_SECTIONS.find(
			(section) => section.title === "Cookies",
		)?.body;

		expect(cookieCopy).toContain("aceptar o rechazar");
		expect(cookieCopy).toContain("solo después de aceptar");
	});
});
