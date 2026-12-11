import { colors, globalStyles, spacing, typography } from "@/styles/global";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OnboardingTabs } from "@/utils/constants";
import OnboardingStep from "@/components/OnboardingStep";
import StepAccountScreen from "./StepAccountScreen";
import {
	AccountFormData,
	CatProfileInput,
	NotificationFormOutput,
} from "@shared/index";
import { useRouter } from "expo-router";
import StepCatProfileScreen from "./StepCatProfileScreen";
import Button from "@/components/Button";
import StepNotificationsScreen from "./StepNotificationsScreen";
import useCreateCatProfile from "@/hooks/catProfile/useCreateCatProfile";
import { authClient } from "@/lib/auth-client";
import Toast from "react-native-toast-message";

export default function OnboardingScreen() {
	const createCatProfile = useCreateCatProfile();

	const [currentTab, setCurrentTab] = useState(OnboardingTabs.ACCOUNT_TAB);

	const [accountData, setAccountData] = useState<AccountFormData>({
		email: "",
		name: "",
		password: "",
		confirmPassword: "",
	});

	const router = useRouter();

	const navigateTab = (tab: OnboardingTabs) => {
		setCurrentTab(tab);
	};

	const { data: session } = authClient.useSession();
	// TODO: If a user session already exists
	// set the current step to Cat Profile creation
	// if a cat profile already exists
	// set the step to notification settings
	// if a user and a cat exists
	// navigate to dashboard
	const handleSignUp = async (data: AccountFormData) => {
		try {
			const result = await authClient.signUp.email({
				email: data.email,
				password: data.password,
				name: data.name,
			});
			console.log("Signup response:", JSON.stringify(result, null, 2));

			if (result.error) {
				Toast.show({
					type: "error",
					text1: "Failed to Register User",
					text2: result.error.message ?? "Sign up failed.",
					position: "bottom",
					bottomOffset: 80,
					animationConfig: {
						type: "spring",
						friction: 6,
						tension: 40,
					},
				});
				return console.error(
					"Sign up failed",
					JSON.stringify(result.error, null, 2),
				);
			}

			console.log(
				"Signup successful:",
				JSON.stringify(result.data, null, 2),
			);
			Toast.show({
				type: "success",
				text1: "Sign up success",
				text2: "User successfully created.",
				position: "bottom",
				bottomOffset: 80,
				animationConfig: {
					type: "spring",
					friction: 6,
					tension: 40,
				},
			});
		} catch (err) {
			console.error("Signup request failed:", err);
		}
	};

	// TODO: add a spinner to the button while its handling signup before continuing to Cat profile screen.
	const onStepCompleteAccountForm = async (data: AccountFormData) => {
		setAccountData(data);
		console.log("Creating Account:", accountData.email);
		await handleSignUp(data);
		navigateTab(OnboardingTabs.CATPROFILE_TAB);
	};

	// Todo store cat data
	const onStepCompleteCatProfileForm = async (data: CatProfileInput) => {
		try {
			await createCatProfile.mutateAsync(data);
			console.log("Cat Profile:", data);
			navigateTab(OnboardingTabs.NOTIFICATIONS_TAB);
		} catch (err) {
			console.error("Failed to create cat profile.", err);
		}
	};

	// Todo store notifications data
	const onStepCompleteNotificationsForm = (data: NotificationFormOutput) => {
		console.log("reminders set");
		console.log(`startTime: ${data.startTime}`);
		console.log(`endTime: ${data.endTime}`);
		console.log(`interval: ${data.intervalMinutes}`);
		router.replace("/dashboard");
	};

	const onSkipNotificationsForm = () => {
		const withDefaults: NotificationFormOutput = {
			startTime: "07:00",
			endTime: "23:59",
			intervalMinutes: 300,
		};

		console.log("skipping notification with defaults");
		onStepCompleteNotificationsForm(withDefaults);
	};

	const handleFormSwitch = () => {
		switch (currentTab) {
			case OnboardingTabs.ACCOUNT_TAB:
				return (
					<StepAccountScreen
						onStepComplete={onStepCompleteAccountForm}
					/>
				);
			case OnboardingTabs.CATPROFILE_TAB:
				return (
					<StepCatProfileScreen
						onStepComplete={onStepCompleteCatProfileForm}
						navigateTab={navigateTab}
					/>
				);
			case OnboardingTabs.NOTIFICATIONS_TAB:
				return (
					<>
						<StepNotificationsScreen
							onStepComplete={onStepCompleteNotificationsForm}
							navigateTab={navigateTab}
						/>
						<View style={styles.skipButtonContainer}>
							<Button
								accessibilityLabel="Skip"
								onPress={onSkipNotificationsForm}
								style={styles.skipButton}
							>
								<Text style={styles.buttonText}>
									Skip Notifications
								</Text>
							</Button>
						</View>
					</>
				);
			default:
				return null;
		}
	};

	return (
		<SafeAreaView style={globalStyles.scrollContainer}>
			<View style={styles.container}>
				{/* Step Indicator, 3 dots */}
				<View style={styles.circleContainer}>
					<OnboardingStep
						currentTab={currentTab}
						tabId={OnboardingTabs.ACCOUNT_TAB}
					/>
					<OnboardingStep
						currentTab={currentTab}
						tabId={OnboardingTabs.CATPROFILE_TAB}
					/>
					<OnboardingStep
						currentTab={currentTab}
						tabId={OnboardingTabs.NOTIFICATIONS_TAB}
					/>
				</View>

				{handleFormSwitch()}
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "flex-start",
		alignItems: "center",
	},

	circleContainer: {
		gap: spacing.sm,
		flexDirection: "row",
		paddingTop: spacing.xxxl,
		marginBottom: spacing.sm,
	},

	center: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},

	rowContainer: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: spacing.lg,
		marginBottom: spacing.md,
	},

	skipButtonContainer: {
		flex: 1,
		justifyContent: "flex-end",
		alignItems: "center",
		marginBottom: spacing.md,
	},

	skipButton: {
		backgroundColor: colors.secondary,
	},

	buttonText: {
		color: colors.text,
		fontSize: typography.bodyLarge,
	},
});
