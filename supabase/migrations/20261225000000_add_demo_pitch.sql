-- First-contact texts prepared together with a demo: { "name", "short", "detailed", "ask" }

ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS demo_pitch JSONB;
