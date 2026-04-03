import { container } from "@/infrastructure/container";
import { ok, serverError, badRequest, created } from "@/lib/apiResponse";

export async function GET() {
  try {
    const channels = container.channelService.findAll();
    return ok(channels);
  } catch (error) {
    console.error("[API] GET /channels error:", error);
    return serverError();
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return badRequest("Channel name is required");
    }

    const trimmedName = name.trim();
    const channel = container.channelService.findOrCreate(trimmedName);
    return created(channel);
  } catch (error) {
    console.error("[API] POST /channels error:", error);
    return serverError();
  }
}
