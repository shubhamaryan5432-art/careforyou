import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

const IST = "Asia/Kolkata";
const START = "14:00"; // 2 PM
const END = "18:00"; // 6 PM
const MINS = 30;

async function addSlots(formData: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const date = String(formData.get("date") ?? "");
  const start = new Date(`${date}T${START}:00+05:30`).getTime();
  const end = new Date(`${date}T${END}:00+05:30`).getTime();
  if (isNaN(start) || isNaN(end)) return;

  const rows: { doctor_id: string; starts_at: string; ends_at: string }[] = [];
  for (let t = start; t + MINS * 60000 <= end; t += MINS * 60000) {
    if (t <= Date.now()) continue;
    rows.push({
      doctor_id: user.id,
      starts_at: new Date(t).toISOString(),
      ends_at: new Date(t + MINS * 60000).toISOString(),
    });
  }
  if (rows.length) {
    await sb.from("slots").upsert(rows, { onConflict: "doctor_id,starts_at", ignoreDuplicates: true });
  }
  revalidatePath("/doctor/slots");
}

async function removeSlot(formData: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  await sb.from("slots").delete().eq("id", String(formData.get("id"))).eq("doctor_id", user.id);
  revalidatePath("/doctor/slots");
}

export default async function Slots() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "doctor") redirect("/");

  const { data: slots } = await sb
    .from("slots")
    .select("id, starts_at, ends_at")
    .eq("doctor_id", user.id)
    .gt("starts_at", new Date().toISOString())
    .order("starts_at");
  const { data: booked } = await sb
    .from("appointments")
    .select("slot_id")
    .eq("doctor_id", user.id)
    .in("status", ["pending_payment", "confirmed"]);
  const taken = new Set((booked ?? []).map((b) => b.slot_id));
  const today = new Date().toLocaleDateString("en-CA", { timeZone: IST });
  const fmt = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", {
      timeZone: IST, weekday: "short", day: "numeric", month: "short",
      hour: "numeric", minute: "2-digit",
    });

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <h1>My available times</h1>
      <p>Pick a date you are available. Slots are created automatically from 2:00 PM to 6:00 PM (Indian time), in 30-minute slots.</p>

      <form action={addSlots} style={{ display: "grid", gap: 10, margin: "16px 0" }}>
        <label>Date
          <input type="date" name="date" min={today} required style={{ display: "block", width: "100%", padding: 8 }} />
        </label>
        <button type="submit" style={{ padding: "10px 16px", fontSize: 16 }}>Add this day (2 PM to 6 PM)</button>
      </form>

      <h2>Upcoming slots</h2>
      {(slots ?? []).length === 0 && <p>No slots yet.</p>}
      {(slots ?? []).map((s) => (
        <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #ddd" }}>
          <span>{fmt(s.starts_at)}</span>
          {taken.has(s.id) ? (
            <b>Booked</b>
          ) : (
            <form action={removeSlot}>
              <input type="hidden" name="id" value={s.id} />
              <button type="submit">Remove</button>
            </form>
          )}
        </div>
      ))}
    </main>
  );
}
