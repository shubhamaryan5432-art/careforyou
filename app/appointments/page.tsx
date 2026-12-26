import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ReportUpload from "./ReportUpload";

const IST = "Asia/Kolkata";
type Slot = { starts_at: string; ends_at: string };
type Appt = {
  id: string;
  status: string;
  reason: string | null;
  patient_id: string;
  doctor_id: string;
  created_at: string;
  slots: Slot | Slot[] | null;
};
const LABEL: Record<string, string> = {
  pending_payment: "Waiting for payment",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled (not paid in time)",
};

async function removeAppt(form: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { error } = await sb.rpc("remove_appointment", { appt: String(form.get("id")) });
  if (error) throw new Error("Could not remove the appointment");
  revalidatePath("/appointments");
}

export default async function Appointments() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  const isPatient = me?.role !== "doctor" && me?.role !== "admin";
  await sb.rpc("expire_unpaid");
  const { data } = await sb
    .from("appointments")
    .select("id, status, reason, patient_id, doctor_id, created_at, slots(starts_at, ends_at)")
    .not("hidden_for", "cs", `{${user.id}}`)
    .order("created_at", { ascending: false });
  const appts = (data ?? []) as unknown as Appt[];

  const { data: dirs } = await sb
    .from("doctor_directory")
    .select("id, full_name")
    .in("id", appts.map((a) => a.doctor_id));
  const { data: pats } = await sb
    .from("profiles")
    .select("id, full_name")
    .in("id", appts.map((a) => a.patient_id));
  const { data: rxs } = await sb
    .from("prescriptions")
    .select("appointment_id")
    .in("appointment_id", appts.map((a) => a.id));
  const names = new Map<string, string>();
  (dirs ?? []).forEach((d) => names.set(d.id, d.full_name ?? "Doctor"));
  (pats ?? []).forEach((p) => names.set(p.id, p.full_name ?? "Patient"));
  const hasRx = new Set((rxs ?? []).map((r) => r.appointment_id));

  const reports = new Map<string, { name: string; url: string }[]>();
  await Promise.all(
    appts.map(async (a) => {
      const { data: files } = await sb.storage.from("reports").list(a.id);
      if (!files?.length) return;
      const { data: signed } = await sb.storage.from("reports").createSignedUrls(files.map((f) => `${a.id}/${f.name}`), 3600);
      reports.set(a.id, files.map((f, i) => ({ name: f.name.replace(/^\d+-/, ""), url: signed?.[i]?.signedUrl ?? "" })));
    })
  );

  const slotOf = (s: Appt["slots"]) => (Array.isArray(s) ? s[0] : s);
  const now = Date.now();

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <h1>My appointments</h1>
      {isPatient && <p><Link href="/doctors">Book another</Link></p>}
      {appts.length === 0 && <p>No appointments yet.</p>}
      {appts.map((a) => {
        const s = slotOf(a.slots);
        const start = s ? new Date(s.starts_at).getTime() : 0;
        const end = s ? new Date(s.ends_at).getTime() : 0;
        const live = a.status === "confirmed" && now >= start - 10 * 60000 && now <= end + 15 * 60000;
        const isDoctor = a.doctor_id === user.id;
        const missed = end > 0 && now > end + 15 * 60000;
        const removable = !hasRx.has(a.id) &&
          (a.status === "cancelled" || (missed && (a.status === "pending_payment" || a.status === "confirmed")));
        const room = `https://meet.jit.si/carelink-${a.id.replace(/-/g, "")}`;
        return (
          <div key={a.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, margin: "12px 0" }}>
            <b>{isDoctor ? names.get(a.patient_id) : names.get(a.doctor_id)}</b>
            <div>
              {s
                ? new Date(s.starts_at).toLocaleString("en-IN", {
                    timeZone: IST, weekday: "short", day: "numeric", month: "short",
                    hour: "numeric", minute: "2-digit",
                  })
                : ""}{" "}(IST)
            </div>
            {a.reason && <div>Reason: {a.reason}</div>}
            <div>{LABEL[a.status] ?? a.status}</div>
            {!isDoctor && a.status === "pending_payment" && (
              <p><Link href={`/pay/${a.id}`}><b>Pay now to confirm</b></Link></p>
            )}
            {a.status === "confirmed" && (
              live ? (
                <p><a href={room} target="_blank" rel="noopener noreferrer"><b>Join video consult</b></a></p>
              ) : (
                <p>The video link opens 10 minutes before the start time.</p>
              )
            )}
            {isDoctor && !hasRx.has(a.id) && ((a.status === "confirmed" && s && now >= start - 10 * 60000) || a.status === "completed") && (
              <p><Link href={`/appointments/${a.id}/rx`}>Write prescription</Link></p>
            )}
            {hasRx.has(a.id) && (
              <p><Link href={`/appointments/${a.id}/prescription`}><b>View prescription</b></Link></p>
            )}
            {reports.get(a.id)?.map((f, i) => (
              <div key={i}><a href={f.url} target="_blank" rel="noopener noreferrer">📎 {f.name}</a></div>
            ))}
            {!isDoctor && a.patient_id === user.id && (a.status === "confirmed" || a.status === "completed") && (
              <ReportUpload appointmentId={a.id} />
            )}
            {removable && (
              <details>
                <summary>Remove</summary>
                <form action={removeAppt}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit">Yes, remove from my list</button>
                </form>
              </details>
            )}
          </div>
        );
      })}
    </main>
  );
}
