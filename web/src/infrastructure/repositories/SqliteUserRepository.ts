import type Database from "better-sqlite3";
import type { User } from "@/domain/entities/User";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";

export class SqliteUserRepository implements IUserRepository {
  constructor(private readonly db: Database.Database) {}

  create(user: User): void {
    this.db
      .prepare(
        "INSERT INTO users (id, username, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      )
      .run(user.id, user.username, user.email, user.passwordHash, user.createdAt);
  }

  findByEmail(email: string): User | null {
    const row = this.db
      .prepare(
        "SELECT id, username, email, password_hash AS passwordHash, created_at AS createdAt FROM users WHERE email = ?",
      )
      .get(email) as User | undefined;
    return row ?? null;
  }

  findByUsername(username: string): User | null {
    const row = this.db
      .prepare(
        "SELECT id, username, email, password_hash AS passwordHash, created_at AS createdAt FROM users WHERE username = ?",
      )
      .get(username) as User | undefined;
    return row ?? null;
  }

  findById(id: string): User | null {
    const row = this.db
      .prepare(
        "SELECT id, username, email, password_hash AS passwordHash, created_at AS createdAt FROM users WHERE id = ?",
      )
      .get(id) as User | undefined;
    return row ?? null;
  }
}
