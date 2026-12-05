-- Werbox: permisos del panel privado de administración.
-- No concede permisos de administrador a ningún usuario.
-- Solo actúa sobre usuarios que ya tienen role = 'admin'.

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_moderation_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_moderation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_creatives ENABLE ROW LEVEL SECURITY;

-- Productos: consultar el catálogo completo y moderar como administrador.
DROP POLICY IF EXISTS "Admins can read all products"
  ON public.products;

CREATE POLICY "Admins can read all products"
ON public.products
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can moderate products"
  ON public.products;

CREATE POLICY "Admins can moderate products"
ON public.products
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

-- Historial de revisiones: el administrador puede consultarlo y registrar decisiones.
DROP POLICY IF EXISTS "Admins can read moderation reviews"
  ON public.product_moderation_reviews;

CREATE POLICY "Admins can read moderation reviews"
ON public.product_moderation_reviews
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can insert moderation reviews"
  ON public.product_moderation_reviews;

CREATE POLICY "Admins can insert moderation reviews"
ON public.product_moderation_reviews
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

-- Reglas de moderación: consulta y activación/desactivación desde administración.
DROP POLICY IF EXISTS "Admins can read moderation rules"
  ON public.product_moderation_rules;

CREATE POLICY "Admins can read moderation rules"
ON public.product_moderation_rules
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can update moderation rules"
  ON public.product_moderation_rules;

CREATE POLICY "Admins can update moderation rules"
ON public.product_moderation_rules
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

-- Campañas publicitarias: consulta y gestión por administradores.
DROP POLICY IF EXISTS "Admins can read all ad campaigns"
  ON public.ad_campaigns;

CREATE POLICY "Admins can read all ad campaigns"
ON public.ad_campaigns
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can manage ad campaigns"
  ON public.ad_campaigns;

CREATE POLICY "Admins can manage ad campaigns"
ON public.ad_campaigns
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

-- Creatividades publicitarias: consulta y actualización por administradores.
DROP POLICY IF EXISTS "Admins can read all ad creatives"
  ON public.ad_creatives;

CREATE POLICY "Admins can read all ad creatives"
ON public.ad_creatives
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);

DROP POLICY IF EXISTS "Admins can manage ad creatives"
  ON public.ad_creatives;

CREATE POLICY "Admins can manage ad creatives"
ON public.ad_creatives
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (SELECT auth.uid())
      AND ur.role = 'admin'
  )
);
