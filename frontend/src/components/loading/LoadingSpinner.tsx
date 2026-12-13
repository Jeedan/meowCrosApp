import {
	ActivityIndicator,
	ColorValue,
	StyleSheet,
	Text,
	View,
} from "react-native";
import React from "react";
import { colors, spacing } from "@/styles/global";

type SpinnerProps = {
	color?: ColorValue | undefined;
	message?: string;
	size?: number | "large" | "small" | undefined;
};

export default function LoadingSpinner({
	color = colors.primary,
	message,
	size = "large",
}: SpinnerProps) {
	return (
		<View style={styles.center}>
			<ActivityIndicator size={size} color={color} />
			{message ? (
				<Text style={styles.loadingText}>Fetching Cat Profile...</Text>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	center: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},

	loadingText: {
		color: colors.textSecondary,
		marginTop: spacing.md,
	},
});
