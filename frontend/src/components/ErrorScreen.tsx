import { colors, spacing, typography } from "@/styles/global";
import { StyleSheet, Text, View } from "react-native";
import Button from "@/components/Button";

type ErrorScreenProps = {
	title?: string;
	message?: string;
	onRetry: () => void;
	isRetrying?: boolean;
};

export default function ErrorScreen({
	title = "Something went wrong",
	message = "We couldn't load your data. Please check your connection and try again.",
	onRetry,
	isRetrying = false,
}: ErrorScreenProps) {
	return (
		<View style={styles.container}>
			<Text style={styles.title}>{title}</Text>

			<Text style={styles.message}>{message}</Text>

			<Button onPress={onRetry} disabled={isRetrying}>
				<Text style={styles.buttonText}>
					{isRetrying ? "Retrying..." : "Try Again"}
				</Text>
			</Button>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: spacing.xl,
		backgroundColor: colors.background,
	},

	title: {
		color: colors.text,
		fontSize: typography.titleLarge,
		marginBottom: spacing.sm,
		textAlign: "center",
	},

	message: {
		color: colors.textSecondary,
		fontSize: typography.bodyLarge,
		textAlign: "center",
		marginBottom: spacing.xl,
	},

	buttonText: {
		color: colors.text,
		fontSize: typography.bodyLarge,
	},
});
