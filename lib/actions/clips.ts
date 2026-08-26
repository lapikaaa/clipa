"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Platform } from "@/lib/types";

export async function submitClip(
  campaignId: string,
  formData: FormData
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Trebuie să fii autentificat." };

  const { data: clipper } = await supabase
    .from("clippers")
    .select("id, verified")
    .eq("profile_id", user.id)
    .single();
  if (!clipper) return { error: "Nu am găsit profilul de clipper." };
  if (!clipper.verified) {
    return { error: "Contul tău de clipper așteaptă aprobare — nu poți trimite clipuri încă." };
  }

  const postedUrl = String(formData.get("posted_url") ?? "");
  const platform = String(formData.get("platform") ?? "") as Platform;
  if (!postedUrl || !platform) {
    return { error: "Completează linkul și platforma." };
  }

  const { error } = await supabase.from("clips").insert({
    campaign_id: campaignId,
    clipper_id: clipper.id,
    platform,
    posted_url: postedUrl,
  });

  if (error) return { error: error.message };
  revalidatePath(`/clipper/campaigns/${campaignId}`);
  revalidatePath("/clipper");
  return { error: null };
}
