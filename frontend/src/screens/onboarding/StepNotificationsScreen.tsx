import Button from "@/components/Button";
import FormSelect from "@/components/forms/FormSelect";
import TimePicker from "@/components/forms/TimePicker";
import LoadingSpinner from "@/components/loading/LoadingSpinner";
import useNotificationSettings from "@/hooks/notifications/useNotificationSettings";
import { colors, globalStyles, spacing, typography } from "@/styles/global";
import { showToast } from "@/utils/toasts";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NotificationFormInput,
  NotificationFormOutput,
  notificationsFormSchema,
} from "@shared/index";
import { useEffect } from "react";
import { Control, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";

type StepNotificationsScreenProps = {
  onStepComplete: (data: NotificationFormOutput) => void;
  loading: boolean;
};

// TODO: get settings from backend and prefill the form
// submit changes to backend via the update hook
export default function StepNotificationsScreen({
  onStepComplete,
  loading,
}: StepNotificationsScreenProps) {
  const {
    notificationSettings: notifs,
    isLoading: isNotifsLoading,
    error: notifsError,
    isError: isNotifsError,
  } = useNotificationSettings();

  const { control, handleSubmit, reset } = useForm<
    NotificationFormInput,
    any,
    NotificationFormOutput
  >({
    resolver: zodResolver(notificationsFormSchema),
    defaultValues: {
      startTime: "07:00",
      endTime: "23:59",
      intervalMinutes: "300",
      isEnabled: true,
    },
  });

  useEffect(() => {
    if (notifs) {
      console.log("Fetched notification settings:", notifs);
      reset({
        startTime: notifs.startTime,
        endTime: notifs.endTime,
        intervalMinutes: notifs.intervalMinutes.toString(),
        isEnabled: notifs.isEnabled,
      });
    }

    if (isNotifsError) {
      showToast(
        "error",
        "Failed to fetch notification settings",
        `${notifsError?.message ?? "Notification settings failed to load."}`,
      );
    }
  }, [notifs, reset, notifsError, isNotifsError]);

  if (isNotifsLoading) {
    return <LoadingSpinner message="Fetching Notification settings..." />;
  }

  return (
    <View style={styles.container}>
      <Text style={[globalStyles.title, styles.spacingBottom]}>
        Notifications
      </Text>

      {/* Time picker */}
      <Text style={[styles.sectionTitle]}>Reminders</Text>
      <View style={[styles.rowContainer, styles.spacingBottom]}>
        <TimePicker
          name="startTime"
          control={control as unknown as Control<NotificationFormInput>}
          label="Start Time"
        />
        <TimePicker
          name="endTime"
          control={control as unknown as Control<NotificationFormInput>}
          label="End Time"
        />
      </View>

      <View style={[styles.container, styles.spacingBottom]}>
        <FormSelect
          control={control as unknown as Control<NotificationFormInput>}
          name="intervalMinutes"
          label="Reminder interval"
          labelStyle={styles.sectionTitle}
          options={[
            { label: "3hr", value: "180" },
            { label: "4hr", value: "240" },
            { label: "6hr", value: "360" },
            { label: "12hr", value: "720" },
          ]}
        />
      </View>

      <View style={styles.rowContainer}>
        <View style={styles.halfInputWidth}>
          {
            /* <Button
            accessibilityLabel="Next button"
            onPress={handleSubmit(onStepComplete)}
            loading={loading}
          >
            <Text style={styles.buttonText}>Finish</Text>
          </Button> */
            <Button
              accessibilityLabel="Next button"
              onPress={handleSubmit(onStepComplete, (errors) =>
                console.log("Form validation errors:", errors),
              )}
              loading={loading}
            >
              <Text style={styles.buttonText}>Finish</Text>
            </Button>
          }
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },

  rowContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-evenly",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
  },

  halfInputWidth: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },

  buttonText: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },

  secondaryButton: {
    backgroundColor: colors.secondary,
  },

  spacingBottom: {
    marginBottom: spacing.xl,
  },

  sectionTitle: {
    fontSize: typography.bodyLarge,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.xxs,
  },
});
