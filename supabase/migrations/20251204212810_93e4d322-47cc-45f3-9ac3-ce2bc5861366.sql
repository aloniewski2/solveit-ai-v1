-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  is_premium BOOLEAN DEFAULT false,
  stripe_customer_id TEXT,
  subscription_status TEXT DEFAULT 'free',
  subscription_end_date TIMESTAMP WITH TIME ZONE,
  diagnoses_this_month INTEGER DEFAULT 0,
  diagnoses_reset_date TIMESTAMP WITH TIME ZONE DEFAULT (date_trunc('month', now()) + interval '1 month'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );
  RETURN NEW;
END;
$$;

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to increment diagnosis count
CREATE OR REPLACE FUNCTION public.increment_diagnosis_count(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  current_count INTEGER;
  reset_date TIMESTAMP WITH TIME ZONE;
  is_premium_user BOOLEAN;
BEGIN
  SELECT diagnoses_this_month, diagnoses_reset_date, is_premium
  INTO current_count, reset_date, is_premium_user
  FROM public.profiles
  WHERE id = user_uuid;
  
  -- Reset count if new month
  IF reset_date <= now() THEN
    UPDATE public.profiles
    SET diagnoses_this_month = 1,
        diagnoses_reset_date = date_trunc('month', now()) + interval '1 month'
    WHERE id = user_uuid;
    RETURN TRUE;
  END IF;
  
  -- Premium users have unlimited
  IF is_premium_user THEN
    UPDATE public.profiles
    SET diagnoses_this_month = current_count + 1
    WHERE id = user_uuid;
    RETURN TRUE;
  END IF;
  
  -- Free users limited to 5 per month
  IF current_count >= 5 THEN
    RETURN FALSE;
  END IF;
  
  UPDATE public.profiles
  SET diagnoses_this_month = current_count + 1
  WHERE id = user_uuid;
  RETURN TRUE;
END;
$$;

-- Add user_id to diagnoses table for tracking
ALTER TABLE public.diagnoses ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Update diagnoses policy to allow users to see their own
CREATE POLICY "Users can view their own diagnoses"
  ON public.diagnoses FOR SELECT
  USING (user_id = auth.uid() OR user_id IS NULL);