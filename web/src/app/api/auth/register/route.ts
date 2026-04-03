import { container } from "@/infrastructure/container";
import { RegisterSchema } from "@/application/dtos";
import { created, badRequest, serverError } from "@/lib/apiResponse";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return badRequest(parsed.error.errors.map((e) => e.message).join(", "));
    }

    const result = await container.authService.register(
      parsed.data.username,
      parsed.data.email,
      parsed.data.password,
    );
    return created(result);
  } catch (error: any) {
    if (error.message === "Email already in use" || error.message === "Username already taken") {
      return badRequest(error.message);
    }
    console.error("[API] POST /auth/register error:", error);
    return serverError();
  }
}
