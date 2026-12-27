"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const EXT: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

export default function ScanUpload({ visitId }: { visitId: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const ext = EXT[file.type];
    if (!ext || file.size > 10 * 1024 * 1024) return setMsg("Use a PDF, JPG or PNG under 10 MB.");
    setMsg("Uploading...");
    const { error } = await supabaseBrowser().storage.from("walkin")
      .upload(`${visitId}/${Date.now()}.${ext}`, file, { contentType: file.type });
    setMsg(error ? "Upload failed. Try again." : "Uploaded.");
    if (!error) router.refresh();
  }

  return (
    <label style={{ display: "block" }}>Upload filled prescription
      <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => upload(e.target)} style={{ display: "block" }} />
      <small role="status">{msg}</small>
    </label>
  );
}
