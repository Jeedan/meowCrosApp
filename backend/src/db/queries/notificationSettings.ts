import { eq } from "drizzle-orm";
import { notificationSettings } from "../notificationSettings-schema.ts";
import { db } from "../index.ts";
import type { NotificationFormOutput } from "../../../../shared/index.ts";

// time normalization helper
// convert database "07:00:00" to frontend "07:00"
function normalizeTime(time: string): string {
	return time.slice(0, 5);
}

export async function getNotificationSettings(
	userId: string,
): Promise<NotificationFormOutput | undefined> {
	const [result] = await db
		.select({
			startTime: notificationSettings.startTime,
			endTime: notificationSettings.endTime,
			intervalMinutes: notificationSettings.intervalMinutes,
			isEnabled: notificationSettings.isEnabled,
		})
		.from(notificationSettings)
		.where(eq(notificationSettings.userId, userId));

	if (!result) return undefined;
	return {
		...result,
		startTime: normalizeTime(result.startTime),
		endTime: normalizeTime(result.endTime),
	};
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

		if (!notifs) throw new Error("Notifications not found");
		return notifs;
	}
	return result;
}

export async function upsertNotificationSettings(
	userId: string,
	notification: NotificationFormOutput,
): Promise<NotificationFormOutput> {
	const [result] = await db
		.insert(notificationSettings)
		.values({
			userId,
			isEnabled: notification.isEnabled,
			intervalMinutes: notification.intervalMinutes,
			startTime: notification.startTime,
			endTime: notification.endTime,
		})
		.onConflictDoUpdate({
			target: notificationSettings.userId,
			set: {
				isEnabled: notification.isEnabled,
				intervalMinutes: notification.intervalMinutes,
				startTime: notification.startTime,
				endTime: notification.endTime,
			},
		})
		.returning();

	if (!result) throw new Error("Notifications could not be found");
	return {
		startTime: normalizeTime(result.startTime),
		endTime: normalizeTime(result.endTime),
		isEnabled: result.isEnabled,
		intervalMinutes: result.intervalMinutes,
	};
}
