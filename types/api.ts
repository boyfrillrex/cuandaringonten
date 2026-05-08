import type { CCGDInputProfile, PlanType } from './database'

export interface ApiError {
  error: string
  code: string
}

export interface ApiSuccess<T> {
  data: T
  message?: string
}

export interface GenerateCCGDRequest {
  form_data: CCGDInputProfile
}

export interface GenerateCCGDResponse {
  ccgd_id: string
  content_markdown: string
  title: string
}

export interface GenerateScriptRequest {
  niche: string
  video_topic: string
  target_platform: string
  content_style: string
  duration_target: string
}

export interface GenerateScriptResponse {
  script_id: string
  content_markdown: string
}

export interface StoryboardRequest {
  script_id?: string
  content_markdown?: string
  video_topic: string
}

export interface StoryboardResponse {
  storyboard_markdown: string
}

export interface AttachScriptRequest {
  script_id: string
  ccgd_id: string
}

export interface ReviseRequest {
  ccgd_id: string
  user_message: string
}

export interface ReviseResponse {
  revision_id: string
  ai_response: string
}

export interface ApplyRevisionRequest {
  revision_id: string
  ccgd_id: string
}

export interface PartnerSubmitRequest {
  video_url: string
}

export interface PartnerSubmitResponse {
  status: 'below_threshold' | 'pending_review'
  current_views?: number
}

export interface CreateTransactionRequest {
  plan: PlanType | 'addon_script'
}

export interface CreateTransactionResponse {
  snap_token: string
  order_id: string
}

export interface AdminReviewRequest {
  submission_id: string
  action: 'approve' | 'reject'
  reason?: string
}
