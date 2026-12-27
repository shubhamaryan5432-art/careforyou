"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

export default function ScanUpload({ visitId, followUp = false }: { visitId: string; followUp?: boolean }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [date, setDate] = useState(() => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const ext = EXT[file.type];
    if (!ext || file.size > 10 * 1024 * 1024) return setMsg("Use a PDF, JPG or PNG under 10 MB.");
    if (followUp && !date) return setMsg("Choose the follow-up date first.");
    setMsg("Uploading...");
    const { error } = await supabaseBrowser().storage.from("walkin")
      .upload(`${visitId}/${followUp ? `followup-${date}-` : ""}${Date.now()}.${ext}`, file, { contentType: file.type });
    setMsg(error ? "Upload failed. Try again." : "Uploaded.");
    if (!error) router.refresh();
  }

  return (
    <div>
      {followUp && (
        <label style={{ display: "block" }}>Follow-up date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ display: "block" }} />
        </label>
      )}
      <label style={{ display: "block" }}>{followUp ? "Upload follow-up prescription" : "Upload filled prescription"}
      <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => upload(e.target)} style={{ display: "block" }} />
      <small role="status">{msg}</small>
    </label>
    </div>
  );
}
