import WerboxLogo from "./WerboxLogo.jsx";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./lib/supabase";
import { UserRound, X, LogOut, ChevronDown, Eye, EyeOff } from "lucide-react";

export default function AuthPanel() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVendor, setIsVendor] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountPasswordConfirm, setAccountPasswordConfirm] = useState("");
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [showAccountPasswordConfirm, setShowAccountPasswordConfirm] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");
  const [accountError, setAccountError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const isSubmitting = useRef(false);
  const authCallbackType = useRef(null);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const searchParams = new URLSearchParams(window.location.search);
    const callbackFlow = searchParams.get("auth");
    const callbackType =
      searchParams.get("type") || hashParams.get("type");
    const callbackError =
      searchParams.get("error_code") ||
      hashParams.get("error_code") ||
      searchParams.get("error") ||
      hashParams.get("error");

    const isRecovery =
      callbackFlow === "recovery" || callbackType === "recovery";
    const isConfirmation =
      callbackFlow === "confirm" ||
      callbackType === "signup" ||
      callbackType === "email";
    authCallbackType.current = isRecovery
      ? "recovery"
      : isConfirmation
        ? "confirm"
        : null;

    if (isRecovery || isConfirmation) {
      clearAuthRedirectState();
      setMode(
        callbackError
          ? isRecovery
            ? "recover"
            : "confirmation-error"
          : isRecovery
            ? "recover"
            : "confirming"
      );
      setOpen(true);
      if (callbackError) {
        const description =
          searchParams.get("error_description") ||
          hashParams.get("error_description");
        setError(
          getFriendlyAuthError(
            { code: callbackError, message: description },
            isRecovery ? "recover" : "confirm"
          )
        );
      }
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (_event === "PASSWORD_RECOVERY") {
        clearAuthRedirectState();
        setMode("recover");
        setOpen(true);
        setEmail(session?.user?.email ?? "");
        setError("");
        setMessage("");
        authCallbackType.current = null;
      } else if (
        _event === "SIGNED_IN" &&
        authCallbackType.current === "confirm"
      ) {
        clearAuthRedirectState();
        setMode("confirmed");
        setOpen(true);
        setMessage("Correo confirmado correctamente. Tu cuenta está lista.");
        authCallbackType.current = null;
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setError("No se ha podido comprobar la sesión. Recarga la página e inténtalo de nuevo.");
          return;
        }
        setUser(data.session?.user ?? null);
      })
      .catch((sessionError) => {
        if (active) {
          setError("No se ha podido recuperar la sesión. Recarga la página e inténtalo de nuevo.");
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleAuthRequired = () => {
      changeMode("login");
      setOpen(true);
    };

    window.addEventListener("werbox:auth-required", handleAuthRequired);
    return () =>
      window.removeEventListener("werbox:auth-required", handleAuthRequired);
  }, []);

  useEffect(() => {
    setProfileName(user?.user_metadata?.full_name ?? "");
    setAccountPassword("");
    setAccountPasswordConfirm("");
    setShowAccountPassword(false);
    setShowAccountPasswordConfirm(false);
    setAccountError("");
    setAccountMessage("");
  }, [user?.id, user?.user_metadata?.full_name]);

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

  useEffect(() => {
    let active = true;

    async function checkVendorProfile() {
      setIsVendor(false);
      if (!supabase || !user?.id) return;

      const { data, error } = await supabase
        .from("vendor_profiles")
        .select("is_active, seller_details")
        .eq("user_id", user.id)
        .maybeSingle();

      if (active) {
        const details = data?.seller_details || {};
        const minorPending =
          details.minor === true &&
          details.guardian_verification !== "verified";
        setIsVendor(!error && data?.is_active === true && !minorPending);
      }
    }

    checkVendorProfile();

    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting.current) return;

    if (!supabase) {
      setError("La autenticación no está configurada. Añade las credenciales de Supabase.");
      return;
    }

    setError("");
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (
      mode !== "recover" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Introduce un correo electrónico válido.");
      return;
    }

    if (mode === "register" && !name.trim()) {
      setError("Introduce tu nombre.");
      return;
    }

    if (mode === "register" || mode === "recover") {
      if (password.length < 8) {
        setError(
          mode === "recover"
            ? "La nueva contraseña debe tener al menos 8 caracteres."
            : "La contraseña debe tener al menos 8 caracteres."
        );
        return;
      }
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }
    }

    isSubmitting.current = true;
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          { redirectTo: getAuthRedirectUrl("recovery") }
        );

        if (error) throw error;

        setMessage(
          "Si existe una cuenta con ese correo, recibirás instrucciones para recuperar tu contraseña."
        );
      } else if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: getAuthRedirectUrl("confirm"),
          },
        });

        if (error) throw error;

        if (data.session) {
          setPassword("");
          setConfirmPassword("");
          setMessage("Tu cuenta se ha creado correctamente.");
        } else {
          setPassword("");
          setConfirmPassword("");
          setMessage(
            "Cuenta creada. Revisa tu correo para confirmar la dirección antes de iniciar sesión."
          );
          setMode("confirm");
        }
      } else if (mode === "recover") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;

        setPassword("");
        setConfirmPassword("");
        setMode("recovered");
        setMessage("Tu contraseña se ha cambiado correctamente.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) throw error;

        setPassword("");
        setConfirmPassword("");
        setMessage("Has iniciado sesión correctamente.");
      }
    } catch (err) {
      setError(getFriendlyAuthError(err, mode));
    } finally {
      isSubmitting.current = false;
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
        setError(getFriendlyAuthError(error, "logout"));
        return;
      }

      setOpen(false);
      setPassword("");
      setConfirmPassword("");
      setMessage("");
    } catch (err) {
      setError(getFriendlyAuthError(err, "logout"));
    }
  }

  async function updateProfile(event) {
    event.preventDefault();
    const trimmedName = profileName.trim();
    if (!trimmedName) {
      setAccountError("Introduce tu nombre.");
      return;
    }
    if (!supabase) {
      setAccountError("La autenticación no está configurada.");
      return;
    }

    setAccountLoading(true);
    setAccountError("");
    setAccountMessage("");
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: trimmedName },
      });
      if (error) throw error;
      if (data.user) setUser(data.user);
      setAccountMessage("Tu perfil se ha actualizado.");
    } catch {
      setAccountError("No se ha podido actualizar el perfil. Inténtalo de nuevo.");
    } finally {
      setAccountLoading(false);
    }
  }

  async function updateAccountPassword(event) {
    event.preventDefault();
    if (accountPassword.length < 8) {
      setAccountError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (accountPassword !== accountPasswordConfirm) {
      setAccountError("Las contraseñas no coinciden.");
      return;
    }
    if (!supabase) {
      setAccountError("La autenticación no está configurada.");
      return;
    }

    setAccountLoading(true);
    setAccountError("");
    setAccountMessage("");
    try {
      const { error } = await supabase.auth.updateUser({
        password: accountPassword,
      });
      if (error) throw error;
      setAccountPassword("");
      setAccountPasswordConfirm("");
      setAccountMessage("Tu contraseña se ha cambiado correctamente.");
    } catch (err) {
      setAccountError(getFriendlyAuthError(err, "change-password"));
    } finally {
      setAccountLoading(false);
    }
  }

  async function returnToLogin() {
    setError("");
    setLoading(true);

    try {
      if (!supabase) {
        throw new Error("auth_not_configured");
      }
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      changeMode("login");
    } catch {
      setError("La contraseña se cambió, pero no se pudo cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setMessage("");
    setError("");
    authCallbackType.current = null;
  }

  return (
    <>
      <button
        type="button"
        className="werbox-account-button"
        onClick={() => {
          setOpen(true);
          setError("");
          setMessage("");
        }}
      >
        <UserRound size={19} />
        <span className="werbox-account-copy">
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
          className="werbox-auth-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <section
            className="werbox-auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="werbox-auth-title"
          >
            <button
              type="button"
              className="werbox-auth-close"
              onClick={() => setOpen(false)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="werbox-auth-brand"><WerboxLogo height={32} /></div>

            {mode === "recover" ? (
              <>
                <h2 id="werbox-auth-title">Crea una contraseña nueva</h2>
                <p className="werbox-auth-description">
                  Elige una contraseña segura de al menos 8 caracteres.
                </p>
                <form onSubmit={handleSubmit}>
                  <label className="werbox-auth-label">
                    Nueva contraseña
                    <span className="werbox-auth-password-field">
                      <input
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        minLength={8}
                        required
                        placeholder="Mínimo 8 caracteres"
                      />
                      <button
                        type="button"
                        className="werbox-auth-password-toggle"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>

                  <label className="werbox-auth-label">
                    Repite la nueva contraseña
                    <span className="werbox-auth-password-field">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        minLength={8}
                        required
                        placeholder="Repite tu contraseña"
                      />
                      <button
                        type="button"
                        className="werbox-auth-password-toggle"
                        onClick={() =>
                          setShowConfirmPassword((visible) => !visible)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Ocultar contraseña repetida"
                            : "Mostrar contraseña repetida"
                        }
                        aria-pressed={showConfirmPassword}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>

                  {error && (
                    <p className="werbox-auth-error" role="alert">{error}</p>
                  )}

                  <button
                    type="submit"
                    className="werbox-auth-submit"
                    disabled={loading}
                  >
                    {loading ? "Guardando..." : "Cambiar contraseña"}
                  </button>
                </form>
                <p className="werbox-auth-switch">
                  <button type="button" onClick={() => changeMode("forgot")}>
                    Solicitar otro enlace
                  </button>
                </p>
                <p className="werbox-auth-switch">
                  <button type="button" onClick={() => changeMode("login")}>
                    Volver al inicio de sesión
                  </button>
                </p>
              </>
            ) : mode === "recovered" ? (
              <>
                <h2 id="werbox-auth-title">Contraseña actualizada</h2>
                <p className="werbox-auth-success" role="status">
                  {message}
                </p>
                {error && (
                  <p className="werbox-auth-error" role="alert">{error}</p>
                )}
                <button
                  type="button"
                  className="werbox-auth-submit"
                  onClick={returnToLogin}
                  disabled={loading}
                >
                  {loading ? "Cerrando sesión..." : "Volver al inicio de sesión"}
                </button>
              </>
            ) : mode === "confirm" ||
              mode === "confirmed" ||
              mode === "confirming" ||
              mode === "confirmation-error" ? (
              <>
                <h2 id="werbox-auth-title">
                  {mode === "confirmed"
                    ? "Correo confirmado"
                    : mode === "confirming"
                      ? "Confirmando tu correo"
                      : mode === "confirmation-error"
                        ? "No se pudo confirmar el correo"
                        : "Revisa tu correo"}
                </h2>
                <p className="werbox-auth-description" role="status">
                  {message ||
                    (mode === "confirmed"
                      ? "Tu correo se ha confirmado correctamente."
                      : mode === "confirming"
                        ? "Estamos verificando el enlace de confirmación."
                        : mode === "confirmation-error"
                          ? "El enlace no se pudo validar. Solicita uno nuevo o vuelve a iniciar sesión."
                          : "Te hemos enviado un enlace para confirmar tu dirección de correo. Revisa también la carpeta de correo no deseado.")}
                </p>
                {error && (
                  <p className="werbox-auth-error" role="alert">{error}</p>
                )}
                <button
                  type="button"
                  className="werbox-auth-submit"
                  onClick={() => changeMode("login")}
                >
                  {user ? "Continuar a Mi cuenta" : "Iniciar sesión"}
                </button>
              </>
            ) : user ? (
              <>
                <h2 id="werbox-auth-title">Mi cuenta</h2>
                <p className="werbox-auth-description">
                  Perfil, datos de acceso y actividad de tu cuenta Werbox.
                </p>
                <p className="werbox-auth-email">
                  Correo electrónico: {user.email || "No disponible"}
                </p>
                <p className="werbox-auth-description">
                  Estado del correo:{" "}
                  {user.email_confirmed_at
                    ? "verificado"
                    : "pendiente de verificación"}
                </p>

                <form onSubmit={updateProfile}>
                  <label className="werbox-auth-label">
                    Nombre
                    <input
                      type="text"
                      autoComplete="name"
                      value={profileName}
                      onChange={(event) => setProfileName(event.target.value)}
                      maxLength={80}
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    className="werbox-auth-submit"
                    disabled={accountLoading}
                  >
                    {accountLoading ? "Guardando..." : "Guardar nombre"}
                  </button>
                </form>

                <form onSubmit={updateAccountPassword}>
                  <label className="werbox-auth-label">
                    Nueva contraseña
                    <span className="werbox-auth-password-field">
                      <input
                        type={showAccountPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={accountPassword}
                        onChange={(event) =>
                          setAccountPassword(event.target.value)
                        }
                        minLength={8}
                        required
                        placeholder="Mínimo 8 caracteres"
                      />
                      <button
                        type="button"
                        className="werbox-auth-password-toggle"
                        onClick={() =>
                          setShowAccountPassword((visible) => !visible)
                        }
                        aria-label={
                          showAccountPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                        aria-pressed={showAccountPassword}
                      >
                        {showAccountPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>
                  <label className="werbox-auth-label">
                    Repite la nueva contraseña
                    <span className="werbox-auth-password-field">
                      <input
                        type={
                          showAccountPasswordConfirm ? "text" : "password"
                        }
                        autoComplete="new-password"
                        value={accountPasswordConfirm}
                        onChange={(event) =>
                          setAccountPasswordConfirm(event.target.value)
                        }
                        minLength={8}
                        required
                        placeholder="Repite tu contraseña"
                      />
                      <button
                        type="button"
                        className="werbox-auth-password-toggle"
                        onClick={() =>
                          setShowAccountPasswordConfirm((visible) => !visible)
                        }
                        aria-label={
                          showAccountPasswordConfirm
                            ? "Ocultar contraseña repetida"
                            : "Mostrar contraseña repetida"
                        }
                        aria-pressed={showAccountPasswordConfirm}
                      >
                        {showAccountPasswordConfirm
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="werbox-auth-submit"
                    disabled={accountLoading}
                  >
                    {accountLoading ? "Guardando..." : "Cambiar contraseña"}
                  </button>
                </form>

                {accountError && (
                  <p className="werbox-auth-error" role="alert">
                    {accountError}
                  </p>
                )}
                {accountMessage && (
                  <p className="werbox-auth-success" role="status">
                    {accountMessage}
                  </p>
                )}

                <section aria-label="Actividad de la cuenta">
                  <h3>Actividad y servicios</h3>
                  <p>Pedidos y compras: pendiente de implementación.</p>
                  <p>
                    Publicaciones: puedes publicar anuncios; consulta de tus
                    publicaciones y ventas: pendiente de implementación.
                  </p>
                  <p>Estado de revisión de tus publicaciones: pendiente de implementación.</p>
                  <p>Direcciones, preferencias y notificaciones: pendiente de implementación.</p>
                  <p>Ayuda y soporte: pendiente de implementación.</p>
                </section>

                <button
                  type="button"
                  className="werbox-auth-submit"
                  onClick={() => {
                    setOpen(false);
                    window.dispatchEvent(new Event("werbox:show-orders"));
                  }}
                >
                  Consultar mis pedidos
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    className="werbox-auth-submit"
                    onClick={() => window.open("/admin", "_blank")}
                  >
                    Abrir panel de administración
                  </button>
                )}

                {isVendor && (
                  <button
                    type="button"
                    className="werbox-auth-submit"
                    onClick={() =>
                      window.open("/vendedores", "_blank", "noopener,noreferrer")
                    }
                  >
                    Ir a Werbox Vendedores
                  </button>
                )}

                <button
                  type="button"
                  className="werbox-auth-submit"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <h2 id="werbox-auth-title">
                  {mode === "register"
                    ? "Crea tu cuenta"
                    : mode === "forgot"
                      ? "Recupera tu contraseña"
                      : "Bienvenido a Werbox"}
                </h2>

                <p className="werbox-auth-description">
                  {mode === "register"
                    ? "Únete a la comunidad y empieza a comprar y vender."
                    : mode === "forgot"
                      ? "Te enviaremos instrucciones para recuperar el acceso a tu cuenta."
                      : "Accede a tu cuenta para continuar."}
                </p>

                {!supabase ? (
                  <p className="werbox-auth-error" role="alert">
                    La autenticación no está configurada. Añade las credenciales de Supabase para iniciar sesión.
                  </p>
                ) : (
                <form onSubmit={handleSubmit}>
                  {mode === "register" && (
                    <label className="werbox-auth-label">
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

                  <label className="werbox-auth-label">
                    Correo electrónico
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      required
                      maxLength={254}
                      placeholder="tu@correo.com"
                    />
                  </label>

                  {mode !== "forgot" && (
                    <>
                      <label className="werbox-auth-label">
                        Contraseña
                        <span className="werbox-auth-password-field">
                          <input
                            type={showPassword ? "text" : "password"}
                            autoComplete={
                              mode === "register"
                                ? "new-password"
                                : "current-password"
                            }
                            value={password}
                            onChange={(event) =>
                              setPassword(event.target.value)
                            }
                            minLength={mode === "register" ? 8 : undefined}
                            required
                            placeholder={mode === "register" ? "Mínimo 8 caracteres" : "Tu contraseña"}
                          />
                          <button
                            type="button"
                            className="werbox-auth-password-toggle"
                            onClick={() => setShowPassword((visible) => !visible)}
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            aria-pressed={showPassword}
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </span>
                      </label>

                      {mode === "register" && (
                        <label className="werbox-auth-label">
                          Repite la contraseña
                          <span className="werbox-auth-password-field">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              autoComplete="new-password"
                              value={confirmPassword}
                              onChange={(event) =>
                                setConfirmPassword(event.target.value)
                              }
                              minLength={8}
                              required
                              placeholder="Repite tu contraseña"
                            />
                            <button
                              type="button"
                              className="werbox-auth-password-toggle"
                              onClick={() =>
                                setShowConfirmPassword((visible) => !visible)
                              }
                              aria-label={
                                showConfirmPassword
                                  ? "Ocultar contraseña repetida"
                                  : "Mostrar contraseña repetida"
                              }
                              aria-pressed={showConfirmPassword}
                            >
                              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </span>
                        </label>
                      )}
                    </>
                  )}

                  {error && (
                    <p className="werbox-auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  {message && (
                    <p className="werbox-auth-success" role="status">
                      {message}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="werbox-auth-submit"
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
                      <p className="werbox-auth-switch">
                        <button type="button" onClick={() => changeMode("forgot")}>
                          He olvidado mi contraseña
                        </button>
                      </p>
                    )}
                    <p className="werbox-auth-switch">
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

function getFriendlyAuthError(error, operation) {
  const details = [error?.code, error?.message]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    details.includes("failed to fetch") ||
    details.includes("networkerror") ||
    details.includes("network request failed") ||
    details.includes("fetch failed")
  ) {
    return "No se ha podido conectar con el servicio. Comprueba tu conexión e inténtalo de nuevo.";
  }

  if (
    details.includes("too many requests") ||
    details.includes("rate limit") ||
    details.includes("over_email_send_rate_limit")
  ) {
    return "Se han realizado demasiados intentos. Espera un momento antes de volver a intentarlo.";
  }

  if (operation === "login") {
    if (
      details.includes("email_not_confirmed") ||
      details.includes("email not confirmed")
    ) {
      return "Confirma tu correo electrónico antes de iniciar sesión.";
    }
    return "El correo o la contraseña no son correctos.";
  }

  if (operation === "register") {
    if (
      details.includes("error sending confirmation email") ||
      details.includes("email not sent") ||
      details.includes("smtp") ||
      details.includes("mail provider")
    ) {
      return "La verificación por correo no está configurada en Supabase. Revisa la configuración de emails del proyecto y vuelve a intentarlo.";
    }

    if (
      details.includes("weak_password") ||
      details.includes("password should be") ||
      details.includes("password is too")
    ) {
      return "La contraseña no cumple los requisitos de seguridad del servicio.";
    }

    if (
      details.includes("user already registered") ||
      details.includes("already been registered") ||
      details.includes("email_exists")
    ) {
      return "Este correo ya está registrado. Inicia sesión o recupera tu contraseña.";
    }

    if (
      details.includes("email_address_invalid") ||
      details.includes("invalid email")
    ) {
      return "El servicio de autenticación ha rechazado el formato del correo electrónico.";
    }

    if (
      details.includes("signup_disabled") ||
      details.includes("signups not allowed")
    ) {
      return "El registro de nuevas cuentas está desactivado en la configuración del servicio.";
    }

    if (
      details.includes("over_email_send_rate_limit") ||
      details.includes("email rate limit") ||
      details.includes("rate limit")
    ) {
      return "Se ha alcanzado el límite de registros o correos. Espera antes de intentarlo de nuevo.";
    }

    console.error("[Werbox Auth] Error de registro:", {
      code: error?.code,
      message: error?.message,
      status: error?.status,
    });

    return "No se ha podido crear la cuenta. Revisa la consola del navegador para identificar el error.";
  }
  if (operation === "forgot") {
    return "No se han podido enviar las instrucciones. Comprueba tu conexión e inténtalo de nuevo.";
  }

  if (operation === "recover") {
    if (
      details.includes("otp_expired") ||
      details.includes("expired") ||
      details.includes("otp_invalid") ||
      details.includes("invalid token")
    ) {
      return "El enlace de recuperación no es válido o ha caducado. Solicita uno nuevo para continuar.";
    }
    if (
      details.includes("session missing") ||
      details.includes("session_missing") ||
      details.includes("auth session")
    ) {
      return "No hay una sesión de recuperación válida. Solicita un nuevo enlace desde «He olvidado mi contraseña».";
    }
    if (
      details.includes("weak_password") ||
      details.includes("password should be") ||
      details.includes("password is too")
    ) {
      return "La contraseña no cumple los requisitos de seguridad del servicio.";
    }
    return "No se ha podido cambiar la contraseña. Solicita un nuevo enlace e inténtalo de nuevo.";
  }

  if (operation === "confirm") {
    if (
      details.includes("otp_expired") ||
      details.includes("expired") ||
      details.includes("otp_invalid") ||
      details.includes("invalid token")
    ) {
      return "El enlace de confirmación no es válido o ha caducado. Solicita que te envíen otro.";
    }
    return "No se ha podido confirmar el correo. Comprueba el enlace e inténtalo de nuevo.";
  }

  if (operation === "change-password") {
    if (
      details.includes("weak_password") ||
      details.includes("password should be") ||
      details.includes("password is too")
    ) {
      return "La contraseña no cumple los requisitos de seguridad del servicio.";
    }
    return "No se ha podido cambiar la contraseña. Inténtalo de nuevo.";
  }

  if (operation === "logout") {
    return "No se ha podido cerrar la sesión. Inténtalo de nuevo.";
  }

  return "No se ha podido completar la operación. Inténtalo de nuevo.";
}

function getAuthRedirectUrl(flow) {
  const redirectUrl = new URL("/", window.location.origin);
  redirectUrl.searchParams.set("auth", flow);
  return redirectUrl.toString();
}

function clearAuthRedirectState() {
  const cleanUrl = new URL(window.location.href);
  const searchParamsToRemove = [
    "auth",
    "type",
    "error",
    "error_code",
    "error_description",
  ];
  const hashParamsToRemove = [
    "access_token",
    "refresh_token",
    "token_type",
    "expires_in",
    "expires_at",
    "provider_token",
    "provider_refresh_token",
    "code",
    "state",
    "type",
    "error",
    "error_code",
    "error_description",
  ];

  searchParamsToRemove.forEach((param) => cleanUrl.searchParams.delete(param));

  const hashParams = new URLSearchParams(cleanUrl.hash.replace(/^#/, ""));
  hashParamsToRemove.forEach((param) => hashParams.delete(param));

  cleanUrl.hash = hashParams.size > 0 ? `#${hashParams.toString()}` : "";

  window.history.replaceState(
    window.history.state,
    "",
    `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`
  );
}
