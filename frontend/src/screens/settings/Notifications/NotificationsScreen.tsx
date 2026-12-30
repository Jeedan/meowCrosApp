import FormSelect from "@/components/forms/FormSelect";
import FormSwitch from "@/components/forms/FormSwitch";
import TimePicker from "@/components/forms/TimePicker";
import Loading from "@/components/loading/Loading";
import useNotificationSettings from "@/hooks/notifications/useNotificationSettings";
import useUpsertNotificationSettings from "@/hooks/notifications/useUpsertNotificationSettings";
import { colors, radius, spacing, typography } from "@/styles/global";
import { showToast } from "@/utils/toasts";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NotificationFormInput,
  NotificationFormOutput,
  notificationsFormSchema,
} from "@shared/index";
import { useEffect, useRef } from "react";
import { Control, useForm, useWatch } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";

const SAVE_DEBOUNCE_DELAY = 400; // milliseconds
export default function NotificationsScreen() {
  const {
    notificationSettings: notifs,
    isLoading: isNotifsLoading,
    error: notifsError,
    isError: isNotifsError,
  } = useNotificationSettings();

  const updateNotificationSettings = useUpsertNotificationSettings();

  const { control, reset, handleSubmit } = useForm<
    NotificationFormInput,
    any,
    NotificationFormOutput
  >({
    resolver: zodResolver(notificationsFormSchema),
  });

  const formValues = useWatch({ control });
  const previousValues = useRef<NotificationFormInput | null>(null);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const intervalOptions = [
    { label: "3hr", value: "180" },
    { label: "4hr", value: "240" },
    { label: "6hr", value: "360" },
    { label: "12hr", value: "720" },
  ];

  useEffect(() => {
    if (notifs && !previousValues.current) {
      const initialValues = {
        startTime: notifs.startTime,
        endTime: notifs.endTime,
        intervalMinutes: notifs.intervalMinutes.toString(),
        isEnabled: notifs.isEnabled,
      };

      reset(initialValues);
      previousValues.current = initialValues;
    }

    if (isNotifsError) {
      showToast(
        "error",
        "Failed to fetch notification settings",
        `${notifsError?.message ?? "Notification settings failed to load."}`,
      );
    }
  }, [notifs, reset, notifsError, isNotifsError]);

  const saveSettings = async (data: NotificationFormOutput) => {
    try {
      await updateNotificationSettings.mutateAsync(data);

      if (!previousValues.current) return;
      previousValues.current = {
        ...data,
        intervalMinutes: data.intervalMinutes.toString(),
      };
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

  const handleSaveSettings = handleSubmit(saveSettings);

  useEffect(() => {
    // if prev values haven't been set yet or are null
    if (!previousValues.current) {
      return;
    }

    const hasChanged =
      formValues.startTime !== previousValues.current.startTime ||
      formValues.endTime !== previousValues.current.endTime ||
      formValues.intervalMinutes !== previousValues.current.intervalMinutes ||
      formValues.isEnabled !== previousValues.current.isEnabled;

    if (!hasChanged) return;

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }
    // if no changes before debounce_interval, save the settings
    // restarts timer if a change is made in the timeframe
    // then sends the save request
    saveTimeout.current = setTimeout(() => {
      handleSaveSettings();
    }, SAVE_DEBOUNCE_DELAY);

    return () => {
      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
      }
    };
  }, [formValues, handleSaveSettings]);

  if (isNotifsLoading) {
    return (
      <Loading
        height={300}
        width={300}
        borderRadius={radius.lg}
        style={styles.container}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title]}>Reminders</Text>

      <View style={styles.card}>
        {/* Enable switch */}
        <View style={[styles.interval]}>
          <FormSwitch
            control={control as unknown as Control<NotificationFormInput>}
            name="isEnabled"
            label="Enable Reminders"
            fieldContainerStyle={styles.isEnabledSwitch}
          />
        </View>

        {/* Time picker */}
        <Text style={[styles.label]}>Start Time</Text>
        <TimePicker
          name="startTime"
          control={control as unknown as Control<NotificationFormInput>}
          label=""
        />
        <Text style={[styles.label]}>End Time</Text>
        <TimePicker
          name="endTime"
          control={control as unknown as Control<NotificationFormInput>}
          label=""
        />

        <View style={[styles.interval]}>
          <FormSelect
            control={control as unknown as Control<NotificationFormInput>}
            name="intervalMinutes"
            label="Reminder interval"
            labelStyle={styles.label}
            options={intervalOptions}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    paddingHorizontal: spacing.lg,
  },

  isEnabledSwitch: {
    justifyContent: "space-between",
  },

  card: {
    backgroundColor: colors.cardBackground,
    width: "100%",
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },

  interval: {
    marginVertical: spacing.md,
  },

  title: {
    fontSize: typography.title,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    fontWeight: "bold",
  },

  label: {
    fontSize: typography.bodyLarge,
    color: colors.text,
    fontWeight: "300",
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  buttonText: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },

  secondaryButton: {
    backgroundColor: colors.secondary,
  },
});
