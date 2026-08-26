// Shared types mirroring supabase/schema.sql.
// If you change the SQL schema, update these to match — this project does not
// generate types automatically (run `supabase gen types` later if you want that).

export type UserRole = "brand" | "clipper" | "admin";

export type Vertical =
  | "igaming"
  | "fintech"
  | "ecommerce"
  | "mobile_app"
  | "other";

export type Niche =
  | "gaming"
  | "lifestyle"
  | "comedy"
  | "finance"
  | "other";

export type Platform = "tiktok" | "instagram" | "youtube";

export type CampaignStatus =
  | "draft"
  | "pending_review"
  | "active"
  | "paused"
  | "completed"
  | "rejected";

export type ClipStatus = "submitted" | "approved" | "rejected" | "paid";

export type PayoutStatus = "pending" | "paid";

export interface Profile {
  id: string;
  role: UserRole;
  email: string;
  created_at: string;
}

export interface Brand {
  id: string;
  profile_id: string;
  company_name: string;
  contact_name: string;
  phone: string | null;
  vertical: Vertical;
  verified: boolean;
  created_at: string;
}

export interface Clipper {
  id: string;
  profile_id: string;
  display_name: string;
  tiktok_handle: string | null;
  instagram_handle: string | null;
  youtube_handle: string | null;
  niche: Niche;
  payout_method: string | null;
  payout_details: string | null;
  verified: boolean;
  created_at: string;
}

export interface Campaign {
  id: string;
  brand_id: string;
  title: string;
  description: string;
  source_material_url: string | null;
  status: CampaignStatus;
  cpm_rate: number; // RON per 1,000 verified views
  total_budget: number; // RON
  budget_spent: number; // RON, derived from approved clips
  per_clip_cap: number | null; // RON
  allowed_platforms: Platform[];
  content_guidelines: string | null;
  brand_safety_notes: string | null; // admin-only
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export interface Clip {
  id: string;
  campaign_id: string;
  clipper_id: string;
  platform: Platform;
  posted_url: string;
  status: ClipStatus;
  view_count: number;
  last_view_check: string | null;
  payout_amount: number;
  rejection_reason: string | null;
  submitted_at: string;
}

export interface Payout {
  id: string;
  clipper_id: string;
  amount: number;
  status: PayoutStatus;
  clip_ids: string[];
  method: string | null;
  admin_note: string | null;
  paid_at: string | null;
  created_at: string;
}
