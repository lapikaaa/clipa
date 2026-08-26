"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "clipper") as UserRole;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role } },
  });

  if (error) {
    return { error: error.message };
  }
  if (!data.user) {
    return { error: "Contul nu a putut fi creat. Încearcă din nou." };
  }

  // The handle_new_user() trigger already created the profiles row with the
  // right role. Now create the role-specific profile (brands/clippers row)
  // from the rest of the form.
  if (role === "brand") {
    const { error: brandError } = await supabase.from("brands").insert({
      profile_id: data.user.id,
      company_name: String(formData.get("company_name") ?? ""),
      contact_name: String(formData.get("contact_name") ?? ""),
      phone: String(formData.get("phone") ?? "") || null,
      vertical: String(formData.get("vertical") ?? "other"),
    });
    if (brandError) return { error: brandError.message };
  } else if (role === "clipper") {
    const { error: clipperError } = await supabase.from("clippers").insert({
      profile_id: data.user.id,
      display_name: String(formData.get("display_name") ?? ""),
      tiktok_handle: String(formData.get("tiktok_handle") ?? "") || null,
      instagram_handle: String(formData.get("instagram_handle") ?? "") || null,
      youtube_handle: String(formData.get("youtube_handle") ?? "") || null,
      niche: String(formData.get("niche") ?? "other"),
    });
    if (clipperError) return { error: clipperError.message };
  }

  redirect(role === "brand" ? "/brand" : "/clipper");
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "Email sau parolă greșită." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const next =
    profile?.role === "brand" ? "/brand" : profile?.role === "admin" ? "/admin" : "/clipper";
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
