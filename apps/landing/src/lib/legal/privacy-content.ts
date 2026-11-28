/**
 * Legal copy lives here, not in the route file.
 *
 * A route module that exports a component may only export components, or React
 * Fast Refresh has to full-reload the page instead of preserving state, which
 * shows up as a visible flash while editing the legal pages. Keeping the copy
 * as plain data in lib/ also lets the legal-copy spec import it without
 * pulling in the router, the navbar and the footer.
 *
 * {controllerIdentity} and {contactEmail} are tokens in the template, not
 * missing data: the routes replace them with the published `app_config` values
 * (migración 20261128070610). Keeping the tokens here means a legal name can
 * change without editing this copy by hand.
 */
export interface LegalSection {
	title: string;
	body: string;
}

export const PRIVACY_SECTIONS: LegalSection[] = [
	{
		title: "Responsable del tratamiento",
		body: "{controllerIdentity} es responsable del tratamiento de tus datos personales a través de la app móvil y la web. Contacto de privacidad: {contactEmail}.",
	},
	{
		title: "Normativa aplicable",
		body: "Tratamos tus datos conforme a la Ley Orgánica de Protección de Datos Personales (LOPDP, RO Suplemento 459 de 26 de mayo de 2021), su Reglamento y la Constitución del Ecuador (Art. 66.19). Esta política se interpreta bajo ley ecuatoriana.",
	},
	{
		title: "Datos que recopilamos",
		body: "En la web: IP anonimizada, tipo de navegador/SO, páginas vistas, duración, fecha/hora y referer. En la app: identificador de dispositivo para notificaciones y, solo si aceptas analítica, informes de errores. Voluntarios: nombre, correo, teléfono, ubicación aproximada, preferencias, datos de reserva (oferta, comercio, horario de recogida) y mensajes de contacto. No solicitamos datos sensibles salvo que tú los aportes.",
	},
	{
		title: "Finalidades",
		body: "Proveer y mantener el servicio; procesar reservas y coordinar recogidas; mostrarte ofertas cercanas; enviarte notificaciones transaccionales; mejorar la experiencia y obtener estadísticas agregadas; cumplir obligaciones legales y prevenir fraude.",
	},
	{
		title: "Base legal",
		body: "Ejecución del contrato (reserva), consentimiento (marketing/cookies no esenciales), cumplimiento legal y medidas de seguridad del servicio (LOPDP art. 37). Puedes retirar el consentimiento en cualquier momento sin afectar tratamientos previos.",
	},
	{
		title: "Conservación",
		body: "No guardamos logs de navegación propios: los registros de los proveedores siguen su política. Cuenta, perfil y preferencias: mientras mantengas la cuenta. Al darte de baja se suprimen o anonimizan de inmediato; reservas e importes se conservan anonimizados por obligaciones contables, con 24 meses como plazo máximo declarado. Los device tokens inactivos se limpian semanalmente. Mensajes de contacto: hasta revocar consentimiento.",
	},
	{
		title: "Destinatarios y transferencias",
		body: "Compartimos lo mínimo necesario con: comercios (para tu reserva), y encargados técnicos: Supabase (base de datos), Vercel (hosting), Sentry (observabilidad), Firebase/Google (push y mapas). Algunos servidores están en EE. UU./UE. Para conocer las garantías aplicables a esas transferencias, escribe a {contactEmail}.",
	},
	{
		title: "Tus derechos",
		body: "Acceso, rectificación, supresión, oposición, portabilidad, limitación y a no ser objeto de decisiones automatizadas. En Ajustes de la app puedes rectificar tus datos, revocar consentimientos, exportar tus datos en JSON y solicitar la baja de tu cuenta. Para cualquier otra solicitud escribe a {contactEmail} con cédula, derecho solicitado y medio de respuesta. Respondemos en máximo 15 días (LOPDP arts. 13–16) o 10 días si es petición directa (art. 62 LOPDP); puedes reclamar ante la SPDP si no estás conforme.",
	},
	{
		title: "Seguridad",
		body: "Usamos HTTPS, controles de acceso, RLS y políticas de datos para proteger la cuenta y las reservas. Ante una brecha con riesgo notificamos a la SPDP y a ARCOTEL en hasta 5 días y al titular en hasta 3 días. También podemos mejorar medidas técnicas y de seguridad conforme cambia el servicio.",
	},
	{
		title: "Cookies",
		body: "El sitio usa almacenamiento local para recordar tu elección del aviso de privacidad. Puedes aceptar o rechazar; las fuentes de Google se cargan solo después de aceptar. No hay un panel de configuración por categorías en esta versión.",
	},
	{
		title: "Cambios y contacto",
		body: "Podemos actualizar esta política; publicaremos la nueva versión aquí con fecha de vigencia. Contacto: {contactEmail}. Jurisdicción: tribunales de Quito, Ecuador.",
	},
];
