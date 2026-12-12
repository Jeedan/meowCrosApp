import { colors, typography } from "@/styles/global";
import { Stack } from "expo-router";
import { StyleSheet } from "react-native";

export default function RootLayout() {
	return (
		<Stack>
			<Stack.Screen
				name="signIn"
				options={{
					title: "Sign in",
					headerShown: true,
					headerTitleStyle: styles.titleStyle,
					headerStyle: styles.headerStyle,
					headerTintColor: colors.text,
					headerTitleAlign: "center",
				}}
			/>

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
