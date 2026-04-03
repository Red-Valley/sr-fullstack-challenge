import type { Notification } from "../entities/Notification";

export interface NotificationFilter {
  channel?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  limit: number;
  offset: number;
}

export interface INotificationRepository {
  create(notification: Omit<Notification, "channelName">): void;
  findAll(filter: NotificationFilter): Notification[];
  count(filter: Omit<NotificationFilter, "limit" | "offset">): number;
}
