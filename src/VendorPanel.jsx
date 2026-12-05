import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Package, ShoppingBag, Store, Megaphone, Gavel,
  Video, CreditCard, Settings, Menu, X, ExternalLink, RefreshCw,
  Trash2, MapPin, CalendarDays, AlertCircle, CheckCircle2,
} from "lucide-react";
import { supabase } from "./lib/supabase";
import {
  VENDOR_CATEGORIES,
  calculateVendorCommission,
} from "./data/vendorCommissions";
import "./vendor-panel.css";

const sections = [
  { id: "inicio", label: "Inicio", icon: LayoutDashboard },
  { id: "productos", label: "Mis productos", icon: Package },
  { id: "ventas", label: "Ventas y pedidos", icon: ShoppingBag },
  { id: "tienda", label: "Mi tienda", icon: Store },
  { id: "publicidad", label: "Publicidad", icon: Megaphone },
  { id: "subastas", label: "Subastas", icon: Gavel },
  { id: "videos", label: "Vídeos promocionales", icon: Video },
  { id: "plan", label: "Mi plan y comisiones", icon: CreditCard },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

const sectionTitles = Object.fromEntries(
  sections.map(({ id, label }) => [id, id === "inicio" ? "Resumen de vendedor" : label])
);

const money = (value) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(Number(value || 0));

const date = (value) =>
  value
    ? new Intl.DateTimeFormat("es-ES", { dateStyle: "medium" }).format(new Date(value))
    : "—";

function Status({ value }) {
  const labels = {
    active: "Publicado",
    approved: "Aprobado",
    pending_review: "Pendiente de revisión",
    needs_changes: "Necesita cambios",
    rejected: "Rechazado",
    draft: "Borrador",
    paused: "Pausado",
    completed: "Finalizado",
  };
  return <span className="vendor-status">{labels[value] || value || "Sin estado"}</span>;
}

function Notice({ children, error = false }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 9, padding: 13,
      borderRadius: 8, background: error ? "#fff1f0" : "#eef5f8",
      color: error ? "#a3322b" : "#365d70", fontSize: 13, lineHeight: 1.6,
      marginBottom: 16,
    }}>
      {error ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
      <span>{children}</span>
    </div>
  );
}

