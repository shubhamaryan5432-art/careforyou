import { supabaseAdmin } from "@/lib/supabase/admin";

export type Priced =
  | { ok: true; couponId: string; code: string; discount: number; final: number }
  | { ok: false; error: string };

export async function priceWithCoupon(a: {
  code: string; doctorId: string; patientId: string; fee: number;
}): Promise<Priced> {
  const code = a.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{4,20}$/.test(code)) return { ok: false, error: "That code is not valid." };
  const db = supabaseAdmin();
  const { data: c } = await db
    .from("coupons")
    .select("id, doctor_id, code, percent_off, amount_off, valid_until, max_uses, active")
    .eq("code", code)
    .maybeSingle();
  if (!c || !c.active || c.doctor_id !== a.doctorId) {
    return { ok: false, error: "That code is not valid for this doctor." };
  }
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  if (c.valid_until && today > c.valid_until) return { ok: false, error: "This code has expired." };
  const { count } = await db
    .from("coupon_redemptions")
    .select("id", { count: "exact", head: true })
    .eq("coupon_id", c.id);
  if (c.max_uses && (count ?? 0) >= c.max_uses) return { ok: false, error: "This code has been fully used." };
  const { data: mine } = await db
    .from("coupon_redemptions")
    .select("id")
    .eq("coupon_id", c.id)
    .eq("patient_id", a.patientId)
    .maybeSingle();
  if (mine) return { ok: false, error: "You have already used this code." };
  const off = c.percent_off ? Math.floor((a.fee * c.percent_off) / 100) : Number(c.amount_off ?? 0);
  const final = Math.max(1, a.fee - off);
  return { ok: true, couponId: c.id, code: c.code, discount: a.fee - final, final };
}
