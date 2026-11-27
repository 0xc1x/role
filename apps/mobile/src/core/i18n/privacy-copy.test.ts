import { describe, expect, test } from "bun:test";

import { strings } from "@/src/core/i18n/strings";

/**
 * El copy legal es dato, no UI: estos tests lo leen directamente para que una
 * corrección en landing no se pierda en el catálogo de la app (y viceversa).
 * Las dos superficies publican el mismo aviso y deben decir lo mismo.
 */
function section(title: string): string {
	return (
		strings.privacyScreen.sections.find((item) => item.title === title)
			?.content ?? ""
	);
}

describe("copy legal de privacidad en móvil", () => {
	test("cita los artículos que realmente fijan los plazos ARCO", () => {
		const rights = section("8. Tus derechos");

		expect(rights).toContain("arts. 13–16");
		expect(rights).toContain("art. 62");
		expect(rights).not.toContain("Art. 26 Reglamento");
		expect(rights).toContain("exportar tus datos");
		expect(rights).toContain("baja de tu cuenta");
	});

	test("no invoca interés legítimo sin evaluación aprobada", () => {
		const legalBasis = section("5. Base legal");
		expect(legalBasis).not.toContain("interés legítimo");
		expect(legalBasis).toContain("art. 37");
	});

	test("anuncia 5 días a la SPDP y 3 al titular ante una brecha", () => {
		const security = section("9. Seguridad");

		expect(security).toContain("5 días");
		expect(security).toContain("3 días");
		expect(security).not.toContain("a ti en 2 días");
	});

	test("no promete un panel de categorías que no existe", () => {
		const cookies = section("10. Cookies");

		expect(cookies).not.toContain("configurar por categoría");
		expect(cookies).toContain("no hay panel");
	});

	test("describe la retención realmente aplicada", () => {
		const retention = section("6. Conservación");

		expect(retention).toContain("anonimizan");
		expect(retention).toContain("device tokens");
	});
});
