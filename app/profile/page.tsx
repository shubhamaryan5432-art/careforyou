import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import AvatarUpload from "@/components/AvatarUpload";

export default async function Profile() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb
    .from("profiles")
    .select("full_name, registration_no")
    .eq("id", user.id)
    .single();
  const { data: sg } = await sb.storage.from("avatars").createSignedUrl(`${user.id}/avatar.jpg`, 3600);
  const photo = sg?.signedUrl ?? "";
  const initial = (me?.full_name ?? "").trim().charAt(0).toUpperCase() || "?";
  const size = { width: 96, height: 96, borderRadius: "50%" } as const;

  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <h1>My profile</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {photo ? (
          <img src={photo} alt="Your photo" style={{ ...size, objectFit: "cover" }} />
        ) : (
          <div
            style={{
              ...size, background: "#cfe5e2", color: "#087f80", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700,
            }}
          >
            {initial}
          </div>
        )}
        <div>
          <div style={{ fontWeight: 700, fontSize: 20 }}>
            {me?.full_name ?? <Link href="/welcome">Add your name</Link>}
          </div>
          {me?.registration_no && <div>Patient ID: {me.registration_no}</div>}
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <AvatarUpload uid={user.id} hasPhoto={!!photo} />
      </div>
      <p style={{ color: "#4a6b71" }}>
        A photo is optional and only you can see it. To change your name, contact us by email.
      </p>
      <p><Link href="/prescriptions">My prescriptions</Link> | <Link href="/appointments">My appointments</Link></p>
      <p><Link href="/">Back to home</Link></p>
    </main>
  );
}
