import WerboxLogo from "./WerboxLogo.jsx";
import { useState } from "react";
import { supabase } from "./lib/supabase";
import { ArrowLeft, ShieldCheck, Store } from "lucide-react";
import "./vendor-onboarding.css";

const initialForm = {
  ageGroup: "",
  birthDate: "",
  fullName: "",
  phone: "",
  country: "España",
  city: "",
  address: "",
  hasBusiness: "",
  businessName: "",
  taxId: "",
  businessAddress: "",
  storeName: "",
  plan: "commission",
  guardianName: "",
  guardianRelationship: "",
  guardianBirthDate: "",
  guardianEmail: "",
  guardianPhone: "",
  guardianAddress: "",
  minorConsent: false,
  guardianConsent: false,
  adultConsent: false,
  termsAccepted: false,
};

export default function VendorOnboarding() {
  const [form, setForm] = useState(initialForm);
  const [showGuardian, setShowGuardian] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const update = (key, value) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const isMinor = form.ageGroup === "minor";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!supabase) {
      setError("No se ha podido conectar con Werbox.");
      return;
    }

    if (!form.ageGroup) {
      setError("Indica si eres mayor o menor de edad.");
      return;
    }

    if (!form.storeName.trim() || !form.fullName.trim()) {
      setError("Completa tu nombre y el nombre de tu tienda.");
      return;
    }

    if (form.ageGroup === "adult" && !form.adultConsent) {
      setError("Debes aceptar la declaración de vendedor.");
      return;
    }

    if (isMinor) {
      if (!showGuardian) {
        setError("Debes añadir los datos de tu representante legal.");
        return;
      }

      if (
        !form.guardianName.trim() ||
        !form.guardianRelationship ||
        !form.guardianEmail.trim() ||
        !form.guardianPhone.trim()
      ) {
        setError("Completa los datos obligatorios del representante legal.");
        return;
      }

      if (!form.minorConsent || !form.guardianConsent) {
        setError("El menor y su representante deben aceptar sus respectivas declaraciones.");
        return;
      }
    }

    if (!form.termsAccepted) {
      setError("Debes aceptar las condiciones de Werbox Vendedores.");
      return;
    }

    if (
      form.hasBusiness === "yes" &&
      (!form.businessName.trim() || !form.taxId.trim())
    ) {
      setError("Completa el nombre y el identificador fiscal de la empresa.");
      return;
    }

    setLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) {
        throw new Error("Inicia sesión en tu cuenta habitual de Werbox.");
      }

      const { data: existing, error: existingError } = await supabase
        .from("vendor_profiles")
        .select("user_id")
        .eq("user_id", authData.user.id)
        .maybeSingle();

      if (existingError) throw existingError;
      if (existing) {
        throw new Error("Ya existe un perfil de vendedor asociado a tu cuenta.");
      }

      const normalizedStoreName = form.storeName
        .trim()
        .replace(/\s+/g, " ");

      const acceptedAt = new Date().toISOString();

      const sellerDetails = {
        age_group: form.ageGroup,
        birth_date: form.birthDate || null,
        full_name: form.fullName.trim(),
        phone: form.phone.trim(),
        country: form.country,
        city: form.city.trim(),
        address: form.address.trim(),
        has_business: form.hasBusiness === "yes",
        business: form.hasBusiness === "yes"
          ? {
              legal_name: form.businessName.trim(),
              tax_id: form.taxId.trim(),
              address: form.businessAddress.trim(),
            }
          : null,
        minor: isMinor,
        guardian: isMinor
          ? {
              full_name: form.guardianName.trim(),
              relationship: form.guardianRelationship,
              birth_date: form.guardianBirthDate || null,
              email: form.guardianEmail.trim().toLowerCase(),
              phone: form.guardianPhone.trim(),
              address: form.guardianAddress.trim(),
              consent_accepted: true,
              consent_accepted_at: acceptedAt,
            }
          : null,
        consents: {
          adult_declaration: !isMinor && form.adultConsent,
          minor_assent: isMinor && form.minorConsent,
          guardian_authorization: isMinor && form.guardianConsent,
          terms_accepted: form.termsAccepted,
          accepted_at: acceptedAt,
          version: "vendor-onboarding-1",
        },
        guardian_verification: isMinor ? "pending" : "not_required",
      };

      const { error: insertError } = await supabase
        .from("vendor_profiles")
        .insert({
          user_id: authData.user.id,
          store_name: normalizedStoreName,
          plan: form.plan,
          seller_details: sellerDetails,
          accepted_terms_at: acceptedAt,
        });

      if (insertError) throw insertError;

      if (isMinor) {
        setSuccess(true);
      } else {
        window.location.assign("/vendedores");
      }
    } catch (submitError) {
      if (
        submitError.code === "23505" ||
        submitError.message?.includes("vendor_profiles_store_name_unique")
      ) {
        setError("Este nombre de tienda ya está registrado. Elige otro nombre para tu tienda.");
      } else {
        setError(
          submitError.message || "No se ha podido completar el alta."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main className="vendor-onboarding">
        <section className="vo-card vo-result">
          <WerboxLogo height={28} />
          <ShieldCheck size={38} />
          <h1>Solicitud recibida</h1>
          <p>
            Hemos guardado tus datos y la autorización de tu representante
            legal. Antes de habilitar la actividad comercial será necesario
            comprobar la representación y los requisitos legales aplicables.
          </p>
          <a className="vo-secondary-button" href="/">
            Volver a Werbox
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="vendor-onboarding">
      <header className="vo-header">
        <a href="/" className="vo-back">
          <ArrowLeft size={18} /> Volver a Werbox
        </a>
        <div className="vo-brand">
          <WerboxLogo height={28} />
          <span><small>VENDEDORES</small></span>
        </div>
      </header>

      <section className="vo-card">
        <div className="vo-intro">
          <span className="vo-kicker">ALTA DE VENDEDOR</span>
          <h1>Empieza tu actividad en Werbox</h1>
          <p>
            Completa tus datos para crear tu perfil de vendedor.
            Utilizaremos la misma cuenta que ya tienes en Werbox.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <h2>1. Tu edad</h2>
          <p className="vo-help">Selecciona la opción que corresponda.</p>

          <div className="vo-choice-grid">
            <button
              type="button"
              className={`vo-choice ${form.ageGroup === "adult" ? "selected" : ""}`}
              onClick={() => {
                update("ageGroup", "adult");
                setShowGuardian(false);
              }}
            >
              <strong>Soy mayor de 18 años</strong>
              <span>Alta para personas adultas.</span>
            </button>
            <button
              type="button"
              className={`vo-choice ${isMinor ? "selected" : ""}`}
              onClick={() => update("ageGroup", "minor")}
            >
              <strong>Soy menor de 18 años</strong>
              <span>Alta con datos de representante legal.</span>
            </button>
          </div>

          {form.ageGroup && (
            <>
              <h2>2. Tus datos</h2>
              <div className="vo-grid">
                <label>
                  Nombre y apellidos *
                  <input required value={form.fullName}
                    onChange={(e) => update("fullName", e.target.value)} />
                </label>
                <label>
                  Fecha de nacimiento *
                  <input required type="date" value={form.birthDate}
                    onChange={(e) => update("birthDate", e.target.value)} />
                </label>
                <label>
                  Teléfono *
                  <input required type="tel" value={form.phone}
                    onChange={(e) => update("phone", e.target.value)} />
                </label>
                <label>
                  País
                  <input value={form.country}
                    onChange={(e) => update("country", e.target.value)} />
                </label>
                <label>
                  Ciudad *
                  <input required value={form.city}
                    onChange={(e) => update("city", e.target.value)} />
                </label>
                <label>
                  Dirección
                  <input value={form.address}
                    onChange={(e) => update("address", e.target.value)} />
                </label>
              </div>

              <h2>3. Tu tienda</h2>
              <label>
                Nombre de tu tienda en Werbox *
                <input required minLength={2} maxLength={80}
                  value={form.storeName}
                  onChange={(e) => update("storeName", e.target.value)} />
              </label>

              {!isMinor && (
                <>
                  <h2>4. ¿Tienes una empresa?</h2>
                  <div className="vo-choice-grid">
                    <button type="button"
                      className={`vo-choice ${form.hasBusiness === "yes" ? "selected" : ""}`}
                      onClick={() => update("hasBusiness", "yes")}>
                      <strong>Sí, tengo una empresa</strong>
                      <span>Introduciré sus datos.</span>
                    </button>
                    <button type="button"
                      className={`vo-choice ${form.hasBusiness === "no" ? "selected" : ""}`}
                      onClick={() => update("hasBusiness", "no")}>
                      <strong>No tengo empresa</strong>
                      <span>Continuaré como particular.</span>
                    </button>
                  </div>

                  {form.hasBusiness === "yes" && (
                    <div className="vo-grid vo-conditional">
                      <label>
                        Nombre o razón social *
                        <input required value={form.businessName}
                          onChange={(e) => update("businessName", e.target.value)} />
                      </label>
                      <label>
                        NIF/CIF *
                        <input required value={form.taxId}
                          onChange={(e) => update("taxId", e.target.value)} />
                      </label>
                      <label className="vo-full">
                        Dirección de la empresa
                        <input value={form.businessAddress}
                          onChange={(e) => update("businessAddress", e.target.value)} />
                      </label>
                    </div>
                  )}
                </>
              )}

              <h2>{isMinor ? "4. Representante legal" : "5. Tu plan"}</h2>

              {isMinor ? (
                <>
                  <p className="vo-help">
                    Pulsa el botón para añadir los datos de tu padre, madre
                    o tutor legal. Su autorización no sustituye las
                    comprobaciones legales necesarias.
                  </p>
                  <button type="button" className="vo-secondary-button"
                    onClick={() => setShowGuardian((value) => !value)}>
                    {showGuardian ? "Ocultar datos del representante" : "Añadir representante legal"}
                  </button>

                  {showGuardian && (
                    <div className="vo-grid vo-conditional">
                      <label>
                        Nombre y apellidos del representante *
                        <input required value={form.guardianName}
                          onChange={(e) => update("guardianName", e.target.value)} />
                      </label>
                      <label>
                        Relación con el menor *
                        <select required value={form.guardianRelationship}
                          onChange={(e) => update("guardianRelationship", e.target.value)}>
                          <option value="">Seleccionar</option>
                          <option value="madre">Madre</option>
                          <option value="padre">Padre</option>
                          <option value="tutor">Tutor/a legal</option>
                        </select>
                      </label>
                      <label>
                        Fecha de nacimiento del representante
                        <input type="date" value={form.guardianBirthDate}
                          onChange={(e) => update("guardianBirthDate", e.target.value)} />
                      </label>
                      <label>
                        Correo electrónico *
                        <input required type="email" value={form.guardianEmail}
                          onChange={(e) => update("guardianEmail", e.target.value)} />
                      </label>
                      <label>
                        Teléfono *
                        <input required type="tel" value={form.guardianPhone}
                          onChange={(e) => update("guardianPhone", e.target.value)} />
                      </label>
                      <label>
                        Dirección
                        <input value={form.guardianAddress}
                          onChange={(e) => update("guardianAddress", e.target.value)} />
                      </label>
                    </div>
                  )}
                </>
              ) : (
                <div className="vo-plan-grid">
                  <label className={`vo-plan ${form.plan === "commission" ? "selected" : ""}`}>
                    <input type="radio" name="plan" value="commission"
                      checked={form.plan === "commission"}
                      onChange={() => update("plan", "commission")} />
                    <strong>Sin cuota mensual</strong>
                    <span>0 €/mes. Comisión por venta según producto.</span>
                  </label>
                  <label className={`vo-plan ${form.plan === "own_store" ? "selected" : ""}`}>
                    <input type="radio" name="plan" value="own_store"
                      checked={form.plan === "own_store"}
                      onChange={() => update("plan", "own_store")} />
                    <strong>Tienda online propia</strong>
                    <span>1 €/mes. Sin comisión por venta.</span>
                  </label>
                </div>
              )}

              <h2>{isMinor ? "5. Consentimientos" : "6. Declaraciones"}</h2>

              {isMinor ? (
                <div className="vo-consents">
                  <label className="vo-check">
                    <input type="checkbox" checked={form.minorConsent}
                      onChange={(e) => update("minorConsent", e.target.checked)} />
                    <span>Declaro que he leído la información y comprendo las condiciones y responsabilidades que pueden corresponderme como usuario menor de edad.</span>
                  </label>
                  <label className="vo-check">
                    <input type="checkbox" checked={form.guardianConsent}
                      onChange={(e) => update("guardianConsent", e.target.checked)} />
                    <span>Como representante legal, declaro que he leído la información, que los datos facilitados son correctos y que autorizo la solicitud en los términos legalmente aplicables.</span>
                  </label>
                </div>
              ) : (
                <label className="vo-check">
                  <input type="checkbox" checked={form.adultConsent}
                    onChange={(e) => update("adultConsent", e.target.checked)} />
                  <span>Declaro que los datos facilitados son correctos, que actuaré conforme a la normativa aplicable y que asumiré las obligaciones que legalmente me correspondan.</span>
                </label>
              )}

              <label className="vo-check">
                <input type="checkbox" checked={form.termsAccepted}
                  onChange={(e) => update("termsAccepted", e.target.checked)} />
                <span>He leído y acepto las condiciones de uso de Werbox Vendedores y la información sobre el plan y las comisiones.</span>
              </label>

              <p className="vo-legal-note">
                La aceptación queda registrada con fecha y versión de las
                condiciones. No constituye una firma electrónica cualificada
                ni una renuncia a derechos legales. Los perfiles de menores
                quedan pendientes de comprobación antes de habilitar ventas.
              </p>

              {error && <p className="vo-error" role="alert">{error}</p>}

              <button className="vo-submit" type="submit" disabled={loading}>
                {loading ? "Guardando solicitud..." : "Completar alta de vendedor"}
              </button>
            </>
          )}
        </form>
      </section>
    </main>
  );
}
