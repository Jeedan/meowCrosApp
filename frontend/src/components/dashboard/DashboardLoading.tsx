import { View, StyleSheet } from "react-native";
import React from "react";
import { radius, spacing } from "@/styles/global";
import Loading from "../loading/Loading";

export default function DashboardLoading() {
	const OVERVIEW_CARD_HEIGHT = 150;
	const EMPTY_CARD_HEIGHT = 52;

	const DATE_WIDTH = 130;
	const DATE_HEIGHT = 15;

	const TITLE_WIDTH = 250;
	const TITLE_HEIGHT = 44;

	const LABEL_HEIGHT = 25;

	return (
		<View style={[styles.loadingState]}>
			{/* Text Date skeleton (short, thin) */}
			{/* Text Name Title skeleton (long, thicker) */}
			{/* Card Skeleton {screen width (padding on sides), content height} */}
			<Loading
				width={DATE_WIDTH}
				height={DATE_HEIGHT}
				borderRadius={radius.md}
				style={styles.loading}
			/>
			<Loading
				width={TITLE_WIDTH}
				height={TITLE_HEIGHT}
				borderRadius={radius.md}
				style={styles.loading}
			/>
			<Loading
				width="100%"
				height={OVERVIEW_CARD_HEIGHT}
				style={styles.loading}
			/>
			{/* two times */}
			{/* Text Name Title skeleton (medium, normal) */}
			{/* Card Skeleton {screen width (padding on sides), thinner} */}
			<Loading
				width={TITLE_WIDTH}
				height={LABEL_HEIGHT}
				borderRadius={radius.md}
				style={styles.loading}
			/>
			<Loading
				width="100%"
				height={EMPTY_CARD_HEIGHT}
				style={styles.loading}
			/>

			<Loading
				width={TITLE_WIDTH}
				height={LABEL_HEIGHT}
				borderRadius={radius.md}
				style={styles.loading}
			/>
			<Loading
				width="100%"
				height={EMPTY_CARD_HEIGHT}
				style={styles.loading}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	loadingState: {
		flex: 1,
		justifyContent: "flex-start",
		alignItems: "flex-start",
		marginTop: spacing.huge,
		padding: spacing.xl,
	},

	loading: {
		marginBottom: spacing.sm,
	},
});
