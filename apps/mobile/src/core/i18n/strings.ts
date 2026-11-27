/**
 * Rolé app strings (es-ES).
 *
 * Single source of truth for user-facing copy. Screens never hardcode
 * text — they reference keys here. Ported from the Flutter app's inline
 * strings and centralized for consistency + future i18n.
 */
import {
	DISCOUNT_MAX_CLAIM,
	DISCOUNT_MIN_PERCENT,
	DISCOUNT_SAVINGS_CLAIM,
} from "@0xc1x/role-commons";

export const strings = {
	app: {
		name: "Rolé",
		tagline: "Comida deliciosa, precios increíbles",
		description:
			"Rescata comida de calidad de tus comercios favoritos a precio reducido. Ahorra dinero mientras ayudas al planeta.",
	},
	common: {
		loading: "Cargando…",
		error: "Algo salió mal",
		retry: "Reintentar",
		cancel: "Cancelar",
		save: "Guardar",
		delete: "Eliminar",
		confirm: "Confirmar",
		back: "Volver",
		next: "Siguiente",
		close: "Cerrar",
		empty: "Sin resultados",
		search: "Buscar",
		optional: "opcional",
		required: "obligatorio",
		yes: "Sí",
		no: "No",
		edit: "Editar",
		off: "Desactivado",
		on: "Activado",
		clear: "Limpiar",
		clearSearch: "Limpiar búsqueda",
		removeFilter: "Quitar filtro: {label}",
		loadingMore: "Cargando más…",
	},
	auth: {
		login: "Iniciar sesión",
		signup: "Registrarse",
		createAccount: "Crear cuenta",
		fullName: "Nombre completo",
		email: "Correo electrónico",
		password: "Contraseña",
		confirmPassword: "Confirmar contraseña",
		forgotPassword: "¿Olvidaste tu contraseña?",
		resetPassword: "Recuperar contraseña",
		updatePassword: "Actualizar contraseña",
		newPassword: "Nueva contraseña",
		businessAccount: "¿Quieres registrar tu negocio?",
		businessHere: "Regístrate aquí",
		consumerAccount: "¿Eres cliente?",
		consumerHere: "Crea tu cuenta aquí",
		loginSuccess: "Sesión iniciada",
		signupSuccess: "Cuenta creada",
		emailUnconfirmed: "Debes confirmar tu correo antes de iniciar sesión",
		emailAlreadyRegistered: "Ese correo ya está registrado",
		sessionExpired: "Tu sesión expiró. Inicia sesión de nuevo.",
		invalidCredentials: "Correo o contraseña inválidos",
		noUserOnLogin: "No se pudo iniciar sesión con esas credenciales",
		passwordResetSent: "Te enviamos un correo para recuperar tu contraseña",
		passwordUpdated: "Contraseña actualizada",
		resetLinkInvalid:
			'El enlace no es válido o expiró. Solicita uno nuevo desde "¿Olvidaste tu contraseña?".',
		// El piso real vive en `PASSWORD_MIN_LENGTH` (auth/domain/validation).
		// Estas dos son el mismo número y nunca deben divergir de ese 8.
		passwordMinHint: "Mínimo 8 caracteres",
		passwordMinError: "Mínimo 8 caracteres",
		passwordsMismatch: "Las contraseñas no coinciden",
		signOut: "Cerrar sesión",
		signOutConfirm: "¿Seguro que quieres cerrar sesión?",
		welcomeBack: "Qué bueno verte de nuevo",
		joinTitle: "Únete a Rolé",
		consentAnalytics:
			"Acepto recibir notificaciones y análisis de uso anónimos",
		loginSubtitle: "Inicia sesión para rescatar comida y ahorrar",
		signupHeadline: "Únete a Rolé",
		signupSubtitle: "Rescata comida deliciosa y ayuda al planeta",
		emailHint: "tu@email.com",
		requiredEmail: "Ingresa tu correo",
		invalidEmail: "Correo inválido",
		requiredPassword: "Ingresa tu contraseña",
		requiredName: "Ingresa tu nombre",
		termsRequired: "Debes aceptar los términos y condiciones",
		termsConsentPrefix: "Acepto los ",
		termsConsentLink: "Términos y Condiciones",
		termsConsentConjunction: " y la ",
		termsConsentPrivacy: "Política de Privacidad",
		termsConsentSuffix: " de Rolé",
		resetDescription:
			"Te enviaremos un enlace seguro para restablecer el acceso a tu cuenta.",
		sendLink: "Enviar enlace",
		showPassword: "Mostrar contraseña",
		hidePassword: "Ocultar contraseña",
		resetSentMessage:
			"Si el correo existe, enviaremos un enlace de recuperación.",
		resetSendFailed: "No pudimos enviar el correo.",
		// ── §9.1: el login de los accesos de staff ────────────────────────
		// Los chips con los identificadores con los que ya se entró en este
		// dispositivo, y el aviso del diálogo de recuperación cuando detrás
		// del identificador NO hay una bandeja.
		recentIdentifiers: "Cuentas usadas en este dispositivo",
		useIdentifier: "Usar {identifier}",
		staffNoMailboxNotice:
			"Las cuentas de negocio no usan correo. Pide a tu dueño que rote tu PIN.",
		loginFailed: "No pudimos iniciar sesión. Intenta de nuevo.",
		signupFailed: "No pudimos crear tu cuenta. Intenta de nuevo.",
		// ── Clases de fallo de Supabase Auth ──────────────────────────
		// Cada patrón del driver tiene su copy es-ES. El texto crudo va solo a
		// `context` (diagnóstico); nunca llega a la pantalla.
		errorRateLimited:
			"Demasiados intentos. Espera unos minutos antes de volver a intentarlo.",
		errorPasswordTooWeak:
			"Esa contraseña es demasiado débil. Combina letras, números y símbolos.",
		errorPasswordReused:
			"La nueva contraseña debe ser distinta de la anterior.",
		errorEmailFormatRejected:
			"Ese correo no tiene un formato válido. Revísalo e inténtalo de nuevo.",
		errorSmsUnavailable:
			"No pudimos verificar tu teléfono por SMS. Inténtalo más tarde.",
		errorTOTPUnavailable:
			"No pudimos verificar el código de tu aplicación de autenticación.",
		errorUnexpected: "Algo salió mal con tu cuenta. Inténtalo de nuevo.",
		completeFields: "Completa todos los campos y verifica la contraseña",
		accountCreatedConfirmation:
			"Cuenta creada. Revisa tu correo para confirmar el registro.",
		orContinueWith: "o continuar con",
		orSignupWith: "o regístrate con",
		google: "Google",
		apple: "Apple",
		socialLoginFailed:
			"No pudimos completar el acceso con tu proveedor. Inténtalo de nuevo.",
		noAccount: "¿No tienes una cuenta?",
		signupFree: "Regístrate gratis",
		haveAccount: "¿Ya tienes una cuenta?",
		loginCTA: "Inicia sesión",
		benefitsTitle: "¿Por qué unirte a Rolé?",
		benefitSave: `Ahorra ${DISCOUNT_SAVINGS_CLAIM} en comida deliciosa`,
		benefitReduceWaste: "Ayuda a reducir el desperdicio de alimentos",
		benefitDiscover: "Descubre nuevos restaurantes y cafés",
		benefitSustainable: "Contribuye a un planeta más sostenible",
	},
	home: {
		title: "Inicio",
		welcome: "¡Hola!",
		greetingMorning: "¡Buenos días!",
		greetingAfternoon: "¡Buenas tardes!",
		greetingNight: "¡Buenas noches!",
		welcomeMorningWeekend: "¿Qué se te antoja para empezar el día?",
		welcomeMorning: "¿Qué se te antoja hoy?",
		welcomeAfternoonFriday: "¡Ya es viernes! Celebra con ofertas cerca",
		welcomeAfternoonWeekend: "Tenemos ofertas frescas para tu tarde",
		welcomeAfternoon: "Tenemos ofertas frescas cerca",
		welcomeNight: "¿Cena sorpresa?",
		fallbackName: "Usuario",
		popular: "Ofertas populares",
		popularSubtitle: "Lo que más se está rescatando",
		expiringSoon: "Por expirar",
		expiringSoonSubtitle: "Apúrate, quedan pocas horas",
		recent: "Recientes",
		recentSubtitle: "Lo último que llegó",
		nearbyBusinesses: "Negocios cercanos",
		viewAll: "Ver todo",
		offers: "Ofertas",
		businesses: "Negocios",
		savingsToday: "Ahorro hoy",
		ecoImpact: "Impacto verde",
		location: "Ubicación",
		changeLocation: "Seleccionar ubicación",
		searchHint: "Busca comida, negocios, categorías…",
		noOffers: "No hay ofertas por ahora",
		businessLoadError: "Error al cargar negocios",
		// ── Secciones (título + icono "Ver todo") ───────────────────
		ultimasHoras: "Últimas Horas",
		recienAgregados: "Recién Agregados",
		ofertasPopulares: "Ofertas Populares",
		negociosCerca: "Negocios Cerca",
		cercaDeTi: "Cerca de Ti",
		// ── Categorías ──────────────────────────────────────────────
		categoriesAll: "Todos",
		seeMoreCategories: "+{n}",
		seeLess: "Ver menos",
		// ── Promo slider ────────────────────────────────────────────
		// El contenido del carrusel vive en la tabla `slides` (gestionado en admin).
		promoTips: "Tips",
		promoSponsored: "Sponsoreado",
		promoCoupon: "Cupón",
		couponCopied: "¡Código copiado!",
		// ── Eco banner ──────────────────────────────────────────────
		ecoBannerTitle: "Cada paquete que rescatas hace la diferencia",
		ecoBannerBody: "Gracias por ayudar la comunidad.",
		// ── Stats del welcome ───────────────────────────────────────
		statSaved: "Ahorrado",
		statOrders: "Pedidos",
		statCo2: "CO\u2082 evitado",
		// ── Prompt de ubicación ─────────────────────────────────────
		activateLocation: "Activa tu ubicación",
		activateLocationBody: "Para ver ofertas cerca de ti",
	},
	explore: {
		title: "Explorar",
		mapView: "Mapa",
		listView: "Lista",
		filters: "Filtros",
		clearFilters: "Limpiar filtros",
		category: "Categoría",
		maxPrice: "Precio máximo",
		maxDistance: "Distancia máxima",
		distanceKm: "km",
		noResults: "No encontramos ofertas con esos filtros",
		searchDescription: "Descripción",
		apply: "Aplicar",
		searchHint: "Buscar restaurantes, productos…",
		viewMap: "Ver mapa",
		popularAreas: "Áreas Populares",
		categories: "Categorías",
		categoryCount: "{n} ofertas",
		seeMoreCategories: "Ver más categorías",
		seeLess: "Ver menos",
		moreCategories: "+{n} categorías",
		tipTitle: "Consejo del día",
		myLocation: "Mi ubicación",
		locationPermissionTitle: "Ubicación cerca de ti",
		locationPermissionBody:
			"Rolé usa tu ubicación solo cuando tocas «Mi ubicación» para mostrarte ofertas cercanas. Puedes seguir usando la app sin conceder el permiso.",
		locationPermissionContinue: "Continuar",
		locationPermissionCancel: "Ahora no",
		locationDenied: "Sin permiso de ubicación. Mostrando el mapa general.",
		zoomIn: "Acercar",
		zoomOut: "Alejar",
		availableOffers: "Ofertas disponibles",
		mapOfOffers: "Mapa de ofertas",
		noOffersInZone: "No hay ofertas disponibles en esta zona",
		offersAvailable: "Ofertas disponibles",
		pickupBefore: "Recoge antes de las {time}",
		pickupWindow: "{start} - {end}",
		availableCount: "{n} disponibles",
		viewDetail: "Ver detalle",
		loginRequiredTitle: "Inicia sesión para ver ofertas",
		loginRequiredBody:
			"Inicia sesión para visualizar las ofertas disponibles cerca de tu ubicación seleccionada.",
		loginCTA: "Iniciar sesión",
		mapNativeOnly: "El mapa está disponible solo en iOS y Android.",
	},
	allOffers: {
		title: "Todas las ofertas",
		searchHint: "Buscar ofertas, restaurantes…",
		filters: "Filtros",
		applyFilters: "Aplicar filtros",
		clearAll: "Limpiar todo",
		clear: "Limpiar",
		noResultsTitle: "No se encontraron ofertas",
		noResultsBody: "Intenta cambiar los filtros o la búsqueda",
		noMore: "No hay más ofertas",
		filterByBusiness: "Solo este negocio",
		category: "Categoría",
		maxPrice: "Precio máximo",
		maxDistance: "Distancia máxima",
		km: "km",
		// Placeholder only. The currency symbol is supplied by the caller
		// (`.replace("{n}", `$${maxPrice}`)`), matching the convention of every
		// other entry in this catalogue. It used to read "${n}", which made the
		// max-price chip render "$$42" — the leading `$` survived the replace.
		price: "{n}",
	},
	allBusinesses: {
		title: "Negocios cerca",
		searchHint: "Buscar negocios…",
		all: "Todos",
		noResultsTitle: "No se encontraron negocios",
		noResultsBody: "Intenta cambiar los filtros o la búsqueda",
		noMore: "No hay más negocios",
	},
	offers: {
		discount: "Descuento",
		off: "% OFF",
		stockLeft: "Quedan {n}",
		onlyLeft: "Solo quedan {n}",
		soldOut: "Agotado",
		expiresAt: "Termina a las",
		pickupWindow: "Recogida",
		pickupBefore: "Recoge antes de las {time}",
		byBusiness: "{distance} · {business}",
		rating: "Calificación",
		reviews: "{n} reseñas",
		originalPrice: "Precio original",
		price: "Precio",
		includes: "Incluye",
		allergens: "Alérgenos",
		description: "Descripción",
		reserve: "Reservar",
		unavailable: "No disponible",
		addToFavorites: "Guardar",
		removeFromFavorites: "Quitar de guardados",
		listedBy: "Publicado por",
		categoryFilters: "Categorías",
		allCategories: "Todas",
		filterByCategory: "Filtrar por categoría",
	},
	offerDetail: {
		savingsBadge: "Ahorras el {p}%",
		saveAmount: "Ahorras {amount}",
		onlyLeftBadge: "¡Solo quedan {n}!",
		aboutTitle: "Sobre esta oferta",
		establishment: "Establecimiento",
		seeLocal: "Ver local",
		distanceFromYou: "A una distancia de {distance} de ti.",
		pickupSchedule: "Horario de recogida",
		availablePacks: "Packs disponibles",
		packsLeftText:
			"Quedan libres {stock} de los {initial} publicados inicialmente.",
		counterInstructionsText:
			"Presenta tu código de reserva digital al personal antes del cierre de la ventana de tiempo. Ellos te entregarán el pack listo.",
		whatIncludes: "¿Qué incluye este pack?",
		wasteHero: "Héroe del desperdicio",
		wasteHeroText:
			"Al salvar esta comida evitas que se desperdicien recursos valiosos y disminuyes de inmediato la emisión directa de CO₂.",
		savePack: "Salvar Pack",
	},
	businessProfile: {
		notFoundTitle: "Negocio no encontrado",
		notFoundBody: "No pudimos encontrar este establecimiento en este momento.",
		backHome: "Volver al inicio",
		communityReviews: "{n} valoraciones de la comunidad",
		rescuedFromWaste: "Comidas rescatadas del desperdicio",
		partnerSince: "Aliado Rolé desde {date}",
		aboutBusiness: "Acerca del local",
		contactInfo: "Información de contacto",
		address: "Dirección",
		notAvailable: "No disponible",
		directions: "Indicaciones →",
		phone: "Teléfono",
		email: "Email",
		website: "Sitio web",
		businessHours: "Horarios comerciales",
		reviewsTitle: "Reseñas",
		offersTitle: "Ofertas de este local",
		seeAllOffers: "Ver todas las ofertas",
		noReviews: "Este negocio aún no tiene opiniones.",
		seeAllReviews: "Ver todas las reseñas ({n})",
		filterRecent: "Más recientes",
		reportReview: "Reportar reseña",
		filterRecommended: "Recomendaciones",
		reviewsScopeNote: "Los filtros se aplican sobre las reseñas cargadas.",
		noFilteredReviews: "No hay reseñas que coincidan con este filtro.",
		packRating: "Pack: {n}",
		attentionRating: "Atención: {n}",
		geolocation: "Geolocalización",
		routeInMaps: "Trazar ruta en Maps",
		closed: "Cerrado",
	},
	checkout: {
		title: "Confirmar reserva",
		orderSummary: "Resumen del pedido",
		subtotal: "Subtotal",
		discount: "Descuento",
		total: "Total a pagar",
		couponLabel: "¿Tienes un cupón?",
		applyCoupon: "Aplicar",
		couponApplied: "Cupón aplicado",
		removeCoupon: "Quitar cupón",
		invalidCoupon: "Cupón inválido o vencido",
		couponUnavailable: "Cupón no disponible",
		couponMinNotMet: "Monto mínimo para este cupón: {amount}",
		pickupCodeTitle: "Tu código de recogida",
		pickupCodeInfo:
			"Muestra este código (o el QR en tu pedido) al recoger tu comida.",
		reviewOrder: "Revisar y confirmar",
		confirm: "Confirmar reserva",
		// El botón de confirmar cambia de etiqueta en vez de morir en silencio,
		// y la razón se escribe justo debajo (mismo criterio que OfferBottomBar).
		confirmUnavailable: "No se puede reservar",
		reasonSoldOut: "Esta oferta se agotó mientras la mirabas.",
		reasonWindowClosed: "La ventana de recogida de esta oferta ya terminó.",
		reasonPaused: "El negocio pausó esta oferta. Busca otra disponible.",
		processing: "Procesando…",
		paymentMethods: "Medios de pago",
		paymentMethodTitle: "Método de pago",
		payAtPickup: "Pagar al recoger",
		pickupDetailsTitle: "Detalles de recogida",
		pickupAddressLabel: "Dirección del local",
		pickupWindow: "{day} de {start} a {end}",
		// ── Aceptación de términos ─────────────────────────────────────
		// Quedan solo el prefijo y el enlace: el resumen de reglas se fue
		// porque anunciaba dos límites que nadie aplica. `cancel_order` no
		// mira ni la ventana de 10 minutos ni el cupo de cancelaciones —solo
		// dueño y estado—, y `cancellation.*` de `app_config` no lo lee ninguna
		// función, policy ni trigger. Repetir esos números acá convertía un
		// default de plataforma en una promesa que la app no cumple.
		//
		// El pago al recoger, la ventana de recogida y la liberación de lo no
		// recogido ya están descritos en `termsScreen` (#4 y #5), que es donde
		// un usuario va a buscarlos. `pickupWindow` sigue viva: la usa
		// `PickupDetailsCard`, que es el bloque que sí informa de la hora.
		termsPrefix: "Al reservar aceptas nuestros",
		termsLink: "términos y condiciones",
		reservationError: "No pudimos confirmar tu reserva. Inténtalo de nuevo.",
		reservationSuccessTitle: "¡Reserva Confirmada!",
		reservationSuccessMessage: "Tu comida ha sido salvada con éxito",
		ticketTitle: "Ticket de Recogida",
		ticketOrder: "Orden: #{n}",
		viewOrder: "Ver mi pedido",
		moreOffers: "Buscar más ofertas",
	},
	orders: {
		title: "Mis pedidos",
		tabTitle: "Pedidos",
		empty: "Aún no tienes pedidos",
		emptyHint: "Explora ofertas y haz tu primer rescate",
		searchHint: "Buscar pedidos…",
		tabActive: "Activos ({n})",
		tabPast: "Pasados ({n})",
		historyToday: "Hoy",
		historyWeek: "Semana",
		historyPreviousWeek: "Semana anterior",
		historyNextWeek: "Semana siguiente",
		historyAll: "Todo",
		historyThisWeek: "Esta semana",
		emptyActive: "No tienes pedidos activos",
		emptyPast: "No tienes pedidos pasados",
		emptySearchHint: "Pide algo y tu pedido aparecerá aquí",
		orderNumber: "Pedido #{n}",
		cardPickupAt: "{date} · {time} hs",
		detailTitle: "Detalle del pedido",
		statusTitle: "Estado del pedido",
		businessTitle: "Comercio",
		copyCode: "Copiar",
		codeCopied: "¡Código copiado!",
		cancelHint: "Puedes cancelar sin costo hasta que el pedido esté listo",
		pickupStepWait: "Espera la notificación «Listo para retirar»",
		pickupStepWindow: "Ventana de retiro: {window}",
		pickupStepGoTo: "Dirígete a {address}",
		pickupStepShowCode: "Presenta el código {code} o escanea el QR",
		pickupStepDone: "Valida tu pedido y ¡listo!",
		status: "Estado",
		created: "Creado",
		pickup: "Recogida",
		pickupAddress: "Dirección de recogida",
		cancel: "Cancelar pedido",
		cancelConfirm: "¿Cancelar este pedido?",
		cancelled: "Pedido cancelado",
		cancelError: "No pudimos cancelar el pedido. Inténtalo de nuevo.",
		details: "Detalles",
		yourCode: "Código de recogida",
		pickupCodeHint:
			"Presenta este código QR o el identificador de texto en el mostrador para retirar tu pack.",
		pickupTimeLabel: "Horario de entrega",
		businessAddressLabel: "Dirección",
		businessPhoneLabel: "Teléfono",
		viewBusiness: "Ver comercio",
		getDirections: "Cómo llegar",
		productTitle: "Productos seleccionados",
		summaryTitle: "Resumen del pedido",
		originalPriceLabel: "Precio original",
		discountLabel: "Descuento aplicado",
		totalLabel: "Total pagado",
		moneySaved: "Ahorraste {saved} con tu compra.",
		instructionsCompletedTitle: "Entrega completada",
		instructionsCompletedBody:
			"Este bolso de comida fue entregado y validado de manera exitosa.",
		instructionsTitle: "Pasos para retirar",
		instructionsBody:
			"Acércate al local dentro del rango horario indicado. No olvides presentar tu código.",
		timelineTitle: "Historial del pedido",
		timelineConfirmed: "Pedido confirmado",
		timelineConfirmedNote: "Pedido confirmado y pagado",
		timelineReady: "Listo para recoger",
		timelineReadyNote: "Tu pedido está listo para recoger",
		timelineCompleted: "Completado",
		timelineCompletedNote: "Pedido recogido exitosamente",
		timelineCancelled: "Cancelado",
		timelineCancelledNote: "Pedido cancelado",
		timelineExpired: "Expirado",
		timelineExpiredNote: "El pedido expiró sin ser recogido",
		reviewBannerTitle: "¿Qué tal estuvo todo?",
		reviewBannerMessage:
			"Tu opinión ayuda a la comunidad a rescatar deliciosa comida y apoya a locales cercanos.",
		orderAgain: "Volver a pedir",
		writeReview: "Deja tu reseña",
		rateProduct: "Califica el producto",
		rateBusiness: "Califica el negocio",
		ratingValue: "{n} de {total} estrellas",
		reviewComment: "Comentario (opcional)",
		submitReview: "Publicar reseña",
		reviewSubmitted: "¡Gracias por tu reseña!",
		reviewSubmitError: "No pudimos publicar tu reseña. Inténtalo de nuevo.",
		myReviews: "Mis reseñas",
		myReviewsEmpty: "Aún no dejaste reseñas",
		myReviewsEmptyHint:
			"Cuando completes un pedido podrás dejar tu opinión aquí.",
		editReview: "Editar reseña",
		saveReviewChanges: "Guardar cambios",
		reviewUpdated: "Reseña actualizada",
		deleteReview: "Eliminar reseña",
		deleteReviewConfirm:
			"¿Eliminar esta reseña? Esta acción no se puede deshacer.",
		deleteReviewError: "No se pudo eliminar la reseña",
		reviewDeleted: "Reseña eliminada",
		orderReviewTitle: "Reseña del pedido",
		orderAmount: "Monto",
		youSaved: "Ahorraste",
		totalRescued: "Comidas rescatadas",
		sale: "Venta",
	},
	favorites: {
		title: "Favoritos",
		empty: "No tienes favoritos",
		emptyHint:
			"Guarda tus ofertas preferidas aquí para poder rescatarlas en cualquier momento.",
		explore: "Explorar ofertas cerca",
		savingsBanner:
			"Has identificado {saved} de ahorro potencial en tus favoritos cargados.",
	},
	profile: {
		title: "Perfil",
		guest: "Invitado",
		memberSince: "Miembro desde {date}",
		totalOrders: "Pedidos",
		totalSaved: "Ahorrado",
		co2Saved: "Kg de CO₂ evitados",
		historyTab: "Historial",
		settingsTab: "Configuración",
		upcomingOrders: "Pedidos recientes",
		pastOrders: "Pedidos anteriores",
		viewAll: "Ver todo",
		viewAllCount: "Ver todo ({n})",
		sectionAccount: "Cuenta",
		sectionPreferences: "Preferencias",
		sectionSupport: "Soporte",
		editProfile: "Editar perfil",
		paymentMethods: "Medios de pago",
		savedAddresses: "Direcciones guardadas",
		notifications: "Notificaciones",
		settings: "Ajustes",
		help: "Ayuda",
		about: "Sobre Rolé",
		terms: "Términos y condiciones",
		privacy: "Política de privacidad",
		howItWorks: "¿Cómo funciona?",
		forBusiness: "Para negocios",
		signIn: "Iniciar sesión",
		createAccount: "Crear cuenta",
		signOutItem: "Cerrar sesión",
	},
	profileEdit: {
		title: "Editar perfil",
		email: "Correo electrónico",
		emailHint: "usuario@correo.com",
		phone: "Teléfono",
		city: "Ciudad",
		cityPlaceholder: "Selecciona tu ciudad",
		cityOtherLabel: "¿Qué ciudad?",
		cityOtherPlaceholder: "Escribe tu ciudad",
		cityOtherRequired: "Indica la ciudad.",
		required: "Requerido",
		invalidEmail: "Correo inválido",
		updated: "Perfil actualizado",
		updatedWithEmailConfirmation:
			"Perfil actualizado. Revisa tu nuevo correo para confirmar el cambio.",
	},
	settings: {
		title: "Ajustes",
		appearance: "Apariencia",
		theme: "Tema",
		light: "Claro",
		dark: "Oscuro",
		system: "Sistema",
		language: "Idioma",
		languageValue: "Español",
		notifications: "Notificaciones",
		analytics: "Analítica de uso",
		about: "Acerca de",
		version: "Versión",
		signOut: "Cerrar sesión",
		searchRadius: "Radio de búsqueda",
		maxDistance: "Distancia máxima",
		searchRadiusHint:
			"Te mostraremos ofertas gastronómicas y comerciales dentro de este radio de cobertura.",
		marketing: "Emails de marketing",
		marketingLabel: "Novedades y anuncios",
		marketingHint:
			"Recibe noticias y promociones de Rolé. Puedes darte de baja cuando quieras.",
		marketingUnsubscribedAt: "Dada de baja el {date}",
		exportMyData: "Descargar mis datos",
		exportMyDataHint: "Recibe una copia de tus datos en formato JSON.",
		exportMyDataAction: "Generar copia",
		exportMyDataAgain: "Generar otra copia",
		exportMyDataCopy: "Copiar JSON",
		exportMyDataCopied: "Copiado al portapapeles",
		deleteAccount: "Eliminar mi cuenta",
		deleteAccountHint:
			"Suprime o anonimiza tus datos. Las reservas y balances se conservan anonimizados por obligaciones contables.",
		deleteAccountTitle: "¿Eliminar tu cuenta?",
		deleteAccountMessage:
			"No se puede deshacer. Si tienes un negocio activo, transfiérenlo antes.",
		deleteAccountConfirm: "Eliminar",
		deleteAccountCancel: "Cancelar",
		deleteAccountSuccess: "Tu cuenta se eliminó.",
		km: "km",
	},
	notificationsSettings: {
		title: "Notificaciones",
		pushEnabled: "Ahora podrás recibir notificaciones en tu dispositivo.",
		registerFailed: "No se pudo registrar el dispositivo",
		blockedBrowser:
			"Las notificaciones están bloqueadas para este sitio. Habilítalas en el candado de la barra de direcciones → Notificaciones → Permitir, y vuelve a intentar.",
		blockedDevice:
			"Las notificaciones están desactivadas para la app. Habilítalas en la configuración del dispositivo y vuelve a intentar.",
		banner:
			"Configura tus alertas para no perderte ningún paquete sorpresa y rescatar comida a tiempo.",
		channelsSection: "Canales de comunicación",
		smartSection: "Alertas inteligentes",
		push: "Notificaciones push",
		pushSubtitle: "Alertas en tiempo real en tu celular",
		email: "Notificaciones por correo",
		emailSubtitle: "Resúmenes semanales y facturas",
		sms: "Notificaciones SMS",
		smsSubtitle: "Alertas de texto de respaldo",
		whatsapp: "Notificaciones por WhatsApp",
		whatsappSubtitle: "Recibe confirmaciones directo en tu chat",
		favoriteAlerts: "Alertas de favoritos",
		favoriteAlertsSubtitle: "Cuando tus locales favoritos publican ofertas",
		pickupReminders: "Recordatorios de recogida",
		pickupRemindersSubtitle: "Avisos antes de que cierre la ventana del local",
		lastMinuteDeals: "Ofertas de última hora",
		lastMinuteDealsSubtitle: "Paquetes a punto de expirar muy cerca de ti",
		weeklySummary: "Resumen semanal",
		weeklySummarySubtitle: "Resumen de tu actividad y ahorro",
		upcoming: "Próximamente",
		quietHours: "Horario silencioso",
		quietHoursFrom: "Desde",
		quietHoursTo: "Hasta",
	},
	addresses: {
		title: "Direcciones guardadas",
		empty: "No tienes direcciones guardadas",
		emptyTitle: "Sin direcciones aún",
		emptyDescription:
			"Configura tus lugares frecuentes para geolocalizar packs sorpresa cerca de ti.",
		add: "Agregar dirección",
		addNew: "Nueva dirección",
		configureFirst: "Configurar primera dirección",
		infoBanner:
			"Guardar tus ubicaciones te ayuda a rescatar comida más rápido antes de que se agote.",
		whereDeliver: "¿Dónde entregamos?",
		nameAddress: "Nombre de esta dirección",
		nameHint: "Ej. Casa de campo, Mi Ofi…",
		locateOnMap: "Ubicar en el mapa",
		locateOnMapSub: "Toca para abrir el GPS",
		locationDetected: "¡Ubicación detectada!",
		locationDetectedSub: "Coordenadas registradas de forma exacta",
		exactAddress: "Dirección exacta",
		addressHint: "Calle, número, apartamento…",
		housingType: "Tipo de vivienda",
		housingApartment: "Dpto",
		housingHouse: "Casa",
		housingOffice: "Oficina",
		housingBuilding: "Edificio",
		housingOther: "Otro",
		references: "Referencias o indicaciones adicionales",
		referencesHint: "Ej. Frente al portón blanco, timbre roto…",
		confirmAddress: "Confirmar dirección",
		pickLocationTitle: "Selecciona tu ubicación",
		confirmLocation: "Confirmar ubicación",
		moveMapToSelect: "Mueve el mapa para seleccionar la ubicación",
		fillRequired: "Completa los campos obligatorios.",
		selectMap: "Por favor, selecciona el mapa.",
		webMapFallback:
			"En la versión web ingresa las coordenadas de tu ubicación o usa el botón de geolocalización.",
		useMyLocation: "Usar mi ubicación",
		latitude: "Latitud",
		longitude: "Longitud",
		label: "Etiqueta",
		labelHome: "Casa",
		labelWork: "Trabajo",
		labelOther: "Otro",
		address: "Dirección",
		setDefault: "Establecer como principal",
		default: "Principal",
		deleteConfirmTitle: "¿Eliminar dirección?",
		deleteConfirmBody:
			'La ubicación "{label}" dejará de estar disponible para tus pedidos rápidos.',
		deleted: "Dirección eliminada",
		saved: "Dirección guardada",
		updated: "Dirección actualizada",
		edit: "Editar",
		editTitle: "Editar dirección",
		setAsDefaultHint: "Usar como dirección principal",
	},
	paymentMethods: {
		title: "Medios de pago",
		empty: "No tienes medios de pago guardados",
		payAtPickupHint: "Pagarás al recoger tu pedido en el local.",
		cardNumber: "Número de tarjeta",
		cardHolder: "Nombre del titular",
		expiry: "Vencimiento (MM/AA)",
		add: "Agregar tarjeta",
		default: "Principal",
		setDefault: "Establecer como principal",
		delete: "Eliminar",
		deleteConfirm: "¿Eliminar esta tarjeta?",
		deleteConfirmBody:
			"Podrás volver a agregarla cuando la necesites. Esta acción no se puede deshacer.",
		deleted: "Tarjeta eliminada",
		comingSoon: "Próximamente",
		comingSoonToast: "Se agregará próximamente",
	},
	business: {
		title: "Mi negocio",
		dashboard: "Panel",
		products: "Productos",
		orders: "Pedidos",
		coupons: "Cupones",
		locations: "Locales",
		payments: "Pagos",
		notifications: "Notificaciones",
		statistics: "Estadísticas",
		statsSubtitle: "Análisis de rendimiento",
		statsSummary: "Resumen del período",
		statsWeek: "Semana",
		statsMonth: "Mes",
		statsYear: "Año",
		statsThisWeek: "Esta semana",
		statsThisMonth: "Este mes",
		statsThisYear: "Este año",
		statsPreviousPeriod: "Período anterior",
		statsNextPeriod: "Período siguiente",
		statsGrowthUp:
			"Tus ventas han crecido un {pct}% comparado con el período anterior.",
		statsGrowthDown:
			"Tus ventas han decaído un {pct}% comparado con el período anterior.",
		statsRescued:
			"Has rescatado {count} comidas, evitando el desperdicio de alimentos.",
		kpiRescued: "Rescatadas",
		vsPrevious: "vs anterior",
		dailyAvg: "Promedio diario",
		avgTicket: "Ticket promedio",
		noSalesInPeriod: "Sin datos de ventas en este período",
		noSalesProducts: "Aún no hay ventas en este período",
		managementSubtitle: "Administra tu negocio desde un solo lugar",
		locationsDesc: "Gestiona los locales y su información.",
		productsDesc: "Crea y administra tus ofertas de comida.",
		couponsDesc: "Crea cupones y promociones para tus clientes.",
		ordersDesc: "Revisa los pedidos y valida códigos de recogida.",
		statisticsDesc:
			"Métricas de ventas, alimentos rescatados y calificaciones.",
		manage: "Gestionar",
		view: "Ver",
		help: "Ayuda",
		profile: "Perfil",
		editProfile: "Editar negocio",
		noDescription: "Sin descripción registrada",
		noAddress: "Sin dirección registrada",
		// ── "Cargó sin datos": no es un redirect, es un registro que ya no
		// existe. Decirlo en vez de pintar un `null` (pantalla en blanco).
		locationNotFoundTitle: "Local no encontrado",
		locationNotFoundBody: "Esta sucursal ya no está disponible.",
		couponNotFoundTitle: "Cupón no encontrado",
		couponNotFoundBody: "Este cupón ya no está disponible.",
		payoutNotFoundTitle: "Transferencia no encontrada",
		payoutNotFoundBody: "Esta transferencia ya no está disponible.",
		switchBusiness: "Cambiar de negocio",
		noBusiness: "No tienes negocios registrados",
		createBusiness: "Registrar negocio",
		signupDataTitle: "Datos del negocio",
		signupPhoneLabel: "Teléfono del negocio",
		signupOwnerTitle: "Datos del responsable",
		signupConfirmationRequired:
			"Cuenta creada. Confirma tu correo e inicia sesión; crearemos tu negocio pendiente automáticamente.",
		signupCompleted:
			"¡Registro recibido! Tu negocio está en revisión. Te contactaremos en menos de 24 horas para activarlo.",
		newBusinessTitle: "Crea tu negocio",
		newBusinessSubtitle:
			"Completa la información de tu negocio para empezar a vender",
		businessName: "Nombre del negocio",
		businessType: "Tipo de negocio",
		businessLogo: "Logo",
		businessCover: "Portada",
		businessZone: "Zona (opcional)",
		businessHours: "Horarios",
		businessHoursHint: "Formato: 18:00 - 22:00",
		businessCreated: "Negocio creado",
		businessCreateError: "No pudimos crear el negocio. Inténtalo de nuevo.",
		requiredName: "Ingresa el nombre del negocio",
		requiredType: "Selecciona el tipo de negocio",
		pickLocation: "Elegir ubicación en el mapa",
		locationPicked: "Ubicación seleccionada",
		revenue: "Ingresos",
		ordersCount: "Pedidos",
		rescued: "Alimentos rescatados",
		avgRating: "Calificación promedio",
		reviews: "Reseñas",
		topProducts: "Productos más vendidos",
		revenueChange: "vs período anterior",
		dailyChart: "Actividad diaria",
		newProduct: "Nuevo producto",
		editProduct: "Editar producto",
		productTitle: "Título",
		productDescription: "Descripción",
		productPrice: "Precio original",
		productDiscountedPrice: "Precio final",
		productStock: "Stock",
		productCategories: "Categorías",
		productIncludes: "Incluye",
		productAllergens: "Alérgenos",
		pickupStart: "Inicio de recogida",
		pickupEnd: "Fin de recogida",
		active: "Activo",
		inactive: "Inactivo",
		productSaved: "Producto guardado",
		productDeleted: "Producto eliminado",
		// Cada mutación de gestión nombra su operación: un "algo salió mal"
		// compartido deja al dueño sin saber qué acción reintentar.
		productSaveError: "No pudimos guardar el producto. Inténtalo de nuevo.",
		productToggleError:
			"No pudimos cambiar el estado del producto. Inténtalo de nuevo.",
		productDeleteError: "No pudimos eliminar el producto. Inténtalo de nuevo.",
		productsTitle: "Mis Productos",
		allProducts: "Todos los productos",
		searchProducts: "Buscar productos…",
		applyFilters: "Aplicar filtros",
		clearFilters: "Limpiar filtros",
		filter: "Filtrar",
		sort: "Ordenar",
		sortNewest: "Más recientes",
		sortNameAZ: "Nombre A-Z",
		sortNameZA: "Nombre Z-A",
		sortPriceLow: "Menor precio",
		sortPriceHigh: "Mayor precio",
		sortStockLow: "Menor stock",
		allBranches: "Todas las sucursales",
		activeProducts: "Activos",
		soldToday: "Vendidos",
		availableStock: "Disponibles",
		productsStatsScopeNote:
			"Activos: total del catálogo. Vendidos y disponibles: suma de lo cargado.",
		noProductsTitle: "No tienes productos publicados",
		noProductsBody: "Publica tu primer excedente de comida.",
		createFirstProduct: "Crear mi primer producto",
		viewDetails: "Ver detalles",
		moreActions: "Más acciones",
		activate: "Activar",
		deactivate: "Desactivar",
		deleteProductTitle: "¿Eliminar producto?",
		deleteProductBody: "Esta acción no se puede deshacer.",
		productDetailTitle: "Detalle del producto",
		unitsSold: "Vendidos",
		created: "Creados",
		availableUntil: "Disponible hasta",
		pickupFrom: "Recogida desde",
		soldCount: "{n} vendidos",
		untilTime: "Hasta {time}",
		category: "Categoría",
		status: "Estado",
		discount: "Descuento",
		rating: "Valoración",
		pickupLocation: "Punto de recogida",
		includesTitle: "¿Qué incluye?",
		allergensTitle: "Alérgenos",
		productInfoBasic: "Información básica",
		additionalDetails: "Detalles adicionales",
		priceStockSection: "Precios y stock",
		pickupSchedule: "Horario de recogida",
		productName: "Nombre del producto",
		productNameHint: "Ej: Pack Sorpresa Panadería",
		selectAtLeastOneCategory: "Selecciona al menos una categoría",
		noLocationOption: "Sin sucursal (todas)",
		includesHint: "Ej: 3 panes, 2 facturas…",
		allergensHint: "Ej: Gluten, Lactosa…",
		discountPercent: "{percent}% de descuento",
		startDate: "Fecha desde",
		endDate: "Fecha hasta",
		startTime: "Hora desde",
		endTime: "Hora hasta",
		uploadPhoto: "Subir foto",
		changePhoto: "Cambiar foto",
		photoRequired: "Sube una foto del producto",
		photoUploadFailed:
			"No pudimos subir la foto. Revisa tu conexión e inténtalo de nuevo.",
		photoUploadKept:
			"No pudimos subir la foto nueva. Se conservó la imagen anterior.",
		invalidPickupWindow:
			"La fecha/hora de fin debe ser posterior a la de inicio.",
		pickupWindowInPast:
			"La ventana de recogida ya terminó. Elige una fecha y hora futuras.",
		// Estados de carga/fallo/vacío de los selectores dependientes del
		// formulario de producto: sin ellos un fallo de red se leía como
		// "no hay nada que elegir".
		categoriesLoadError:
			"No pudimos cargar las categorías. Inténtalo de nuevo.",
		noCategoriesTitle: "No hay categorías disponibles",
		noCategoriesBody:
			"Sin categorías no se puede publicar un producto. Inténtalo de nuevo o contacta con soporte.",
		locationsLoadError: "No pudimos cargar tus locales. Inténtalo de nuevo.",
		locationsPickerEmptyBody:
			"El producto se publicará para todas las sucursales. Puedes agregarlas desde Locales.",
		requiredField: "Campo requerido",
		minStock: "Debe ser al menos 1",
		invalidPrice: "Ingresa un precio mayor a 0",
		priceMustBeLower: "Debe ser menor al precio original",
		publishProduct: "Publicar producto",
		saveChanges: "Guardar cambios",
		orderDetail: "Detalle del pedido",
		markReady: "Marcar listo",
		markPickedUp: "Confirmar recogida",
		scanCode: "Escanear código",
		validatePickup: "Validar código de recogida",
		pickupValid: "Código válido?",
		pickupConfirmed: "Recogida confirmada",
		customer: "Cliente",
		phone: "Teléfono",
		email: "Correo",
		couponCode: "Código",
		couponName: "Nombre",
		couponType: "Tipo",
		couponValue: "Valor",
		couponMinAmount: "Monto mínimo",
		couponMaxUses: "Usos máximos",
		couponExpires: "Vence",
		couponPercent: "Porcentaje",
		couponFixed: "Monto fijo",
		locationName: "Nombre del local",
		locationAddress: "Dirección",
		locationPhone: "Teléfono",
		locationZone: "Zona",
		isHeadquarter: "Sede principal",
		newLocation: "Nuevo local",
		payoutPeriod: "Período",
		grossAmount: "Monto bruto",
		platformFee: "Comisión de plataforma",
		netAmount: "Monto neto",
		payoutStatus: "Estado",
		paidAt: "Pagado",
		statisticsTitle: "Estadísticas",
		period: "Período",
		period7d: "7 días",
		period30d: "30 días",
		period90d: "90 días",
		ordersTitle: "Pedidos",
		ordersTabActive: "Activos",
		ordersTabHistory: "Historial",
		ordersPendingStat: "Pendientes",
		ordersReadyStat: "Listos",
		ordersTodayStat: "Hoy",
		ordersSearchHint: "Buscar pedidos…",
		ordersSortNewest: "Más recientes",
		ordersSortOldest: "Más antiguos",
		ordersFilter: "Filtrar",
		ordersFilterStatus: "Estado",
		ordersClear: "Limpiar",
		ordersApplyFilter: "Aplicar filtro",
		ordersNoActiveTitle: "No hay pedidos activos",
		ordersNoActiveBody: "Cuando alguien reserve, aparecerá aquí.",
		ordersNoHistoryTitle: "No hay pedidos en el historial",
		ordersNoHistoryBody: "Aquí verás los pedidos ya cerrados.",
		ordersOrderLine: "Pedido • {n}",
		ordersMarkReady: "Marcar listo",
		ordersMarkAsReady: "Marcar como listo",
		ordersValidateAndDeliver: "Validar y entregar",
		ordersValidateDelivery: "Validar entrega",
		ordersOrderedBy: "Cliente",
		ordersCancelOrder: "Cancelar pedido",
		ordersCancelConfirm: "¿Estás seguro de que deseas cancelar este pedido?",
		ordersCancelled: "Pedido cancelado",
		ordersCancelError: "No pudimos cancelar el pedido. Inténtalo de nuevo.",
		ordersStatusError: "No pudimos actualizar el pedido. Inténtalo de nuevo.",
		ordersValidateError: "No pudimos validar el código. Inténtalo de nuevo.",
		ordersProductTitle: "Producto",
		ordersCustomerInfo: "Información del cliente",
		ordersName: "Nombre",
		ordersNoName: "Sin nombre",
		ordersNoPhone: "Sin teléfono",
		ordersNoEmail: "Sin email",
		ordersPickupInfo: "Información de recogida",
		ordersPickupSchedule: "Horario de recogida",
		ordersPickupPlace: "Lugar de recogida",
		ordersPickupPending: "Pendiente",
		ordersNoAddress: "Sin dirección",
		ordersOrderNumber: "Número de pedido",
		ordersCreatedAt: "Fecha de creación",
		ordersCodeTitle: "Validar código de recogida",
		ordersCodeHint: "Código de 6 dígitos del cliente",
		ordersCodeManual: "o ingresa manualmente",
		ordersCodePlaceholder: "000000",
		ordersCodeInvalid: "Código inválido",
		ordersScanQr: "Escanear código QR",
		ordersScanTitle: "Escanear código QR",
		ordersScanHint: "Apunta la cámara al código QR del cliente",
		ordersScanDetected: "QR detectado: {value}",
		ordersValidatingCode: "Validando código…",
		ordersScanSuccess: "¡Entrega validada!",
		ordersScanInvalid: "Código inválido",
		ordersScanAgain: "Escanear de nuevo",
		ordersScanWebUnavailable:
			"Tu navegador no soporta escaneo QR (usa Chrome o Edge) o no diste permiso a la cámara. Ingresa el código manual.",
		cameraPermissionTitle: "Permiso de cámara",
		cameraPermissionBody:
			"Necesitamos acceso a la cámara para escanear el código QR de recogida.",
		cameraPermissionGrant: "Permitir cámara",
		cameraPermissionDenied:
			"No se puede acceder a la cámara. Concede el permiso desde los ajustes.",
		ordersDeliverySuccess: "Entrega completada con éxito",
		ordersMarkedReady: "Pedido marcado como listo",
		ordersTimelineTitle: "Historial de cambios",
		ordersTimelinePending: "Pendiente",
		ordersTimelinePendingNote: "Pedido recibido",
		ordersTimelineConfirmed: "Confirmado",
		ordersTimelineConfirmedNote: "Pedido confirmado por el negocio",
		ordersTimelineReady: "Listo para recoger",
		ordersTimelineReadyNote: "Pedido preparado y listo para recoger",
		ordersTimelineCompleted: "Completado",
		ordersTimelineCompletedNote: "Pedido entregado al cliente",
		ordersTimelineCancelled: "Cancelado",
		ordersTimelineCancelledNote: "Pedido cancelado",
		ordersTimelineExpired: "Expirado",
		ordersTimelineExpiredNote: "El tiempo de recogida expiró",
		helpCategories: "Centro de ayuda",
		gestionTitle: "Gestión",
		quickActions: "Accesos rápidos",
		quickStats: "Estadísticas",
		quickStatsSub: "Análisis de rendimiento",
		quickPayments: "Pagos",
		quickPaymentsSub: "Historial",
		quickCoupons: "Cupones",
		quickCouponsSub: "Gestionar",
		quickReviews: "Reseñas",
		quickReviewsSub: "Opiniones",
		quickAlerts: "Alertas",
		quickAlertsSub: "Configurar",
		quickSupport: "Soporte",
		quickSupportSub: "Ayuda",
		settingsSection: "Configuración",
		generalSettings: "Configuración general",
		paymentMethods: "Métodos de cobro",
		helpCenter: "Centro de ayuda",
		myLocations: "Mis Locales",
		addLocation: "Agregar",
		viewDetailsAndConfig: "Ver detalles y configuración",
		noLocationsTitle: "Aún no hay locales",
		noLocationsBody: "Crea tu primer local para empezar",
		createLocation: "Crear local",
		locationDetailTitle: "Detalle de sucursal",
		locationDetailError: "No pudimos cargar esta sucursal",
		locationActions: "Acciones",
		editLocationInfo: "Editar información",
		locationSystemInfo: "Información del sistema",
		locationCoordinates: "Coordenadas",
		locationCreated: "Creada",
		locationActive: "Activa",
		locationInactive: "Inactiva",
		mainBranch: "Sucursal principal",
		locationDetailsTitle: "Detalles Básicos",
		locationNameHint: "Ej: Sucursal Cumbayá / Mall del Sol",
		locationGeography: "Ubicación Geográfica",
		locationRequired: "* Requerido",
		locationContactInfo: "Información de Contacto",
		locationAddressHint: "Asigna la ubicación usando el mapa superior",
		locationPhoneOptional: "Teléfono de contacto (Opcional)",
		locationPhoneHint: "Ej: +593 98 765 4321",
		locationMapHint: "Arrastra el mapa para ubicar la sucursal",
		locationCreateConfirm: "Confirmar y Crear Sucursal",
		locationEditTitle: "Editar sucursal",
		locationSaveTitle: "Guardar cambios",
		locationSaved: "Sucursal guardada correctamente",
		locationSaveError: "No pudimos guardar el local. Inténtalo de nuevo.",
		locationToggleError:
			"No pudimos cambiar el estado del local. Inténtalo de nuevo.",
		requiredFieldLabel: "Este campo es obligatorio",
		selectLocationMap: "Por favor, selecciona la ubicación en el mapa",
		savedAddress: "Dirección guardada.",
		paymentsSubtitle: "Historial financiero del comercio",
		paidTotal: "Total cobrado",
		paidTransfers: "{n} transferencias",
		pendingTotal: "Por procesar",
		automaticCut: "Corte automático en 3d",
		paymentMethodTitle: "Banco del Pacífico",
		paymentMethodAccount: "Cuenta corriente •••• 4532",
		editMethod: "Editar",
		filterAll: "Todos",
		filterCompleted: "Completados",
		filterProcessing: "En proceso",
		noMovementsTitle: "Sin movimientos",
		noMovementsBody: "No encontramos transacciones bajo este filtro.",
		cycleInfo:
			"Ciclo automático: Transferencias directas quincenales (días 5 y 20). Los depósitos toman de 48 a 72 horas hábiles.",
		payoutDetailTitle: "Detalle de Transferencia",
		couponActives: "Activos",
		couponTotalUses: "Usos Totales",
		couponCreated: "Creados",
		couponHistory: "Historial de promociones",
		couponTipsTitle: "Optimiza tus campañas",
		couponTips: [
			'Crea códigos cortos y directos (ej. "PROMOROLE").',
			"Configura un monto mínimo de compra para proteger tu margen neto.",
			"Establece un límite de usos máximos para controlar presupuestos diarios.",
			"Monitorea el rendimiento de tus cupones activos desde esta sección.",
		],
		couponEmptyTitle: "Sin cupones activos",
		couponEmptyBody:
			"Lanza tu primera promoción para fidelizar clientes y reducir excedentes de alimentos rápidamente.",
		couponCreateFirst: "Crear primer cupón",
		couponStatusActive: "Activo",
		couponStatusPaused: "Pausado",
		couponStatusExpired: "Expirado",
		couponStatusExhausted: "Agotado",
		couponBenefit: "Beneficio",
		couponExpiresOn: "Vence el",
		couponRedemptions: "Redenciones",
		couponMinPurchase: "Mín. compra",
		couponNoLimit: "Sin límite",
		couponNewTitle: "Nuevo cupón",
		couponEditTitle: "Editar cupón",
		couponCodeTitle: "Código del cupón",
		couponGenerate: "Generar",
		couponCodeHint: "EJ. PROMO2026",
		couponCodeHelp:
			"El identificador único que tus clientes ingresarán antes del checkout.",
		couponMinChars: "Debe tener al menos 3 caracteres",
		couponCodeRequired: "El código es obligatorio",
		couponBenefitType: "Tipo de beneficio",
		couponTypePercent: "Porcentaje",
		couponTypeFixed: "Monto fijo",
		couponValueLabel: "Valor del descuento *",
		couponValueRequired: "Este valor es requerido",
		couponValueInvalid: "Ingresa un número válido",
		couponValuePositive: "Debe ser mayor que cero",
		couponPercentMax: "El porcentaje máximo es 100%",
		couponConditions: "Condiciones de uso",
		couponMinAmountOptional: "Monto mínimo de compra (opcional)",
		couponMinAmountHint: "0.00",
		couponMinAmountHelp:
			"El cupón solo se activará si el carrito del cliente supera este umbral.",
		couponValidity: "Vigencia y Límites",
		couponExpiryLabel: "Fecha de expiración *",
		couponChooseExpiry: "Elegir fecha de vencimiento",
		couponExpiryError:
			"Es obligatorio fijar una fecha de vigencia para el cupón.",
		couponMaxUsesOptional: "Límite total de redenciones (opcional)",
		couponUnlimited: "Sin límite (Ilimitado)",
		couponMaxUsesInvalid: "Debe ser una cantidad válida mayor a 0",
		couponAvailability: "Disponibilidad de la oferta",
		couponAvailabilityHelp:
			"Si se desactiva, ningún cliente podrá aplicar el código.",
		couponPublish: "Publicar cupón",
		couponSave: "Guardar cambios",
		couponGenerateError: "No se pudo guardar el cupón. Intenta de nuevo.",
		couponTogglePause: "Cupón pausado temporalmente.",
		couponToggleResume: "Cupón activado exitosamente.",
		couponToggleError: "No se pudo actualizar el estado del cupón.",
		couponDeleteTitle: "¿Eliminar cupón?",
		couponDeleteBody:
			'El código "{code}" será removido definitivamente de tu catálogo de promociones.',
		couponDeleteConfirm: "Eliminar promoción",
		couponDeleted: "Cupón removido satisfactoriamente.",
		couponDeleteError: "Hubo un error al intentar eliminar el cupón.",
		couponCopied: 'Código "{code}" copiado al portapapeles.',
		couponLoadError: "No pudimos cargar tus cupones de promoción.",
		couponIdentityError: "No pudimos verificar la identidad de tu negocio.",
		notifBannerTitle: "Mantente informado",
		notifBannerSub: "No te pierdas ningún pedido importante",
		notifEventTypes: "Tipos de notificaciones",
		notifNewOrders: "Nuevos pedidos",
		notifNewOrdersDesc: "Notificación cuando recibes un nuevo pedido",
		notifPickupReady: "Hora de recogida",
		notifPickupReadyDesc:
			"Recordatorio 30 minutos antes de la hora de recogida",
		notifReviews: "Nuevas reseñas",
		notifReviewsDesc: "Cuando un cliente deja una reseña",
		notifLowStock: "Stock bajo",
		notifLowStockDesc: "Alerta cuando un producto tiene pocas unidades",
		notifDailySummary: "Resumen diario",
		notifDailySummaryDesc: "Estadísticas del día al final de la jornada",
		notifChannels: "Canales de notificación",
		notifPush: "Notificaciones push",
		notifPushSub: "En la aplicación",
		notifPushUnavailable: "No disponible",
		notifEmail: "Email",
		notifEmailSub: "Correo electrónico",
		notifSms: "SMS",
		notifSmsSub: "Próximamente",
		notifWhatsapp: "WhatsApp",
		notifWhatsappSub: "Próximamente",
		notifQuietHours: "Horario de silencio",
		notifQuietHoursDesc: "No recibirás notificaciones durante estas horas",
		notifFrom: "Desde",
		notifUntil: "Hasta",
		notifGestiona: "Gestiona tus alertas",
		businessHelpSearch: "Buscar en ayuda…",
		businessHelpProducts: "Gestión de productos",
		businessHelpProductsSub: "Crear, editar y administrar",
		businessHelpPayments: "Pagos y facturación",
		businessHelpPaymentsSub: "Cobros y métodos de pago",
		businessHelpGuides: "Guías y tutoriales",
		businessHelpGuidesSub: "Aprende a usar la plataforma",
		businessHelpSecurity: "Políticas y seguridad",
		businessHelpSecuritySub: "Términos y privacidad",
		businessHelpQuickContact: "Contacto rápido",
		businessHelpContactSupport: "¿Necesitas ayuda con tu negocio?",
		businessHelpContactCta: "Contactar soporte",
		businessHelpSchedule: "Nuestro equipo te responde en horario hábil.",
		businessHelpFaqs: [
			{
				question: "¿Cómo creo un nuevo producto?",
				answer:
					"Ve a la sección de Productos, toca crear nuevo producto y completa la información requerida: nombre, descripción, precios, cantidad disponible y horario de recogida.",
			},
			// Oculta hasta habilitar la pasarela de pagos
			// {
			// 	question: "¿Cuándo recibo mis pagos?",
			// 	answer:
			// 		"Los pagos se procesan dos veces al mes (días 5 y 20). El dinero se transfiere a tu cuenta registrada en 2-3 días hábiles después del procesamiento.",
			// },
			{
				question: "¿Cómo valido un pedido en el momento de la recogida?",
				answer:
					"El cliente te mostrará su código de recogida de 6 dígitos. En Pedidos, toca validar y escribe el código que te muestra el cliente.",
			},
			{
				question: "¿Qué hago si un cliente no recoge su pedido?",
				answer:
					"Si un cliente no aparece durante el horario de recogida, contacta al soporte. El pedido se marcará como no recogido según nuestros términos de servicio.",
			},
			{
				question: "¿Puedo editar un producto después de publicarlo?",
				answer:
					"Sí, puedes editar cualquier producto en cualquier momento desde su detalle. Los cambios se aplican inmediatamente.",
			},
			{
				question: "¿Cómo funcionan las reseñas?",
				answer:
					"Los clientes pueden dejar reseñas después de recoger su pedido. Las reseñas son públicas y ayudan a otros usuarios a decidir.",
			},
		],
		businessHelpSections: {
			products: {
				title: "Gestión de productos",
				sections: [
					{
						title: "Crear productos",
						items: [
							{
								title: "Nuevo producto",
								description:
									'Ve a la sección de Productos y toca "Crear nuevo producto". Completa el nombre, descripción, precio original, precio con descuento, cantidad disponible y horario de recogida.',
							},
							{
								title: "Precios sugeridos",
								description:
									"El precio con descuento debe ser menor al original. Recomendamos ofrecer al menos un " +
									`${DISCOUNT_MIN_PERCENT}% ` +
									"de descuento para atraer más compradores.",
							},
							{
								title: "Horarios de recogida",
								description:
									"Define ventanas de recogida para que los clientes sepan cuándo pasar por tu local. Puedes establecer múltiples horarios para un mismo producto.",
							},
						],
					},
					{
						title: "Editar productos",
						items: [
							{
								title: "Modificar existentes",
								description:
									'Ve al detalle del producto y toca "Editar". Puedes cambiar cualquier campo, incluyendo precio, cantidad y horarios. Los cambios se aplican inmediatamente.',
							},
							{
								title: "Pausar productos",
								description:
									"Si un producto no está disponible temporalmente, puedes pausarlo desde la edición. Los clientes no lo verán hasta que lo reactives.",
							},
						],
					},
					{
						title: "Administrar inventario",
						items: [
							{
								title: "Control de existencias",
								description:
									"Cada vez que un cliente compra, el inventario se actualiza automáticamente. Asegúrate de que la cantidad disponible sea precisa para evitar sobreventas.",
							},
							{
								title: "Productos agotados",
								description:
									'Cuando un producto se agota, se marca automáticamente como "Agotado". Puedes crear una nueva oferta para el día siguiente con existencias renovadas.',
							},
						],
					},
				],
			},
			payments: {
				title: "Pagos y facturación",
				sections: [
					// Oculta hasta habilitar la pasarela de pagos
					// {
					// 	title: "Cobros",
					// 	items: [
					// 		{
					// 			title: "Procesamiento de pagos",
					// 			description:
					// 				"Los pagos de tus clientes se procesan automáticamente a través de nuestra pasarela segura. Recibes el monto total de cada venta, menos la comisión acordada.",
					// 		},
					// 		{
					// 			title: "Comisiones",
					// 			description:
					// 				"La comisión por transacción se descuenta automáticamente de cada pago. Puedes consultar el desglose en tu sección de Pagos y Cobros.",
					// 		},
					// 	],
					// },
					// {
					// 	title: "Pagos",
					// 	items: [
					// 		{
					// 			title: "Calendario de pagos",
					// 			description:
					// 				"Los pagos se procesan dos veces al mes (días 5 y 20). El dinero se transfiere a tu cuenta bancaria registrada en un plazo de 2-3 días hábiles.",
					// 		},
					// 		{
					// 			title: "Consulta de pagos",
					// 			description:
					// 				'En la sección "Balance y Cobros" puedes ver el historial completo de transacciones, pagos procesados y próximos pagos.',
					// 		},
					// 	],
					// },
					// {
					// 	title: "Facturación",
					// 	items: [
					// 		{
					// 			title: "Facturas",
					// 			description:
					// 				"Puedes descargar facturas de cada período de pago desde la sección de Pagos. Las facturas incluyen el desglose de ventas, comisiones y montos transferidos.",
					// 		},
					// 		{
					// 			title: "Datos fiscales",
					// 			description:
					// 				"Asegúrate de mantener actualizados tus datos fiscales y cuenta bancaria en la configuración de tu perfil para evitar retrasos en los pagos.",
					// 		},
					// 	],
					// },
				],
			},
			guides: {
				title: "Guías y tutoriales",
				sections: [
					{
						title: "Empieza con Rolé",
						items: [
							{
								title: "Crea tu negocio",
								description:
									"Registra tu perfil de negocio con tu información, horarios y sucursales. Completa tus datos de cobro para recibir transferencias.",
							},
							{
								title: "Publica tu primera oferta",
								description:
									"Crea una oferta con un buen descuento para tus excedentes. Publica el día anterior para llegar a más clientes.",
							},
						],
					},
					{
						title: "Vende más",
						items: [
							{
								title: "Cupones y promociones",
								description:
									"Crea cupones desde la sección de Cupones para fidelizar clientes y monitorea su rendimiento en el historial.",
							},
							{
								title: "Tus sucursales",
								description:
									"Desde Mis Locales puedes gestionar cada sucursal con sus propios productos, horarios y pedidos.",
							},
						],
					},
				],
			},
			security: {
				title: "Políticas y seguridad",
				sections: [
					{
						title: "Tu información",
						items: [
							{
								title: "Privacidad",
								description:
									"Protegemos tus datos y los de tus clientes según nuestra política de privacidad. Nunca compartimos información bancaria.",
							},
							{
								title: "Cuenta y cobros",
								description:
									"Mantén actualizados tus datos fiscales y la cuenta bancaria en el perfil para evitar retrasos en los pagos.",
							},
						],
					},
					{
						title: "Términos del servicio",
						items: [
							{
								title: "Términos y condiciones",
								description:
									"El uso de la plataforma se rige por nuestros términos del servicio disponibles en la app.",
							},
							{
								title: "Política de cancelación",
								description:
									"Las órdenes no recogidas se gestionan según nuestros términos. Contacta a soporte si un cliente no aparece.",
							},
						],
					},
				],
			},
		},
		themeAppearance: "Apariencia",
		themeLight: "Claro",
		themeDark: "Oscuro",
		themeSystem: "Sistema",
		editBusinessTitle: "Editar negocio",
		editBusinessName: "Nombre del negocio",
		editBusinessDescription: "Descripción",
		editBusinessEmail: "Correo electrónico",
		editBusinessWebsite: "Sitio web",
		editBusinessSaved: "Perfil actualizado correctamente",
		editBusinessError: "No se pudo actualizar el perfil. Intenta de nuevo.",
		genericError: "Hubo un error inesperado. Intenta de nuevo.",
		paymentsTitle: "Balance y Cobros",
		totalCollected: "Total cobrado",
		pendingProcessing: "Por procesar",
		autoCutoff: "Corte automático en 3d",
		onePayout: "1 transferencia",
		payoutsCount: "transferencias",
		payoutsFilterAll: "Todos",
		payoutsFilterPaid: "Completados",
		payoutsFilterProcessing: "En proceso",
		noPayouts: "Sin transferencias",
		noPayoutsBody:
			"Las transferencias depositadas aparecerán aquí después del corte.",
		payoutCycleInfo:
			"Ciclo automático: transferencias directas quincenales (días 5 y 20). Los depósitos toman de 48 a 72 horas hábiles.",
		netTotal: "Total neto",
		settledOn: "Fecha de pago",
		accountingReconciliation: "Conciliación contable",
		totalGrossSales: "Total ventas brutas",
		bankFees: "Comisiones bancarias",
		netDeposit: "Depósito neto",
		periodInfo: "Periodo facturado",
		downloadReceipt: "Descargar comprobante",
		actions: "Acciones",
		address: "Dirección",
		cancel: "Cancelar",
		contactInfo: "Información de contacto",
		locationDetail: "Detalle de sucursal",
		noLocations: "Aún no hay locales",
		noLocationsHint:
			"Agrega tu primera sucursal para gestionar productos y pedidos por local.",
		editLocation: "Editar sucursal",
		editInformation: "Editar información",
		basicDetails: "Detalles básicos",
		geographicLocation: "Ubicación geográfica",
		fullAddress: "Dirección completa",
		addressFromMap: "Se obtiene del mapa al arrastrar el pin",
		zoneDetected: "Zona detectada",
		optionalPhone: "Teléfono de contacto (opcional)",
		mapUnavailable:
			"El mapa no está disponible en este dispositivo o no hay API key configurada. Ingresa las coordenadas manualmente.",
		useMyLocation: "Usar mi ubicación",
		expandMap: "Expandir mapa",
		confirmMapPin: "Confirmar ubicación",
		headquarter: "Sucursal principal",
		zone: "Zona",
		coordinates: "Coordenadas",
		couponsSubtitle: "Cupones y promociones para tus clientes",
		couponNew: "Nuevo",
		couponsActiveStat: "Activos",
		couponsUsesStat: "Usos totales",
		couponsUsesLoadedStat: "Usos (cargados)",
		couponsCreatedStat: "Creados",
		noCoupons: "Sin cupones todavía",
		noCouponsBody:
			"Lanza tu primera promoción para fidelizar clientes y reducir excedentes.",
		couponsHistory: "Historial de promociones",
		couponActive: "Activo",
		couponPaused: "Pausado",
		couponExpired: "Expirado",
		couponExhausted: "Agotado",
		couponInactive: "Inactivo",
		couponMenu: "Opciones del cupón",
		couponOff: "{value} de descuento",
		couponUses: "{n} usos",
		couponMinOrder: "Mín. compra",
		couponEdit: "Editar",
		couponCopy: "Copiar código",
		couponPause: "Pausar",
		couponActivate: "Activar",
		couponDelete: "Eliminar",
		couponDeleting: "Eliminando…",
		couponCodeLabel: "Código del cupón",
		couponCodeMinLength: "Mínimo 3 caracteres",
		couponTypeLabel: "Tipo de beneficio",
		couponTypePercentage: "Porcentaje",
		couponMaxPercentage: "El porcentaje máximo es 100%",
		couponMinPurchaseHint:
			"El cupón aplica solo si el carrito supera este monto.",
		couponExpiry: "Fecha de expiración",
		couponPickDate: "Elegir fecha",
		couponExpiryRequired: "La fecha de vencimiento es obligatoria.",
		couponUseLimit: "Límite de usos",
		couponAvailabilityHint:
			"Mientras esté inactivo, ningún cliente podrá usar el código.",
		notificationsSubtitle: "Configura cómo te mantenemos informado",
		notificationsBannerTitle: "Mantente informado",
		notificationsBannerBody: "No te pierdas ningún pedido importante",
		notificationsEventTypes: "Tipos de notificaciones",
		notificationsChannels: "Canales de notificación",
		notificationsNewOrders: "Nuevos pedidos",
		notificationsNewOrdersHint: "Notificación cuando recibes un nuevo pedido",
		notificationsPickupReady: "Hora de recogida",
		notificationsPickupReadyHint:
			"Recordatorio 30 minutos antes de la recogida",
		notificationsReviews: "Nuevas reseñas",
		notificationsReviewsHint: "Cuando un cliente deja una reseña",
		notificationsLowStock: "Stock bajo",
		notificationsLowStockHint: "Alerta cuando un producto tiene pocas unidades",
		notificationsDailySummary: "Resumen diario",
		notificationsDailySummaryHint:
			"Estadísticas del día al final de la jornada",
		notificationsPush: "Notificaciones push",
		notificationsEmail: "Email",
		notificationsSms: "SMS",
		notificationsWhatsapp: "WhatsApp",
		helpSubtitle: "Soporte y recursos",
		helpFaqTitle: "Preguntas frecuentes",
		helpFaqPayments: "Pagos y facturación",
		// Oculta hasta habilitar la pasarela de pagos
		helpFaqPaymentsAnswer:
			"En esta fase el pago se hace directamente en el comercio al recoger (pickup-only); la app no procesa pagos en línea.",
		helpFaqOrders: "Pedidos y recogidas",
		helpFaqOrdersAnswer:
			"Valida el código de recogida del cliente desde el detalle del pedido antes de entregarlo.",
		helpFaqOffers: "Ofertas y cupones",
		helpFaqOffersAnswer:
			"Crea cupones desde la sección de cupones y monitorea su rendimiento en el historial.",
		helpFaqLocations: "Locales y sucursales",
		helpFaqLocationsAnswer:
			"Gestiona tus sucursales desde Mis Locales; cada una tiene productos, horarios y pedidos propios.",
		helpMailSubject: "Contacto - Soporte de negocio",
		// Copy de los accesos del equipo (§9.2). La tarjeta de la sección
		// cuenta CUÁNTAS personas tienen acceso; la lista cuenta QUIÉN. Los
		// marcadores `{count}` y `{n}` los reemplaza el componente: este
		// archivo es un catálogo, no un formateador.
		//
		// Y los conteos que pueden ser UNO tienen su propia forma: «1 personas
		// con acceso» y «1 sucursales» no son español, y el caso de un solo
		// acceso es el caso normal de un negocio nuevo.
		staff: {
			title: "Equipo",
			sectionTitle: "Equipo y accesos",
			sectionSubtitle: "{count} personas con acceso",
			sectionSubtitleOne: "1 persona con acceso",
			manage: "Administrar",
			manageAccessibilityLabel: "Administrar los accesos del equipo",
			emptyTitle: "Aún no hay accesos",
			emptyBody: "Dale acceso a tu equipo para que retiren las ofertas por ti.",
			addAccess: "Dar acceso",
			addAccessAccessibilityLabel: "Dar de alta un acceso",
			roleOwner: "Dueño",
			roleManager: "Gerente",
			roleStaff: "Empleado",
			statusActive: "Activo",
			statusPaused: "Pausado",
			lastLogin: "Última entrada",
			neverLoggedIn: "Nunca ha entrado",
			locations: "{n} sucursales",
			locationsOne: "1 sucursal",
			allLocations: "Todas las sucursales",
			// El alcance vacío NO es «todo»: §5.1 dice que un gerente o un
			// empleado sin filas de alcance no alcanzan ningún recurso. Sólo
			// el dueño alcanza el negocio entero, con o sin filas.
			noLocations: "Sin sucursales",
			noLocationsWarning: "Sin sucursales, este acceso no alcanza ninguna.",
			sessionPolicy: "Política de sesión",
			sessionNever: "Sin expiración",
			sessionHours: "Sesión de {n} h",
			// El alta de un acceso (Task 8). El formulario y la tarjeta de
			// entrega viven en `business.staff` porque son de la misma sección:
			// lo que se escribe aquí y lo que se entrega después son el mismo
			// dato en dos momentos.
			//
			// El recordatorio del alias lleva el formato entre llaves porque es
			// LITERAL: `{código}@{slug}.role.ec` no es un marcador que alguien
			// interpole, es la forma que el sistema propone.
			newTitle: "Dar de alta un acceso",
			createAccess: "Crear acceso",
			identityTitle: "Identidad",
			nameLabel: "Nombre",
			nameHint: "El nombre con el que lo reconocerás en el equipo.",
			nameRequired: "Escribe un nombre",
			roleLabel: "Rol",
			roleHint:
				"El gerente administra al equipo; el empleado sólo retira ofertas.",
			locationsLabel: "Sucursales",
			locationsHint: "Marca las sucursales a las que llega este acceso.",
			locationsEmpty: "Este negocio aún no tiene sucursales.",
			locationsRequired: "Marca al menos una sucursal",
			aliasLabel: "Alias (correo)",
			aliasHint: "Vacío: el sistema propone {código}@{slug}.role.ec",
			aliasPlaceholder: "ana@panaderia.role.ec",
			aliasInvalid: "El alias debe ser un correo, como ana@panaderia.role.ec",
			aliasWarning:
				"Este dominio puede recibir correos. El empleado podría activar la recuperación de contraseña con esta dirección.",
			sessionShifts: "Por turnos",
			sessionShiftsHint: "La sesión dura 24 horas y después caduca.",
			sessionPersistentHint:
				"El acceso no caduca nunca. Es para el equipo propio.",
			deliveryTitle: "Tarjeta de entrega",
			deliveryAliasLabel: "Alias",
			deliveryPinLabel: "PIN",
			deliveryQrHint:
				"El QR lleva el alias: tu empleado lo escanea o lo teclea.",
			deliveryPinWarning:
				"El PIN no se puede recuperar: sólo se puede rotar. Anótalo y entrégaselo a tu empleado.",
			deliveryCopy: "Copiar",
			deliveryShare: "Compartir",
			deliveryCopied: "Alias y PIN copiados",
			deliveryCopyFailed: "No se pudo copiar. Cópialo a mano.",
			deliveryClose: "Listo, ya lo entregué",
			// La edición de un acceso (Task 9). El nombre NO se edita —ninguna
			// de las nueve rutas del §8 lo renombra—, así que en la edición se
			// MUESTRA como texto y no como un campo que alguien pueda
			// cambiar.
			editTitle: "Editar acceso",
			edit: "Editar",
			editAccessibilityLabel: "Editar el acceso de {name}",
			saveChanges: "Guardar cambios",
			editSaved: "Acceso actualizado",
			ownerNotEditable:
				"El acceso del dueño no se edita: la propiedad del negocio se transfiere.",
			nameReadOnly: "El nombre con el que lo reconoces no se cambia aquí.",
			// El alias no puede quedar vacío en la edición: es con lo que la
			// persona entra. «Vacío = lo propone el servidor» es una regla del
			// ALTA, no de la edición.
			aliasRequired: "El alias no puede quedar vacío",
			aliasEditHint: "Con este alias entra la persona. No puede quedar vacío.",
			// Las acciones sobre un acceso (Task 10). Cada confirmación dice
			// TRES cosas: qué pasa, qué NO pasa y qué hay que saber antes de
			// pulsar. Lo que no pasa es lo que más importa: quien rota el PIN
			// tiene que saber que las sesiones abiertas siguen vivas, y quien
			// pausa tiene que saber que el corte es AHORA.
			// El TÍTULO de la hoja nombra al acceso: «Acciones del acceso» no
			// dice de QUIÉN, y la hoja se abre sobre una persona concreta.
			actionsTitle: "Acciones de {name}",
			moreActionsAccessibilityLabel: "Más acciones del acceso de {name}",
			actionRotate: "Rotar PIN",
			actionPause: "Pausar",
			actionReactivate: "Reactivar",
			actionRemove: "Dar de baja",
			// Cada botón de la hoja dice A QUIÉN actúa: un lector de pantalla
			// anuncia cuatro acciones —rotar, pausar, reactivar, dar de baja—
			// y sin el objeto no sabe de qué se trata.
			actionRotateAccessibilityLabel: "Rotar el PIN de {name}",
			actionPauseAccessibilityLabel: "Pausar el acceso de {name}",
			actionReactivateAccessibilityLabel: "Reactivar el acceso de {name}",
			actionRemoveAccessibilityLabel: "Dar de baja el acceso de {name}",
			rotateTitle: "Rotar el PIN de {name}",
			rotateBody:
				"El PIN anterior deja de valer: hay que entregar el nuevo. Pero las sesiones abiertas siguen vivas —quien ya entró sigue dentro hasta que su sesión caduque—.",
			pauseTitle: "Pausar el acceso de {name}",
			pauseBody:
				"El acceso se corta ahora, incluidas las sesiones de tablet que estén abiertas. La persona no puede entrar hasta que lo actives de nuevo.",
			reactivateTitle: "Reactivar el acceso de {name}",
			reactivateBody:
				"La persona vuelve a poder entrar con su PIN y con su alias, como estaba antes de la pausa.",
			removeTitle: "Dar de baja el acceso de {name}",
			removeBody:
				"La persona no puede volver a entrar hasta que se le dé un acceso nuevo, y el alias no se recicla: ese correo queda quemado.",
			// El corte de emergencia (Task 12). Es la única operación que corta
			// el acceso de TODO el equipo de una vez, y su confirmación dice
			// TRES cosas: que corta todos los accesos del negocio, que con
			// ellos se van las sesiones abiertas, y —cuando quien corta es un
			// gerente— que también se corta su propio acceso (el servidor
			// corta a quien llama y sólo deja fuera al dueño).
			revokeAllTitle: "Cortar todos los accesos",
			revokeAllHeading: "Corte de emergencia",
			// La acción de confirmar NO repite el título de la ventana: el
			// lector de pantalla anuncia los dos y «Cortar todos los accesos»
			// dos veces seguidas suena a un botón que no dice qué hace.
			revokeAllConfirmAction: "Cortar los accesos",
			revokeAllAccessibilityLabel:
				"Cortar todos los accesos del equipo de este negocio",
			revokeAllBody:
				"Se cortan todos los accesos del equipo de este negocio, incluidas las sesiones abiertas de las tablets: quien esté dentro se queda fuera.",
			revokeAllManagerWarning:
				"El corte incluye también tu propio acceso: te vas a quedar fuera.",
			// El resultado se pinta en la tarjeta, no en un toast que se va: el
			// conteo es el que devolvió el API y el dueño queda fuera SÓLO si
			// la respuesta lo dice.
			revokeAllResult: "Se cortaron {count} accesos.",
			revokeAllResultOne: "Se cortó 1 acceso.",
			revokeAllResultOwnerSkipped:
				"El dueño del negocio quedó fuera del corte.",
			revokeAllResultEmpty: "No había accesos activos que cortar.",
			// La transferencia de la propiedad (Task 13). El copy dice las DOS
			// consecuencias —quién queda como dueño y quién queda como gerente—
			// y la condición que hereda el dueño: no se puede pausar, ni dar de
			// baja, ni borrar su cuenta mientras el negocio siga activo.
			//
			// Y el aviso del dueño intocable habla del ROL, no de una persona:
			// después de la transferencia el que entrega es un gerente —y un
			// gerente sí puede borrar su cuenta—, así que el aviso no le puede
			// atribuir esa condición a quien transfiere.
			// El TÍTULO de la hoja nombra al receptor: el aviso del lector de
			// pantalla tiene que decir a QUIÉN se le transfiere la propiedad, y
			// el disparador —«Transferir la propiedad»— no lo dice.
			transferSheetTitle: "Transferir la propiedad a {name}",
			transferAccessibilityLabel:
				"Transferir la propiedad del negocio a {name}",
			transferBody:
				"{name} pasa a ser el dueño del negocio y tú quedas como gerente, con el mismo alcance que tienes ahora.",
			transferOwnerWarning:
				"Un dueño no se puede pausar ni dar de baja, y no puede borrar su cuenta mientras el negocio siga activo.",
			transferTrigger: "Transferir la propiedad",
			transferConfirm: "Hacer a {name} el dueño",
			// Los nombres del aviso salen de la RESPUESTA del API, no de lo que
			// la app suponía: quien entrega y quien recibe quedan los dos con
			// un rol nuevo.
			transferSuccess:
				"Ahora {newOwner} es el dueño; {previousOwner} queda como gerente.",
			transferError: "No se pudo transferir la propiedad.",
		},
	},
	// Copy del panel multi-negocio (app/my-business/*). Antes vivía como
	// literales en la pantalla, fuera del catálogo.
	myBusiness: {
		dashboardTitle: "Panel de negocio",
		newBusiness: "Nuevo negocio",
		emptyTitle: "Aún no tienes negocios",
		emptyBody: "Registra tu negocio para empezar a vender excedentes.",
	},
	helpCenter: {
		title: "Centro de ayuda",
		searchHint: "Buscar en ayuda…",
		chat: "Chat",
		email: "Email",
		call: "Llamar",
		comingSoon: "Próximamente disponible",
		supportEmail: "soporte@role.ec",
		supportPhone: "+593 98 897 3278",
		mailSubject: "Contacto - Centro de ayuda",
		mailError: "No se pudo abrir el cliente de correo",
		callError: "No se pudo abrir el marcador telefónico",
		categoriesTitle: "Categorías",
		categoryAbout: "Sobre Rolé",
		categoryAboutSubtitle: "Cómo funciona y misión",
		categoryOrders: "Pedidos y recogidas",
		categoryOrdersSubtitle: "Comprar, recoger y cancelar",
		categoryPayments: "Pagos y reembolsos",
		categoryPaymentsSubtitle: "Métodos de pago y devoluciones",
		categoryPolicies: "Políticas y privacidad",
		categoryPoliciesSubtitle: "Términos y protección de datos",
		faqTitle: "Preguntas frecuentes",
		faqNoResults: "No encontramos resultados para tu búsqueda",
		contactTitle: "¿No encuentras lo que buscas?",
		contactSubtitle: "Nuestro equipo de soporte está disponible para ayudarte",
		contactCta: "Contactar soporte",
		scheduleTitle: "Horario de atención",
		scheduleWeekdays: "Lunes a Viernes: 8:00 - 20:00",
		scheduleWeekend: "Sábados: 9:00 - 18:00",
		faqs: [
			{
				question: "¿Cómo funciona Rolé?",
				answer:
					"Rolé conecta restaurantes y tiendas con excedente de comida con personas que quieren comprarla a precios reducidos. Encuentra ofertas cerca de ti, haz tu pedido y recógelo en el horario indicado.",
			},
			{
				question: "¿Qué es una bolsa sorpresa?",
				answer:
					"Una bolsa sorpresa es un paquete de comida que el negocio no pudo vender durante el día. El contenido varía según lo disponible, pero siempre vale más de lo que pagas.",
			},
			{
				question: "¿Cómo hago un pedido?",
				answer:
					"Busca ofertas en la app, selecciona la que te interese, elige la cantidad y confirma tu pedido. Recibirás un código de recogida para presentar en el local.",
			},
			{
				question: "¿Puedo cancelar un pedido?",
				answer:
					"Puedes cancelar un pedido mientras no haya sido confirmado por el negocio. Una vez confirmado, no es posible cancelar ni obtener reembolso.",
			},
			{
				question: "¿Qué pasa si llego tarde a la recogida?",
				answer:
					"Si llegas fuera del horario de recogida, el negocio puede negarse a entregarte el pedido. Te recomendamos llegar puntualmente. Si tienes un imprevisto, contacta al negocio directamente.",
			},
			// {
			// 	question: "¿Qué métodos de pago aceptan?",
			// 	answer:
			// 		"Aceptamos tarjetas de crédito y débito principales. El pago se procesa de forma segura al momento de confirmar tu pedido.",
			// },
			{
				question: "¿Puedo obtener un reembolso?",
				answer:
					"Los reembolsos se procesan solo en casos excepcionales, como productos en mal estado o errores del negocio. Contacta a soporte dentro de las 24 horas posteriores a la recogida.",
			},
			{
				question: "¿Cómo ayuda Rolé al medio ambiente?",
				answer:
					"Cada pedido en Rolé evita que comida en perfecto estado termine en la basura. Reducimos el desperdicio alimentario y las emisiones asociadas a la producción y transporte de alimentos que nadie consume.",
			},
		],
		detailOrdersTitle: "Pedidos y recogidas",
		detailOrdersSections: [
			{
				title: "Cómo hacer un pedido",
				items: [
					{
						title: "Buscar ofertas",
						description:
							"Explora las ofertas disponibles cerca de ti en la pantalla de inicio o usando el mapa. Cada oferta muestra el precio, la cantidad disponible y el horario de recogida.",
					},
					// {
					// 	title: "Seleccionar y pagar",
					// 	description:
					// 		"Toca la oferta que te interese, elige la cantidad y confirma tu pedido. El pago se procesa de forma segura al momento de confirmar.",
					// },
					{
						title: "Recibir código",
						description:
							"Después de confirmar, recibirás un código de recogida único. Guárdalo, lo necesitarás para recoger tu pedido.",
					},
				],
			},
			{
				title: "Recogida",
				items: [
					{
						title: "Cómo recoger",
						description:
							"Dirígete al local dentro del horario de recogida indicado. Muestra tu código de recogida al personal del negocio para recibir tu pedido.",
					},
					{
						title: "Llegar tarde",
						description:
							"Si llegas fuera del horario establecido, el negocio puede negarse a entregarte el pedido. Contacta al negocio directamente si tienes un imprevisto.",
					},
				],
			},
			{
				title: "Cancelaciones",
				items: [
					{
						title: "Antes de confirmar",
						description:
							"Puedes cancelar tu pedido sin problema mientras no haya sido confirmado por el negocio.",
					},
					{
						title: "Después de confirmar",
						description:
							"Una vez que el negocio confirma el pedido, no es posible cancelar ni obtener reembolso, a menos que sea por un error del negocio.",
					},
				],
			},
		],
		detailPaymentsTitle: "Pagos y reembolsos",
		// detailPaymentsSections: [
		// 	{
		// 		title: "Métodos de pago",
		// 		items: [
		// 			{
		// 				title: "Medios aceptados",
		// 				description:
		// 					"Aceptamos tarjetas de crédito y débito de las principales redes (Visa, Mastercard, American Express). El pago siempre se procesa de forma segura.",
		// 			},
		// 			{
		// 				title: "Seguridad",
		// 				description:
		// 					"Todos los pagos se procesan a través de pasarelas seguras con encriptación. No almacenamos información sensible de tu tarjeta.",
		// 			},
		// 		],
		// 	},
		// 	{
		// 		title: "Reembolsos",
		// 		items: [
		// 			{
		// 				title: "Casos elegibles",
		// 				description:
		// 					"Los reembolsos se procesan solo en casos excepcionales, como productos en mal estado, errores del negocio o pedidos no entregados por causas ajenas a ti.",
		// 			},
		// 			{
		// 				title: "Cómo solicitar",
		// 				description:
		// 					"Contacta a soporte dentro de las 24 horas posteriores a la recogida. Incluye los detalles de tu pedido y el motivo de tu solicitud.",
		// 			},
		// 			{
		// 				title: "Tiempo de procesamiento",
		// 				description:
		// 					"Una vez aprobado, el reembolso se verá reflejado en tu método de pago original en un plazo de 5 a 10 días hábiles.",
		// 			},
		// 		],
		// 	},
		// ],
		detailPoliciesTitle: "Políticas y privacidad",
		detailPoliciesSections: [
			{
				title: "Documentos legales",
				items: [
					{
						title: "Términos y condiciones",
						description: "Lee los términos que rigen el uso de Rolé",
						href: "/profile/terms",
					},
					{
						title: "Política de privacidad",
						description: "Conoce cómo protegemos tus datos",
						href: "/profile/privacy",
					},
				],
			},
		],
	},
	aboutScreen: {
		title: "Sobre nosotros",
		heroTitle: "La comida deliciosa no debería terminar en la basura.",
		heroBody:
			"Cada año, toneladas de comida perfectamente buena se desperdicia en comercios que no logran venderla a tiempo. A nosotros no nos parece bien.",
		ideaTitle: "La idea",
		ideaBody:
			"Rolé nació de una observación simple: comercios de barrio tiran comida buena al final del día y, a la vez, muchas personas buscan opciones accesibles para comer bien. Conectamos esos dos extremos. Los comercios recuperan valor de su excedente y los usuarios disfrutan comida de calidad con descuentos que cada comercio marca sobre el precio original.",
		missionTitle: "La misión",
		missionBody:
			"Reducir el desperdicio de alimentos mientras construimos comunidades más conscientes y solidarias. No buscamos reemplazar la compra regular: queremos que el excedente que ya existe llegue a alguien que lo disfrute. Cada bolsa rescatada es un pequeño triunfo contra el desperdicio.",
		howTitle: "Cómo funciona",
		howBody:
			"No somos un delivery ni un intermediario de pago. Somos una plataforma que conecta comercios con excedente y personas que quieren aprovecharlo. La reserva es gratuita, el pago se hace directo en el comercio y la recogida es presencial. Simple y transparente: cada local elige un plan con una comisión por bolsa, informada antes de firmar.",
		statsTitle: "El impacto hasta hoy",
		statsSubtitle: "Números que cuentan",
		statUsers: "usuarios activos",
		statUsersValue: "15+",
		statBusinesses: "comercios aliados",
		statBusinessesValue: "13+",
		statMeals: "comidas salvadas",
		statMealsValue: "7+",
		principlesEyebrow: "Lo que nos guía",
		principlesTitle: "Cuatro principios",
		principle1Title: "Menos desperdicio",
		principle1Body:
			"Cada comida rescatada es una menos en la basura. Medimos y publicamos nuestro impacto colectivo porque lo que se mide, mejora.",
		principle2Title: "Comunidad primero",
		principle2Body:
			"Conectamos comercios locales con personas del barrio. No somos un marketplace anónimo: fomentamos relaciones que se repiten.",
		principle3Title: "Acceso real",
		principle3Body:
			"Comida de calidad no debería ser lujo. Hacemos que sea accesible para más personas mientras los comercios recuperan valor.",
		principle4Title: "Simple por diseño",
		principle4Body:
			"Sin papeles, sin suscripciones, sin pasos extra. Si una funcionalidad no reduce fricción, no la construimos.",
	},
	termsScreen: {
		title: "Términos y condiciones",
		updatedAt: "Última actualización: 19 de abril de 2026",
		contactEmail: "legal@role.ec",
		sections: [
			{
				title: "1. Aceptación y objeto",
				content:
					"Estos Términos regulan el uso de Rolé (app y web) operado por {controllerIdentity}. Al crear cuenta o usar el servicio aceptas estos términos. Si no estás de acuerdo, no uses la plataforma.",
			},
			{
				title: "2. El servicio e intermediación",
				content:
					"Rolé es una plataforma tecnológica que intermedia entre comercios con excedente y usuarios. No produce, comercializa ni transporta alimentos; no es empleador de comercios o repartidores. Las ofertas son publicadas por los comercios y su contenido puede variar.",
			},
			{
				title: "3. Registro y cuenta",
				content:
					"El registro es gratuito y requiere datos veraces. Eres responsable de tu contraseña y de la actividad en tu cuenta. Cuenta personal, única e intransferible. Podemos suspender cuentas con datos falsos o uso indebido.",
			},
			{
				title: "4. Reservas, pagos y recogida",
				content:
					"La reserva en la app confirma tu lugar; el pago se realiza directamente en el comercio al recoger (pickup-only). No cobramos en la app en esta fase. Acude en el horario indicado con tu código de reserva.",
			},
			{
				title: "5. Cancelaciones y no show",
				content:
					"Puedes cancelar sin costo antes del cierre de la ventana de recogida. Las reservas no recogidas se liberan y afectan tu historial; no hay reembolso si ya pagaste en el comercio (aplica criterio del comercio).",
			},
			{
				title: "6. Obligaciones del usuario",
				content:
					"Usar la plataforma de forma diligente, respetar horarios, no revender, no crear cuentas duplicadas y no interferir con el servicio. Reseñas, fotos y mensajes son tu responsabilidad: contenido ilegal, violento, discriminatorio o que suplante a otra persona está prohibido con tolerancia cero. Puedes reportarlo desde la app; retiramos el contenido, limitamos la cuenta del autor y lo escalamos a moderación. El incumplimiento puede implicar suspensión.",
			},
			{
				title: "7. Obligaciones del comercio y exoneración",
				content:
					"El comercio responde por la calidad, seguridad, legalidad y etiquetado de sus productos. Rolé, como intermediario tecnológico, no asume responsabilidad por falta de disponibilidad, calidad o efectos del consumo, sin perjuicio de mediar ante reclamos.",
			},
			{
				title: "8. Propiedad intelectual y uso",
				content:
					"Textos, marcas, logos y diseño son de Rolé o licenciados. No puedes copiar, extraer o usar el contenido sin autorización. El uso indebido habilita baja y acciones legales.",
			},
			{
				title: "9. Cambios, ley y contacto",
				content:
					"Podemos actualizar estos términos y notificar cambios relevantes en la app/web. Se rigen por leyes de la República del Ecuador, jurisdicción tribunales de Quito. Contacto legal: {contactEmail}.",
			},
		],
	},
	privacyScreen: {
		title: "Política de privacidad",
		updatedAt: "Última actualización: 19 de abril de 2026",
		contactEmail: "privacidad@role.ec",
		sections: [
			{
				title: "1. Responsable del tratamiento",
				content:
					"{controllerIdentity} es responsable del tratamiento. Contacto de privacidad: {contactEmail}. Este aviso se rige por la LOPDP (RO 459, 26-may-2021) y su Reglamento.",
			},
			{
				title: "2. Normativa aplicable",
				content:
					"Tratamos tus datos conforme a la LOPDP, su Reglamento y la Constitución (Art. 66.19). La política se interpreta bajo ley ecuatoriana y jurisdicción de Quito.",
			},
			{
				title: "3. Datos que recopilamos",
				content:
					"En la web: IP anonimizada, navegador/SO, páginas vistas, duración, fecha/hora y referer. En la app: identificador de dispositivo para notificaciones y, solo si aceptas analítica, informes de errores. Voluntarios: nombre, correo, teléfono, ubicación aproximada, preferencias y datos de reserva (oferta, comercio, horario).",
			},
			{
				title: "4. Finalidades",
				content:
					"Proveer el servicio; procesar reservas y coordinar recogidas; mostrarte ofertas cercanas; enviarte notificaciones transaccionales; mejorar la experiencia y estadísticas agregadas; cumplir obligaciones legales y prevenir fraude.",
			},
			{
				title: "5. Base legal",
				content:
					"Ejecución del contrato (reserva), consentimiento (marketing/cookies no esenciales), cumplimiento legal y medidas de seguridad del servicio (LOPDP art. 37). Puedes retirar el consentimiento sin afectar tratamientos previos.",
			},
			{
				title: "6. Conservación",
				content:
					"No guardamos logs de navegación propios: los registros de los proveedores siguen su política. Cuenta, perfil y preferencias: mientras mantengas la cuenta. Al darte de baja se suprimen o anonimizan de inmediato; reservas e importes se conservan anonimizados por obligaciones contables, con 24 meses como plazo máximo declarado. Los device tokens inactivos se limpian semanalmente. Contacto: hasta revocar consentimiento.",
			},
			{
				title: "7. Destinatarios y transferencias",
				content:
					"Compartimos lo mínimo con comercios (tu reserva) y encargados técnicos: Supabase (BD), Vercel (hosting), Sentry (observabilidad), Firebase/Google (push y mapas). Algunos servidores están en EE. UU./UE. Para conocer las garantías aplicables a esas transferencias, escribe a {contactEmail}.",
			},
			{
				title: "8. Tus derechos",
				content:
					"Acceso, rectificación, supresión, oposición, portabilidad, limitación y a no ser objeto de decisiones automatizadas. En Ajustes puedes rectificar tus datos, revocar consentimientos, exportar tus datos en JSON y solicitar la baja de tu cuenta. Para cualquier otra solicitud escribe a {contactEmail} con cédula, derecho y medio de respuesta. Respondemos en máximo 15 días (LOPDP arts. 13–16) o 10 días si es petición directa (art. 62 LOPDP); puedes reclamar ante la SPDP.",
			},
			{
				title: "9. Seguridad",
				content:
					"Cifrado SSL/HTTPS, control de accesos, RLS, backups y actualizaciones. Ante una brecha con riesgo notificamos a la SPDP y a ARCOTEL en hasta 5 días y a ti en hasta 3 días; si un encargado la detecta, nos avisa en 2 días.",
			},
			{
				title: "10. Cookies",
				content:
					"Usamos almacenamiento técnico y fuentes de terceros (Google Maps, Sentry). En la web puedes aceptar o rechazar las fuentes no esenciales; no hay panel de configuración por categorías en esta versión. En la app puedes revocar la analítica desde Ajustes.",
			},
			{
				title: "11. Cambios y contacto",
				content:
					"Podemos actualizar esta política y publicaremos la nueva versión aquí con fecha de vigencia. Contacto: {contactEmail}. Jurisdicción: tribunales de Quito.",
			},
		],
	},
	landing: {
		heroTitleA: "Comida deliciosa, ",
		heroTitleB: "precios increíbles",
		heroBody:
			"Rescata comida de calidad de tus comercios favoritos a precio reducido. Ahorra dinero mientras ayudas al planeta.",
		downloadOn: "Descargar en",
		availableOn: "Disponible en",
		appStore: "App Store",
		googlePlay: "Google Play",
		usersActive: "Usuarios activos",
		businessesCount: "Comercios",
		mealsSaved: "Comidas salvadas",
		whyTitle: "¿Por qué elegir Rolé?",
		whyBody:
			"Una solución que beneficia a todos: comercios, usuarios y el planeta",
		featureReduce: "Reduce el desperdicio",
		featureReduceBody:
			"Ayuda a restaurantes y comercios a reducir el desperdicio de alimentos mientras ahorras dinero.",
		featureSave: DISCOUNT_MAX_CLAIM,
		featureSaveBody:
			"Obtén productos de calidad a precios increíbles. Cada comercio marca su descuento sobre el precio original y lo ves antes de reservar.",
		featureImpact: "Impacto positivo",
		featureImpactBody:
			"Cada compra que haces ayuda al planeta y apoya a los comercios locales de tu ciudad.",
		featureEasy: "Fácil y rápido",
		featureEasyBody:
			"Reserva en segundos, recoge cuando te convenga. Todo desde tu móvil.",
		howTitle: "¿Cómo funciona?",
		howStep1: "Explora",
		howStep1Body: "Descubre ofertas de comida cerca de ti a precios reducidos.",
		howStep2: "Reserva",
		howStep2Body: "Reserva en segundos y recibe tu código de recogida.",
		howStep3: "Recoge",
		howStep3Body: "Pasa por el comercio y recupera tu comida. ¡Listo!",
		testimonialsTitle: "Lo que dicen nuestros usuarios",
		faqTitle: "Preguntas frecuentes",
		contactTitle: "¿Hablamos?",
		contactBody: "Escríbenos y te respondemos lo antes posible.",
		contactButton: "Contacto",
		ctaTitle: "Únete al movimiento",
		ctaBody: "Menos desperdicio, más comunidad. Descarga Rolé y empieza hoy.",
		footerRights: "Todos los derechos reservados.",
		howItWorks: "Cómo funciona",
		forBusiness: "Para negocios",
		about: "Sobre nosotros",
		contact: "Contacto",
		aboutBody:
			"Rolé nace con una misión simple: evitar que la comida excedente se desperdicie. Conectamos comercios locales con personas que quieren comer bien por menos, reduciendo el desperdicio de alimentos y apoyando a la economía local. Cada rescate cuenta.",
		termsBody:
			"Al usar Rolé aceptas estos términos. Rolé conecta a comercios con usuarios; cada reserva se rige por las reglas del comercio participante. El uso de la plataforma es personal e intransferible. Nos reservamos el derecho de suspender cuentas que infrinjan estas reglas. Los precios y disponibilidad pueden cambiar sin previo aviso según indique el comercio.",
		privacyBody:
			"En Rolé respetamos tu privacidad. Solo recopilamos los datos necesarios para operar el servicio: tu cuenta, tus reservas y tus preferencias. Nunca vendemos tus datos a terceros. Puedes solicitar la eliminación de tu cuenta y tus datos en cualquier momento escribiéndonos.",
		howItWorksBody:
			"Explora ofertas de comida cerca de ti, reserva la que más te guste en segundos y recoge tu pedido en el horario indicado. Cada reserva genera un código de recogida único que mostrarás en el comercio. Así de simple: menos desperdicio, más sabor.",
		login: "Iniciar sesión",
		signup: "Registrarse",
		createAccount: "Crear cuenta",
		openApp: "Abrir la app",
		terms: "Términos",
		privacy: "Privacidad",
		help: "Ayuda",
		stats: {
			users: "50K+",
			businesses: "2000+",
			meals: "100K+",
		},
	},
	// ── Onboarding de primera visita (gate + pager de 3 pasos) ─────
	// Audiencia consumer: parte del copy se reutiliza de app.tagline y
	// landing.feature*/howItWorks*; el resto (ciclo/entrada) es propio.
	// Audiencia business: copy espejo de vendedor + pestañas del panel.
	onboarding: {
		skip: "Saltar",
		start: "Empezar",
		stepOf: "Paso {n} de {total}",
		// Ciclo consumer: la pieza que un primera-timer no infiere de la UI.
		cycleReserve: "Reserva",
		cyclePay: "Paga",
		cyclePickup: "Recoge con QR",
		// Cuerpo del ciclo consumer: el código de recogida único y su ventana.
		cycleBody:
			"Cada reserva genera un código de recogida único: muéstralo en el comercio dentro del horario indicado y recoge tu pedido. Así de simple.",
		// Entrada consumer: entrar a la app, sin prometer permiso de ubicación
		// (lo gestiona LocationSelector desde el inicio).
		entryTitle: "Ofertas cerca de ti",
		entryBody:
			"Ya dentro de la app verás las ofertas disponibles por zona y podrás reservar en segundos. Puedes cambiar tu ubicación cuando quieras desde el inicio.",
		business: {
			valueTitle: "Convierte tu excedente en ingresos",
			valueBody:
				"Lo que hoy acabaría en la basura puede venderse: publica tu excedente en Rolé y recupera parte de su valor. Menos merma, más ingresos.",
			valueLabel: "Menos desperdicio, más ingresos",
			cyclePublish: "Publica",
			cycleReceive: "Recibe pedidos",
			cyclePickup: "Entrega con QR",
			cycleBody:
				"Publica tu excedente en minutos, recibe los pedidos en la app y entrégalos validando el código QR del cliente dentro de su ventana de recogida.",
			panelTitle: "Tu negocio en tres pestañas",
		},
	},
	// Copy del BUZÓN DE REPORTES DE ERRORES (features/bug-report): lo que la
	// capa de datos necesita y el copy de la pantalla, en la misma sección.
	//
	// Los tres mensajes de imagen son de RECHAZO EN CLIENTE y por eso son
	// distintos entre sí: "no la pudimos leer" y "es demasiado grande" piden
	// acciones distintas —una re-toma o un archivo distinto, y una captura más
	// liviana— y un único "imagen inválida" haría que el usuario pruebe al azar.
	// El copy no dice "5 MB" porque el número está en `MAX_REPORT_IMAGE_BYTES` y
	// en el bucket: dos fuentes de la verdad para el mismo límite divergen.
	bugReport: {
		// Copy de la PANTALLA (Task 8). El mismo string es título del sheet,
		// encabezado de la ruta y texto de las dos entradas —perfil y panel—:
		// son tres superficies de la misma acción y el usuario tiene que
		// reconocerlas como la misma.
		title: "Reportar un problema",
		reportedContentSummary: "Contenido reportado: reseña {id}",
		summaryLabel: "Resumen",
		summaryHint: "Una línea: qué estabas haciendo y qué pasó.",
		descriptionLabel: "Detalles (opcional)",
		descriptionHint: "Pasos para reproducirlo y qué esperabas que pasara.",
		addImage: "Agregar captura",
		// El `{n}` lo pone la miniatura con su índice de uno. Hay varios botones
		// iguales en pantalla, y sin el número el lector de pantalla anuncia
		// "Quitar captura" cinco veces sin que el usuario sepa cuál quita.
		removeImage: "Quitar la captura {n}",
		captureAlt: "Captura {n} adjunta al reporte",
		// El `{max}` lo reemplaza la pantalla con `MAX_REPORT_IMAGES` y el
		// `{n}` con lo que ya se adjuntó. Es el contador que hace accionable al
		// `errorTooManyImages`: sin él el usuario no sabe cuánto le falta.
		imageCount: "{n} de {max} capturas adjuntas",
		submit: "Enviar reporte",
		errorSummaryRequired:
			"Escribe un resumen para que podamos entender qué pasó.",
		// El `{max}` lo resuelve el DOMINIO, que es quien tiene la constante
		// (`conMax` en `domain/bug-report.ts`), y no esta pantalla: estos tres
		// mensajes los lanza la frontera, no un componente, así que no hay nadie
		// aguas arriba que pueda resolver el placeholder y se leería crudo al
		// usuario. El número es lo que hace accionable el rechazo: sin él, la
		// única reacción posible es borrar el texto entero y empezar de cero.
		errorSummaryTooLong:
			"El resumen es demasiado largo. Cuéntalo en {max} caracteres o menos.",
		errorDescriptionTooLong:
			"La descripción es demasiado larga. Cuéntala en {max} caracteres o menos.",
		errorImageNotSupported:
			"No pudimos leer esa imagen. Vuelve a tomarla o elige un archivo.",
		errorImageTooLarge:
			"Esa imagen es demasiado grande. Prueba con una captura más liviana.",
		errorImageUploadFailed: "No pudimos adjuntar la imagen.",
		// El 5 va como `{max}` y lo resuelve el DOMINIO, en el punto donde lanza el
		// error. Antes iba escrito a mano, y el comentario que acompañaba a esta
		// línea señalaba la corrección de fondo como pendiente: este texto no es
		// solo de la pantalla, lo lanza `assertReportImageCount` y ese mensaje
		// viaja como `AppError` a cualquier consumidor futuro, así que un `{max}`
		// sin resolver salía crudo al usuario. Ahora hay un solo número y vive
		// junto a la constante que lo define.
		errorTooManyImages: "Adjuntá hasta {max} capturas.",
		errorNotSignedIn: "Inicia sesión para enviar un reporte.",
		errorSubmitFailed: "No pudimos enviar tu reporte.",
	},
	// ── Avisos del operador (features/announcements) ────────────────
	//
	// Las etiquetas de los botones viven acá y no en `common.*` a propósito:
	// distinguir "cerrar" de "entendido" ES la regla del producto —un `required`
	// solo sale de la cola con el acknowledgement— y dos etiquetas parecidas
	// escondidas en un catálogo genérico son el terreno donde alguien las
	// termina cruzando. Que `dismissBatch` diga hoy lo mismo que `common.close`
	// no es un ahorro: si mañana cambia a «Entendido», el diff tiene que mostrar
	// que cambió para el modal y para el resto de la app por separado.
	announcements: {
		// Los dos rótulos son la mitad del producto: sin ellos, un `required` y
		// un `info` se ven igual y la persona no sabe si tiene que hacer algo.
		requiredBadge: "Obligatorio",
		infoBadge: "Novedad",
		// "Entendido" y no "Cerrar": el botón no cierra, REGISTRA que la persona
		// lo leyó. Es el gesto que no se puede deshacer.
		acknowledge: "Entendido",
		// Un solo botón para el lote, y su etiqueta dice si avanza o descarta:
		// en la última página descarta el LOTE entero, no el aviso de la página.
		nextPage: "Siguiente",
		dismissBatch: "Cerrar",
		// El `{n}` y el `{total}` los compone el modal. Con un solo aviso no se
		// pinta: "1 de 1" no informa nada y hace creer que hay más detrás.
		pageCount: "{n} de {total}",
		// Por qué se puede ir sin entenderlo. Sin esta línea, cerrar el modal y
		// que el aviso vuelva en la próxima apertura se lee como una falla.
		requiredHint:
			"Podés seguir usando la app. Este aviso te va a volver a aparecer hasta que lo marques como entendido.",
		// Fallback del acknowledgement: lo muestra el modal, y solo si la
		// escritura falla. El mensaje crudo del driver nunca llega acá —la
		// taxonomía del mapper lo conserva para Sentry y lo cambia por esto—.
		acknowledgeFailed:
			"No pudimos guardar que lo viste. Revisá tu conexión y probá otra vez.",
		// ── La pantalla de "ver todos" ────────────────────────────────
		//
		// El rótulo de la lista vive acá y no en `profile.*` aunque la fila del
		// menú y el título de la pantalla sean la misma puerta: dos textos para la
		// misma pantalla es la forma de que uno de los dos quede viejo sin que el
		// otro avise.
		listTitle: "Avisos",
		// Los tres estados tienen que distinguirse de un vistazo. "Cerrado" no
		// serviría para ninguno de los dos últimos: un aviso entendido dejó fila
		// en el servidor y uno silenciado NO —no registró que se lo haya leído—,
		// así que llamarlos igual sería mentirle sobre lo que pasó.
		statePending: "Pendiente",
		stateAcknowledged: "Entendido",
		stateDismissed: "Silenciado",
		// El gesto hermano del «Entendido», y por eso otra etiqueta y no un
		// «Cerrar»: silenciar esconde el aviso, entenderlo lo registra.
		silence: "Silenciar",
		// Para qué existe el botón y qué NO hace. Sin esta línea, «Silenciar» se
		// lee como «quedarme con esto» y el obligatorio vuelve a salir sin que la
		// persona entienda que no hizo nada con él.
		silenceHint:
			"Silenciarlo lo esconde en este teléfono y no registra que lo viste, así que puede volver a aparecer.",
		// Una lista sin avisos es el estado normal de una app que todavía no
		// publicó nada: dice qué pasa después para que no se lea como una falla.
		listEmptyTitle: "Todavía no hay avisos",
		listEmptyMessage:
			"Cuando Rolé publique un aviso para vos, lo vas a ver acá.",
		// El motivo de una lectura que falló. El mensaje crudo del driver no
		// llega a la pantalla por la misma razón que en `acknowledgeFailed`.
		listFailed: "No pudimos cargar los avisos.",
	},
	// ── Sonda de diagnóstico de Google Maps (src/dev/) ────────────
	// No es una ruta: vive fuera de `app/` para que no entre en el router.
	// Su copy vive aquí igual para respetar el contrato de i18n.
	dev: {
		mapDiagnostic: {
			title: "Diagnóstico de Google Maps — Ciudad de México",
			back: "Volver a la pantalla anterior",
			callbackState: "onMapReady: {ready} · onMapLoaded: {loaded}",
			callbackNote:
				"Son señales de callbacks; no prueban que se hayan descargado los mosaicos del mapa.",
			nativeOnly: "El mapa está disponible solo en iOS y Android.",
		},
	},
} as const;

export type StringKey = keyof typeof strings;
