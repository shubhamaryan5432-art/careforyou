import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

type DocInfo = { name: string | null; specialty: string | null };
type Row = { appointment_id: string; created_at: string; diagnosis: string; doctor_info: DocInfo | null };

export default async function Prescriptions() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("full_name, registration_no").eq("id", user.id).single();
  const { data } = await sb
    .from("prescriptions")
    .select("appointment_id, created_at, diagnosis, doctor_info")
    .eq("patient_id", user.id)
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as Row[];
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric",
    });
  const drName = (n: string | null | undefined) =>
    n ? (/^dr\.?\s/i.test(n) ? n : `Dr. ${n}`) : "Doctor";

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <h1>My prescriptions</h1>
      <p>
        {me?.full_name}
        {me?.registration_no ? `, Patient ID: ${me.registration_no}` : ""}
      </p>
      {rows.length === 0 && <p>No prescriptions yet. They appear here after your consultation.</p>}
      {rows.map((r) => (
        <div key={r.appointment_id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, margin: "12px 0" }}>
          <b>{fmt(r.created_at)}</b>
          <div>{drName(r.doctor_info?.name)}</div>
          <div>Diagnosis: {r.diagnosis}</div>
          <p><Link href={`/appointments/${r.appointment_id}/prescription`}>View prescription</Link></p>
        </div>
      ))}
      <p><Link href="/">Back to home</Link></p>
    </main>
  );
}
