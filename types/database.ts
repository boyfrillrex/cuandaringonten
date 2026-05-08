export interface CCGDInputProfile {
  interest_category: string
  sub_interest: string
  target_platform: string[]
  time_available: string
  monetization_goal: string
  content_style_preference: string
  experience_level: string
}

export interface Profile {
  id: string
  full_name: string | null
  referral_code: string
  credit_balance: number
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan: 'coba_dulu' | 'creator' | 'pro' | null
  billing_type: 'one_time' | 'monthly' | null
  quota_generate_remaining: number
  quota_script_remaining: number
  quota_revise_remaining: number
  addon_script_remaining: number
  period_start: string | null
  period_end: string | null
  payment_status: 'inactive' | 'active' | 'expired' | 'cancelled' | 'pending'
  midtrans_order_id: string | null
  created_at: string
  updated_at: string
}

export interface CCGD {
  id: string
  user_id: string
  title: string
  input_profile: CCGDInputProfile
  content_markdown: string
  content_structured: Record<string, unknown> | null
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface Script {
  id: string
  user_id: string
  ccgd_id: string | null
  niche: string
  video_topic: string
  target_platform: string
  content_style: string
  duration_target: string
  content_markdown: string
  created_at: string
}

export interface Revision {
  id: string
  ccgd_id: string
  user_id: string
  user_message: string
  ai_response: string
  is_applied: boolean
  created_at: string
}

export interface PartnerSubmission {
  id: string
  user_id: string
  video_url: string
  platform: 'tiktok' | 'youtube' | 'instagram'
  views_at_submission: number
  auto_check_failed: boolean
  status: 'below_threshold' | 'pending_review' | 'approved' | 'rejected'
  rejection_reason: string | null
  cashback_amount: number
  submitted_at: string
  reviewed_at: string | null
  reviewed_by: string | null
}

export type PlanType = 'coba_dulu' | 'creator' | 'pro'
export type PlatformType = 'tiktok' | 'youtube' | 'instagram'
export type SubmissionStatus = 'below_threshold' | 'pending_review' | 'approved' | 'rejected'
export type PaymentStatus = 'inactive' | 'active' | 'expired' | 'cancelled' | 'pending'
