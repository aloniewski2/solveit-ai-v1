-- Add video tutorials column to diagnoses table
ALTER TABLE public.diagnoses 
ADD COLUMN video_tutorials JSONB DEFAULT '[]'::jsonb;