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
	} = useCatProfile();

	if (isPending) {
		return null;
	}

	if (!session?.session) {
		return <Redirect href="/signIn" />;
	}

	// TODO: Check if we have a cat or not
	// send to onboarding if we do not
	if (isCatProfileLoading) {
		return null;
	}

	if (isCatProfileError) {
		return null;
	}

	if (session.session) {
		if (!cat) {
			return <Redirect href="/onboarding" />;
		}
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
