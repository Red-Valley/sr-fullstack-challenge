import type { Notification } from "@/domain/entities/Notification";
import type { INotificationRepository, NotificationFilter } from "@/domain/repositories/INotificationRepository";
import type { IChannelRepository } from "@/domain/repositories/IChannelRepository";
import type { CreateNotificationDto } from "@/application/dtos";

export class NotificationService {
  constructor(
    private readonly notificationRepo: INotificationRepository,
    private readonly channelRepo: IChannelRepository,
  ) {}

  async create(dto: CreateNotificationDto): Promise<Notification> {
    const channel = this.channelRepo.findOrCreate(dto.channel);

    const notification: Notification = {
      id: crypto.randomUUID(),
      channelId: channel.id,
      channelName: channel.name,
      title: dto.title,
      message: dto.message,
      priority: dto.priority,
      createdAt: new Date().toISOString(),
    };

    this.notificationRepo.create({
      id: notification.id,
      channelId: notification.channelId,
      title: notification.title,
      message: notification.message,
      priority: notification.priority,
      createdAt: notification.createdAt,
    });

    await this.broadcast(notification);
    return notification;
  }

  findAll(filter: NotificationFilter): { data: Notification[]; total: number } {
    const data = this.notificationRepo.findAll(filter);
    const total = this.notificationRepo.count(filter);
    return { data, total };
  }

  private async broadcast(notification: Notification): Promise<void> {
    const wsUrl = process.env.WS_INTERNAL_URL || "http://localhost:3002";
    try {
      await fetch(`${wsUrl}/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notification),
      });
    } catch (error) {
      console.error("[NotificationService] Broadcast failed:", error);
    }
  }
}
