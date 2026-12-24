"use client";
import { useRef, useState } from "react";

export default function PhotoUpload({ existing, action }: { existing: string | null; action: (f: FormData) => Promise<void> }) {
  const form = useRef<HTMLFormElement>(null);
  const data = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [msg, setMsg] = useState("");

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = 400;
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400);
      const url = c.toDataURL("image/jpeg", 0.85);
      setPreview(url);
      setMsg("");
      data.current!.value = url;
      form.current!.requestSubmit();
    } catch {
      setMsg("This image could not be read. Try a JPG or PNG.");
    }
    input.value = "";
  }

  const src = preview || existing;
  return (
    <form ref={form} action={action} style={{ textAlign: "center", width: 110 }}>
      <label style={{ cursor: "pointer", display: "block" }}>
        <span style={{ position: "relative", display: "inline-block", width: 88, height: 88 }}>
          {src ? (
            <img src={src} alt="Profile photo" width={88} height={88} style={{ borderRadius: "50%", objectFit: "cover", display: "block" }} />
          ) : (
            <span style={{ width: 88, height: 88, borderRadius: "50%", background: "#F8ECEF", display: "grid", placeItems: "center", fontSize: 40 }}>👤</span>
          )}
          <span aria-hidden="true" style={{ position: "absolute", right: 0, bottom: 0, width: 28, height: 28, borderRadius: "50%", background: "#4A0E1F", color: "#fff", border: "2px solid #fff", display: "grid", placeItems: "center", fontSize: 14 }}>✎</span>
        </span>
        <span style={{ display: "block", fontSize: 13, color: "#4A0E1F", fontWeight: 600 }}>{src ? "Change photo" : "Add photo"}</span>
        <input type="file" accept="image/*" onChange={(e) => pick(e.target)} style={{ position: "absolute", opacity: 0, width: 1, height: 1 }} />
      </label>
      <input ref={data} type="hidden" name="photo" />
      {msg && <small role="alert">{msg}</small>}
    </form>
  );
}
