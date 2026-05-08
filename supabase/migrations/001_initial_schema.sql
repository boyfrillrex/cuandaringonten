-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(100),
  referral_code VARCHAR(20) UNIQUE DEFAULT 'CDR-' || upper(substr(md5(random()::text), 1, 5)),
  credit_balance INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: subscriptions
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan TEXT CHECK (plan IN ('coba_dulu', 'creator', 'pro')),
  billing_type TEXT CHECK (billing_type IN ('one_time', 'monthly')),
  quota_generate_remaining INT NOT NULL DEFAULT 0,
  quota_script_remaining INT NOT NULL DEFAULT 0,
  quota_revise_remaining INT NOT NULL DEFAULT 0,
  addon_script_remaining INT NOT NULL DEFAULT 0,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  payment_status TEXT DEFAULT 'inactive' CHECK (payment_status IN ('inactive','active','expired','cancelled','pending')),
  midtrans_order_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: ccgds
-- ============================================================
CREATE TABLE IF NOT EXISTS ccgds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  input_profile JSONB NOT NULL,
  content_markdown TEXT NOT NULL,
  content_structured JSONB,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: scripts
-- ============================================================
CREATE TABLE IF NOT EXISTS scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ccgd_id UUID REFERENCES ccgds(id) ON DELETE SET NULL,
  niche VARCHAR(100) NOT NULL,
  video_topic VARCHAR(200) NOT NULL,
  target_platform VARCHAR(50) NOT NULL,
  content_style VARCHAR(50) NOT NULL,
  duration_target VARCHAR(20) NOT NULL,
  content_markdown TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: revisions
-- ============================================================
CREATE TABLE IF NOT EXISTS revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ccgd_id UUID NOT NULL REFERENCES ccgds(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  is_applied BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: partner_submissions
-- ============================================================
CREATE TABLE IF NOT EXISTS partner_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'youtube', 'instagram')),
  views_at_submission INT DEFAULT 0,
  auto_check_failed BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'below_threshold' CHECK (status IN ('below_threshold','pending_review','approved','rejected')),
  rejection_reason TEXT,
  cashback_amount INT NOT NULL DEFAULT 0,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by VARCHAR(100)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ccgds ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_submissions ENABLE ROW LEVEL SECURITY;

-- profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- subscriptions policies (no direct client UPDATE — only via service role)
CREATE POLICY "Users can view own subscription" ON subscriptions
  FOR SELECT USING (user_id = auth.uid());

-- ccgds policies
CREATE POLICY "Users can view own ccgds" ON ccgds
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own ccgds" ON ccgds
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own ccgds" ON ccgds
  FOR UPDATE USING (user_id = auth.uid());

-- scripts policies
CREATE POLICY "Users can view own scripts" ON scripts
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own scripts" ON scripts
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own scripts" ON scripts
  FOR UPDATE USING (user_id = auth.uid());

-- revisions policies
CREATE POLICY "Users can view own revisions" ON revisions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own revisions" ON revisions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- partner_submissions policies
CREATE POLICY "Users can view own submissions" ON partner_submissions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own submissions" ON partner_submissions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================
-- TRIGGER: Auto-create profile + subscription on register
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');

  INSERT INTO public.subscriptions (user_id)
  VALUES (new.id);

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- ============================================================
-- TRIGGER: Auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER ccgds_updated_at
  BEFORE UPDATE ON ccgds
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- ============================================================
-- FUNCTION: safe_decrement (quota guard)
-- ============================================================
CREATE OR REPLACE FUNCTION safe_decrement(current_val INT)
RETURNS INT AS $$
  SELECT CASE
    WHEN current_val <= 0 THEN 0
    WHEN current_val = -1 THEN -1
    ELSE current_val - 1
  END
$$ LANGUAGE SQL IMMUTABLE;
