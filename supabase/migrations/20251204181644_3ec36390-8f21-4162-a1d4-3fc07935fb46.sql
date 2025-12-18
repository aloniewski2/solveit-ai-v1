-- Add new scoring fields to diagnoses table
ALTER TABLE public.diagnoses 
ADD COLUMN fix_probability INTEGER DEFAULT 0,
ADD COLUMN time_estimate TEXT,
ADD COLUMN tools_required TEXT[] DEFAULT '{}'::text[],
ADD COLUMN external_sources JSONB DEFAULT '[]'::jsonb;