import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

export default function AdminPage() {
  const [status, setStatus] = useState("Comprobando acceso...");
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      if (!supabase) {
        if (active) setStatus("Supabase no está configurado.");
        return;
      }

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session?.user) {
        window.location.replace("/");
        return;
      }

      const currentUser = sessionData.session.user;

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (!active) return;

      if (error || data?.role !== "admin") {
        setStatus("Acceso denegado. Esta página es exclusiva del administrador.");
        return;
      }

      setEmail(currentUser.email || "");
      setStatus("Autorizado");
    }

    verifyAccess().catch(() => {
      if (active) setStatus("No se ha podido verificar el acceso.");
    });

    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (!error) window.location.replace("/");
    else setStatus("No se ha podido cerrar la sesión.");
  }

  const authorized = status === "Autorizado";

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f7f8",
      color: "#18323b",
      fontFamily: "inherit",
      padding: "32px 20px"
    }}>
      <section style={{
        maxWidth: 960,
        margin: "0 auto",
        background: "#fff",
        border: "1px solid #dce5e8",
        borderRadius: 16,
        padding: 28
      }}>
        <div style={{
          color: "#1B5E7B",
          fontSize: 22,
          fontWeight: 800,
          marginBottom: 28
        }}>
          Werbox<span style={{ color: "#F2A900" }}>.</span>
          <span style={{
            color: "#52656d",
            fontSize: 14,
            fontWeight: 500,
            marginLeft: 12
          }}>
            Administración
          </span>
        </div>

        <h1 style={{ fontSize: 28, marginBottom: 12 }}>
          Panel de administración
        </h1>

        <p role="status">{status}</p>

        {authorized && (
          <>
            <p>Sesión autorizada para: <strong>{email}</strong></p>
            <div style={{
              marginTop: 28,
              padding: 20,
              background: "#f5f8f9",
              borderRadius: 12
            }}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>
                Configuración inicial
              </h2>
              <p>
                El acceso privado está preparado. Las herramientas de
                administración se añadirán cuando se definan sus funciones.
              </p>
            </div>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 24
            }}>
              <button
                onClick={() => window.location.assign("/")}
                style={buttonStyle}
              >
                Volver a Werbox
              </button>
              <button onClick={logout} style={buttonStyle}>
                Cerrar sesión
              </button>
            </div>
          </>
        )}

        {!authorized && status.startsWith("Acceso denegado") && (
          <button
            onClick={() => window.location.replace("/")}
            style={buttonStyle}
          >
            Volver a Werbox
          </button>
        )}
      </section>
    </main>
  );
}

const buttonStyle = {
  border: 0,
  borderRadius: 8,
  padding: "12px 18px",
  background: "#1B5E7B",
  color: "#fff",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer"
};
