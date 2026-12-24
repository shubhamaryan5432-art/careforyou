"use client";
import { useState } from "react";

export default function PhotoUpload({ existing }: { existing: string | null }) {
  const [photo, setPhoto] = useState("");
  const [msg, setMsg] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = 400;
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400);
      setPhoto(c.toDataURL("image/jpeg", 0.85));
      setMsg("Press Save profile to keep this photo.");
    } catch {
      setPhoto("");
      setMsg("This image could not be read. Try a JPG or PNG.");
    }
  }

  const src = photo || existing;
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      {src ? (
        <img src={src} alt="Profile photo" width={72} height={72} style={{ borderRadius: "50%", objectFit: "cover" }} />
      ) : (
        <span style={{ width: 72, height: 72, borderRadius: "50%", background: "#F8ECEF", display: "grid", placeItems: "center", fontSize: 34 }}>👤</span>
      )}
      <label>
        Profile photo
        <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} style={{ display: "block" }} />
        <small>{msg}</small>
      </label>
      <input type="hidden" name="photo" value={photo} />
    </div>
  );
}
