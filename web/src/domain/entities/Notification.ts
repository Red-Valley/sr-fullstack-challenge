export type NotificationPriority = "low" | "medium" | "high" | "critical";

export interface Notification {
  id: string;
  channelId: string;
  channelName: string;
  title: string;
  message: string;
  priority: NotificationPriority;
  createdAt: string;
}
