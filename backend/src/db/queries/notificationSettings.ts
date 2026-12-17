import { eq } from "drizzle-orm";
import { notificationSettings } from "../notificationSettings-schema.ts";
import { db } from "../index.ts";
import type { NotificationFormOutput } from "../../../../shared/index.ts";
import { ConflictError, NotFoundError } from "../../utils/AppError.ts";

export async function getNotificationSettings(
	userId: string,
): Promise<NotificationFormOutput> {
	const [result] = await db
		.select({
			startTime: notificationSettings.startTime,
			endTime: notificationSettings.endTime,
			intervalMinutes: notificationSettings.intervalMinutes,
			isEnabled: notificationSettings.isEnabled,
		})
		.from(notificationSettings)
		.where(eq(notificationSettings.userId, userId));
	return result;
}

export async function getOrCreateNotificationSettings(
	userId: string,
): Promise<NotificationFormOutput> {
	const result = await getNotificationSettings(userId);

	// create notifications if none were found
	if (!result) {
		await db
			.insert(notificationSettings)
			.values({
				userId,
				isEnabled: true,
				intervalMinutes: 180,
				startTime: "07:00:00",
				endTime: "23:59:00",
			})
			.onConflictDoNothing({ target: notificationSettings.userId });

		const notifs = await getNotificationSettings(userId);

		if (!notifs) throw new NotFoundError("Notifications not found");
		return notifs;
	}
	return result;
}

export async function createNotificationSettings(
	userId: string,
	notification: NotificationFormOutput,
) {
	const [result] = await db
		.insert(notificationSettings)
		.values({
			userId,
			isEnabled: notification.isEnabled,
			intervalMinutes: notification.intervalMinutes,
			startTime: notification.startTime,
			endTime: notification.endTime,
		})
		.onConflictDoNothing({ target: notificationSettings.userId })
		.returning();

	if (!result) throw new ConflictError("Notifications could not be created");
	return result;
}

export async function updateNotificationSettings(
	userId: string,
	notificationsId: string,
	notification: NotificationFormOutput,
) {
	const [result] = await db
		.update(notificationSettings)
		.set({
			isEnabled: notification.isEnabled,
			intervalMinutes: notification.intervalMinutes,
			startTime: notification.startTime,
			endTime: notification.endTime,
		})
		.where(eq(notificationSettings.userId, userId))
		.returning();

	if (!result) throw new NotFoundError("Notifications could not be found");
	return result;
}
