import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { NotificationFormOutput } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function ensureNotificationSettings() {
	// POST /notifications/ensure
	const url = `${endpoints.notifications}/ensure`;
	return await apiRequest<NotificationFormOutput>(url, "POST", undefined);
}

export default function useEnsureNotificationSettings() {
	const queryClient = useQueryClient();

	const { data: session } = authClient.useSession();
	const userId = session?.user.id;

	const mutation = useMutation({
		mutationKey: [queryKeys.notifications, userId],
		mutationFn: ensureNotificationSettings,
		onSuccess: (notifs) => {
			if (!userId) return;

			queryClient.setQueryData([queryKeys.notifications, userId], notifs);
		},
		onError: (error) => {
			// Display a toast message
			console.error(
				"Failed to create or update Notification settings",
				`${error.message ?? "Something went wrong."}`,
			);
			// showToast(
			// 	"error",
			// 	"Failed to create or update Notification settings",
			// 	`${error.message ?? "Something went wrong."}`,
			// );
		},
	});

	return mutation;
}
