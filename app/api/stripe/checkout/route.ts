import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/actions/subscriptions";

export async function POST() {
  const result = await createCheckoutSession();

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ url: result.url });
}
