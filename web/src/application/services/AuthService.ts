import bcrypt from "bcryptjs";
import type { IUserRepository } from "@/domain/repositories/IUserRepository";
import type { User } from "@/domain/entities/User";
import { signToken } from "@/lib/auth";

export class AuthService {
  constructor(private readonly userRepo: IUserRepository) {}

  async register(username: string, email: string, password: string): Promise<{ user: Omit<User, "passwordHash">; token: string }> {
    if (this.userRepo.findByEmail(email)) {
      throw new Error("Email already in use");
    }
    if (this.userRepo.findByUsername(username)) {
      throw new Error("Username already taken");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user: User = {
      id: crypto.randomUUID(),
      username,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    this.userRepo.create(user);
    const token = await signToken({ sub: user.id, username: user.username });

    return {
      user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt },
      token,
    };
  }

  async login(email: string, password: string): Promise<{ user: Omit<User, "passwordHash">; token: string }> {
    const user = this.userRepo.findByEmail(email.toLowerCase());
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new Error("Invalid credentials");
    }

    const token = await signToken({ sub: user.id, username: user.username });

    return {
      user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt },
      token,
    };
  }
}
