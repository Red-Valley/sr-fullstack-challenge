import { getDatabase } from "./database/connection";
import { runMigrations } from "./database/migrations";
import { SqliteNotificationRepository } from "./repositories/SqliteNotificationRepository";
import { SqliteChannelRepository } from "./repositories/SqliteChannelRepository";
import { SqliteUserRepository } from "./repositories/SqliteUserRepository";
import { NotificationService } from "@/application/services/NotificationService";
import { ChannelService } from "@/application/services/ChannelService";
import { AuthService } from "@/application/services/AuthService";

class Container {
  private static instance: Container;
  private initialized = false;

  private _notificationService!: NotificationService;
  private _channelService!: ChannelService;
  private _authService!: AuthService;

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  private boot(): void {
    if (this.initialized) return;

    const db = getDatabase();
    runMigrations(db);

    const notificationRepo = new SqliteNotificationRepository(db);
    const channelRepo = new SqliteChannelRepository(db);
    const userRepo = new SqliteUserRepository(db);

    this._notificationService = new NotificationService(notificationRepo, channelRepo);
    this._channelService = new ChannelService(channelRepo);
    this._authService = new AuthService(userRepo);

    this.initialized = true;
    console.log("[Container] Services initialized");
  }

  get notificationService(): NotificationService {
    this.boot();
    return this._notificationService;
  }

  get channelService(): ChannelService {
    this.boot();
    return this._channelService;
  }

  get authService(): AuthService {
    this.boot();
    return this._authService;
  }
}

export const container = Container.getInstance();
