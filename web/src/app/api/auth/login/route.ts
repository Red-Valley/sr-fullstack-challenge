import { container } from "@/infrastructure/container";
import { LoginSchema } from "@/application/dtos";
import { ok, badRequest, unauthorized, serverError } from "@/lib/apiResponse";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return badRequest(parsed.error.errors.map((e) => e.message).join(", "));
    }

    const result = await container.authService.login(parsed.data.email, parsed.data.password);
    return ok(result);
  } catch (error: any) {
    if (error.message === "Invalid credentials") {
      return unauthorized("Invalid credentials");
    }
    console.error("[API] POST /auth/login error:", error);
    return serverError();
  }
}
