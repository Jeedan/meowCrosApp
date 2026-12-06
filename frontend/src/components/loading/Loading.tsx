import { colors, radius } from "@/styles/global";
import { useEffect } from "react";
import { StyleProp, ViewStyle, DimensionValue } from "react-native";
import Animated, {
	cancelAnimation,
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withTiming,
} from "react-native-reanimated";

type LoadingProps = {
	width: DimensionValue;
	height: DimensionValue;
	borderRadius?: number;
	style?: StyleProp<ViewStyle>;
};
export default function Loading({
	width,
	height,
	borderRadius = radius.sm,
	style,
}: LoadingProps) {
	const opacity = useSharedValue(1);

	useEffect(() => {
		opacity.value = withRepeat(
			withTiming(0.55, { duration: 1000 }),
			-1,
			true,
		);
		return () => cancelAnimation(opacity);
	}, [opacity]);

	const pulseStyle = useAnimatedStyle(() => ({
		opacity: opacity.value,
	}));

	return (
		<Animated.View
			style={[
				{
					width,
					height,
					borderRadius,
					backgroundColor: colors.skeleton,
				},
				pulseStyle,
				style,
			]}
		/>
	);
}
