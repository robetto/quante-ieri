-- =============================================
-- QUANTE IERI? - Database Schema
-- "Mi si è rotta la punta... di nuovo!" 😤✏️
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROFILES TABLE
-- Extends Supabase auth.users
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'username');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- =============================================
-- REASONS TABLE
-- Predefined and custom reasons for breaks
-- =============================================
CREATE TABLE IF NOT EXISTS public.reasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '❓',
  is_default BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  
  -- Global reasons have user_id = NULL
  CONSTRAINT unique_user_label UNIQUE (user_id, label)
);

-- RLS for reasons
ALTER TABLE public.reasons ENABLE ROW LEVEL SECURITY;

-- Everyone can see default reasons (user_id IS NULL)
CREATE POLICY "Anyone can view default reasons"
  ON public.reasons FOR SELECT
  USING (user_id IS NULL OR auth.uid() = user_id);

-- Users can create their own reasons
CREATE POLICY "Users can create own reasons"
  ON public.reasons FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reasons
CREATE POLICY "Users can update own reasons"
  ON public.reasons FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own reasons
CREATE POLICY "Users can delete own reasons"
  ON public.reasons FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- BREAK_LOGS TABLE
-- The main table: when pencil tips break!
-- =============================================
CREATE TABLE IF NOT EXISTS public.break_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason_id UUID REFERENCES public.reasons(id) ON DELETE SET NULL,
  custom_reason TEXT,
  broken_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  frustration_level INTEGER CHECK (frustration_level >= 1 AND frustration_level <= 5),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for faster queries by user and date
CREATE INDEX idx_break_logs_user_date ON public.break_logs(user_id, broken_at DESC);

-- RLS for break_logs
ALTER TABLE public.break_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs"
  ON public.break_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own logs"
  ON public.break_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own logs"
  ON public.break_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own logs"
  ON public.break_logs FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- SEED DEFAULT REASONS
-- =============================================
INSERT INTO public.reasons (user_id, label, emoji, is_default, sort_order) VALUES
  (NULL, 'Troppa pressione', '💪', TRUE, 1),
  (NULL, 'Caduta', '💨', TRUE, 2),
  (NULL, 'Mina fragile', '🧱', TRUE, 3),
  (NULL, 'Punta troppo fine', '🎯', TRUE, 4),
  (NULL, 'Rabbia', '😤', TRUE, 5),
  (NULL, 'Boh', '🤷', TRUE, 6),
  (NULL, 'Altro', '❓', TRUE, 7)
ON CONFLICT DO NOTHING;
