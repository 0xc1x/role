import {
	type BusinessDto,
	type BusinessVerificationStatus,
	ListBusinessesQuerySchema,
} from "@0xc1x/role-commons";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { DataTable } from "@/components/data-table/data-table";
import { ExportCsvButton } from "@/components/data-table/export-csv-button";
import { Button } from "@/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessesList } from "@/features/businesses";
import { businessesApi } from "@/features/businesses/api/businesses.api";
import { BusinessesBulkActions } from "@/features/businesses/components/businesses-bulk-actions";
import {
	businessesCsvColumns,
	columns,
} from "@/features/businesses/tables/businesses.columns";
import { fetchAllPages } from "@/lib/api/fetch-all-pages";
import { formatApiError } from "@/lib/api/notify";

// Igual que ListBusinessesQuerySchema pero con el page size de las tablas (10).
const schema = ListBusinessesQuerySchema.extend({
	limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const Route = createFileRoute("/_layout/negocios")({
	validateSearch: (raw) => schema.parse(raw),
	component: RouteComponent,
});

function RouteComponent() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const { data, isLoading, isError, error, refetch } =
		useBusinessesList(search);
	const [searchInput, setSearchInput] = useState(search.search ?? "");
	// La selección la publica la tabla; el botón de CSV decide con ella si
	// exporta las filas marcadas o el filtro completo.
	const [selectedRows, setSelectedRows] = useState<BusinessDto[]>([]);

	useEffect(() => setSearchInput(search.search ?? ""), [search.search]);
	useEffect(() => {
		const t = setTimeout(() => {
			if (searchInput !== (search.search ?? "")) {
				navigate({
					search: { ...search, search: searchInput || undefined, page: 1 },
				});
			}
		}, 300);
		return () => clearTimeout(t);
	}, [searchInput, search.search, search, navigate]);

	if (isLoading) {
		return (
			<div className="px-6 py-4 space-y-4">
				<Skeleton className="h-8 w-48" />
				{[1, 2, 3, 4, 5].map((n) => (
					<Skeleton key={n} className="h-12 w-full" />
				))}
			</div>
		);
	}
	if (isError) {
		return (
			<div className="px-6 py-4">
				<p className="text-destructive">{formatApiError(error, "Error")}</p>
				{/* `navigate` con el mismo search lo deduplica y la query errored
				    queda bajo la misma key: el botón de recuperación no hacía nada. */}
				<Button variant="outline" onClick={() => void refetch()}>
					Reintentar
				</Button>
			</div>
		);
	}
	const rows = data?.data ?? [];
	const meta = data?.meta;
	return (
		<div className="px-6 py-4">
			<div className="flex items-center justify-between gap-4">
				<h1 className="font-bold text-xl">Negocios</h1>
				<div className="flex items-center gap-2">
					<ExportCsvButton
						fileName="negocios"
						columns={businessesCsvColumns}
						total={meta?.total ?? 0}
						selectedRows={selectedRows}
						loadRows={() => fetchAllPages(businessesApi.list, search)}
					/>
					<Select
						value={search.verification_status ?? "all"}
						onValueChange={(v) =>
							navigate({
								search: {
									...search,
									verification_status:
										v === "all" ? undefined : (v as BusinessVerificationStatus),
									page: 1,
								},
							})
						}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Estado" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">Todos</SelectItem>
							<SelectItem value="pending">Pendiente</SelectItem>
							<SelectItem value="approved">Aprobado</SelectItem>
							<SelectItem value="rejected">Rechazado</SelectItem>
						</SelectContent>
					</Select>
					<InputGroup className="max-w-sm">
						<InputGroupAddon align="inline-start">
							<Search className="size-4 text-muted-foreground" />
						</InputGroupAddon>
						<InputGroupInput
							placeholder="Buscar negocios..."
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
						/>
					</InputGroup>
				</div>
			</div>
			<div className="mt-4">
				<DataTable
					columns={columns}
					data={rows}
					meta={meta}
					onPageChange={(page) => navigate({ search: { ...search, page } })}
					onLimitChange={(limit) =>
						navigate({ search: { ...search, page: 1, limit } })
					}
					selection={{
						getRowId: (business) => business.id,
						onSelectionChange: setSelectedRows,
						// Aprobar o rechazar solo tiene sentido sobre lo que está
						// pendiente: un negocio ya aprobado no espera una acción y un
						// recházado tampoco. La casilla de "todas" respeta esto, así
						// que "marcar todo" nunca arrastra filas fuera de la cola.
						enableRowSelection: (row) =>
							row.original.verification_status === "pending",
						toolbar: ({ selectedRows, clear }) => (
							<BusinessesBulkActions
								selectedRows={selectedRows}
								onClear={clear}
							/>
						),
					}}
				/>
			</div>
		</div>
	);
}
