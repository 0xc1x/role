import { expect, jest, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@/test-utils/dom";

type Row = { id: string; name: string };

const toCsv = jest.fn((rows: Row[]) => `csv:${rows.map((r) => r.name).join(",")}`);
mock.module("@/lib/csv", () => ({
	toCsv,
	csvFileName: (name: string) => name,
	downloadCsv: () => undefined,
}));
const success = jest.fn();
mock.module("sonner", () => ({ toast: { success, error: () => undefined } }));

const { ExportCsvButton } = await import("../export-csv-button");

test("exporta las filas marcadas sin recorrer el filtro completo", async () => {
	const loadRows = jest.fn(async () => [{ id: "all", name: "Completo" }]);
	render(
		<ExportCsvButton<Row>
			fileName="negocios"
			columns={[{ label: "Nombre", value: (row) => row.name }]}
			total={1}
			loadRows={loadRows}
			selectedRows={[{ id: "sel", name: "Marcado" }]}
		/>,
	);

	fireEvent.click(screen.getByRole("button"));
	await Promise.resolve();
	await Promise.resolve();

	expect(loadRows).not.toHaveBeenCalled();
	expect(toCsv.mock.calls.at(-1)?.[0]).toEqual([{ id: "sel", name: "Marcado" }]);
	expect(success).toHaveBeenCalledWith("Se exportaron 1 fila(s) a CSV");
});
