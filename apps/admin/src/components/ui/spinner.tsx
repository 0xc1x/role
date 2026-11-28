import { cn } from "@/lib/utils";

/**
 * Arco real SVG: el trazo con `strokeDasharray` tiene extremos redondeados y
 * no depende de un gradiente cónico enmascarado, que en pantallas de alta
 * densidad se lee como un anillo que vibra. El `viewBox` mantiene el mismo
 * tamaño visual que el anterior `size-4`.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
	return (
		<svg
			data-slot="spinner"
			role="status"
			aria-label="Loading"
			viewBox="0 0 24 24"
			fill="none"
			className={cn("size-4 shrink-0 animate-spin", className)}
			{...props}
		>
			<circle
				cx="12"
				cy="12"
				r="9"
				stroke="currentColor"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeDasharray="42 15"
			/>
		</svg>
	);
}

export { Spinner };
