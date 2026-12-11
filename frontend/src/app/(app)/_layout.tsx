import { authClient } from "@/lib/auth-client";
import { colors, typography } from "@/styles/global";
import { Redirect, Stack } from "expo-router";
import { StyleSheet } from "react-native";

export default function RootLayout() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return null;
	}

	if (!session?.session) {
		return <Redirect href="/signIn" />;
	}

	return (
		<Stack>
			<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
			<Stack.Screen name="onboarding" options={{ headerShown: false }} />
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
			{/* <Stack.Screen
				name="signIn"
				options={{
					title: "Sign in",
					headerShown: true,
					headerTitleStyle: styles.titleStyle,
					headerStyle: styles.headerStyle,
					headerTintColor: colors.text,
					headerTitleAlign: "center",
				}}
			/> */}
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
