import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import PrintBtn from "./PrintBtn";

export default async function Sheet({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const { data: v } = await sb.from("walk_in_visits")
    .select("*").eq("id", id).maybeSingle();
  if (!v) notFound();
  const { data: doc } = await sb.from("doctor_directory").select("*").eq("id", v.doctor_id).maybeSingle();
  const { data: di } = await sb.from("doctors").select("qualification, registration_council, registration_number").eq("id", v.doctor_id).maybeSingle();
  const m = "#4A0E1F";
  const space = (title: string, h: number) => (
    <div style={{ height: `${h}mm`, borderTop: "1px solid #E3C9CF", paddingTop: 4, color: m, fontWeight: 700 }}>{title}</div>
  );

  return (
    <main style={{ maxWidth: 720, margin: "24px auto", padding: 16 }}>
      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          .no-print { display: none !important; }
          html, body, main { margin: 0 !important; padding: 0 !important; }
          .sheet { zoom: 0.9; }
          .sheet * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
      <div className="no-print" style={{ display: "flex", gap: 16, marginBottom: 12 }}>
        <Link href="/walk-in">Back</Link><PrintBtn />
      </div>
      <div className="sheet" style={{ background: "#fff", color: "#111", fontSize: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px solid ${m}`, paddingBottom: 8 }}>
          <b style={{ color: m, fontSize: 24 }}>✚ Care for You</b>
          <div style={{ textAlign: "right", fontSize: 12 }}>
            <b style={{ fontSize: 16, color: m }}>{doc?.full_name}</b>
            <div>{di?.qualification}</div>
            <div>Reg. No: {di?.registration_council} / {di?.registration_number}</div>
          </div>
        </div>
        <p>
          <b>Patient:</b> {v.patient_name} &nbsp; <b>Reg. No.:</b> {v.registration_no} &nbsp; <b>Date:</b> {v.visit_date.split("-").reverse().join("/")}<br />
          <b>Age:</b> {v.age} &nbsp; <b>Gender:</b> {v.gender} &nbsp; <b>Phone:</b> {v.phone}<br />
          <b>Address:</b> {v.address}
        </p>
        <p>BP: ______ &nbsp; Pulse: ______ &nbsp; Temp: ______ &nbsp; SpO2: ______ &nbsp; Weight: ______</p>
        {space("Complaints and history", 35)}
        {space("Examination", 35)}
        {space("Diagnosis", 18)}
        {space("℞ Medicines", 70)}
        {space("Advice and follow-up", 25)}
        <div style={{ textAlign: "right", marginTop: "10mm" }}>
          ______________________<br />Signature of {doc?.full_name}
        </div>
        <p style={{ fontSize: 10, borderTop: `2px solid ${m}`, paddingTop: 4 }}>
          In-clinic consultation. Valid only when signed by the doctor.<br />Please bring this prescription and reports at follow-up.
        </p>
      </div>
    </main>
  );
}
