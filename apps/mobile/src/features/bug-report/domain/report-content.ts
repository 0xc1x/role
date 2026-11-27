import { strings } from "@/src/core/i18n/strings";

/**
 * Un reporte de contenido entra por el mismo buzón que un reporte de error:
 * el operador ya tiene el canal, la moderación y el registro. El resumen
 * nombra el contenido señalado para que la cola se pueda triar sin abrir
 * primero el mensaje completo.
 */
export function reportSummaryForReview(reviewId: string): string {
	return strings.bugReport.reportedContentSummary.replace(
		"{id}",
		reviewId.length > 0 ? reviewId : "(sin identificador)",
	);
}
