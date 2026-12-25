import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

async function doctorClient() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "doctor") redirect("/appointments");
  return { sb, user };
}

async function addMed(form: FormData) {
  "use server";
  const { sb, user } = await doctorClient();
  const name = String(form.get("name") ?? "").trim().slice(0, 150);
  const usual = String(form.get("usual") ?? "").trim().slice(0, 150) || null;
  const list = String(form.get("list") ?? "");
  if (name) {
    const { error } = await sb.from("medicines").insert({ doctor_id: user.id, name, usual, list: ["O", "A", "B"].includes(list) ? list : null });
    if (error) throw new Error("Could not add the medicine");
  }
  revalidatePath("/doctor/medicines");
}

async function removeMed(form: FormData) {
  "use server";
  const { sb } = await doctorClient();
  await sb.from("medicines").delete().eq("id", String(form.get("id")));
  revalidatePath("/doctor/medicines");
}

export default async function MedicinesPage() {
  const { sb } = await doctorClient();
  const { data } = await sb.from("medicines").select("id, name, usual, list").order("name");
  const box = { display: "block", width: "100%" } as const;
  return (
    <main style={{ maxWidth: 520, margin: "40px auto", padding: 16 }}>
      <p><Link href="/appointments">Back</Link></p>
      <h1>My medicines</h1>
      <form action={addMed} style={{ display: "grid", gap: 10 }}>
        <label>Generic name with form and strength<input name="name" required placeholder="Tab. Metformin 500 mg" style={box} /></label>
        <label>Usual dose and duration<input name="usual" style={box} /></label>
        <label>Telemedicine list
          <select name="list" style={box} defaultValue=""><option value="">Not set</option><option>O</option><option>A</option><option>B</option></select>
        </label>
        <button type="submit">Add medicine</button>
      </form>
      <ul>
        {(data ?? []).map((m) => (
          <li key={m.id}>
            {m.name} {m.usual} {m.list ? `(List ${m.list})` : ""}
            <form action={removeMed} style={{ display: "inline", marginLeft: 8 }}>
              <input type="hidden" name="id" value={m.id} />
              <button type="submit">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
