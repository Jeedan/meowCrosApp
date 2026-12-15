import { authClient } from "@/lib/auth-client";
import { Redirect } from "expo-router";

export default function Index() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return null;
	}

	if (!session?.session) {
		return <Redirect href="/signin" />;
	}

	return <Redirect href="/dashboard" />;
}
