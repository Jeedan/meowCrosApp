import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, radius, spacing, typography } from "@/styles/global";
import { router } from "expo-router";
import Button from "@/components/Button";
import { showToast } from "@/utils/toasts";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormInput from "@/components/forms/FormInput";
import { SignInFormData, signInFormSchema } from "@shared/index";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

export default function SignIn() {
	const [signingIn, setSigningIn] = useState(false);
	const { control, handleSubmit } = useForm<SignInFormData>({
		defaultValues: {
			email: "",
			password: "",
		},
		resolver: zodResolver(signInFormSchema),
	});

	const { data: session } = authClient.useSession();

	useEffect(() => {
		if (session?.session) {
			router.navigate("/dashboard");
		}
	}, [session]);

	// TODO: create sign in zod schema
	const handleSignin = async (data: SignInFormData) => {
		try {
			setSigningIn(true);
			const result = await authClient.signIn.email({
				email: data.email,
				password: data.password,
			});

			if (result.error) {
				setSigningIn(false);
				showToast("error", "Log in failed", `${result.error?.message}`);
				return null;
			}

			router.replace("/dashboard");
		} catch (err) {
			setSigningIn(false);
			console.error(err);
		} finally {
			setSigningIn(false);
		}
	};

	return (
		<KeyboardAvoidingView
			style={{ flex: 1, backgroundColor: colors.background }}
			behavior={"padding"}
			keyboardVerticalOffset={50}
		>
			<ScrollView
				contentContainerStyle={styles.scrollContainer}
				keyboardShouldPersistTaps="handled"
			>
				<View style={styles.container}>
					<View style={styles.inputContainer}>
						<FormInput
							control={control}
							name="email"
							placeholder="Enter your Email"
							label="Email"
						/>
						<FormInput
							control={control}
							name="password"
							placeholder="Enter your Password"
							label="Password"
							secureTextEntry={true}
						/>
					</View>

					<Button
						style={styles.inputStyle}
						accessibilityLabel="Login"
						onPress={handleSubmit(handleSignin)}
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
						<Pressable
							onPress={() => router.replace("/onboarding")}
						>
							<Text style={styles.signUp}>Sign Up</Text>
						</Pressable>
					</View>
				</View>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	scrollContainer: {
		flexGrow: 1,
		alignItems: "flex-start",
		paddingBottom: spacing.xl,
	},

	container: {
		flex: 1,
		width: "100%",
		justifyContent: "center",
		alignItems: "center",
		padding: spacing.lg,
		marginTop: spacing.xl,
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
