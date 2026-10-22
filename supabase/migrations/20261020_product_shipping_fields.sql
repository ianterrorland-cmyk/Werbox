ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS brand text,
  ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS weight_kg numeric,
  ADD COLUMN IF NOT EXISTS package_length_cm numeric,
  ADD COLUMN IF NOT EXISTS package_width_cm numeric,
  ADD COLUMN IF NOT EXISTS package_height_cm numeric;
