import { authClient } from "@/lib/auth-client";
import { Redirect } from "expo-router";

export default function Index() {
	const { data: session, isPending } = authClient.useSession();
	// display splash screen
	if (isPending) {
		return null;
	}

	if (!session?.session) {
		return <Redirect href="/(app)/signIn" />;
	}

	return <Redirect href="/dashboard" />;
}
