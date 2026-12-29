import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import PrintButton from "./PrintButton";

const IST = "Asia/Kolkata";
type DocInfo = {
  name: string | null; qualification: string | null; specialty: string | null;
  registration_council: string | null; registration_number: string | null;
  contact_phone: string | null; contact_email: string | null; signature: string | null;
};
type Vitals = { bp?: string | null; pulse?: string | null; temp?: string | null; spo2?: string | null };
type Rx = {
  patient_id: string; diagnosis: string; medicines: string[]; advice: string | null; follow_up: string | null;
  patient_age: number | null; patient_gender: string | null; weight_kg: number | null; height_cm: number | null;
  vitals: Vitals | null; chief_complaints: string | null; past_history: string | null; family_history: string | null; investigations: string | null;
  doctor_info: DocInfo | null; signed_at: string;
};
type SlotRow = { starts_at: string };

const NOTES = [
  "This prescription is issued through a teleconsultation by the RMP based on information shared by the patient/ caregiver.",
  "The diagnosis and treatment are provisional. An in-person visit to a registered medical practitioner is advised for thorough examination.",
  "The prescription is valid only for the period and dosage advised.",
  "The contents of this prescription are confidential and meant solely for the intended recipient. It is not valid for medico-legal purposes.",
];

function Row({ k, v }: { k: string; v: string | number | null | undefined }) {
  if (v === null || v === undefined || v === "") return null;
  return <div className="row"><b>{k}</b><span>{v}</span></div>;
}

function Line({ items }: { items: [string, string | number | null | undefined][] }) {
  const shown = items.filter(([, v]) => v !== null && v !== undefined && v !== "");
  if (shown.length === 0) return null;
  return <div className="line">{shown.map(([k, v]) => <span key={k}><b>{k}:</b> {v}</span>)}</div>;
}

const css = `
  .sheet { --m: #4A0E1F; --tint: #F8ECEF; display: flex; flex-direction: column; min-height: 265mm; margin-top: 12px; padding: 24px; box-sizing: border-box; background: #fff; color: #1a1a1a; border: 1px solid #ddd; font-size: 14px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sheet * { box-sizing: border-box; }
  .brand { display: flex; align-items: center; gap: 10px; color: var(--m); font-size: 24px; font-weight: 800; }
  .mark { width: 38px; height: 38px; border-radius: 10px; background: var(--m); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; }
  .brand small { display: block; font-size: 11px; font-weight: 500; color: #555; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; padding-bottom: 10px; border-bottom: 3px solid var(--m); }
  .doc { text-align: right; font-size: 12.5px; }
  .doc strong { display: block; font-size: 17px; color: var(--m); }
  .patient { background: var(--tint); border-radius: 8px; padding: 8px 12px; margin-top: 10px; }
  .line { display: flex; flex-wrap: wrap; gap: 2px 18px; margin: 2px 0; }
  .sheet h3 { margin: 12px 0 4px; padding-bottom: 2px; font-size: 13.5px; color: var(--m); border-bottom: 1px solid #E3C9CF; }
  .row { display: grid; grid-template-columns: 140px 1fr; gap: 8px; margin: 3px 0; white-space: pre-line; }
  .row b { color: var(--m); }
  .rx { font-size: 22px; }
  .sheet ol { margin: 4px 0; padding-left: 22px; }
  .sheet li { margin: 3px 0; }
  .sig { margin-top: auto; padding-top: 16px; display: flex; justify-content: flex-end; break-inside: avoid; }
  .sig > div { min-width: 240px; text-align: center; }
  .sig img { display: block; margin: 0 auto; max-width: 200px; max-height: 70px; opacity: 0.6; }
  .sign { border-top: 1px solid var(--m); margin-top: 4px; padding-top: 4px; font-size: 12px; }
  .notes { margin-top: 12px; padding-top: 6px; border-top: 2px solid var(--m); font-size: 10.5px; line-height: 1.3; color: #333; break-inside: avoid; }
  @media print {
    @page { size: A4; margin: 10mm; }
    .no-print { display: none !important; }
    main { margin: 0 !important; padding: 0 !important; max-width: none !important; }
    html, body { margin: 0 !important; padding: 0 !important; min-height: 0 !important; height: auto !important; }
    body > header, body > nav, body > footer { display: none !important; }
    .sheet { min-height: 0; zoom: 0.85; border: none; padding: 0; margin: 0; font-size: 12px; line-height: 1.35; }
    .sheet h3 { margin-top: 8px; }
    .row, .sheet li { margin: 1px 0; }
    .sig { padding-top: 8px; }
    .sig img { max-height: 50px; }
    .notes { margin-top: 8px; font-size: 9.5px; }
  }
`;

