-- =========================================================
-- WERBOX: datos comunes y documentación de productos
-- =========================================================

-- 1. Campos comunes del producto
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS manufacturer text,
  ADD COLUMN IF NOT EXISTS country_of_origin text,
  ADD COLUMN IF NOT EXISTS shipping_lead_time integer,
  ADD COLUMN IF NOT EXISTS legality_declaration boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS legality_accepted_at timestamptz;

-- 2. Tabla de documentos
CREATE TABLE IF NOT EXISTS public.product_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  file_name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  review_status text NOT NULL DEFAULT 'pending'
    CHECK (review_status IN ('pending', 'approved', 'rejected', 'needs_changes')),
  admin_feedback text,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_documents_positive_size CHECK (size_bytes > 0)
);

CREATE INDEX IF NOT EXISTS idx_product_documents_product
  ON public.product_documents(product_id);

CREATE INDEX IF NOT EXISTS idx_product_documents_seller
  ON public.product_documents(seller_id);

ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de la tabla
DROP POLICY IF EXISTS "Sellers can view own product documents"
  ON public.product_documents;

CREATE POLICY "Sellers can view own product documents"
  ON public.product_documents
  FOR SELECT TO authenticated
  USING (seller_id = auth.uid());

DROP POLICY IF EXISTS "Sellers can upload own product documents"
  ON public.product_documents;

CREATE POLICY "Sellers can upload own product documents"
  ON public.product_documents
  FOR INSERT TO authenticated
  WITH CHECK (
    seller_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.products p
      WHERE p.id = product_id
        AND p.seller_id = auth.uid()
        AND p.listing_source = 'customer'
    )
  );

DROP POLICY IF EXISTS "Sellers can delete pending own product documents"
  ON public.product_documents;

CREATE POLICY "Sellers can delete pending own product documents"
  ON public.product_documents
  FOR DELETE TO authenticated
  USING (
    seller_id = auth.uid()
    AND review_status = 'pending'
  );

DROP POLICY IF EXISTS "Admins can manage product documents"
  ON public.product_documents;

CREATE POLICY "Admins can manage product documents"
  ON public.product_documents
  FOR ALL TO authenticated
  USING (public.is_plazzo_admin())
  WITH CHECK (public.is_plazzo_admin());

-- 4. Bucket privado de documentos
INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'product-documents',
  'product-documents',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png'];

-- 5. Permisos de almacenamiento
DROP POLICY IF EXISTS "Sellers can view own product document files"
  ON storage.objects;

CREATE POLICY "Sellers can view own product document files"
  ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'product-documents'
    AND split_part(name, '/', 1) = auth.uid()::text
  );

DROP POLICY IF EXISTS "Sellers can upload own product document files"
  ON storage.objects;

CREATE POLICY "Sellers can upload own product document files"
  ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'product-documents'
    AND split_part(name, '/', 1) = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.products p
      WHERE p.id::text = split_part(name, '/', 2)
        AND p.seller_id = auth.uid()
        AND p.listing_source = 'customer'
    )
  );

DROP POLICY IF EXISTS "Sellers can delete own product document files"
  ON storage.objects;

CREATE POLICY "Sellers can delete own product document files"
  ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'product-documents'
    AND split_part(name, '/', 1) = auth.uid()::text
  );

DROP POLICY IF EXISTS "Admins can manage product document files"
  ON storage.objects;

CREATE POLICY "Admins can manage product document files"
  ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'product-documents'
    AND public.is_plazzo_admin()
  )
  WITH CHECK (
    bucket_id = 'product-documents'
    AND public.is_plazzo_admin()
  );
