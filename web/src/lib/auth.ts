import { SignJWT, jwtVerify } from "jose";

const jwtSecret =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV !== "production" ? "dev-only-change-me" : undefined);

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not configured");
}

const SECRET = new TextEncoder().encode(jwtSecret);

const ALG = "HS256";
const ISSUER = "notification-hub";
const EXPIRATION = "24h";

export async function signToken(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: ALG })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(EXPIRATION)
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, { issuer: ISSUER });
    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}
