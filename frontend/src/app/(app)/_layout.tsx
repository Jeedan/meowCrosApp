import ErrorScreen from "@/components/ErrorScreen";
import LoadingSpinner from "@/components/loading/LoadingSpinner";
import useCatProfile from "@/hooks/catProfile/useCatProfile";
import { authClient } from "@/lib/auth-client";
import { colors, typography } from "@/styles/global";
import { Redirect, Stack } from "expo-router";
import { StyleSheet } from "react-native";

export default function RootLayout() {
	const { data: session, isPending } = authClient.useSession();

	const {
		cat,
		isLoading: isCatProfileLoading,
		isError: isCatProfileError,
		error: isCatError,
		isFetching: isCatProfileFetching,
		refetch: refetchCatProfile,
	} = useCatProfile();

	if (isPending) {
		return <LoadingSpinner message="Logging in..." />;
	}

	if (!session?.session) {
		return <Redirect href="/signIn" />;
	}

	if (isCatProfileLoading) {
		return <LoadingSpinner message="Fetching Cat Profile..." />;
	}

	// retry for non 404 errors
	if (isCatProfileError) {
		return (
			<ErrorScreen
				message={isCatError?.message}
				onRetry={() => void refetchCatProfile()}
				isRetrying={isCatProfileFetching}
			/>
		);
	}

	if (!cat) {
		return <Redirect href="/onboarding" />;
	}

	return (
		<Stack>
			<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
			<Stack.Screen
				name="addmeal"
				options={{
					title: "Add Meal",
					headerShown: true,
					headerTitleAlign: "center",
					headerTitleStyle: styles.titleStyle,
					headerStyle: styles.headerStyle,
					headerTintColor: colors.text,
				}}
			/>
			<Stack.Screen
				name="addfood"
				options={{
					title: "Add Food",
					headerShown: true,
					headerTitleAlign: "center",
					headerTitleStyle: styles.titleStyle,
					headerStyle: styles.headerStyle,
					headerTintColor: colors.text,
				}}
			/>
			<Stack.Screen
				name="foodpicker"
				options={{
					title: "Pick a Food",
					headerShown: true,
					headerTitleAlign: "center",
					headerTitleStyle: styles.titleStyle,
					headerStyle: styles.headerStyle,
					headerTintColor: colors.text,
				}}
			/>
		</Stack>
	);
}

const styles = StyleSheet.create({
	titleStyle: {
		color: colors.text,
		fontSize: typography.titleLarge,
	},
	headerStyle: {
		backgroundColor: colors.cardBackground,
	},
});
