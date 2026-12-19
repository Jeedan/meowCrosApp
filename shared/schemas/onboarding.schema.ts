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

export const notificationsFormSchema = z.object({
	startTime: z.string().regex(timeRegex).default("07:00"),
	endTime: z.string().regex(timeRegex).default("23:59"),
	// get string from form and transform it to number for backend.
	intervalMinutes: z
		.string()
		.regex(isNumberRegex, "Must be a number")
		.default("180")
		.transform(Number)
		.pipe(z.number().int().min(15).max(1440)),
	isEnabled: z.boolean().default(true),
});

export const notificationsPatchSchema = notificationsFormSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		error: "At least one field must be provided",
	});

export const notificationsParamSchema = z.object({
	id: z.uuid(),
});

export type NotificationFormInput = z.input<typeof notificationsFormSchema>;
export type NotificationFormOutput = z.output<typeof notificationsFormSchema>;
export type NotificationPatch = z.infer<typeof notificationsPatchSchema>;
export type NotificationsParams = z.infer<typeof notificationsParamSchema>;
