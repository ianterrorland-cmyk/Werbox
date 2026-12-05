CREATE TABLE IF NOT EXISTS public.vendor_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  store_name text NOT NULL
    CHECK (char_length(btrim(store_name)) BETWEEN 2 AND 80),
  plan text NOT NULL
    CHECK (plan IN ('own_store', 'commission')),
  seller_details jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(seller_details) = 'object'),
  accepted_terms_at timestamptz NOT NULL DEFAULT now()
    CHECK (accepted_terms_at <= now()),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.vendor_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vendors can read own profile"
ON public.vendor_profiles FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create own vendor profile"
ON public.vendor_profiles FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id AND is_active = true);

CREATE POLICY "Vendors can update own profile"
ON public.vendor_profiles FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE public.vendor_profiles FROM anon, authenticated;
GRANT SELECT ON TABLE public.vendor_profiles TO authenticated;
GRANT INSERT (user_id, store_name, plan, seller_details, accepted_terms_at)
ON public.vendor_profiles TO authenticated;
GRANT UPDATE (store_name, plan, seller_details, updated_at)
ON public.vendor_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.set_vendor_profiles_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_vendor_profiles_updated_at()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER vendor_profiles_set_updated_at
BEFORE UPDATE ON public.vendor_profiles
FOR EACH ROW EXECUTE FUNCTION public.set_vendor_profiles_updated_at();
