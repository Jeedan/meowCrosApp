import { StyleSheet, View } from "react-native";
import React from "react";
import Loading from "../loading/Loading";
import { colors, radius, spacing } from "@/styles/global";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FoodLoading() {
	const NUMBER_OF_CARDS = 4;
	const HEADER_HEIGHT = 42;
	const ICON_SIZE = 40;
	const LABEL_HEIGHT = 30;
	const SUBLABEL_HEIGHT = 10;
	const CONTENT_HEIGHT = 50;
	const items = Array.from({ length: NUMBER_OF_CARDS }, (_, i) => i);

	return (
		// HEADER Text, big, at least 50% of screen length
		// Then 3 cards
		// Row of loading
		// Icon --- Text
		// Text
		<SafeAreaView style={styles.container} edges={["top"]}>
			{/* Header */}
			<Loading height={HEADER_HEIGHT} width={"70%"} />

			{/* Card */}
			{items.map((item) => (
				<View style={styles.card} key={item}>
					<View style={styles.row}>
						<Loading height={ICON_SIZE} width={ICON_SIZE} />

						<View style={styles.content}>
							<Loading
								height={LABEL_HEIGHT}
								width={"100%"}
								borderRadius={radius.lg}
							/>
							<Loading
								height={SUBLABEL_HEIGHT}
								width={"50%"}
								borderRadius={radius.lg}
							/>
						</View>
					</View>

					<Loading
						height={CONTENT_HEIGHT}
						width={"100%"}
						borderRadius={radius.lg}
					/>
					<Loading
						height={SUBLABEL_HEIGHT}
						width={"100%"}
						borderRadius={radius.lg}
					/>
				</View>
			))}
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "flex-start",
		alignItems: "flex-start",
		paddingTop: spacing.md,
		paddingHorizontal: spacing.lg,
		gap: spacing.md,
	},

	card: {
		width: "100%",
		justifyContent: "center",
		alignItems: "center",
		padding: spacing.lg,
		borderRadius: radius.lg,
		backgroundColor: colors.cardBackground,
		gap: spacing.sm,
	},

	row: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: spacing.sm,
	},

	content: {
		width: "80%",
		gap: spacing.sm,
	},
});
