import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

/**
 * Config de publicación: estos valores fallan en el upload o en review, no en
 * TypeScript. El test los fija para que un cambio inocuo en app.json no los
 * borre sin que nadie lo note.
 */
const appJson = JSON.parse(
	readFileSync(new URL("../../../app.json", import.meta.url), "utf8"),
) as Record<string, any>;

const expo = appJson.expo;

describe("config de publicación", () => {
	test("declara el plugin de image-picker con un purpose string real", () => {
		const plugins = expo.plugins as Array<unknown>;
		const picker = plugins.find(
			(plugin) =>
				plugin === "expo-image-picker" ||
				(Array.isArray(plugin) && plugin[0] === "expo-image-picker"),
		) as [string, { photosPermission: string }] | undefined;

		expect(picker).toBeDefined();
		expect(picker?.[1].photosPermission).toContain("fotos");
	});

	test("declara los required reasons que traen los SDK instalados", () => {
		const accessed = expo.ios.privacyManifests.NSPrivacyAccessedAPITypes as Array<{
			NSPrivacyAccessedAPIType: string;
			NSPrivacyAccessedAPITypeReasons: string[];
		}>;
		const byType = new Map(
			accessed.map((item) => [
				item.NSPrivacyAccessedAPIType,
				item.NSPrivacyAccessedAPITypeReasons,
			]),
		);

		expect(byType.get("NSPrivacyAccessedAPICategoryFileTimestamp")).toContain(
			"C617.1",
		);
		expect(byType.get("NSPrivacyAccessedAPICategoryDiskSpace")).toContain(
			"E174.1",
		);
		expect(byType.get("NSPrivacyAccessedAPICategoryUserDefaults")).toEqual(
			expect.arrayContaining(["CA92.1", "1C8F.1"]),
		);
		expect(byType.get("NSPrivacyAccessedAPICategorySystemBootTime")).toContain(
			"35F9.1",
		);
		expect(expo.ios.privacyManifests.NSPrivacyTracking).toBe(false);
	});

	test("responde la pregunta de cifrado sin dejar el build en Missing Compliance", () => {
		expect(expo.ios.config.usesNonExemptEncryption).toBe(false);
	});

	test("declara App Links verificables para el retorno de OAuth", () => {
		expect(expo.ios.associatedDomains).toContain("applinks:role.ec");
		const filters = expo.android.intentFilters as Array<{
			autoVerify: boolean;
			data: { scheme: string; host: string };
		}>;
		expect(
			filters.some(
				(filter) =>
					filter.autoVerify &&
					filter.data.scheme === "https" &&
					filter.data.host === "role.ec",
			),
		).toBe(true);
	});
});
