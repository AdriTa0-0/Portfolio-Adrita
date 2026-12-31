ALTER TABLE public.contact_submissions
  ADD COLUMN IF NOT EXISTS sender_name text NOT NULL DEFAULT '';
