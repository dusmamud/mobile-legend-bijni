import { NextRequest, NextResponse } from "next/server";
import { getNewsletterSubscribers, subscribeNewsletter } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { newsletterSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const subscribers = await getNewsletterSubscribers(auth.supabase);
    return NextResponse.json({ subscribers, count: subscribers.length });
  } catch (err) {
    console.error("GET /api/newsletter failed:", err);
    return NextResponse.json(
      { error: "Unable to load subscribers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please enter a valid email." },
        { status: 400 }
      );
    }

    const result = await subscribeNewsletter(parsed.data.email);
    return NextResponse.json(
      {
        subscribed: true,
        duplicate: result.duplicate,
        message: result.duplicate
          ? "You are already subscribed to store offers!"
          : "Subscribed! You'll receive exclusive Bijni store offers.",
      },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch (err) {
    console.error("POST /api/newsletter failed:", err);
    return NextResponse.json(
      { error: "Unable to save subscription right now." },
      { status: 500 }
    );
  }
}
