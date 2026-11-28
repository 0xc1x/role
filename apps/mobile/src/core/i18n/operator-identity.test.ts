import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { getConfigValue } from "@0xc1x/role-commons";

import { strings } from "@/src/core/i18n/strings";
import { buildControllerIdentity } from "./operator-identity";

describe("operator identity from app_config", () => {
	test("terms template uses placeholder, no hardcoded RUC", () => {
		expect(strings.termsScreen.sections[0].content).toContain(
			"{controllerIdentity}",
		);
		expect(strings.termsScreen.sections[0].content).not.toContain(
			"1799999999001",
		);
	});

	test("privacy template uses placeholder, no hardcoded RUC", () => {
		expect(strings.privacyScreen.sections[0].content).toContain(
			"{controllerIdentity}",
		);
		expect(strings.privacyScreen.sections[0].content).not.toContain(
			"1799999999001",
		);
	});

	test("support phone fallback is the operator phone", () => {
		expect(strings.helpCenter.supportPhone).toBe("+593 98 897 3278");
	});

	test("fallback never blocks without config data", () => {
		// Sin datos de config (offline / is_public=false) devuelve el fallback.
		expect(getConfigValue(undefined, "legal.ruc", "")).toBe("");
		expect(getConfigValue(undefined, "support.phone", "+593 98 897 3278")).toBe(
			"+593 98 897 3278",
		);
	});

	test("los fallbacks de términos y privacidad son la identidad real", () => {
		// Sin red no puede haber un responsable distinto del publicado: los
		// placeholders desaparecieron con la migración 20261128070610.
		for (const sheet of [
			"privacy.tsx",
			"terms.tsx",
		]) {
			const source = readFileSync(
				new URL(`../../../app/(consumer)/profile/${sheet}`, import.meta.url),
				"utf8",
			);
			expect(source).toContain("FUDI S.A.S.");
			expect(source).toContain("2390654221001");
			expect(source).not.toContain("pendiente de publicación");
		}
	});

	test("empty ruc hides the RUC fragment", () => {
		const identity = buildControllerIdentity({
			companyName: "FUDI S.A.S.",
			ruc: "",
			address: "Santo Domingo de los Colorados, Ecuador",
			controllerIdentity: "FUDI S.A.S., Santo Domingo de los Colorados, Ecuador",
		});
		expect(identity).not.toContain("RUC ");
		expect(identity).toBe("FUDI S.A.S., Santo Domingo de los Colorados, Ecuador");
	});

	test("published ruc composes the full identity", () => {
		const identity = buildControllerIdentity({
			companyName: "FUDI S.A.S.",
			ruc: "2390654221001",
			address: "Santo Domingo de los Colorados, Ecuador",
			controllerIdentity: "operador de Rolé",
		});
		expect(identity).toBe(
			"FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados, Ecuador",
		);
	});
});
