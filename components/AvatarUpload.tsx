"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

async function toJpeg(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const size = 400;
  const side = Math.min(bmp.width, bmp.height);
  const sx = (bmp.width - side) / 2;
  const sy = (bmp.height - side) / 2;
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(bmp, sx, sy, side, side, 0, 0, size, size);
  return new Promise((res, rej) =>
    cv.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/jpeg", 0.85)
  );
}

export default function AvatarUpload({ uid, hasPhoto }: { uid: string; hasPhoto: boolean }) {
  const sb = supabaseBrowser();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    setMsg("");
    try {
      const blob = await toJpeg(f);
      const { error } = await sb.storage
        .from("avatars")
        .upload(`${uid}/avatar.jpg`, blob, { upsert: true, contentType: "image/jpeg" });
      if (error) throw error;
      router.refresh();
    } catch {
      setMsg("Could not use that photo. Please try a JPG or PNG picture.");
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    setMsg("");
    const { error } = await sb.storage.from("avatars").remove([`${uid}/avatar.jpg`]);
    if (error) setMsg("Could not remove the photo. Please try again.");
    else router.refresh();
    setBusy(false);
  }

  const btn = { padding: "8px 14px", fontSize: 15, marginRight: 8 } as const;
  return (
    <div>
      <input ref={input} type="file" accept="image/*" onChange={onPick} style={{ display: "none" }} />
      <button type="button" onClick={() => input.current?.click()} disabled={busy} style={btn}>
        {busy ? "Please wait..." : hasPhoto ? "Change photo" : "Add a photo (optional)"}
      </button>
      {hasPhoto && (
        <button type="button" onClick={remove} disabled={busy} style={btn}>Remove photo</button>
      )}
      {msg && <p role="alert" style={{ color: "#b3261e" }}>{msg}</p>}
    </div>
  );
}
