import type Database from "better-sqlite3";
import type { Channel, ChannelWithCount } from "@/domain/entities/Channel";
import type { IChannelRepository } from "@/domain/repositories/IChannelRepository";

export class SqliteChannelRepository implements IChannelRepository {
  constructor(private readonly db: Database.Database) {}

  create(channel: Channel): void {
    this.db
      .prepare(
        "INSERT INTO channels (id, name, description, created_at) VALUES (?, ?, ?, ?)",
      )
      .run(channel.id, channel.name, channel.description, channel.createdAt);
  }

  findAll(): ChannelWithCount[] {
    return this.db
      .prepare(
        `SELECT c.id, c.name, c.description, c.created_at AS createdAt,
                COUNT(n.id) AS notificationCount
         FROM channels c
         LEFT JOIN notifications n ON n.channel_id = c.id
         GROUP BY c.id
         ORDER BY c.name ASC`,
      )
      .all() as ChannelWithCount[];
  }

  findByName(name: string): Channel | null {
    return (
      (this.db
        .prepare(
          "SELECT id, name, description, created_at AS createdAt FROM channels WHERE name = ?",
        )
        .get(name) as Channel | undefined) ?? null
    );
  }

  findById(id: string): Channel | null {
    return (
      (this.db
        .prepare(
          "SELECT id, name, description, created_at AS createdAt FROM channels WHERE id = ?",
        )
        .get(id) as Channel | undefined) ?? null
    );
  }

  findOrCreate(name: string): Channel {
    const existing = this.findByName(name);
    if (existing) return existing;

    const channel: Channel = {
      id: crypto.randomUUID(),
      name,
      description: null,
      createdAt: new Date().toISOString(),
    };
    this.create(channel);
    return channel;
  }
}
