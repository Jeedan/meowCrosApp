import ErrorScreen from "@/components/ErrorScreen";
import LoadingSpinner from "@/components/loading/LoadingSpinner";
import useCatProfile from "@/hooks/catProfile/useCatProfile";
import useEnsureNotificationSettings from "@/hooks/notifications/useEnsureNotificationSettings";
import { colors, typography } from "@/styles/global";
import { Redirect, Stack } from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";

export default function RootLayout() {
  const {
    mutate: ensureNotifications,
    isIdle: isNotifsIdle,
    isPending: isNotifsPending,
    isError: isNotifsError,
    error: notifsError,
  } = useEnsureNotificationSettings();

  const {
    cat,
    isLoading: isCatProfileLoading,
    isError: isCatProfileError,
    error: isCatError,
    isFetching: isCatProfileFetching,
    refetch: refetchCatProfile,
  } = useCatProfile();

  useEffect(() => {
    if (isNotifsIdle) {
      ensureNotifications();
    }
  }, [ensureNotifications, isNotifsIdle]);

  if (isCatProfileLoading || isNotifsIdle || isNotifsPending) {
    return <LoadingSpinner message="Fetching User data..." />;
  }

  // retry for non 404 errors
  if (isCatProfileError) {
    return (
      <ErrorScreen
        message={isCatError?.message}
        onRetry={() => void refetchCatProfile()}
        isRetrying={isCatProfileFetching}
      />
    );
  }

  if (isNotifsError) {
    return (
      <ErrorScreen
        message={notifsError.message}
        onRetry={() => ensureNotifications()}
        isRetrying={isNotifsPending}
      />
    );
  }

  // TODO: change this back to !cat after notifications work
  if (cat) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="addmeal"
        options={{
          title: "Add Meal",
          headerShown: true,
          headerTitleAlign: "center",
          headerTitleStyle: styles.titleStyle,
          headerStyle: styles.headerStyle,
          headerTintColor: colors.text,
        }}
      />
      <Stack.Screen
        name="addfood"
        options={{
          title: "Add Food",
          headerShown: true,
          headerTitleAlign: "center",
          headerTitleStyle: styles.titleStyle,
          headerStyle: styles.headerStyle,
          headerTintColor: colors.text,
        }}
      />
      <Stack.Screen
        name="foodpicker"
        options={{
          title: "Pick a Food",
          headerShown: true,
          headerTitleAlign: "center",
          headerTitleStyle: styles.titleStyle,
          headerStyle: styles.headerStyle,
          headerTintColor: colors.text,
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  titleStyle: {
    color: colors.text,
    fontSize: typography.titleLarge,
  },
  headerStyle: {
    backgroundColor: colors.cardBackground,
  },
});
