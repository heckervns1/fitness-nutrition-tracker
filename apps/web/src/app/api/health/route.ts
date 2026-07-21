import { getHealthStatus } from "@fittrack/api";
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(getHealthStatus());
}
