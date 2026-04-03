import { NextResponse } from "next/server";

interface ApiEnvelope<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: Record<string, unknown>;
}

export function ok<T>(data: T, meta?: Record<string, unknown>): NextResponse<ApiEnvelope<T>> {
  return NextResponse.json({ success: true, data, meta });
}

export function created<T>(data: T): NextResponse<ApiEnvelope<T>> {
  return NextResponse.json({ success: true, data }, { status: 201 });
}

export function badRequest(error: string): NextResponse<ApiEnvelope> {
  return NextResponse.json({ success: false, error }, { status: 400 });
}

export function unauthorized(error = "Unauthorized"): NextResponse<ApiEnvelope> {
  return NextResponse.json({ success: false, error }, { status: 401 });
}

export function serverError(error = "Internal server error"): NextResponse<ApiEnvelope> {
  return NextResponse.json({ success: false, error }, { status: 500 });
}
