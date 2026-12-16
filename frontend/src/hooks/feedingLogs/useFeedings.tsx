import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { FeedingLogResponse } from "@shared/index";
import { useIsMutating, useQuery } from "@tanstack/react-query";

type FeedingDateParams = {
	startDate: string;
	endDate?: string;
};

// pass a date
// "http://localhost:3000/api/v1/feedings?timezone=Europe%2FIstanbul&from=2026-11-22&to=2026-11-30"
async function getFeedings(date: FeedingDateParams, signal?: AbortSignal) {
	console.log("GET feedings started", Date.now());
	const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	const params = new URLSearchParams({
		timezone,
		from: date.startDate,
	});

	if (date.endDate) {
		params.set("to", date.endDate);
	}

	const url = `${endpoints.feedingLogs}?${params.toString()}`;
	const response = await apiRequest<FeedingLogResponse[]>(
		url,
		"GET",
		undefined,
		signal,
	);
	console.log("GET feedings completed", Date.now());
	return response;
}

export default function useFeedings(date: FeedingDateParams) {
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();
	const userId = session?.user.id;
	const { startDate, endDate } = date;

	const isCreatingFeeding =
		useIsMutating({
			mutationKey: [queryKeys.feedingLogs, "create"],
		}) > 0;

	const query = useQuery({
		queryKey: [queryKeys.feedingLogs, userId, startDate, endDate],
		queryFn: ({ signal }) => getFeedings({ startDate, endDate }, signal),
		enabled: !!userId && !isCreatingFeeding,
		staleTime: 5_000,
	});

	return {
		feedings: userId ? (query.data ?? []) : [],
		isLoading: isSessionPending
			? query.isLoading
			: !!userId && query.isLoading,
		isError: !!userId && query.isError,
		error: userId ? query.error : null,
	};
}
