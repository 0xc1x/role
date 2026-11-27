import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { toast } from "sonner-native";

import { supabase } from "@/src/core/supabase/client";
import { strings } from "@/src/core/i18n/strings";

import { authRepository } from "./data/repository";
import { useAuthStore } from "./store";

/**
 * Baja de cuenta (LOPDP art. 15) como mutación, no como lógica dentro de la
 * pantalla (AGENTS.md: componentes → hooks → repos → Supabase).
 *
 * `signOut()` puede fallar si el API ya revocó las sesiones: el estado local
 * se limpia de todas formas para no dejar una cuenta borrada "dentro" de la
 * app. El error del servidor no se disfraza de éxito.
 */
export function useDeleteAccount() {
	const router = useRouter();
	return useMutation({
		mutationFn: () => authRepository.deleteAccount(),
		onSuccess: async () => {
			await supabase.auth.signOut().catch(() => undefined);
			useAuthStore.getState().clear();
			toast.success(strings.settings.deleteAccountSuccess);
			router.replace("/login");
		},
		onError: () => toast.error(strings.common.error),
	});
}
