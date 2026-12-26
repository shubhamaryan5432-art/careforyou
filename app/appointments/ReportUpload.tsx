"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

export default function ReportUpload({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const ext = EXT[file.type];
    if (!ext) return setMsg("Only PDF, JPG or PNG files.");
    if (file.size > 10 * 1024 * 1024) return setMsg("File must be under 10 MB.");
    setBusy(true);
    setMsg("Uploading...");
    const base = file.name.replace(/\.[^.]*$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40) || "report";
    const { error } = await supabaseBrowser()
      .storage.from("reports")
      .upload(`${appointmentId}/${Date.now()}-${base}.${ext}`, file, { contentType: file.type });
    setBusy(false);
    setMsg(error ? "Upload failed. Please try again." : "Report uploaded.");
    if (!error) router.refresh();
  }

  return (
    <div style={{ margin: "8px 0" }}>
      <label>Upload report (PDF or photo)
        <input type="file" accept="application/pdf,image/jpeg,image/png" disabled={busy} onChange={(e) => upload(e.target)} style={{ display: "block" }} />
      </label>
      <small role="status">{msg}</small>
    </div>
  );
}
