import { createId } from "@paralleldrive/cuid2";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";
import { eq, and, isNull, count, desc } from "drizzle-orm";

interface NotifyInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  link?: string;
}

export async function notify(input: NotifyInput): Promise<void> {
  try {
    await db.insert(notifications).values({
      id: createId(),
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      link: input.link ?? null,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[notify] failed", err);
  }
}

export async function getUnreadCount(userId: string): Promise<number> {
  try {
    const [{ value }] = await db
      .select({ value: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
    return value;
  } catch {
    return 0;
  }
}

export async function getRecentNotifications(userId: string, limit = 10) {
  try {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  } catch {
    return [];
  }
}

export async function markNotificationRead(notificationId: string, userId: string): Promise<void> {
  try {
    await db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
  } catch (err) {
    console.error("[notify] markRead failed", err);
  }
}
