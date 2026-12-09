import { createHmac, timingSafeEqual } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/mail";

const SITE_URL = "https://careforyou-india.vercel.app"; // change if your address changes

export function sigOk(payload: string, sig: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(sig || "");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

type Pay = {
  id: string; appointment_id: string; status: string;
  coupon_id: string | null; discount_inr: number; amount_inr: number;
};
type SlotRow = { starts_at: string };

async function redeem(pay: Pay) {
  if (!pay.coupon_id) return;
  const db = supabaseAdmin();
  const { data: a } = await db.from("appointments").select("patient_id").eq("id", pay.appointment_id).single();
  if (!a) return;
  // the unique (coupon, patient) rule makes a second attempt harmless
  await db.from("coupon_redemptions").insert({
    coupon_id: pay.coupon_id,
    patient_id: a.patient_id,
    appointment_id: pay.appointment_id,
    discount_inr: pay.discount_inr,
  });
}

async function assignReg(appointmentId: string) {
  try {
    const db = supabaseAdmin();
    const { data: a } = await db
      .from("appointments")
      .select("patient_id, doctor_id")
      .eq("id", appointmentId)
      .single();
    if (!a) return;
    await db.rpc("assign_registration", { p_patient: a.patient_id, p_doctor: a.doctor_id });
  } catch (e) {
    console.error("assignReg failed", e instanceof Error ? e.message : e);
  }
}

async function notifyDoctor(pay: Pay) {
  try {
    const db = supabaseAdmin();
    const { data: a } = await db
      .from("appointments")
      .select("doctor_id, patient_id, reason, slots(starts_at)")
      .eq("id", pay.appointment_id)
      .single();
    if (!a) return;
    const { data: doc } = await db.auth.admin.getUserById(a.doctor_id);
    const to = doc?.user?.email;
    if (!to) return;
    const { data: pt } = await db
      .from("profiles")
      .select("full_name, registration_no")
      .eq("id", a.patient_id)
      .maybeSingle();
    const raw = a.slots as unknown as SlotRow | SlotRow[] | null;
    const s = Array.isArray(raw) ? raw[0] : raw;
    const when = s
      ? new Date(s.starts_at).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long",
          year: "numeric", hour: "numeric", minute: "2-digit",
        })
      : "";
    const name = pt?.full_name ?? "A patient";
    const text = [
      "You have a new paid booking on Care for You.",
      "",
      `Patient: ${name}`,
      `Patient ID: ${pt?.registration_no ?? "Not assigned"}`,
      `When: ${when} (IST)`,
      `Reason: ${a.reason || "Not given"}`,
      `Amount paid: ₹${pay.amount_inr}`,
      "",
      `Open your appointments: ${SITE_URL}/appointments`,
    ].join("\n");
    await sendMail(to, `New booking: ${name}, ${when}`, text);
  } catch (e) {
    console.error("notifyDoctor failed", e instanceof Error ? e.message : e);
  }
}

export async function markPaid(orderId: string, paymentId: string) {
  const db = supabaseAdmin();
  const { data } = await db
    .from("payments")
    .select("id, appointment_id, status, coupon_id, discount_inr, amount_inr")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();
  const pay = data as Pay | null;
  if (!pay) return false;
  if (pay.status === "paid") return true;
  const { data: appt } = await db.from("appointments").select("status").eq("id", pay.appointment_id).single();
  const now = new Date().toISOString();
  if (appt?.status === "pending_payment") {
    const { data: changed } = await db
      .from("appointments")
      .update({ status: "confirmed" })
      .eq("id", pay.appointment_id)
      .eq("status", "pending_payment")
      .select("id");
    await assignReg(pay.appointment_id);
    if (changed && changed.length > 0) await notifyDoctor(pay);
    await db.from("payments").update({ status: "paid", razorpay_payment_id: paymentId, paid_at: now }).eq("id", pay.id);
    await redeem(pay);
  } else if (appt?.status === "confirmed" || appt?.status === "completed") {
    await assignReg(pay.appointment_id);
    await db.from("payments").update({ status: "paid", razorpay_payment_id: paymentId, paid_at: now }).eq("id", pay.id);
    await redeem(pay);
  } else {
    // paid after the booking expired: needs a manual refund
    await db.from("payments").update({ status: "needs_refund", razorpay_payment_id: paymentId }).eq("id", pay.id);
  }
  return true;
}
