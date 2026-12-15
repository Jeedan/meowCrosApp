import { authClient } from "@/lib/auth-client";
import { colors, typography } from "@/styles/global";
import { Stack } from "expo-router";
import { StyleSheet } from "react-native";

export default function RootLayout() {
	const { data: session } = authClient.useSession();

	return (
		<Stack>
			<Stack.Protected guard={!session?.session}>
				<Stack.Screen
					name="signin"
					options={{
						title: "Sign in",
						headerBackVisible: false,
						headerShown: true,
						headerTitleStyle: styles.titleStyle,
						headerStyle: styles.headerStyle,
						headerTintColor: colors.text,
						headerTitleAlign: "center",
					}}
				/>
			</Stack.Protected>
			<Stack.Screen name="onboarding" options={{ headerShown: false }} />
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
