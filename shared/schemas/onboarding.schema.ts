import * as z from "zod";

// Todo: use constants
// hardcoded min length for now
/// Account Creation
export const accountCreationFormSchema = z
	.object({
		email: z.email(),
		name: z.string().trim().min(3, { error: "Name is required" }),
		password: z
			.string()
			.min(8, { error: "Too short. Minimum 8 characters" }),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		error: "Passwords don't match",
		path: ["confirmPassword"],
	});

export type AccountFormData = z.infer<typeof accountCreationFormSchema>;

export const signInFormSchema = z.object({
	email: z.email(),
	password: z.string().min(1, { error: "Password is required" }),
});

export type SignInFormData = z.infer<typeof signInFormSchema>;

// Notification Reminders Screen
const timeRegex = /^(?:[01]\d|2[0123]):(?:[012345]\d)$/;
const isNumberRegex = /^\d+$/;

const startTime = z.string().regex(timeRegex);
const endTime = z.string().regex(timeRegex);
const isEnabled = z.boolean();
const intervalMinutes = z
	.string()
	.regex(isNumberRegex, "Must be a number")
	.transform(Number)
	.pipe(z.number().int().min(15).max(1440));

const notificationSettingsSchema = z.object({
	startTime,
	endTime,
	intervalMinutes,
	isEnabled,
});

export const notificationsFormSchema = notificationSettingsSchema.extend({
	startTime: startTime.default("07:00"),
	endTime: endTime.default("23:59"),
	// get string from form and transform it to number for backend.
	intervalMinutes: intervalMinutes.default(180),
	isEnabled: isEnabled.default(true),
});

export const notificationsPutSchema = z.object({
  startTime,
  endTime,
  intervalMinutes: z.number().int().min(15).max(1440),
  isEnabled,
});

export type NotificationFormInput = z.input<typeof notificationsFormSchema>;
export type NotificationFormOutput = z.output<typeof notificationsFormSchema>;
export type NotificationPutOutput = z.output<typeof notificationsPutSchema>;