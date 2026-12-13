import { useEffect, useState } from "react";
import { View, TextInput, Text, Pressable, StyleSheet } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, radius, spacing, typography } from "@/styles/global";
import { router } from "expo-router";
import Button from "@/components/Button";
import { showToast } from "@/utils/toasts";

export default function SignIn() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const [signingIn, setSigningIn] = useState(false);

	const { data: session } = authClient.useSession();

	useEffect(() => {
		if (session?.session) {
			router.navigate("/dashboard");
		}
	}, [session]);

	// TODO: create sign in zod schema
	const handleSignin = async () => {
		try {
			setSigningIn(true);
			const result = await authClient.signIn.email({
				email,
				password,
			});

			if (result.error) {
				setSigningIn(false);
				showToast("error", "Log in failed", `${result.error?.message}`);
				// console.error(
				// 	"Log in failed:",
				// 	JSON.stringify(result, null, 2),
				// );
				return null;
			}

			// console.log("Log in:", JSON.stringify(result.data.user, null, 2));
			router.replace("/dashboard");
		} catch (err) {
			setSigningIn(false);
			console.error(err);
		} finally {
			setSigningIn(false);
		}
	};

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

			<Button
				style={styles.inputStyle}
				accessibilityLabel="Login"
				onPress={handleSignin}
				loading={signingIn}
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
					<Text style={styles.signUp}>Sign Up</Text>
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

	signUp: {
		textDecorationLine: "underline",
		textDecorationStyle: "solid",
		color: colors.text,
		fontWeight: "bold",
	},

	inputStyle: {
		width: 150,
		minHeight: 52,
		justifyContent: "center",
		alignItems: "center",
	},
});
