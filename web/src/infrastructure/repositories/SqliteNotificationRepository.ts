import type Database from "better-sqlite3";
import type { Notification } from "@/domain/entities/Notification";
import type {
  INotificationRepository,
  NotificationFilter,
} from "@/domain/repositories/INotificationRepository";

export class SqliteNotificationRepository implements INotificationRepository {
  constructor(private readonly db: Database.Database) {}

  create(notification: Omit<Notification, "channelName">): void {
    this.db
      .prepare(
        `INSERT INTO notifications (id, channel_id, title, message, priority, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        notification.id,
        notification.channelId,
        notification.title,
        notification.message,
        notification.priority,
        notification.createdAt,
      );
  }

  findAll(filter: NotificationFilter): Notification[] {
    const { where, params } = this.buildWhere(filter);
    const sql = `
      SELECT n.id, n.channel_id AS channelId, c.name AS channelName,
             n.title, n.message, n.priority, n.created_at AS createdAt
      FROM notifications n
      JOIN channels c ON c.id = n.channel_id
      ${where}
      ORDER BY n.created_at DESC
      LIMIT ? OFFSET ?
    `;
    params.push(filter.limit, filter.offset);
    return this.db.prepare(sql).all(...params) as Notification[];
  }

  count(filter: Omit<NotificationFilter, "limit" | "offset">): number {
    const { where, params } = this.buildWhere(filter);
    const sql = `
      SELECT COUNT(*) AS c
      FROM notifications n
      JOIN channels c ON c.id = n.channel_id
      ${where}
    `;
    const row = this.db.prepare(sql).get(...params) as { c: number };
    return row.c;
  }

  private buildWhere(filter: Partial<NotificationFilter>): {
    where: string;
    params: any[];
  } {
    const conditions: string[] = [];
    const params: any[] = [];

    if (filter.channel) {
      conditions.push("c.name = ?");
      params.push(filter.channel);
    }
    if (filter.priority) {
      conditions.push("n.priority = ?");
      params.push(filter.priority);
    }
    if (filter.startDate) {
      conditions.push("n.created_at >= ?");
      params.push(filter.startDate);
    }
    if (filter.endDate) {
      conditions.push("n.created_at <= ?");
      params.push(filter.endDate);
    }

    const where =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    return { where, params };
  }
}
