import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

const IST = "Asia/Kolkata";

function back(m: string): never {
  redirect("/doctor/coupons?error=" + encodeURIComponent(m));
}

async function createCoupon(formData: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{4,20}$/.test(code)) back("The code must be 4 to 20 letters or numbers, with no spaces.");
  const kind = String(formData.get("kind"));
  const value = Math.floor(Number(formData.get("value")));
  if (!Number.isFinite(value) || value < 1) back("Enter a discount value.");
  if (kind === "percent" && value > 90) back("A percentage discount can be at most 90.");
  const until = String(formData.get("until") ?? "");
  const maxRaw = String(formData.get("max") ?? "").trim();
  const max = maxRaw ? Math.floor(Number(maxRaw)) : null;
  if (max !== null && (!Number.isFinite(max) || max < 1)) back("Maximum uses must be 1 or more.");
  const { error } = await sb.from("coupons").insert({
    code,
    percent_off: kind === "percent" ? value : null,
    amount_off: kind === "amount" ? value : null,
    valid_until: until || null,
    max_uses: max,
  });
  if (error) back(error.code === "23505" ? "That code is already taken. Try another." : "Could not create the code.");
  revalidatePath("/doctor/coupons");
  redirect("/doctor/coupons?saved=1");
}

async function toggleCoupon(formData: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  await sb
    .from("coupons")
    .update({ active: formData.get("to") === "1" })
    .eq("id", String(formData.get("id")))
    .eq("doctor_id", user.id);
  revalidatePath("/doctor/coupons");
}

export default async function Coupons({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error, saved } = await searchParams;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/doctor/login");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "doctor") redirect("/");

  const { data: list } = await sb
    .from("coupons")
    .select("id, code, percent_off, amount_off, valid_until, max_uses, active")
    .order("created_at", { ascending: false });
  const { data: reds } = await sb.from("coupon_redemptions").select("coupon_id");
  const used = new Map<string, number>();
  (reds ?? []).forEach((r) => used.set(r.coupon_id, (used.get(r.coupon_id) ?? 0) + 1));
  const today = new Date().toLocaleDateString("en-CA", { timeZone: IST });
  const box = { display: "block", width: "100%", padding: 8, margin: "4px 0 10px", fontSize: 16 } as const;

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <h1>My coupons</h1>
      <p>Make a code and share it with your patients. They enter it on the payment page to get the discount on your consultation.</p>

      <form action={createCoupon}>
        <label>Code (letters and numbers, e.g. DRSHUBHAM20)
          <input name="code" required minLength={4} maxLength={20} style={box} />
        </label>
        <label>Discount type
          <select name="kind" defaultValue="percent" style={box}>
            <option value="percent">Percentage off (up to 90)</option>
            <option value="amount">Rupees off</option>
          </select>
        </label>
        <label>Discount value
          <input name="value" type="number" min={1} required style={box} />
        </label>
        <label>Valid until (optional)
          <input name="until" type="date" min={today} style={box} />
        </label>
        <label>Maximum number of patients (optional)
          <input name="max" type="number" min={1} style={box} />
        </label>
        <button type="submit" style={{ padding: "10px 18px", fontSize: 16 }}>Create code</button>
      </form>
      {saved && <p style={{ color: "#1b7a4a" }}>Code created.</p>}
      {error && <p role="alert" style={{ color: "#b3261e" }}>{error}</p>}

      <h2 style={{ marginTop: 28 }}>Your codes</h2>
      {(list ?? []).length === 0 && <p>No codes yet.</p>}
      {(list ?? []).map((c) => (
        <div key={c.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, margin: "10px 0" }}>
          <b>{c.code}</b> {c.active ? "" : "(turned off)"}
          <div>{c.percent_off ? `${c.percent_off}% off` : `₹${c.amount_off} off`}</div>
          <div>
            Used {used.get(c.id) ?? 0}{c.max_uses ? ` of ${c.max_uses}` : ""} times
            {c.valid_until ? `, valid until ${c.valid_until}` : ""}
          </div>
          <form action={toggleCoupon} style={{ marginTop: 8 }}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="to" value={c.active ? "0" : "1"} />
            <button type="submit">{c.active ? "Turn off" : "Turn on"}</button>
          </form>
        </div>
      ))}
    </main>
  );
}
