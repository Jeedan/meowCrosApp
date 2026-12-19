import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { NotificationFormOutput } from "@shared/index";
import { useQuery } from "@tanstack/react-query";

async function getNotificationSettings() {
	const url = `${endpoints.notifications}`;
	const response = await apiRequest<NotificationFormOutput>(
		url,
		"GET",
		undefined,
	);
	return response;
}

export default function useNotificationSettings() {
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();
	const userId = session?.user.id;

	const query = useQuery({
		queryKey: [queryKeys.notifications, userId],
		queryFn: getNotificationSettings,
		enabled: !!userId,
	});

	return {
		notificationSettings: userId ? query.data : undefined,
		isLoading: isSessionPending || (!!userId && query.isLoading),
		isError: !!userId && query.isError,
		error: userId ? query.error : null,
	};
}
