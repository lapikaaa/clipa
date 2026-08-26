"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Platform } from "@/lib/types";

export async function createCampaign(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Trebuie să fii autentificat." };

  const { data: brand } = await supabase
    .from("brands")
    .select("id, verified")
    .eq("profile_id", user.id)
    .single();
  if (!brand) return { error: "Nu am găsit profilul de brand." };
  if (!brand.verified) {
    return { error: "Contul tău de brand așteaptă aprobare — nu poți lansa campanii încă." };
  }

  const allowedPlatforms = formData.getAll("allowed_platforms") as Platform[];

  const { error } = await supabase.from("campaigns").insert({
    brand_id: brand.id,
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    source_material_url: String(formData.get("source_material_url") ?? "") || null,
    cpm_rate: Number(formData.get("cpm_rate") ?? 0),
    total_budget: Number(formData.get("total_budget") ?? 0),
    per_clip_cap: formData.get("per_clip_cap")
      ? Number(formData.get("per_clip_cap"))
      : null,
    allowed_platforms: allowedPlatforms,
    content_guidelines: String(formData.get("content_guidelines") ?? "") || null,
    start_date: String(formData.get("start_date") ?? "") || null,
    end_date: String(formData.get("end_date") ?? "") || null,
    status: "pending_review",
  });

  if (error) return { error: error.message };

  revalidatePath("/brand");
  redirect("/brand");
}

export async function reviewClip(
  clipId: string,
  decision: "approved" | "rejected",
  rejectionReason?: string
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("clips")
    .update({
      status: decision,
      rejection_reason: decision === "rejected" ? rejectionReason ?? null : null,
    })
    .eq("id", clipId);

  if (error) return { error: error.message };
  revalidatePath("/brand");
  return { error: null };
}
