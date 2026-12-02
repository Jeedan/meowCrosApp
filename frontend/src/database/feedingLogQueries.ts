// import { db } from "@/database/database";
// import { FeedingLog } from "@shared/types/meal";
// import { feedingLog as dummyFeedingLogs } from "@/data/dummy";
// import { feedingLogs, plateItems } from "./schema";
// import { and, asc, count, eq } from "drizzle-orm";

// // TODO: after authentication, only add feedinglog to the user with correct ID
// // so after .where(eq(userId, id))
// // or some form of isAuthorized flag
// export async function insertFeedingLog(log: FeedingLog) {
// 	const now = new Date().toISOString();
// 	await db.transaction(async (tx) => {
// 		tx.insert(feedingLogs)
// 			.values({
// 				id: log.id,
// 				userId: log.userId,
// 				loggedAt: log.loggedAt.toISOString(),
// 				created_at: now,
// 				updated_at: now,
// 			})
// 			.run();

// 		// bulk insert using map instead of looping over all plateItems
// 		// calling insert for each one
// 		// this uses one query instead
// 		tx.insert(plateItems)
// 			.values(
// 				log.plate.map((item) => ({
// 					id: item.id,
// 					feedingLogId: log.id,
// 					foodId: item.foodId,
// 					foodType: item.foodType,
// 					foodNameSnapshot: item.foodNameSnapshot,
// 					proteinPCT: item.proteinPCT,
// 					fatPCT: item.fatPCT,
// 					fiberPCT: item.fiberPCT,
// 					moisturePCT: item.moisturePCT,
// 					ashPCT: item.ashPCT ?? null,
// 					gramsServed: item.gramsServed,
// 					kcalCalculated: item.kcalCalculated,
// 					created_at: now,
// 					updated_at: now,
// 				})),
// 			)
// 			.run();
// 	});
// }

// // TODO: authentication update, check for user Id and only retrieve the log by the correct user if it exists
// export async function getFeedingLogs(): Promise<FeedingLog[]> {
// 	const withLeftJoin = await db
// 		.select({ log: feedingLogs, plate: plateItems })
// 		.from(feedingLogs)
// 		.leftJoin(plateItems, eq(feedingLogs.id, plateItems.feedingLogId))
// 		.orderBy(asc(feedingLogs.loggedAt));

// 	const logsById = new Map<string, FeedingLog>();

// 	for (const rows of withLeftJoin) {
// 		if (!logsById.has(rows.log.id)) {
// 			const emptyLog: FeedingLog = {
// 				id: rows.log.id,
// 				userId: rows.log.userId,
// 				loggedAt: new Date(rows.log.loggedAt),
// 				plate: [],
// 			};
// 			logsById.set(emptyLog.id, emptyLog);
// 		}

// 		const log = logsById.get(rows.log.id);
// 		if (log && rows.plate) {
// 			// destructure the fields my PlateItem type doesn't have
// 			const {
// 				feedingLogId: _feedingLogId,
// 				created_at: _createdAt,
// 				updated_at: _updatedAt,
// 				ashPCT,
// 				...item
// 			} = rows.plate;

// 			log.plate.push({
// 				...item,
// 				ashPCT: rows.plate.ashPCT ?? undefined,
// 			});
// 		}
// 	}

// 	const joinResult = Array.from(logsById.values());

// 	return joinResult;
// }

// export async function deleteFeedingLog(id: string) {
// 	await db.delete(feedingLogs).where(eq(feedingLogs.id, id));
// }

// export async function deletePlateItem(
// 	feedingLogId: string,
// 	plateItemId: string,
// ) {
// 	await db.transaction((tx) => {
// 		tx.delete(plateItems)
// 			.where(
// 				and(
// 					eq(plateItems.id, plateItemId),
// 					eq(plateItems.feedingLogId, feedingLogId),
// 				),
// 			)
// 			.run();

// 		const result = tx
// 			.select({ remaining: count() })
// 			.from(plateItems)
// 			.where(eq(plateItems.feedingLogId, feedingLogId))
// 			.get();

// 		if (result?.remaining === 0) {
// 			tx.delete(feedingLogs)
// 				.where(eq(feedingLogs.id, feedingLogId))
// 				.run();
// 		}
// 	});
// }

// export async function deleteAllFeedingLogs() {
// 	const result = await db.delete(feedingLogs).returning();

// 	console.log("All FeedingLogs deleted");
// 	return result;
// }

// export async function seedFeedingLogs() {
// 	const result = await db.$count(feedingLogs);

// 	if (result > 0) {
// 		return;
// 	}

// 	for (const log of dummyFeedingLogs) {
// 		await insertFeedingLog(log);
// 	}
// }
