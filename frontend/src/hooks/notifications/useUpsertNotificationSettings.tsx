import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { NotificationFormOutput } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function upsertNotificationSettings(data: NotificationFormOutput) {
  // PUT /notifications
  const url = `${endpoints.notifications}`;
  return await apiRequest<NotificationFormOutput>(url, "PUT", data);
}

export default function useUpsertNotificationSettings() {
  const queryClient = useQueryClient();

  const { data: session } = authClient.useSession();

  const userId = session?.user.id;
  const queryKey = [queryKeys.notifications, userId];
  const mutation = useMutation({
    mutationFn: upsertNotificationSettings,
    mutationKey: queryKey,
    onError: (error) => {
      // Display a toast message
      console.error(
        "Failed to create or update Notification settings",
        `${error.message ?? "Something went wrong."}`,
      );
    },
    onSuccess: (notifs) => {
      if (!userId) return;
      // Update the query cache with the new notification settings
      queryClient.setQueryData(queryKey, notifs);
    },
  });
  return mutation;
}
