// @ts-ignore Supabase Edge Runtime proporciona Deno.serve
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { sendWerboxEmail } from "../_shared/email.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const reply = (body, status = 200)=>new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
Deno.serve(async (req)=>{
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: corsHeaders
  });
  if (req.method !== "POST") return reply({
    error: "Usa POST."
  }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) return reply({
    error: "Falta configuración interna de Supabase."
  }, 503);
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return reply({
    error: "Sesión requerida."
  }, 401);
  const userClient = createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: authHeader
      }
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return reply({
    error: "Sesión no válida."
  }, 401);
  const adminClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
  const { data: role, error: roleError } = await adminClient.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
  if (roleError || !role) return reply({
    error: "Solo el administrador de Werbox puede decidir sobre anuncios."
  }, 403);
  let body;
  try {
    body = await req.json();
  } catch  {
    return reply({
      error: "JSON no válido."
    }, 400);
  }
  const productId = String(body?.product_id ?? "").trim();
  const decision = String(body?.decision ?? "");
  const note = String(body?.note ?? "").trim();
  if (!productId) return reply({
    error: "Falta product_id."
  }, 400);
  if (![
    "approved",
    "rejected",
    "needs_changes"
  ].includes(decision)) return reply({
    error: "Decisión no válida."
  }, 400);
  if (decision !== "approved" && !note) return reply({
    error: "Escribe el motivo o los cambios solicitados."
  }, 400);
  const { data: product, error: productError } = await adminClient.from("products").select("id,title,description,price,category,city,image_url,image_urls,condition,brand,weight_kg,package_length_cm,package_width_cm,package_height_cm,seller_id").eq("id", productId).maybeSingle();
  if (productError || !product) return reply({
    error: "No se encontró el anuncio."
  }, 404);
  let checks = {
    source: "admin_panel",
    reviewer_user_id: userData.user.id
  };
  if (decision === "approved") {
    const { data: ruleRows, error: rulesError } = await adminClient.from("product_moderation_rules").select("rule_key,label,rule_type,config,enabled").eq("enabled", true);
    if (rulesError) return reply({
      error: "No se pudieron cargar las reglas de moderación; el anuncio sigue sin aprobar."
    }, 503);
    const norm = (v)=>String(v ?? "").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const price = Number(product.price);
    const imageUrls = [...new Set([
      ...(Array.isArray(product.image_urls) ? product.image_urls : []),
      product.image_url
    ].map((value) => String(value ?? "").trim()).filter(Boolean))];
    const shippingDataValid = [
      product.weight_kg,
      product.package_length_cm,
      product.package_width_cm,
      product.package_height_cm
    ].every((value) => value !== null && value !== "" && Number.isFinite(Number(value)) && Number(value) > 0);
    const required = Boolean(String(product.title ?? "").trim() && String(product.description ?? "").trim() && String(product.category ?? "").trim() && imageUrls.length > 0 && String(product.city ?? "").trim() && Number.isFinite(price) && price > 0);
    checks.required_fields = {
      passed: required,
      reason: "Se requieren título, descripción, categoría, al menos una imagen, localidad y precio válido."
    };
    checks.shipping_package = {
      passed: shippingDataValid,
      reason: shippingDataValid
        ? "El peso y las tres dimensiones del paquete son válidos."
        : "Indica un peso y largo, ancho y alto mayores que cero."
    };
    if (!required || !shippingDataValid) return reply({
      error: "Faltan datos obligatorios o datos de envío válidos. El anuncio sigue sin publicarse.",
      checks
    }, 422);
    const failed = [];
    for (const rule of ruleRows ?? []){
      const c = rule.config ?? {};
      let passed = true;
      let reason = "Regla superada.";
      switch(rule.rule_type){
        case "require_new_condition":
          passed = norm(product.condition) === norm(c.required_value ?? "Nuevo");
          reason = passed ? "El estado declarado cumple la regla." : "El artículo debe cumplir el estado requerido.";
          break;
        case "minimum_price":
          {
            const min = Number(c.value ?? 0);
            passed = Number.isFinite(price) && price >= min;
            reason = passed ? "Precio mínimo cumplido." : `El precio debe ser al menos ${min}.`;
            break;
          }
        case "maximum_price":
          {
            const max = Number(c.value);
            passed = Number.isFinite(max) && price <= max;
            reason = passed ? "Precio máximo cumplido." : `El precio supera el máximo permitido (${max}).`;
            break;
          }
        case "minimum_title_length":
          {
            const min = Number(c.value ?? 5);
            passed = String(product.title ?? "").trim().length >= min;
            reason = passed ? "Longitud del título correcta." : `El título debe tener al menos ${min} caracteres.`;
            break;
          }
        case "minimum_description_length":
          {
            const min = Number(c.value ?? 15);
            passed = String(product.description ?? "").trim().length >= min;
            reason = passed ? "Longitud de descripción correcta." : `La descripción debe tener al menos ${min} caracteres.`;
            break;
          }
        case "forbidden_terms":
          {
            const terms = Array.isArray(c.terms) ? c.terms.map((x)=>String(x)) : [];
            const haystack = norm([
              product.title,
              product.description,
              product.category,
              product.brand
            ].join(" "));
            const match = terms.find((term)=>haystack.includes(norm(term)));
            passed = !match;
            reason = passed ? "No se encontraron términos prohibidos." : `Se encontró un término no permitido: ${match}.`;
            break;
          }
        case "allowed_categories":
          {
            const categories = Array.isArray(c.categories) ? c.categories.map(norm) : [];
            passed = categories.length === 0 || categories.includes(norm(product.category));
            reason = passed ? "Categoría permitida." : "Categoría no permitida.";
            break;
          }
        case "block_external_links":
          passed = c.enabled === false || !/https?:\/\/|www\./i.test([
            product.title,
            product.description,
            product.category,
            product.brand
          ].join(" "));
          reason = passed ? "No se detectaron enlaces externos prohibidos." : "Elimina los enlaces externos.";
          break;
        default:
          passed = false;
          reason = "Tipo de regla desconocido; requiere revisión del administrador.";
      }
      checks[String(rule.rule_key)] = {
        passed,
        reason
      };
      if (!passed) failed.push(String(rule.label ?? rule.rule_key) + ": " + reason);
    }
    checks = {
      ...checks,
      rule_failures: failed,
      manual_override: failed.length > 0,
      source: "admin_panel_manual_review",
      reviewer_user_id: userData.user.id
    };
  }
  const now = new Date().toISOString();
  const nextStatus = decision === "approved" ? "active" : decision === "rejected" ? "rejected" : "pending_review";
  const { error: updateError } = await adminClient.from("products").update({
    moderation_status: decision,
    moderation_checks: checks,
    moderation_feedback: note || null,
    moderation_reviewed_at: now,
    status: nextStatus,
    published_at: decision === "approved" ? now : null
  }).eq("id", productId);
  if (updateError) return reply({
    error: "No se pudo actualizar el anuncio: " + updateError.message
  }, 500);
  const { error: reviewError } = await adminClient.from("product_moderation_reviews").insert({
    product_title: product.title,
    seller_id: product.seller_id,
    decision,
    checks,
    feedback: note || null
  });
  if (reviewError) return reply({
    error: "La decisión se guardó, pero falló el historial: " + reviewError.message
  }, 500);
  let emailSent = false;
  let emailWarning = null;

  if (product.seller_id) {
    try {
      const { data: sellerData, error: sellerError } =
        await adminClient.auth.admin.getUserById(String(product.seller_id));

      const recipient = sellerData?.user?.email;

      if (sellerError || !recipient) {
        emailWarning = "La decisión se guardó, pero no se pudo localizar el correo del vendedor.";
      } else {
        const escapeHtml = (value: string) =>
          value.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

        const title = String(product.title ?? "tu anuncio");

        const heading =
          decision === "approved"
            ? "Tu anuncio está publicado"
            : decision === "rejected"
              ? "Tu anuncio no ha sido aprobado"
              : "Necesitamos que revises tu anuncio";

        const detail =
          decision === "approved"
            ? "Tu anuncio ha superado la revisión y ya está publicado en Werbox."
            : decision === "rejected"
              ? "Tras revisar tu anuncio, no podemos publicarlo."
              : "Tu anuncio sigue sin publicarse. Corrige los puntos indicados y vuelve a enviarlo a revisión.";

        const subject =
          decision === "approved"
            ? "Tu anuncio está publicado en Werbox"
            : decision === "rejected"
              ? "Actualización sobre tu anuncio en Werbox"
              : "Cambios necesarios en tu anuncio de Werbox";

        const result = await sendWerboxEmail({
          type: "notification",
          to: recipient,
          subject,
          template: {
            preheader: heading,
            title: heading,
            greeting: "Hola,",
            message: detail,
            details: ["Anuncio: " + title],
            note: note || undefined,
            buttonText: "Acceder a Werbox",
            buttonUrl: "https://www.werbox.shop/",
            footerText: "Recibes este correo porque has publicado un anuncio en Werbox.",
          },
        });

        if (result.success) {
          emailSent = true;
        } else {
          emailWarning = "La decisión se guardó, pero no se pudo enviar el correo: " + result.error;
        }
      }
    } catch (error) {
      console.error("Seller email notification failed:", error);
      emailWarning = "La decisión se guardó, pero ocurrió un error al enviar el correo.";
    }
  } else {
    emailWarning = "La decisión se guardó, pero el anuncio no tiene vendedor asociado.";
  }
  return reply({
    success: true,
    product_id: productId,
    decision,
    status: nextStatus,
    message: decision === "approved" ? "Anuncio aprobado y publicado." : decision === "rejected" ? "Anuncio rechazado." : "Cambios solicitados.",
    email_sent: emailSent,
    email_warning: emailWarning
  });
});
