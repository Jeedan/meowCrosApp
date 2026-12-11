import { useEffect, useState } from "react";
import { View, TextInput, Text, Pressable, StyleSheet } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, radius, spacing, typography } from "@/styles/global";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/utils/constants";
import { router } from "expo-router";
import Button from "@/components/Button";
import Toast from "react-native-toast-message";

export default function SignIn() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const { data: session } = authClient.useSession();
	const queryClient = useQueryClient();

	useEffect(() => {
		if (session?.session) {
			router.navigate("/dashboard");
		}
	}, [session]);

	// TODO: create sign in zod schema
	const handleSignin = async () => {
		try {
			const result = await authClient.signIn.email({
				email,
				password,
			});

			if (result.error) {
				showToast("Log in failed", `${result.error?.message}`);

				return console.error(
					"Log in failed:",
					JSON.stringify(result, null, 2),
				);
			}

			// console.log("Log in:", JSON.stringify(result.data.user, null, 2));
			router.replace("/(app)/(tabs)/dashboard");
		} catch (err) {
			console.error(err);
		}
	};

	const handleSignout = async () => {
		try {
			const result = await authClient.signOut();

			if (result.error) {
				showToast("Log out failed", `${result.error?.message}`);
				return console.error(
					"Log out failed:",
					JSON.stringify(result, null, 2),
				);
			}
			queryClient.removeQueries({
				queryKey: [
					queryKeys.foods,
					queryKeys.feedingLogs,
					queryKeys.catProfile,
					queryKeys.notifications,
				],
			});
			console.log("Log out:", JSON.stringify(result, null, 2));
		} catch (err) {
			console.error(err);
		}
	};

	const showToast = async (title: string, msg: string) => {
		Toast.show({
			type: "error",
			text1: title,
			text2: msg,
		});
	};

	if (session?.session) {
		return (
			<View
				style={{
					flex: 1,
					justifyContent: "center",
					alignItems: "center",
					padding: 12,
				}}
			>
				<Text
					style={{
						color: colors.text,
						fontSize: 24,
						marginBottom: 8,
					}}
				>
					Welcome, {session?.user.name}
				</Text>

				<Button
					style={styles.inputStyle}
					accessibilityLabel="Log Out"
					onPress={handleSignout}
				>
					<Text style={styles.buttonText}>Log Out</Text>
				</Button>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.inputContainer}>
				{/* TODO Raplace with FormInput */}
				<TextInput
					style={styles.formInput}
					placeholder="Email"
					value={email}
					onChangeText={setEmail}
				/>
				<TextInput
					style={styles.formInput}
					placeholder="Password"
					value={password}
					onChangeText={setPassword}
				/>
			</View>

			{/* TODO: loading text or spinner for sign in */}
			<Button
				style={styles.inputStyle}
				accessibilityLabel="Login"
				onPress={handleSignin}
			>
				<Text style={styles.buttonText}>Login</Text>
			</Button>
			{/* TODO: Add Social provider buttons */}
			{/* TODO register if no account
			create register handler to send to onboarding
			if a user exists, send them to catprofile creation step instead
			*/}
			<View style={styles.haveAccountContainer}>
				<Text style={styles.accountText}>
					Don&apos;t have an Account yet?
				</Text>
				<Pressable onPress={() => router.replace("/onboarding")}>
					<Text style={styles.signIn}>Sign Up</Text>
				</Pressable>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: spacing.lg,
	},

	inputContainer: {
		width: "100%",
		marginTop: spacing.xxxl,
		marginBottom: spacing.md,
	},

	formInput: {
		width: "100%",
		height: 56,
		marginBottom: spacing.lg,
		color: colors.text,
		borderColor: colors.textSecondary,
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.sm,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},

	buttonText: {
		color: colors.text,
		fontSize: typography.body,
		fontWeight: "600",
	},

	haveAccountContainer: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: spacing.xs,
		marginTop: spacing.sm,
	},

	accountText: {
		fontSize: typography.caption,
		color: colors.textSecondary,
	},

	signIn: {
		textDecorationLine: "underline",
		textDecorationStyle: "solid",
		color: colors.text,
		fontWeight: "bold",
	},

	inputStyle: {
		width: 150,
	},
});
