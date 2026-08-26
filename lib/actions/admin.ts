"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") throw new Error("not admin");
  return supabase;
}

export async function setBrandVerified(
  brandId: string,
  verified: boolean
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("brands").update({ verified }).eq("id", brandId);
  revalidatePath("/admin");
  return { error: error?.message ?? null };
}

export async function setClipperVerified(
  clipperId: string,
  verified: boolean
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("clippers")
    .update({ verified })
    .eq("id", clipperId);
  revalidatePath("/admin");
  return { error: error?.message ?? null };
}

export async function setCampaignStatus(
  campaignId: string,
  status: "active" | "rejected" | "paused" | "completed"
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("campaigns")
    .update({ status })
    .eq("id", campaignId);
  revalidatePath("/admin");
  return { error: error?.message ?? null };
}

export async function updateViewCount(
  clipId: string,
  viewCount: number
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("clips")
    .update({ view_count: viewCount, last_view_check: new Date().toISOString() })
    .eq("id", clipId);
  revalidatePath("/admin");
  revalidatePath("/brand");
  revalidatePath("/clipper");
  return { error: error?.message ?? null };
}

export async function createPayout(
  clipperId: string,
  amount: number,
  clipIds: string[]
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("payouts").insert({
    clipper_id: clipperId,
    amount,
    clip_ids: clipIds,
  });
  if (!error) {
    await supabase.from("clips").update({ status: "paid" }).in("id", clipIds);
  }
  revalidatePath("/admin");
  return { error: error?.message ?? null };
}

export async function markPayoutPaid(
  payoutId: string,
  method: string
): Promise<{ error: string | null }> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("payouts")
    .update({ status: "paid", method, paid_at: new Date().toISOString() })
    .eq("id", payoutId);
  revalidatePath("/admin");
  return { error: error?.message ?? null };
}
