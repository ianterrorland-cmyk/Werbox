
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./lib/supabase";
import { UserRound, X, LogOut, ChevronDown } from "lucide-react";

export default function AuthPanel() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setError(sessionError.message);
          return;
        }
        setUser(data.session?.user ?? null);
      })
      .catch((sessionError) => {
        if (active) {
          setError(
            sessionError instanceof Error
              ? sessionError.message
              : "No se ha podido recuperar la sesión."
          );
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function checkAdminRole() {
      setIsAdmin(false);
      if (!supabase || !user?.id) return;

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (active) {
        setIsAdmin(!error && data?.role === "admin");
      }
    }

    checkAdminRole();

    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase) {
      setError("La autenticación no está configurada. Añade las credenciales de Supabase.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    let adminTab = null;

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: window.location.origin }
        );

        if (error) throw error;

        setMessage(
          "Si existe una cuenta con ese correo, recibirás instrucciones para recuperar tu contraseña."
        );
      } else if (mode === "register") {
        if (password.length < 8) {
          throw new Error("La contraseña debe tener al menos 8 caracteres.");
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Tu cuenta se ha creado correctamente.");
        } else {
          setMessage(
            "Cuenta creada. Revisa tu correo para confirmar la dirección antes de iniciar sesión."
          );
        }
      } else {
        if (email.trim().toLowerCase() === "ian.terrorland@gmail.com") {
          adminTab = window.open("about:blank", "_blank");
        }

        const { data: loginData, error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) throw error;

        const { data: roleData, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", loginData.user.id)
          .maybeSingle();

        if (!roleError && roleData?.role === "admin") {
          if (adminTab && !adminTab.closed) {
            adminTab.location.href = "/admin";
          }
          setMessage("Sesión iniciada. Tu acceso de administrador está disponible.");
        } else {
          if (adminTab && !adminTab.closed) adminTab.close();
          setMessage("Has iniciado sesión correctamente.");
        }
      }
    } catch (err) {
      if (adminTab && !adminTab.closed) adminTab.close();
      setError(
        err instanceof Error
          ? err.message
          : "No se ha podido completar la operación."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setError("");

    if (!supabase) {
      setError("La autenticación no está configurada. Añade las credenciales de Supabase.");
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setError(error.message);
        return;
      }

      setOpen(false);
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se ha podido cerrar la sesión."
      );
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setMessage("");
    setError("");
  }

  return (
    <>
      <button
        type="button"
        className="plazzo-account-button"
        onClick={() => {
          setOpen(true);
          setError("");
          setMessage("");
        }}
      >
        <UserRound size={19} />
        <span className="plazzo-account-copy">
          <small>
            {user ? "Hola," : "Hola, identifícate"}
          </small>
          <strong>
            {user
              ? user.user_metadata?.full_name || "Cuenta y listas"
              : "Cuenta y listas"}
          </strong>
        </span>
        <ChevronDown size={14} />
      </button>

      {open && createPortal((
        <div
          className="plazzo-auth-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <section
            className="plazzo-auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="plazzo-auth-title"
          >
            <button
              type="button"
              className="plazzo-auth-close"
              onClick={() => setOpen(false)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="plazzo-auth-brand">Werbox<span>.</span></div>

            {user ? (
              <>
                <h2 id="plazzo-auth-title">Mi cuenta</h2>
                <p className="plazzo-auth-description">
                  Has iniciado sesión con:
                </p>
                <p className="plazzo-auth-email">{user.email}</p>

                {user.user_metadata?.full_name && (
                  <p>{user.user_metadata.full_name}</p>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    className="plazzo-auth-submit"
                    onClick={() => window.open("/admin", "_blank")}
                  >
                    Abrir panel de administración
                  </button>
                )}

                <button
                  type="button"
                  className="plazzo-auth-submit"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <h2 id="plazzo-auth-title">
                  {mode === "register"
                    ? "Crea tu cuenta"
                    : mode === "forgot"
                      ? "Recupera tu contraseña"
                      : "Bienvenido a Werbox"}
                </h2>

                <p className="plazzo-auth-description">
                  {mode === "register"
                    ? "Únete a la comunidad y empieza a comprar y vender."
                    : mode === "forgot"
                      ? "Te enviaremos instrucciones para recuperar el acceso a tu cuenta."
                      : "Accede a tu cuenta para continuar."}
                </p>

                {!supabase ? (
                  <p className="plazzo-auth-error" role="alert">
                    La autenticación no está configurada. Añade las credenciales de Supabase para iniciar sesión.
                  </p>
                ) : (
                <form onSubmit={handleSubmit}>
                  {mode === "register" && (
                    <label className="plazzo-auth-label">
                      Nombre
                      <input
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) =>
                          setName(event.target.value)
                        }
                        required
                        maxLength={80}
                        placeholder="Tu nombre"
                      />
                    </label>
                  )}

                  <label className="plazzo-auth-label">
                    Correo electrónico
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      required
                      placeholder="tu@correo.com"
                    />
                  </label>

                  {mode !== "forgot" && <label className="plazzo-auth-label">
                    Contraseña
                    <input
                      type="password"
                      autoComplete={
                        mode === "register"
                          ? "new-password"
                          : "current-password"
                      }
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      minLength={mode === "register" ? 8 : 6}
                      required
                      placeholder={mode === "register" ? "Mínimo 8 caracteres" : "Tu contraseña"}
                    />
                  </label>}

                  {error && (
                    <p className="plazzo-auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  {message && (
                    <p className="plazzo-auth-success" role="status">
                      {message}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="plazzo-auth-submit"
                    disabled={loading}
                  >
                    {loading
                      ? "Un momento..."
                      : mode === "register"
                        ? "Crear cuenta"
                        : mode === "forgot"
                          ? "Enviar instrucciones"
                          : "Iniciar sesión"}
                  </button>
                </form>
                )}

                {supabase && (
                  <>
                    {mode === "login" && (
                      <p className="plazzo-auth-switch">
                        <button type="button" onClick={() => changeMode("forgot")}>
                          He olvidado mi contraseña
                        </button>
                      </p>
                    )}
                    <p className="plazzo-auth-switch">
                      {mode === "forgot"
                        ? "¿Ya recuerdas tu contraseña?"
                        : mode === "register"
                          ? "¿Ya tienes cuenta?"
                          : "¿Todavía no tienes cuenta?"}{" "}
                      <button
                        type="button"
                        onClick={() =>
                          changeMode(
                            mode === "forgot"
                              ? "login"
                              : mode === "register"
                                ? "login"
                                : "register"
                          )
                        }
                      >
                        {mode === "forgot"
                          ? "Volver a entrar"
                          : mode === "register"
                            ? "Inicia sesión"
                            : "Regístrate"}
                      </button>
                    </p>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      ), document.body)}
    </>
  );
}
