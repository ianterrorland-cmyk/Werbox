-- Werbox: lectura pública únicamente de productos publicados y aprobados.

DROP POLICY IF EXISTS "Public can read published products"
ON public.products;

CREATE POLICY "Public can read published products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (
  status = 'active'
  AND (
    listing_source = 'werbox'
    OR moderation_status = 'approved'
  )
);
