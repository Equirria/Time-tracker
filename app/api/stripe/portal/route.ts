import { NextResponse } from "next/server";
import { createPortalSession } from "@/actions/subscriptions";

export async function POST() {
  const result = await createPortalSession();

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ url: result.url });
}
