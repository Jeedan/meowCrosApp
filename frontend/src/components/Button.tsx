import { colors, radius, spacing } from "@/styles/global";
import { ReactNode } from "react";
import {
	AccessibilityRole,
	Pressable,
	StyleProp,
	StyleSheet,
	ViewStyle,
} from "react-native";
import LoadingSpinner from "./loading/LoadingSpinner";

type ButtonProps = {
	children: ReactNode;
	onPress: () => void;
	style?: StyleProp<ViewStyle>;
	disabled?: boolean;
	accessibilityRole?: AccessibilityRole | undefined;
	accessibilityLabel?: string;
	loading?: boolean;
};

export default function Button({
	children,
	style,
	disabled = false,
	loading = false,
	accessibilityRole,
	accessibilityLabel,
	onPress,
}: ButtonProps) {
	const isDisabled = disabled || loading;

	return (
		<Pressable
			style={({ pressed }) => [
				styles.button,
				styles.active,
				pressed && styles.buttonPressed,
				style,
				isDisabled && styles.disabled,
			]}
			onPress={onPress}
			accessibilityRole={accessibilityRole}
			accessibilityLabel={accessibilityLabel}
			disabled={loading}
			hitSlop={8}
		>
			{loading ? (
				<LoadingSpinner color={colors.text} size={"small"} />
			) : (
				children
			)}
		</Pressable>
	);
}

const styles = StyleSheet.create({
	button: {
		alignItems: "center",
		paddingVertical: spacing.lg,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.sm,
	},

	buttonPressed: {
		opacity: 0.8,
	},

	active: {
		backgroundColor: colors.primary,
	},

	disabled: {
		backgroundColor: colors.disabled,
	},
});
