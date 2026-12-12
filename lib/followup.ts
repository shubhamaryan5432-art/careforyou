import { supabaseAdmin } from "@/lib/supabase/admin";

export const FOLLOWUP_DAYS = 14;
export const MAX_FOLLOWUPS = 1; // free follow-ups per paid consultation

type SlotRow = { starts_at: string };
type Row = { id: string; slots: SlotRow | SlotRow[] | null };

export async function findFollowUp(patientId: string, doctorId: string, slotStartIso?: string) {
  const db = supabaseAdmin();
  const { data } = await db
    .from("appointments")
    .select("id, slots(starts_at)")
    .eq("patient_id", patientId)
    .eq("doctor_id", doctorId)
    .in("status", ["confirmed", "completed"])
    .is("follow_up_of", null);
  const now = Date.now();
  const span = FOLLOWUP_DAYS * 86400000;
  const list = ((data ?? []) as unknown as Row[])
    .map((r) => {
      const s = Array.isArray(r.slots) ? r.slots[0] : r.slots;
      return s ? { id: r.id, start: new Date(s.starts_at).getTime() } : null;
    })
    .filter((x): x is { id: string; start: number } => x !== null)
    .sort((a, b) => b.start - a.start);
  for (const c of list) {
    if (c.start > now) continue; // the first consultation has not started yet
    const until = c.start + span;
    const when = slotStartIso ? new Date(slotStartIso).getTime() : now;
    if (when < c.start || when > until) continue;
    const { count } = await db
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("follow_up_of", c.id)
      .neq("status", "cancelled");
    if ((count ?? 0) >= MAX_FOLLOWUPS) continue;
    return { originalId: c.id, validUntil: new Date(until) };
  }
  return null;
}
