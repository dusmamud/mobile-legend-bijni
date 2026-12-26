import { NextRequest, NextResponse } from "next/server";
import { createInquiry, getInquiries } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createInquirySchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const inquiries = await getInquiries(auth.supabase);
    return NextResponse.json({ inquiries, count: inquiries.length });
  } catch (err) {
    console.error("GET /api/inquiries failed:", err);
    return NextResponse.json(
      { error: "Unable to load inquiries" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your inquiry details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const inquiry = await createInquiry({
      name: d.name,
      phone: d.phone,
      email: d.email || undefined,
      productId: d.productId || undefined,
      productName: d.productName || undefined,
      variantLabel: d.variantLabel || undefined,
      message: d.message,
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries failed:", err);
    return NextResponse.json(
      { error: "Unable to submit inquiry" },
      { status: 500 }
    );
  }
}
