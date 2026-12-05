import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

const norm = (value: unknown) =>
  String(value ?? "")
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Usa POST para revisar un anuncio." }, 405);
  }

  const authorization = req.headers.get("Authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey =
    Deno.env.get("SUPABASE_ANON_KEY") ||
    Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const apiUser = Deno.env.get("SIGHTENGINE_API_USER");
  const apiSecret = Deno.env.get("SIGHTENGINE_API_SECRET");

  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Debes iniciar sesión para revisar el anuncio." }, 401);
  }

  if (!supabaseUrl || !serviceKey || !anonKey) {
    return json({
      error: "Faltan las credenciales internas de Supabase.",
      code: "SUPABASE_NOT_CONFIGURED",
    }, 503);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const productId = String(body?.product_id ?? "").trim();
  const force = body?.force === true;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
    return json({ error: "El identificador del anuncio no es válido." }, 400);
  }

  const token = authorization.slice("Bearer ".length);

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } =
    await userClient.auth.getUser(token);

  if (userError || !userData?.user) {
    return json({ error: "La sesión no es válida o ha caducado." }, 401);
  }

  const user = userData.user;

  const { data: roleData, error: roleError } = await adminClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError) {
    console.error("No se pudo comprobar el rol del usuario:", roleError);
    return json({ error: "No se pudo verificar tu autorización." }, 503);
  }

  const isAdmin = roleData?.role === "admin";

  if (force && !isAdmin) {
    return json({ error: "Solo un administrador puede forzar un nuevo análisis." }, 403);
  }

  const { data: product, error: productError } = await adminClient
    .from("products")
    .select(`
      id,title,description,price,category,city,image_url,image_urls,
      condition,brand,seller_id,status,moderation_status,listing_source,
      weight_kg,package_length_cm,package_width_cm,package_height_cm
    `)
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    console.error("Error recuperando el anuncio:", productError);
    return json({ error: "No se pudo recuperar el anuncio." }, 503);
  }

  if (!product) {
    return json({ error: "No se ha encontrado el anuncio." }, 404);
  }

  if (product.listing_source === "werbox") {
    return json({
      error: "Los productos propios de Werbox no necesitan esta revisión.",
    }, 403);
  }

  if (!isAdmin && product.seller_id !== user.id) {
    return json({ error: "No tienes permiso para revisar este anuncio." }, 403);
  }

  if (!isAdmin && !["pending_review"].includes(product.status) &&
      product.moderation_status !== "needs_changes") {
    return json({
      error: "Este anuncio no está pendiente de revisión automática.",
    }, 409);
  }

  if (!apiUser || !apiSecret) {
    return json({
      error: "Faltan SIGHTENGINE_API_USER y SIGHTENGINE_API_SECRET en los secretos de Supabase.",
      code: "SIGHTENGINE_NOT_CONFIGURED",
    }, 503);
  }

  const title = String(product.title ?? "").trim();
  const description = String(product.description ?? "").trim();
  const category = String(product.category ?? "").trim();
  const condition = String(product.condition ?? "").trim();
  const city = String(product.city ?? "").trim();
  const brand = String(product.brand ?? "").trim();
  const price = Number(product.price);

  const text = [title, description, category, brand]
    .filter(Boolean)
    .join("\n");

  const checks: Record<string, any> = {};
  const technicalErrors: string[] = [];
  const failuresRules: Array<{ rule: string; reason: string }> = [];

  let rules: any[];

  try {
    const { data, error } = await adminClient
      .from("product_moderation_rules")
      .select("rule_key,label,rule_type,config,enabled")
      .eq("enabled", true);

    if (error) throw error;
    rules = data ?? [];
  } catch (error) {
    console.error("No se pudieron cargar las reglas:", error);
    return json({
      error: "No se pudieron cargar las reglas de moderación.",
      code: "RULES_UNAVAILABLE",
    }, 503);
  }

  for (const rule of rules) {
    const config = rule.config ?? {};
    let passed = true;
    let reason = "Regla superada.";

    switch (rule.rule_type) {
      case "require_new_condition": {
        passed = norm(condition) === norm(config.required_value ?? "Nuevo");
        reason = passed
          ? "El vendedor declara que el artículo es nuevo; la imagen no puede certificarlo por sí sola."
          : "Werbox solo admite artículos nuevos.";
        break;
      }
      case "minimum_price": {
        const min = Number(config.value ?? 0);
        passed = Number.isFinite(price) && price >= min;
        reason = passed
          ? "El precio cumple el mínimo configurado."
          : `El precio debe ser al menos ${min}.`;
        break;
      }
      case "maximum_price": {
        const max = Number(config.value);
        passed = Number.isFinite(price) && Number.isFinite(max) && price <= max;
        reason = passed
          ? "El precio cumple el máximo configurado."
          : `El precio supera el máximo permitido (${max}).`;
        break;
      }
      case "minimum_title_length": {
        const min = Number(config.value ?? 5);
        passed = title.length >= min;
        reason = passed
          ? "El título cumple la longitud mínima."
          : `El título debe tener al menos ${min} caracteres.`;
        break;
      }
      case "minimum_description_length": {
        const min = Number(config.value ?? 15);
        passed = description.length >= min;
        reason = passed
          ? "La descripción cumple la longitud mínima."
          : `La descripción debe tener al menos ${min} caracteres.`;
        break;
      }
      case "forbidden_terms": {
        const terms = Array.isArray(config.terms)
          ? config.terms.map((value: unknown) => String(value).trim()).filter(Boolean)
          : [];
        const matched = terms.find((term: string) => norm(text).includes(norm(term)));
        passed = !matched;
        reason = passed
          ? "No aparecen las expresiones prohibidas configuradas."
          : `El texto contiene una expresión prohibida: "${matched}".`;
        break;
      }
      case "allowed_categories": {
        const categories = Array.isArray(config.categories)
          ? config.categories.map(norm).filter(Boolean)
          : [];
        passed = categories.length === 0 || categories.includes(norm(category));
        reason = passed
          ? "La categoría está permitida."
          : "Esta categoría no está permitida en Werbox.";
        break;
      }
      case "block_external_links": {
        const enabled = config.enabled !== false;
        const hasLink = /https?:\/\/|www\./i.test(text);
        passed = !enabled || !hasLink;
        reason = passed
          ? "No se ha detectado un enlace externo prohibido."
          : "Elimina los enlaces externos del título, descripción o marca.";
        break;
      }
      default: {
        passed = false;
        reason = "Tipo de regla no compatible; requiere revisión del administrador.";
      }
    }

    checks[`rule_${rule.rule_key}`] = { passed, reason };

    if (!passed) {
      failuresRules.push({ rule: rule.label, reason });
    }
  }

  const weightKg = Number(product.weight_kg);
  const packageLengthCm = Number(product.package_length_cm);
  const packageWidthCm = Number(product.package_width_cm);
  const packageHeightCm = Number(product.package_height_cm);

  const shippingDataValid =
    product.weight_kg !== null &&
    product.weight_kg !== "" &&
    Number.isFinite(weightKg) && weightKg > 0 &&
    product.package_length_cm !== null &&
    product.package_length_cm !== "" &&
    Number.isFinite(packageLengthCm) && packageLengthCm > 0 &&
    product.package_width_cm !== null &&
    product.package_width_cm !== "" &&
    Number.isFinite(packageWidthCm) && packageWidthCm > 0 &&
    product.package_height_cm !== null &&
    product.package_height_cm !== "" &&
    Number.isFinite(packageHeightCm) && packageHeightCm > 0;

  const imageUrls = [...new Set([
    ...(Array.isArray(product.image_urls) ? product.image_urls : []),
    product.image_url,
  ].map((value) => String(value ?? "").trim()).filter(Boolean))];

  checks.required_fields = {
    passed: Boolean(
      title && description && category && imageUrls.length > 0 &&
      city && Number.isFinite(price) && price > 0
    ),
    reason: "Se comprueban título, descripción, categoría, imágenes, localidad y precio.",
  };

  checks.shipping_package = {
    passed: shippingDataValid,
    reason: shippingDataValid
      ? "El peso y las tres dimensiones del paquete son válidos."
      : "Indica un peso y largo, ancho y alto mayores que cero.",
  };

  const formPost = async (url: string, fields: Record<string, string>) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      form.set(key, value);
    }

    const response = await fetch(url, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(25000),
    });

    const raw = await response.text();
    let data: any;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      throw new Error(raw ? raw.slice(0, 400) : "Respuesta no JSON de Sightengine");
    }

    if (!response.ok || data?.status !== "success") {
      throw new Error(JSON.stringify(data).slice(0, 400));
    }

    return data;
  };

  const validImageUrls = imageUrls.filter((value) => /^https?:\/\//i.test(value));
  const imageResults: Array<{
    passed: boolean;
    reason: string;
    technical_error?: boolean;
  }> = [];

  if (imageUrls.length > 0 && validImageUrls.length === imageUrls.length) {
    for (let index = 0; index < validImageUrls.length; index++) {
      try {
        const image = await formPost(
          "https://api.sightengine.com/1.0/check.json",
          {
            url: validImageUrls[index],
            models: "nudity-2.1,weapon,gore-2.0,offensive,violence,recreational_drug,alcohol-2.0",
            api_user: apiUser,
            api_secret: apiSecret,
          },
        );

        const values = [
          Number(image.nudity?.sexual_activity ?? 0),
          Number(image.nudity?.sexual_display ?? 0),
          Number(image.nudity?.erotica ?? 0),
          Number(image.weapon?.classes?.firearm ?? image.weapon?.firearm ?? 0),
          Number(image.gore?.prob ?? image["gore-2.0"]?.prob ?? 0),
        ];

        const flagged = values.some((value) => value >= 0.85);

        imageResults.push({
          passed: !flagged,
          reason: flagged
            ? `La imagen ${index + 1} puede contener contenido no permitido.`
            : `Imagen ${index + 1}: análisis visual completado.`,
        });
      } catch (error) {
        console.error(`Error técnico analizando imagen ${index + 1}:`, error);
        technicalErrors.push(`Análisis de imagen ${index + 1}`);
        imageResults.push({
          passed: false,
          technical_error: true,
          reason: `No se pudo completar técnicamente el análisis de la imagen ${index + 1}.`,
        });
      }
    }
  } else {
    imageResults.push({
      passed: false,
      reason: "Debe incluir imágenes con URL HTTP/HTTPS válida.",
    });
  }

  checks.image = {
    passed: imageResults.length > 0 && imageResults.every((result) => result.passed),
    technical_error: imageResults.some((result) => result.technical_error === true),
    reason: imageResults.map((result) => result.reason).join(" "),
  };

  checks.image_safety = {
    passed: imageResults.length > 0 && imageResults.every((result) => result.passed),
    technical_error: imageResults.some((result) => result.technical_error === true),
    reason: imageResults.some((result) => !result.passed)
      ? "Una o varias imágenes no han superado o no han podido completar el control visual."
      : "Todas las imágenes han superado el control visual.",
  };

  try {
    const textResult = await formPost(
      "https://api.sightengine.com/1.0/text/check.json",
      {
        text,
        lang: "es,en",
        models: "general,self-harm",
        categories: "profanity,personal,link,drug,weapon,violence,self-harm,extremism,spam,content-trade,money-transaction",
        mode: "rules,ml",
        api_user: apiUser,
        api_secret: apiSecret,
      },
    );

    const classes = textResult?.moderation_classes &&
      typeof textResult.moderation_classes === "object"
      ? textResult.moderation_classes
      : {};

    const classKeys = [
      "sexual",
      "discriminatory",
      "insulting",
      "violent",
      "toxic",
      "self-harm",
    ];

    const flagged = classKeys.filter(
      (key) => Number(classes?.[key] ?? 0) >= 0.85,
    );

    const ruleMatches = Array.isArray(textResult?.matches)
      ? textResult.matches.filter(Boolean)
      : [];

    const ruleBlocked = ruleMatches.some(
      (match: any) => match?.match === true || match?.matched === true,
    );

    checks.text_safety = {
      passed: flagged.length === 0 && !ruleBlocked,
      reason: flagged.length || ruleBlocked
        ? "El texto puede infringir las reglas de contenido de Sightengine: " +
          [...flagged, ...(ruleBlocked ? ["reglas de texto"] : [])].join(", ")
        : "Sightengine no ha detectado texto problemático por encima de los umbrales configurados.",
    };
  } catch (error) {
    console.error("Error técnico analizando texto:", error);
    technicalErrors.push("Análisis de texto");
    checks.text_safety = {
      passed: false,
      technical_error: true,
      reason: "No se pudo completar técnicamente el análisis del texto.",
    };
  }

  try {
    const { data: rows, error } = await adminClient
      .from("products")
      .select("id,title")
      .neq("id", productId)
      .limit(200);

    if (error) throw error;

    const normalizeTitle = (value: string) =>
      norm(value).replace(/[^\p{L}\p{N}]+/gu, " ").trim();

    const normalized = normalizeTitle(title);
    const duplicate = (rows ?? []).some(
      (row) => normalizeTitle(row.title ?? "") === normalized && normalized.length > 0,
    );

    checks.duplicates = {
      passed: !duplicate,
      reason: duplicate
        ? "Ya existe un anuncio con el mismo título."
        : "No se encontró un título idéntico en los productos consultados; esto no descarta todos los duplicados.",
    };
  } catch (error) {
    console.error("Error técnico comprobando duplicados:", error);
    technicalErrors.push("Comprobación de duplicados");
    checks.duplicates = {
      passed: false,
      technical_error: true,
      reason: "No se pudo comprobar técnicamente el catálogo.",
    };
  }

  const hasSafetyFlag =
    checks.image_safety?.passed === false &&
    checks.image_safety?.technical_error !== true ||
    checks.text_safety?.passed === false &&
    checks.text_safety?.technical_error !== true;

  const allPassed = Object.values(checks).every(
    (check: any) => check && check.passed === true,
  );

  let aiStatus: "ready" | "review" | "rejected" | "error";
  let summary: string;

  if (technicalErrors.length > 0) {
    aiStatus = "error";
    summary = "El análisis automático no se ha podido completar. El administrador debe revisar el anuncio.";
  } else if (hasSafetyFlag) {
    aiStatus = "rejected";
    summary = "La IA ha detectado posibles problemas de seguridad o contenido. Requiere decisión del administrador.";
  } else if (allPassed) {
    aiStatus = "ready";
    summary = "Todas las comprobaciones automáticas han pasado. El anuncio espera la decisión del administrador.";
  } else {
    aiStatus = "review";
    summary = "Hay datos o comprobaciones que necesitan revisión antes de decidir.";
  }

  const { error: saveError } = await adminClient
    .from("products")
    .update({
      ai_review_status: aiStatus,
      ai_review_checks: checks,
      ai_review_summary: summary,
      ai_reviewed_at: new Date().toISOString(),
    })
    .eq("id", productId);

  if (saveError) {
    console.error("No se pudo guardar el análisis de IA:", saveError);
    return json({
      error: "El análisis terminó, pero no se pudieron guardar sus resultados.",
      code: "AI_REVIEW_SAVE_FAILED",
    }, 500);
  }

  return json({
    success: true,
    product_id: productId,
    provider: "Sightengine + reglas configurables de Werbox",
    ai_review_status: aiStatus,
    checks,
    rule_failures: failuresRules,
    failed: Object.entries(checks)
      .filter(([, value]: [string, any]) => !value.passed)
      .map(([key, value]: [string, any]) => ({
        check: key,
        reason: value.reason,
      })),
    technical_errors: technicalErrors,
    summary,
    note: "Este análisis no publica ni aprueba el anuncio. La decisión final corresponde al administrador de Werbox.",
  });
});
