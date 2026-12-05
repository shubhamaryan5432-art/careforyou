import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { priceWithCoupon } from "@/lib/coupons";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return fail("Please sign in.", 401);
  const body = await req.json().catch(() => ({}));
  const { data: appt } = await sb
    .from("appointments")
    .select("doctor_id, patient_id, status")
    .eq("id", String(body.appointmentId ?? ""))
    .maybeSingle();
  if (!appt || appt.patient_id !== user.id || appt.status !== "pending_payment") {
    return fail("Booking not found.", 404);
  }
  const { data: doc } = await supabaseAdmin().from("doctors").select("fee_inr").eq("id", appt.doctor_id).single();
  const fee = Number(doc?.fee_inr) || 0;
  const r = await priceWithCoupon({
    code: String(body.code ?? ""), doctorId: appt.doctor_id, patientId: user.id, fee,
  });
  if (!r.ok) return fail(r.error, 400);
  return NextResponse.json({ code: r.code, fee, discount: r.discount, final: r.final });
}
