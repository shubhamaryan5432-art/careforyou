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
  const head = (title: string) => (
    <div style={{ marginTop: 8, marginBottom: 4, paddingBottom: 2, color: m, fontWeight: 700, borderBottom: "1px solid #E3C9CF" }}>{title}</div>
  );
  const row = (label: string, h: number) => (
    <div style={{ height: `${h}mm`, width: 140, color: m, fontWeight: 700 }}>{label}</div>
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
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: m, fontSize: 24, fontWeight: 800 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: m, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>✚</span>
            Care for You
          </div>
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
        {head("Vitals")}
        <div style={{ marginBottom: 6 }}>
          <b>BP:</b> ______ &nbsp; <b>Pulse:</b> ______ &nbsp; <b>Temperature:</b> ______ &nbsp; <b>SpO2%:</b> ______ &nbsp; <b>Weight:</b> ______ &nbsp; <b>Height:</b> ______
        </div>
        {head("History and investigations")}
        {row("Chief complaints", 15)}
        {row("Past history", 14)}
        {row("Family history", 9)}
        {row("Investigations", 15)}
        {head("Examination")}
        <div style={{ height: "22mm" }} />
        {head("Diagnosis (provisional)")}
        <div style={{ height: "10mm" }} />
        {head("℞ Medicines")}
        <div style={{ height: "52mm" }} />
        {head("Plan")}
        {row("Advice", 16)}
        {row("Follow-up", 7)}
        <div style={{ marginTop: "10mm", display: "flex", justifyContent: "flex-end" }}>
          <div style={{ minWidth: 240, textAlign: "center", borderTop: `1px solid ${m}`, paddingTop: 4, fontSize: 12 }}>
            <b>{doc?.full_name}</b>
            <div>Reg. No: {di?.registration_council} / {di?.registration_number}</div>
          </div>
        </div>
        <p style={{ fontSize: 10, borderTop: `2px solid ${m}`, paddingTop: 4 }}>
          In-clinic consultation. Valid only when signed by the doctor.<br />This prescription is valid only for the period and dosage advised.<br />Please bring this prescription and reports at follow-up.<br />This prescription is not valid for medico-legal purposes.
        </p>
      </div>
    </main>
  );
}
