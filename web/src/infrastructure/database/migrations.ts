import type Database from "better-sqlite3";
import bcrypt from "bcryptjs";

export function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      username      TEXT NOT NULL UNIQUE,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS channels (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id          TEXT PRIMARY KEY,
      channel_id  TEXT NOT NULL,
      title       TEXT NOT NULL,
      message     TEXT NOT NULL,
      priority    TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (channel_id) REFERENCES channels(id)
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_channel_id
      ON notifications(channel_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_priority
      ON notifications(priority);
    CREATE INDEX IF NOT EXISTS idx_notifications_created_at
      ON notifications(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_notifications_channel_priority
      ON notifications(channel_id, priority);
  `);

  seedDefaults(db);
}

function seedDefaults(db: Database.Database): void {
  const channelCount = db.prepare("SELECT COUNT(*) as c FROM channels").get() as { c: number };
  if (channelCount.c === 0) {
    const insert = db.prepare("INSERT INTO channels (id, name, description) VALUES (?, ?, ?)");
    const channels = [
      { name: "warehouse-north", desc: "North warehouse operations" },
      { name: "warehouse-south", desc: "South warehouse operations" },
      { name: "warehouse-central", desc: "Central distribution hub" },
      { name: "deliveries", desc: "Package delivery events" },
      { name: "alerts", desc: "System-wide alerts and incidents" },
    ];
    const insertMany = db.transaction(() => {
      for (const ch of channels) {
        insert.run(crypto.randomUUID(), ch.name, ch.desc);
      }
    });
    insertMany();
  }

  // Seed default admin user
  const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number };
  if (userCount.c === 0) {
    const hash = bcrypt.hashSync("password123", 12);
    db.prepare("INSERT INTO users (id, username, email, password_hash) VALUES (?, ?, ?, ?)").run(
      crypto.randomUUID(),
      "admin",
      "admin@example.com",
      hash,
    );
  }
}
