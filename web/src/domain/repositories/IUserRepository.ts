import type { User } from "../entities/User";

export interface IUserRepository {
  create(user: User): void;
  findByEmail(email: string): User | null;
  findByUsername(username: string): User | null;
  findById(id: string): User | null;
}
