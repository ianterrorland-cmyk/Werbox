import { useEffect, useState } from "react";
import "./SellerRegistrationPrompt.css";

/**
 * Modal de bienvenida al flujo de vendedores de Werbox.
 *
 * Uso:
 * <SellerRegistrationPrompt
 *   registerUrl="/registro-vendedor"
 * />
 *
 * Si tu aplicación ya tiene navegación propia, puedes pasar onRegister
 * para ejecutar esa navegación en lugar de utilizar registerUrl.
 */
export default function SellerRegistrationPrompt({
  registerUrl = "/registro-vendedor",
  onRegister,
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleRegister = () => {
    if (onRegister) {
      onRegister();
      return;
    }
    window.location.href = registerUrl;
  };

  return (
    <>
      <button
        type="button"
        className="wx-sell-trigger"
        onClick={() => setOpen(true)}
      >
        Vender
      </button>

      {open && (
        <div
          className="wx-seller-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="wx-seller-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wx-seller-title"
            aria-describedby="wx-seller-description"
          >
            <button
              type="button"
              className="wx-seller-close"
              aria-label="Cerrar ventana"
              onClick={() => setOpen(false)}
            >
              ×
            </button>

            <div className="wx-seller-mark" aria-hidden="true">
              W
            </div>

            <p className="wx-seller-eyebrow">WERBOX VENDEDORES</p>
            <h2 id="wx-seller-title">
              ¡Empieza a vender
              <br />
              en Werbox!
            </h2>
            <p id="wx-seller-description" className="wx-seller-description">
              Regístrate y crea tu cuenta de vendedor para abrir tu tienda,
              publicar tus productos y empezar a llegar a nuevos compradores.
            </p>

            <button
              type="button"
              className="wx-seller-register"
              onClick={handleRegister}
            >
              Crear cuenta de vendedor
              <span aria-hidden="true">→</span>
            </button>

            <p className="wx-seller-footnote">
              ¿Ya tienes una cuenta?{" "}
              <a href="/login">Inicia sesión</a>
            </p>
          </section>
        </div>
      )}
    </>
  );
}
