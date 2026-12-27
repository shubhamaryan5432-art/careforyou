import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import ScanUpload from "./ScanUpload";

async function session() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  return { sb, user, role: (me?.role ?? "patient") as string };
}

const fail = (m: string): never => redirect("/walk-in?error=" + encodeURIComponent(m));

async function register(form: FormData) {
  "use server";
  const { sb, user, role } = await session();
  if (role !== "doctor" && role !== "admin") redirect("/");

  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = text("name", 100);
  const age = Number(text("age", 3));
  const gender = text("gender", 10);
  const phone = text("phone", 15) || null;
  const address = text("address", 200) || null;
  const email = text("email", 120).toLowerCase();
  const visitDate = text("date", 10);
  const doctorId = role === "doctor" ? user.id : text("doctor", 36);
  if (!name || !(age >= 0 && age <= 120) || !gender || !visitDate || !doctorId) fail("Fill name, age, gender, date and doctor.");

  const { data: doc } = await sb.from("doctor_directory").select("id").eq("id", doctorId).maybeSingle();
  if (!doc) fail("Only an approved doctor can be selected.");

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

  let patientId = "";
  if (email) {
    const { data: found } = await admin.from("profiles").select("id, role").eq("email", email).maybeSingle();
    if (found && found.role !== "patient") fail("This email belongs to a doctor or admin.");
    patientId = found?.id ?? "";
  }
  if (!patientId) {
    const { data, error } = await admin.auth.admin.createUser({
      email: email || `walkin-${crypto.randomUUID()}@no-email.invalid`,
      email_confirm: true,
    });
    if (error || !data.user) fail("Could not create the patient.");
    patientId = data.user!.id;
    const { error: pErr } = await admin.from("profiles").upsert({ id: patientId, full_name: name, phone, email: email || null });
    if (pErr) fail("Could not save the patient details.");
  }

  const { data: regNo, error: rErr } = await admin.rpc("assign_registration", { p_patient: patientId, p_doctor: doctorId });
  if (rErr) fail("Could not generate the registration number.");

  const { data: visit, error } = await admin.from("walk_in_visits")
    .insert({ patient_id: patientId, doctor_id: doctorId, visit_date: visitDate, registration_no: regNo, patient_name: name, age, gender, phone, address, created_by: user.id })
    .select("id").single();
  if (error || !visit) fail("Could not save the visit.");
  redirect(`/walk-in/${visit!.id}`);
}

export default async function WalkIn({ searchParams }: { searchParams: Promise<{ error?: string; reg?: string }> }) {
  const { error, reg: rawReg } = await searchParams;
  const prefix = "CFY-" + new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(2, 7).replace("-", "") + "-";
  const typed = String(rawReg ?? "").trim().toUpperCase().slice(0, 20);
  // Only the prefix means no search; a short number is padded, so CFY-2612-2 finds CFY-2612-0002
  const reg = /^CFY-\d{4}-?$/.test(typed) ? "" : typed.replace(/-(\d{1,3})$/, (_, n) => "-" + n.padStart(4, "0"));
  const { sb, role } = await session();
  const staff = role === "doctor" || role === "admin";

  const { data: docs } = role === "admin" ? await sb.from("doctor_directory").select("id, full_name") : { data: null };
  let query = sb.from("walk_in_visits").select("id, patient_name, visit_date, registration_no");
  if (reg) query = query.eq("registration_no", reg);
  const { data } = await query.order("created_at", { ascending: false }).limit(50);

  const visits = await Promise.all((data ?? []).map(async (v: any) => {
    const { data: files } = await sb.storage.from("walkin").list(v.id);
    const paths = (files ?? []).map((f) => `${v.id}/${f.name}`);
    const { data: signed } = paths.length ? await sb.storage.from("walkin").createSignedUrls(paths, 3600) : { data: [] };
    const docs = (signed ?? []).map((s, i) => {
      const f = paths[i].split("/")[1].match(/^followup-(\d{4})-(\d{2})-(\d{2})-/);
      return { url: s.signedUrl, label: f ? `Follow-up ${f[3]}/${f[2]}/${f[1]}` : "Visit prescription" };
    });
    return { ...v, docs };
  }));

  const box = { display: "block", width: "100%" } as const;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <p><Link href="/">Back</Link></p>
      <h1>{staff ? "Walk-in patients" : "My clinic visits"}</h1>
      {error && <p role="alert">{error}</p>}
      {staff && (
        <form action={register} style={{ display: "grid", gap: 10 }}>
          <label>Patient name<input name="name" required style={box} /></label>
          <label>Age (years)<input name="age" type="number" min={0} max={120} required style={box} /></label>
          <label>Gender<select name="gender" required style={box}><option value="">Choose</option><option>Male</option><option>Female</option><option>Other</option></select></label>
          <label>Phone<input name="phone" style={box} /></label>
          <label>Email (lets the patient see records online)<input name="email" type="email" style={box} /></label>
          <label>Address<input name="address" style={box} /></label>
          <label>Visit date<input name="date" type="date" defaultValue={today} required style={box} /></label>
          {role === "admin" && (
            <label>Doctor<select name="doctor" required style={box}>{(docs ?? []).map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}</select></label>
          )}
          <button type="submit">Register and open sheet</button>
        </form>
      )}
      {staff && (
        <form method="get" style={{ display: "grid", gap: 8, margin: "24px 0" }}>
          <label>Follow-up: patient registration number<input name="reg" key={reg} defaultValue={reg || prefix} required style={box} /></label>
          <button type="submit">Find patient</button>
          {reg && <Link href="/walk-in">Show all</Link>}
        </form>
      )}
      {visits.length === 0 && <p>{reg ? "No walk-in visit found for this number." : "No visits yet."}</p>}
      {visits.map((v, i) => (
        <div key={v.id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, margin: "12px 0" }}>
          <b>{v.patient_name}</b> {v.registration_no}<div>{v.visit_date}</div>
          {v.docs.map((d: { url: string; label: string }) => <div key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer">📎 {d.label}</a></div>)}
          {staff && <><p><Link href={`/walk-in/${v.id}`}>Print blank sheet</Link></p>{!reg && <ScanUpload visitId={v.id} />}{reg && i === 0 && <ScanUpload visitId={v.id} followUp />}</>}
        </div>
      ))}
    </main>
  );
}
