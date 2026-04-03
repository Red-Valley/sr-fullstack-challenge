import { NextRequest } from "next/server";
import { container } from "@/infrastructure/container";
import { CreateNotificationSchema, NotificationFilterSchema } from "@/application/dtos";
import { ok, created, badRequest, serverError } from "@/lib/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const parsed = NotificationFilterSchema.safeParse(params);

    if (!parsed.success) {
      return badRequest(parsed.error.errors.map((e) => e.message).join(", "));
    }

    const { data, total } = container.notificationService.findAll(parsed.data);
    return ok(data, {
      total,
      limit: parsed.data.limit,
      offset: parsed.data.offset,
    });
  } catch (error) {
    console.error("[API] GET /notifications error:", error);
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CreateNotificationSchema.safeParse(body);

    if (!parsed.success) {
      return badRequest(parsed.error.errors.map((e) => e.message).join(", "));
    }

    const notification = await container.notificationService.create(parsed.data);
    return created(notification);
  } catch (error) {
    console.error("[API] POST /notifications error:", error);
    return serverError();
  }
}
