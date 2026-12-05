DROP POLICY IF EXISTS "Sellers can read own products" ON public.products;

CREATE POLICY "Sellers can read own products"
ON public.products
FOR SELECT
TO authenticated
USING (auth.uid() = seller_id);
