import { accountCreationFormSchema, AccountFormData } from "@shared/index";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useForm } from "react-hook-form";
import { colors, globalStyles, spacing, typography } from "@/styles/global";
import { zodResolver } from "@hookform/resolvers/zod";
import FormInput from "@/components/forms/FormInput";
import Button from "@/components/Button";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

type StepAccountScreenProps = {
	loading: boolean;
	onStepComplete: (data: AccountFormData) => void;
};

export default function StepAccountScreen({
	loading,
	onStepComplete,
}: StepAccountScreenProps) {
	const router = useRouter();

	// TODO: update the schema to match proper account registration
	const { control, handleSubmit } = useForm<AccountFormData>({
		defaultValues: {
			email: "",
			name: "",
			password: "",
			confirmPassword: "",
		},
		resolver: zodResolver(accountCreationFormSchema),
	});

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
					<Text style={globalStyles.title}>Create your Account</Text>

					<View style={styles.inputContainer}>
						<FormInput
							name="name"
							label="Name"
							placeholder="Enter your Name"
							control={control}
						/>

						<FormInput
							name="email"
							label="Email"
							placeholder="Enter your Email"
							control={control}
						/>
						<FormInput
							name="password"
							label="Password"
							placeholder="Enter your Password"
							secureTextEntry={true}
							control={control}
						/>
						<FormInput
							name="confirmPassword"
							label="Confirm Password"
							placeholder="Confirm your Password"
							secureTextEntry={true}
							control={control}
						/>
					</View>

					{/* Submit button */}
					<Button
						accessibilityLabel="Create account button"
						onPress={handleSubmit(onStepComplete)}
						loading={loading}
						style={styles.inputStyle}
					>
						<Text style={styles.buttonText}>Create Account</Text>
					</Button>

					<View style={styles.haveAccountContainer}>
						<Text style={styles.accountText}>
							Already have an account?
						</Text>
						<Pressable onPress={() => router.replace("/signIn")}>
							<Text style={styles.signIn}>Sign in</Text>
						</Pressable>
					</View>
				</View>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		width: "100%",
		justifyContent: "center",
		alignItems: "center",
	},

	scrollContainer: {
		flexGrow: 1,
		width: "100%",
		alignItems: "flex-start",
		paddingBottom: spacing.xl,
	},

	inputContainer: {
		width: "100%",
		marginTop: spacing.xxxl,
		marginBottom: spacing.md,
	},

	buttonText: {
		color: colors.text,
		fontSize: typography.body,
		fontWeight: "600",
	},

	haveAccountContainer: {
		flexDirection: "row",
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
		width: 250,
	},
});
