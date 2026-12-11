import Toast from "react-native-toast-message";

export function showToast(
	type: "success" | "error" | "info",
	title: string,
	message: string,
) {
	Toast.show({
		type: type,
		text1: title,
		text2: message,
		position: "bottom",
		bottomOffset: 80,
		animationConfig: { type: "spring", friction: 6, tension: 40 },
	});
}
