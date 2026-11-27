import { describe, expect, test } from "bun:test";

import { reportSummaryForReview } from "./report-content";

describe("reporte de contenido", () => {
	test("identifica la reseña reportada en el resumen del buzón", () => {
		expect(reportSummaryForReview("review-42")).toContain("review-42");
		expect(reportSummaryForReview("review-42")).toContain("Contenido reportado");
	});

	test("no deja un id vacío en el resumen", () => {
		expect(reportSummaryForReview("")).not.toContain("undefined");
	});
});
