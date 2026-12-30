import { colors, globalStyles, spacing, typography } from "@/styles/global";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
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
import StepNotificationsScreen from "./StepNotificationsScreen";
import useCreateCatProfile from "@/hooks/catProfile/useCreateCatProfile";
import { authClient } from "@/lib/auth-client";
import { showToast } from "@/utils/toasts";
import LoadingSpinner from "@/components/loading/LoadingSpinner";
import useUpsertNotificationSettings from "@/hooks/notifications/useUpsertNotificationSettings";
import useEnsureNotificationSettings from "@/hooks/notifications/useEnsureNotificationSettings";
import ErrorScreen from "@/components/ErrorScreen";

export default function OnboardingScreen() {
  const createCatProfile = useCreateCatProfile();
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [notificationsSetupFailed, setNotificationsSetupFailed] =
    useState(false);

  const updateNotificationSettings = useUpsertNotificationSettings();

  const {
    mutateAsync: ensureNotifications,
    isPending: isNotifsPending,
    error: notifsError,
  } = useEnsureNotificationSettings();

  const [currentTab, setCurrentTab] = useState<OnboardingTabs | null>(null);
  const router = useRouter();

  const navigateTab = (tab: OnboardingTabs) => {
    setCurrentTab(tab);
  };
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    setCurrentTab(
      session?.session
        ? OnboardingTabs.CATPROFILE_TAB
        : OnboardingTabs.ACCOUNT_TAB,
    );
  }, [isPending, session?.session]);

  // TODO: move into its own file
  const handleSignUp = async (data: AccountFormData) => {
    try {
      setCreatingAccount(true);
      const result = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name,
      });
      console.log("Signup response:", JSON.stringify(result, null, 2));

      if (result.error) {
        showToast(
          "error",
          "Failed to Register User",
          `${result.error.message ?? "Sign up failed."}`,
        );
        return false;
      }

      console.log("Signup successful:", JSON.stringify(result.data, null, 2));
      showToast(
        "success",
        "Successfully Signed up",
        `User successfully created`,
      );

      return true;
    } catch (err) {
      console.error("Signup request failed:", err);

      if (err instanceof Error) {
        showToast(
          "error",
          "Failed to Register User",
          `${err.message ?? "Sign up failed."}`,
        );
      }

      return false;
    } finally {
      setCreatingAccount(false);
    }
  };

  // TODO: add a spinner to the button while its handling signup before continuing to Cat profile screen.
  const onStepCompleteAccountForm = async (data: AccountFormData) => {
    const success = await handleSignUp(data);
    if (!success) return;
    console.log("Creating Account:", data.email);
    // create notification defaults
    try {
      await ensureNotifications();
    } catch (err) {
      console.error("Failed to ensure notification settings.", err);
      if (err instanceof Error) {
        showToast(
          "error",
          "Failed to ensure notification settings",
          `${err.message ?? "Notification settings failed to load."}`,
        );
      }
      setNotificationsSetupFailed(true);
      return;
    }

    navigateTab(OnboardingTabs.CATPROFILE_TAB);
  };

  const onStepCompleteCatProfileForm = async (data: CatProfileInput) => {
    try {
      await createCatProfile.mutateAsync(data);
      console.log("Cat Profile:", data);
      navigateTab(OnboardingTabs.NOTIFICATIONS_TAB);
    } catch (err) {
      console.error("Failed to create cat profile.", err);
      if (err instanceof Error) {
        showToast(
          "error",
          "Failed to create cat profile",
          `${err.message ?? "Failed to create cat profile."}`,
        );
      }
    }
  };

  const onStepCompleteNotificationsForm = async (
    data: NotificationFormOutput,
  ) => {
    console.log("Notification payload:", JSON.stringify(data, null, 2));
    try {
      await updateNotificationSettings.mutateAsync(data);
      console.log("Notification Settings:", data);
      showToast(
        "success",
        "Onboarding Completed",
        `Account successfully created`,
      );

      router.replace("/dashboard");
      setCurrentTab(null);
    } catch (err) {
      console.error("Failed to save notification settings.", err);
      if (err instanceof Error) {
        showToast(
          "error",
          "Failed to save notification settings",
          `${err.message ?? "Notification settings failed to save."}`,
        );
      }
    }
  };

  const handleFormSwitch = () => {
    switch (currentTab) {
      case OnboardingTabs.ACCOUNT_TAB:
        return (
          <StepAccountScreen
            loading={creatingAccount || isNotifsPending}
            onStepComplete={onStepCompleteAccountForm}
          />
        );
      case OnboardingTabs.CATPROFILE_TAB:
        return (
          <StepCatProfileScreen
            loading={createCatProfile.isPending}
            onStepComplete={onStepCompleteCatProfileForm}
            navigateTab={navigateTab}
          />
        );
      case OnboardingTabs.NOTIFICATIONS_TAB:
        return (
          <StepNotificationsScreen
            loading={updateNotificationSettings.isPending}
            onStepComplete={onStepCompleteNotificationsForm}
          />
        );
      default:
        return null;
    }
  };

  if (currentTab === null) {
    return <LoadingSpinner message="Preparing onboarding..." />;
  }

  const handleRetryNotifications = async () => {
    try {
      await ensureNotifications();
      setNotificationsSetupFailed(false);
      navigateTab(OnboardingTabs.CATPROFILE_TAB);
    } catch (err) {
      console.error("Failed to retry notification setup.", err);
    }
  };

  if (notificationsSetupFailed) {
    return (
      <ErrorScreen
        message={
          notifsError?.message ?? "Failed to ensure notification settings."
        }
        onRetry={handleRetryNotifications}
        isRetrying={isNotifsPending}
      />
    );
  }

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
