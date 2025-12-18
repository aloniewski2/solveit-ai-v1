-- Create diagnoses table to store history
CREATE TABLE public.diagnoses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  confidence INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  cause TEXT NOT NULL,
  steps TEXT[] NOT NULL DEFAULT '{}',
  cost_diy TEXT NOT NULL,
  cost_pro TEXT NOT NULL,
  safety_warnings TEXT[] NOT NULL DEFAULT '{}',
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  image_url TEXT,
  user_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.diagnoses ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert diagnoses (no auth required for MVP)
CREATE POLICY "Anyone can create diagnoses"
ON public.diagnoses
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read all diagnoses (for history display)
CREATE POLICY "Anyone can read diagnoses"
ON public.diagnoses
FOR SELECT
USING (true);

-- Create index for faster queries
CREATE INDEX idx_diagnoses_created_at ON public.diagnoses(created_at DESC);