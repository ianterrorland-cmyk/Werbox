-- =========================================================
-- WERBOX: categorías dinámicas y productos creados por admin
-- =========================================================

-- 1. Categorías y subcategorías
CREATE TABLE IF NOT EXISTS public.product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  subcategories jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active product categories"
ON public.product_categories;

CREATE POLICY "Public can read active product categories"
ON public.product_categories
FOR SELECT
TO anon, authenticated
USING (active = true);

DROP POLICY IF EXISTS "Admins manage product categories"
ON public.product_categories;

CREATE POLICY "Admins manage product categories"
ON public.product_categories
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  )
);

-- 2. Categorías iniciales de Werbox
INSERT INTO public.product_categories
  (name, subcategories, sort_order)
VALUES
(
  'Hogar',
  '["Muebles","Decoración","Iluminación","Textil y ropa de cama","Cocina y menaje","Jardín y terraza","Organización y almacenaje"]'::jsonb,
  1
),
(
  'Tecnología',
  '["Móviles y teléfonos","Ordenadores","Tablets","Televisores y pantallas","Audio y auriculares","Fotografía","Accesorios tecnológicos"]'::jsonb,
  2
),
(
  'Moda',
  '["Ropa de mujer","Ropa de hombre","Calzado","Bolsos y mochilas","Relojes y joyería","Accesorios de moda"]'::jsonb,
  3
),
(
  'Deporte',
  '["Fitness y gimnasio","Ciclismo","Running","Deportes de equipo","Montaña y exterior","Otros deportes"]'::jsonb,
  4
),
(
  'Niños',
  '["Juguetes","Bebé","Ropa infantil","Puericultura","Juegos educativos","Paseo y viaje"]'::jsonb,
  5
),
(
  'Motor',
  '["Coches y accesorios","Motocicletas","Bicicletas y movilidad","Accesorios de vehículo","Herramientas de automóvil"]'::jsonb,
  6
),
(
  'Electrodomésticos',
  '["Pequeños electrodomésticos","Grandes electrodomésticos","Aspiración y limpieza","Cuidado personal","Climatización"]'::jsonb,
  7
),
(
  'Ocio y coleccionismo',
  '["Videojuegos y consolas","Libros","Música","Películas","Coleccionismo","Manualidades y hobbies","Instrumentos musicales"]'::jsonb,
  8
),
(
  'Otros',
  '["Papelería","Material de oficina","Herramientas","Mascotas","Accesorios","Otros productos"]'::jsonb,
  9
)
ON CONFLICT (name) DO NOTHING;

-- 3. Diferenciar los anuncios de clientes de los creados
--    desde el panel de administración.
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS listing_source text NOT NULL DEFAULT 'customer';

ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS subcategory text;

-- 4. Índice para separar y consultar los anuncios.
CREATE INDEX IF NOT EXISTS products_listing_source_idx
ON public.products (listing_source);

-- 5. Permitir que los administradores creen anuncios
--    usando su propio usuario como seller_id.
DROP POLICY IF EXISTS "Admins can insert products"
ON public.products;

CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (
  seller_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  )
);

-- 6. Permitir eliminar anuncios desde administración.
DROP POLICY IF EXISTS "Admins can delete products"
ON public.products;

CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'
  )
);
