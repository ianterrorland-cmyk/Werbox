const RESEND_API_URL = "https://api.resend.com/emails";
const LOGO_URL = "https://www.werbox.shop/werbox-logo.jpg";
const SITE_URL = "https://www.werbox.shop";

type EmailType = "account" | "support" | "notification";

interface WerboxEmailTemplate {
  preheader?: string;
  title: string;
  greeting?: string;
  message: string;
  details?: string[];
  note?: string;
  buttonText?: string;
  buttonUrl?: string;
  footerText?: string;
}

interface SendEmailOptions {
  type: EmailType;
  to: string | string[];
  subject: string;
  template: WerboxEmailTemplate;
  replyTo?: string;
}

const senders: Record<EmailType, string> = {
  account: "Werbox <noreply@werbox.shop>",
  support: "Werbox <soporte@werbox.shop>",
  notification: "Werbox <notificaciones@werbox.shop>",
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeButtonUrl(value?: string): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function renderWerboxEmail(template: WerboxEmailTemplate) {
  const title = escapeHtml(template.title);
  const greeting = escapeHtml(template.greeting || "Hola,");
  const message = escapeHtml(template.message).replace(/\n/g, "<br>");
  const preheader = escapeHtml(template.preheader || template.title);
  const details = (template.details || [])
    .map((detail) =>
      `<p style="margin:8px 0;color:#40545c;font-size:14px;line-height:1.6;">${escapeHtml(detail)}</p>`
    )
    .join("");

  const note = template.note
    ? `<div style="margin:22px 0;padding:16px;background:#f5f7f8;border-left:4px solid #F2A900;border-radius:4px;">
        <strong style="color:#1B5E7B;">Observaciones</strong>
        <p style="margin:8px 0 0;color:#40545c;font-size:14px;line-height:1.6;">${escapeHtml(template.note).replace(/\n/g, "<br>")}</p>
      </div>`
    : "";

  const buttonUrl = safeButtonUrl(template.buttonUrl);
  const button = buttonUrl && template.buttonText
    ? `<tr><td align="center" style="padding:28px 0 12px;">
        <a href="${escapeHtml(buttonUrl)}" style="display:inline-block;background:#1B5E7B;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 28px;border-radius:6px;">
          ${escapeHtml(template.buttonText)}
        </a>
      </td></tr>`
    : "";

  const footer = escapeHtml(
    template.footerText || "Este correo se ha enviado automáticamente desde Werbox."
  );

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f3f5f6;font-family:Arial,Helvetica,sans-serif;color:#243840;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f5f6;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden;">
<tr><td align="center" style="padding:28px 24px 22px;border-bottom:4px solid #F2A900;">
<a href="${SITE_URL}" style="text-decoration:none;">
<img src="${LOGO_URL}" width="112" alt="Werbox" style="display:block;width:112px;max-width:100%;height:auto;border:0;">
</a>
</td></tr>
<tr><td style="padding:34px 32px 18px;">
<h1 style="margin:0 0 22px;color:#1B5E7B;font-size:24px;line-height:1.3;">${title}</h1>
<p style="margin:0 0 16px;color:#243840;font-size:15px;line-height:1.7;">${greeting}</p>
<p style="margin:0 0 18px;color:#40545c;font-size:15px;line-height:1.7;">${message}</p>
${details}
${note}
</td></tr>
${button}
<tr><td style="padding:20px 32px 30px;">
<p style="margin:0;color:#718087;font-size:12px;line-height:1.6;">${footer}</p>
</td></tr>
<tr><td align="center" style="padding:18px;background:#1B5E7B;">
<a href="${SITE_URL}" style="color:#ffffff;text-decoration:none;font-size:13px;font-weight:bold;">www.werbox.shop</a>
<p style="margin:8px 0 0;color:#dce8ed;font-size:11px;">Werbox · Marketplace</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    template.title,
    "",
    template.greeting || "Hola,",
    "",
    template.message,
    ...(template.details || []),
    ...(template.note ? ["", "Observaciones:", template.note] : []),
    ...(buttonUrl && template.buttonText
      ? ["", `${template.buttonText}: ${buttonUrl}`]
      : []),
    "",
    footer,
    SITE_URL,
  ].join("\n");

  return { html, text };
}

export async function sendWerboxEmail(options: SendEmailOptions) {
  const apiKey = Deno.env.get("RESEND_API_KEY");

  if (!apiKey) {
    return { success: false, error: "RESEND_API_KEY no está configurada." };
  }

  if (!options.to || !options.subject || !options.template?.title || !options.template?.message) {
    return { success: false, error: "Faltan datos obligatorios del correo." };
  }

  try {
    const { html, text } = renderWerboxEmail(options.template);

    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: senders[options.type],
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        html,
        text,
        reply_to: options.replyTo,
      }),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Werbox email error:", response.status, result);
      return {
        success: false,
        error: result?.message || "Resend no pudo enviar el correo.",
      };
    }

    return { success: true, id: result?.id ?? null };
  } catch (error) {
    console.error("Werbox email exception:", error);
    return { success: false, error: "No se pudo conectar con Resend." };
  }
}
