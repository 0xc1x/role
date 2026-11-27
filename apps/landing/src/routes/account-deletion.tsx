import { createFileRoute } from "@tanstack/react-router";

import { Footer } from "@/components/footer";
import { LegalHero } from "@/components/legal-hero";
import { Navbar } from "@/components/navbar";
import { pageHead } from "@/lib/seo";
import { useConfig } from "@/lib/use-config";
import { useRevealOnScroll } from "@/lib/use-reveal-on-scroll";

export const Route = createFileRoute("/account-deletion")({
	head: () =>
		pageHead(
			"/account-deletion",
			"Baja de cuenta | Rolé",
			"Cómo solicitar la eliminación de tu cuenta y de tus datos personales en Rolé.",
		),
	component: AccountDeletionPage,
});

/**
 * URL pública de eliminación exigida por Google Play para apps que permiten
 * crear cuenta. La baja principal se hace dentro de la app (Ajustes → Eliminar
 * mi cuenta); esta página documenta esa ruta y ofrece el canal de respaldo.
 */
function AccountDeletionPage() {
	useRevealOnScroll();
	const email = useConfig("privacy.contact_email", "privacidad@role.ec");

	return (
		<div className="min-h-screen">
			<Navbar />
			<main id="main" className="mx-auto max-w-3xl px-6 pb-24">
				<LegalHero
					eyebrow="Legal · Privacidad"
					titlePrefix="Baja de"
					titleAccent="cuenta"
					description="Elimina tu cuenta y tus datos personales."
					updatedDate={null}
				/>
				<section className="prose-sm space-y-6 text-[15px] leading-relaxed text-role-muted-foreground">
					<h2 className="font-heading text-xl font-bold text-role-foreground">
						Desde la app
					</h2>
					<p>
						Abre Rolé, entra a tu perfil, pulsa Ajustes y elige «Eliminar mi
						cuenta». La app te pedirá confirmación y borrará o anonimizará tus
						datos de inmediato, salvo la información que debemos conservar por
						obligaciones contables, que queda anonimizada.
					</p>
					<h2 className="font-heading text-xl font-bold text-role-foreground">
						Por correo
					</h2>
					<p>
						Si no puedes completar el paso anterior, escribe a{" "}
						<a
							className="font-semibold text-role-primary underline"
							href={`mailto:${email}?subject=${encodeURIComponent("Solicitud de baja de cuenta")}`}
						>
							{email}
						</a>{" "}
						con el correo de tu cuenta y la frase «Solicitud de baja de cuenta».
						Respondemos en un máximo de 10 días cuando la solicitud se hace
						directamente al responsable (art. 62 de la LOPDP ecuatoriana).
					</p>
				</section>
			</main>
			<Footer />
		</div>
	);
}