export default function VendorPanel() {
  const [activeSection, setActiveSection] = useState("inicio");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accessState, setAccessState] = useState("checking");
  const [user, setUser] = useState(null);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeCity, setStoreCity] = useState("");
  const [commissionCategory, setCommissionCategory] = useState("");
  const [saleAmount, setSaleAmount] = useState("100");

  const loadVendorData = useCallback(async (currentUser) => {
    if (!supabase || !currentUser) return;

    setLoadingData(true);
    setError("");

    try {
      const productsResult = await supabase
        .from("products")
        .select("id,title,category,subcategory,price,status,moderation_status,image_url,image_urls,created_at,video_urls")
        .eq("seller_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (productsResult.error) throw productsResult.error;

      setProducts(productsResult.data || []);

      // La publicidad se carga de forma independiente.
      // Un error de permisos en campañas no bloquea el catálogo.
      const campaignsResult = await supabase
        .from("ad_campaigns")
        .select("id,name,product_title,placement_code,status,payment_status,budget_cents,starts_at,ends_at,created_at")
        .eq("advertiser_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (campaignsResult.error) {
        console.warn(
          "Las campañas no están disponibles para esta cuenta:",
          campaignsResult.error.message
        );
        setCampaigns([]);
      } else {
        setCampaigns(campaignsResult.data || []);
      }
    } catch (err) {
      setError(err.message || "No se han podido cargar los productos.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verifyVendorAccess() {
      if (!supabase) {
        setAccessState("error");
        return;
      }

      try {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;

        if (!userData.user) {
          if (!cancelled) setAccessState("unauthenticated");
          return;
        }

        const { data, error: profileError } = await supabase
          .from("vendor_profiles")
          .select("store_name,plan,is_active,seller_details,accepted_terms_at")
          .eq("user_id", userData.user.id)
          .maybeSingle();

        if (profileError) throw profileError;
        if (cancelled) return;

        if (!data || data.is_active !== true) {
          setAccessState("not_vendor");
          return;
        }

        const details = data.seller_details || {};
        if (details.minor === true || details.age_group === "minor") {
          setAccessState("minor_pending");
          return;
        }

        setUser(userData.user);
        setVendorProfile(data);
        setStoreName(data.store_name || "");
        setStoreCity(details.city || "");
        setAccessState("active");
        await loadVendorData(userData.user);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Error al verificar la cuenta.");
          setAccessState("error");
        }
      }
    }

    verifyVendorAccess();
    return () => { cancelled = true; };
  }, [loadVendorData]);

  const navigate = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setNotice("");
    setError("");
  };

  const refresh = () => {
    if (user) loadVendorData(user);
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `¿Quieres eliminar "${product.title}"? Esta acción no se puede deshacer.`
    );
    if (!confirmed) return;

    setError("");
    setNotice("");

    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)
      .eq("seller_id", user.id);

    if (deleteError) {
      setError(deleteError.message || "No se ha podido eliminar el producto.");
      return;
    }

    setProducts((current) => current.filter((item) => item.id !== product.id));
    setNotice("Producto eliminado.");
  };

  const saveStore = async (event) => {
    event.preventDefault();
    if (!storeName.trim()) {
      setError("El nombre de la tienda es obligatorio.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    const details = {
      ...(vendorProfile?.seller_details || {}),
      city: storeCity.trim(),
    };

    const { data, error: saveError } = await supabase
      .from("vendor_profiles")
      .update({
        store_name: storeName.trim(),
        seller_details: details,
      })
      .eq("user_id", user.id)
      .select("store_name,plan,is_active,seller_details,accepted_terms_at")
      .single();

    setSaving(false);

    if (saveError) {
      setError(saveError.message || "No se han podido guardar los cambios.");
      return;
    }

    setVendorProfile(data);
    setNotice("Los datos de tu tienda se han actualizado.");
  };

  const stats = useMemo(() => ({
    published: products.filter((p) => p.status === "active").length,
    pending: products.filter((p) =>
      ["pending_review", "needs_changes"].includes(p.moderation_status || p.status)
    ).length,
    total: products.length,
    videos: products.reduce((sum, p) => sum + (p.video_urls?.length || 0), 0),
  }), [products]);

  const commission = commissionCategory
    ? calculateVendorCommission(commissionCategory, Number(saleAmount) || 0)
    : null;

  if (accessState !== "active") {
    const messages = {
      checking: ["Comprobando acceso...", "Estamos verificando tu cuenta y tu perfil de vendedor."],
      unauthenticated: ["Inicia sesión en Werbox", "Accede primero a tu cuenta habitual de Werbox."],
      not_vendor: ["Todavía no tienes una cuenta de vendedor", "Para acceder al portal necesitas completar el alta de vendedor."],
      minor_pending: ["Acceso comercial no habilitado", "Las cuentas de menores no pueden acceder al portal de vendedores mientras no se hayan establecido y verificado los requisitos legales correspondientes."],
      error: ["No se ha podido comprobar tu acceso", error || "Comprueba la conexión e inténtalo de nuevo."],
    };

    return (
      <div className="vendor-app">
        <main className="vendor-main">
          <section className="vendor-section-card vendor-placeholder">
            <div className="vendor-brand-mark">W</div>
            <h2>{messages[accessState]?.[0]}</h2>
            <p>{messages[accessState]?.[1]}</p>
            {accessState === "not_vendor" && (
              <a className="vendor-back-link" href="/vendedores/alta">Completar alta de vendedor</a>
            )}
            <a className="vendor-back-link" href="/">Volver a Werbox</a>
          </section>
        </main>
      </div>
    );
  }

  const pageHeading = sectionTitles[activeSection] || "Panel de vendedor";

  return (
    <div className="vendor-app">
      <aside className={`vendor-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="vendor-brand">
          <div className="vendor-brand-mark">W</div>
          <div><strong>WERBOX</strong><span>VENDEDORES</span></div>
          <button className="vendor-close-menu" onClick={() => setSidebarOpen(false)} aria-label="Cerrar menú">
            <X size={20} />
          </button>
        </div>

        <div className="vendor-menu-label">GESTIÓN DE VENDEDOR</div>
        <nav className="vendor-navigation">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`vendor-nav-item ${activeSection === id ? "active" : ""}`}
              onClick={() => navigate(id)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="vendor-sidebar-bottom">
          <span>WERBOX VENDEDORES</span>
          <small>Portal de gestión de vendedores</small>
        </div>
      </aside>

      {sidebarOpen && (
        <button className="vendor-overlay" onClick={() => setSidebarOpen(false)} aria-label="Cerrar menú" />
      )}

      <main className="vendor-main">
        <header className="vendor-topbar">
          <button className="vendor-menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Abrir menú">
            <Menu size={22} />
          </button>
          <div className="vendor-breadcrumb">Werbox Vendedores <span>/</span> {pageHeading}</div>
          <a className="vendor-back-link" href="/">Volver a Werbox <ExternalLink size={15} /></a>
        </header>

        <div className="vendor-content">
          <div className="vendor-page-heading">
            <div>
              <span className="vendor-eyebrow">PANEL DE VENDEDOR</span>
              <h1>{pageHeading}</h1>
              <p>Gestiona tu actividad comercial desde un solo lugar.</p>
            </div>
          </div>

          {error && <Notice error>{error}</Notice>}
          {notice && <Notice>{notice}</Notice>}

          {activeSection === "inicio" && (
            <>
              <div className="vendor-welcome">
                <div>
                  <span>BIENVENIDO A WERBOX VENDEDORES</span>
                  <h2>{vendorProfile.store_name || "Tu negocio empieza aquí."}</h2>
                  <p>Consulta tus productos, revisa su estado de publicación y gestiona la información de tu tienda.</p>
                </div>
                <div className="vendor-welcome-mark">W</div>
              </div>

              <div className="vendor-stats">
                <article className="vendor-stat-card"><span>Productos publicados</span><strong>{stats.published}</strong><small>Productos activos</small></article>
                <article className="vendor-stat-card"><span>Productos pendientes</span><strong>{stats.pending}</strong><small>En revisión o con cambios solicitados</small></article>
                <article className="vendor-stat-card"><span>Total de productos</span><strong>{stats.total}</strong><small>En tu catálogo</small></article>
                <article className="vendor-stat-card"><span>Vídeos asociados</span><strong>{stats.videos}</strong><small>En fichas de producto</small></article>
              </div>

              <section className="vendor-section-card">
                <div className="vendor-card-heading">
                  <h3>Actividad de productos</h3>
                  <p>Estado de los últimos productos enviados a Werbox.</p>
                </div>
                <ProductList products={products.slice(0, 5)} onDelete={deleteProduct} compact />
                <button className="vendor-shortcut" onClick={() => navigate("productos")}>Ver todos mis productos <span>→</span></button>
              </section>

              <div className="vendor-shortcuts">
                {sections.slice(1, 7).map(({ id, label, icon: Icon }) => (
                  <button key={id} className="vendor-shortcut" onClick={() => navigate(id)}>
                    <Icon size={21} /><strong>{label}</strong><span>→</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeSection === "productos" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading" style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                <div><h3>Catálogo de productos</h3><p>Productos vinculados a tu cuenta de vendedor.</p></div>
                <button className="vendor-shortcut" onClick={refresh}><RefreshCw size={17} /> Actualizar</button>
              </div>
              {loadingData ? <p>Cargando productos...</p> : (
                <ProductList products={products} onDelete={deleteProduct} />
              )}
              <Notice>La revisión y aprobación de los productos continúa siendo manual. El estado mostrado procede de la base de datos de Werbox.</Notice>
              <a className="vendor-back-link" href="/">Volver a Werbox para publicar o gestionar anuncios</a>
            </section>
          )}

          {activeSection === "tienda" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading"><h3>Información de tu tienda</h3><p>Actualiza los datos básicos visibles de tu perfil comercial.</p></div>
              <form onSubmit={saveStore} className="vendor-form">
                <label>Nombre de la tienda
                  <input value={storeName} onChange={(e) => setStoreName(e.target.value)} required minLength={2} maxLength={80} />
                </label>
                <label>Localidad
                  <input value={storeCity} onChange={(e) => setStoreCity(e.target.value)} maxLength={100} />
                </label>
                <button className="vendor-shortcut" type="submit" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar cambios"}
                </button>
              </form>
              <p style={{ color: "#7b8790", fontSize: 12 }}>La edición de logotipo, portada, dominio y diseño público de la tienda se incorporará cuando esté disponible esa infraestructura.</p>
            </section>
          )}

          {activeSection === "plan" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading"><h3>Tu plan actual</h3><p>Condiciones asociadas a tu perfil de vendedor.</p></div>
              <div className="vendor-stat-card" style={{ margin: "18px 0" }}>
                <span>Plan contratado</span>
                <strong style={{ fontSize: 21 }}>{vendorProfile.plan === "own_store" ? "Tienda online propia" : "Sin cuota mensual"}</strong>
                <small>{vendorProfile.plan === "own_store" ? "1 €/mes · Sin comisión por venta" : "0 €/mes · Comisión según subcategoría"}</small>
              </div>
              {vendorProfile.plan === "commission" && (
                <>
                  <h3>Calculadora de comisiones</h3>
                  <p style={{ color: "#7b8790", fontSize: 13 }}>Selecciona una subcategoría y el importe de una venta para calcular la comisión orientativa.</p>
                  <div className="vendor-form">
                    <label>Subcategoría
                      <select value={commissionCategory} onChange={(e) => setCommissionCategory(e.target.value)}>
                        <option value="">Seleccionar subcategoría</option>
                        {VENDOR_CATEGORIES.map((category) => (
                          <optgroup key={category.name} label={category.name}>
                            {category.subcategories.map((item) => (
                              <option key={item[0]} value={item[0]}>{item[0]}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </label>
                    <label>Importe de la venta (€)
                      <input type="number" min="0" step="0.01" value={saleAmount} onChange={(e) => setSaleAmount(e.target.value)} />
                    </label>
                  </div>
                  {commission && (
                    <div className="vendor-stats" style={{ marginTop: 18 }}>
                      <article className="vendor-stat-card"><span>Comisión aplicada</span><strong>{commission.rate}%</strong></article>
                      <article className="vendor-stat-card"><span>Comisión estimada</span><strong>{money(commission.commission)}</strong></article>
                      <article className="vendor-stat-card"><span>Importe restante</span><strong>{money(commission.sellerReceives)}</strong></article>
                    </div>
                  )}
                </>
              )}
              <Notice>La calculadora es informativa. El cálculo definitivo dependerá de las condiciones de cobro y liquidación que se integren en Werbox.</Notice>
            </section>
          )}

          {activeSection === "publicidad" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading"><h3>Campañas publicitarias</h3><p>Campañas registradas a nombre de tu cuenta.</p></div>
              {campaigns.length === 0 ? <Empty title="Todavía no tienes campañas" text="Cuando se habilite la contratación de publicidad para vendedores, podrás consultar aquí tus campañas." /> : (
                <div className="vendor-data-list">
                  {campaigns.map((campaign) => (
                    <article key={campaign.id} className="vendor-product-row">
                      <div><strong>{campaign.name || campaign.product_title || "Campaña"}</strong><p>{campaign.placement_code} · {money((campaign.budget_cents || 0) / 100)}</p><small>Creada el {date(campaign.created_at)}</small></div>
                      <div><Status value={campaign.status} /><small>{campaign.payment_status}</small></div>
                    </article>
                  ))}
                </div>
              )}
              <Notice>Desde este panel puedes consultar las campañas existentes. La creación y el pago de anuncios requieren completar primero el flujo de contratación y las políticas de creatividades.</Notice>
            </section>
          )}

          {activeSection === "ventas" && (
            <section className="vendor-section-card">
              <Empty title="Gestión de pedidos todavía no conectada" text="La base de datos actual no dispone de una tabla de pedidos y pagos de vendedores. Por eso no mostramos ventas, ingresos ni pedidos ficticios." />
            </section>
          )}

          {activeSection === "subastas" && (
            <section className="vendor-section-card">
              <Empty title="Subastas de productos no disponibles" text="Las tablas actuales de pujas corresponden a publicidad. No las utilizaremos como si fueran subastas de productos." />
            </section>
          )}

          {activeSection === "videos" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading"><h3>Vídeos asociados a productos</h3><p>Vídeos registrados en las fichas de tu catálogo.</p></div>
              {products.filter((p) => p.video_urls?.length).length === 0 ? (
                <Empty title="No hay vídeos asociados" text="Los productos de tu catálogo todavía no contienen vídeos registrados." />
              ) : products.filter((p) => p.video_urls?.length).map((product) => (
                <article className="vendor-product-row" key={product.id}>
                  <strong>{product.title}</strong>
                  <div>{product.video_urls.map((url, index) => <p key={`${product.id}-${index}`}><a href={url} target="_blank" rel="noreferrer">Abrir vídeo {index + 1}</a></p>)}</div>
                </article>
              ))}
              <Notice>La contratación de edición y los paquetes de vídeos promocionales todavía no están conectados al sistema de pagos.</Notice>
            </section>
          )}

          {activeSection === "configuracion" && (
            <section className="vendor-section-card">
              <div className="vendor-card-heading"><h3>Cuenta y configuración</h3><p>Información básica de tu cuenta de vendedor.</p></div>
              <div className="vendor-data-list">
                <article className="vendor-product-row"><div><strong>Correo de la cuenta</strong><p>{user?.email || "No disponible"}</p></div></article>
                <article className="vendor-product-row"><div><strong>Nombre de la tienda</strong><p>{vendorProfile.store_name}</p></div></article>
                <article className="vendor-product-row"><div><strong>Estado del perfil</strong><p>{vendorProfile.is_active ? "Activo" : "Inactivo"}</p></div></article>
                <article className="vendor-product-row"><div><strong>Alta registrada</strong><p>{date(vendorProfile.accepted_terms_at)}</p></div></article>
              </div>
              <button className="vendor-shortcut" onClick={async () => { await supabase.auth.signOut(); window.location.href = "/"; }}>Cerrar sesión</button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function ProductList({ products, onDelete, compact = false }) {
  if (!products.length) {
    return <Empty title="Todavía no tienes productos" text="Cuando publiques productos con esta cuenta, aparecerán aquí con su estado de revisión." />;
  }

  return (
    <div className="vendor-data-list">
      {products.map((product) => (
        <article className="vendor-product-row" key={product.id}>
          <div className="vendor-product-image">
            {(product.image_url || product.image_urls?.[0]) ? (
              <img src={product.image_url || product.image_urls[0]} alt="" />
            ) : <Package size={22} />}
          </div>
          <div className="vendor-product-info">
            <strong>{product.title}</strong>
            <p>{product.subcategory || product.category || "Sin categoría"} · {money(product.price)}</p>
            <small><CalendarDays size={12} /> {date(product.created_at)}</small>
          </div>
          <div className="vendor-product-actions">
            <Status value={product.moderation_status || product.status} />
            {!compact && (
              <button title="Eliminar producto" aria-label={`Eliminar ${product.title}`} onClick={() => onDelete(product)}>
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

function Empty({ title, text }) {
  return (
    <div className="vendor-placeholder">
      <Package size={28} />
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
