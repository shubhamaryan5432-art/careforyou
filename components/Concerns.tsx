import Link from "next/link";

const CONCERNS: [string, string][] = [
  ["🤒", "Fever"],
  ["🤧", "Cough and cold"],
  ["🤕", "Headache"],
  ["🤢", "Stomach upset"],
  ["🧴", "Skin problems"],
  ["💪", "Body and joint pain"],
  ["🩺", "BP and sugar check-up"],
  ["😴", "Weakness and tiredness"],
];

export default function Concerns() {
  return (
    <section className="cb-section">
      <div className="cb-container">
        <div className="cb-sec-head">
          <span className="cb-kicker">Common Health Concerns</span>
          <h2>What can we help you with?</h2>
          <p>Tap a concern to see the doctor and book a time.</p>
        </div>
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
          {CONCERNS.map(([icon, label]) => (
            <Link
              key={label}
              href="/doctors"
              style={{
                display: "block", textAlign: "center", padding: "18px 12px", background: "#fff",
                border: "1px solid #dbe9e6", borderRadius: 16, color: "#123b42", textDecoration: "none",
                fontWeight: 600,
              }}
            >
              <div style={{ fontSize: 30, marginBottom: 6 }}>{icon}</div>
              {label}
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 16, fontSize: 14, color: "#4a6b71", textAlign: "center" }}>
          For chest pain, severe breathing trouble, heavy bleeding or fainting, call 112 or go to the nearest hospital.
        </p>
      </div>
    </section>
  );
}
