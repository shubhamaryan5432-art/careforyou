"use client";
import { useState } from "react";

export type Med = { id: string; name: string; usual: string | null; list: string | null };

export default function MedicinePicker({ meds }: { meds: Med[] }) {
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const term = q.trim().toLowerCase();
  const found = term ? meds.filter((m) => m.name.toLowerCase().includes(term)).slice(0, 8) : [];

  function add(m: Med) {
    const line = [m.name.toUpperCase(), m.usual].filter(Boolean).join(" - ");
    setText((t) => (t.trim() ? t.trimEnd() + "\n" : "") + line);
    setQ("");
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label>Search my medicines
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} style={{ display: "block", width: "100%" }} />
      </label>
      {found.map((m) => (
        <button type="button" key={m.id} onClick={() => add(m)} style={{ textAlign: "left", padding: 8 }}>
          {m.name} {m.usual} {m.list ? `(List ${m.list})` : ""}
        </button>
      ))}
      <label>Medicines (one per line: name, dose, how long)
        <textarea name="medicines" rows={6} required value={text} onChange={(e) => setText(e.target.value)} style={{ display: "block", width: "100%" }} />
      </label>
    </div>
  );
}
