import { NextRequest, NextResponse } from "next/server";
import { deleteInquiry, updateInquiryStatus } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { updateInquiryStatusSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateInquiryStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }
    const updated = await updateInquiryStatus(
      auth.supabase,
      id,
      parsed.data.status
    );
    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    console.error("PATCH /api/inquiries/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to update inquiry" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const removed = await deleteInquiry(auth.supabase, id);
    if (!removed) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/inquiries/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to delete inquiry" },
      { status: 500 }
    );
  }
}