export default async function PrescriptionView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await sb.from("prescriptions").select("*").eq("appointment_id", id).maybeSingle();
  const rx = data as Rx | null;
  if (!rx) redirect("/appointments");
    const { data: pt } = await sb.from("profiles").select("full_name, registration_no").eq("id", rx.patient_id).maybeSingle();
  const { data: ap } = await sb.from("appointments").select("slots(starts_at)").eq("id", id).maybeSingle();
  const s = (ap as unknown as { slots: SlotRow | SlotRow[] | null } | null)?.slots;
  const slot = Array.isArray(s) ? s[0] : s;

  const di = rx.doctor_info;
  const v = rx.vitals ?? {};
  const hasVitals = !!(v.bp || v.pulse || v.temp || v.spo2);
  const bmi = rx.weight_kg && rx.height_cm ? (rx.weight_kg / Math.pow(rx.height_cm / 100, 2)).toFixed(1) : null;
  const fmt = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", { timeZone: IST, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
  const drName = di?.name ? (/^dr\.?\s/i.test(di.name) ? di.name : `Dr. ${di.name}`) : "Doctor";

  return (
    <main style={{ maxWidth: 720, margin: "24px auto", padding: 16 }}>
      <style>{css}</style>
      <div className="no-print" style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Link href="/appointments">Back</Link>
        <PrintButton />
      </div>

      <div className="sheet">
        <div className="head">
          <div className="brand">
            <span className="mark">✚</span>
            <div>Care for You<small>Teleconsultation</small></div>
          </div>
          <div className="doc">
            <strong>{drName}</strong>
            <div>{[...new Set([di?.qualification, di?.specialty].filter(Boolean))].join(", ")}</div>
            {di?.registration_number && <div>Reg. No: {di.registration_council} / {di.registration_number}</div>}
            <div>{[di?.contact_phone, di?.contact_email].filter(Boolean).join(" | ")}</div>
          </div>
        </div>

        <div className="patient">
          <Line items={[["Patient", pt?.full_name], ["Reg. No.", pt?.registration_no], ["Consultation", slot ? fmt(slot.starts_at) + " (IST)" : null]]} />
          <Line items={[
            ["Age", rx.patient_age],
            ["Gender", rx.patient_gender],
            ["Weight", rx.weight_kg ? `${rx.weight_kg} kg` : null],
            ["Height", rx.height_cm ? `${rx.height_cm} cm` : null],
            ["BMI", bmi],
          ]} />
        </div>

        {hasVitals && (
          <>
            <h3>Vitals (as reported)</h3>
            <Line items={[["BP", v.bp], ["Pulse", v.pulse], ["Temperature", v.temp], ["SpO2%", v.spo2]]} />
          </>
        )}

        {(rx.chief_complaints || rx.past_history || rx.family_history || rx.investigations) && <h3>History and investigations</h3>}
        <Row k="Chief complaints" v={rx.chief_complaints} />
        <Row k="Past history" v={rx.past_history} />
        <Row k="Family history" v={rx.family_history} />
        <Row k="Investigations" v={rx.investigations} />

        <h3>Diagnosis (provisional)</h3>
        <div>{rx.diagnosis}</div>

        <h3><span className="rx">℞</span> Medicines</h3>
        <ol>{(rx.medicines ?? []).map((m, i) => <li key={i}>{m}</li>)}</ol>

        {(rx.advice || rx.follow_up) && <h3>Plan</h3>}
        <Row k="Advice" v={rx.advice} />
        <Row k="Follow-up" v={rx.follow_up} />

        <div className="sig">
          <div>
            {di?.signature && <img src={di.signature} alt="Doctor signature" />}
            <div className="sign">
              <b>{drName}</b>
              {di?.registration_number && <div>Reg. No: {di.registration_council} / {di.registration_number}</div>}
              <div>Electronically signed on {fmt(rx.signed_at)} (IST)</div>
            </div>
          </div>
        </div>

        <div className="notes">
          <b>Note:</b>
          <ol>{NOTES.map((n, i) => <li key={i}>{n}</li>)}</ol>
        </div>
      </div>
    </main>
  );
}
