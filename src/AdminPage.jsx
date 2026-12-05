
import { werboxSpecFields } from "./werboxProductSchema";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";


const carouselInputStyle = {
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  border: "1px solid #DED7CA",
  borderRadius: 7,
  padding: "9px 10px",
  background: "#fff",
  color: "#26383d",
  fontSize: 12,
};

const MENU = [
  ["dashboard", "Dashboard", "GENERAL"],
  ["products", "Moderación de productos", "CONTENIDO"],
  ["companyProducts", "Productos de Werbox", "CONTENIDO"],
  ["sellers", "Gestión de vendedores", "USUARIOS"],
  ["buyers", "Gestión de compradores", "USUARIOS"],
  ["orders", "Pedidos y finanzas", "OPERACIONES"],
  ["auctions", "Subastas PRO", "MONETIZACIÓN"],
  ["carousel", "Carrusel superior", "MONETIZACIÓN"],
  ["freeads", "Publicidad FREE", "MONETIZACIÓN"],
  ["ranking", "Ranking y podio", "MONETIZACIÓN"],
  ["rewards", "Werbox Rewards", "MONETIZACIÓN"],
  ["claims", "Reclamaciones", "SEGURIDAD"],
  ["security", "Fraude y seguridad", "SEGURIDAD"],
  ["settings", "Configuración", "SISTEMA"],
  ["admins", "Roles y permisos", "SISTEMA"],
  ["legal", "Cumplimiento legal", "SISTEMA"],
];

const money = value =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(Number(value || 0));

const date = value =>
  value
    ? new Intl.DateTimeFormat("es-ES", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "—";

const labelStatus = value => ({
  pending_review: "Pendiente de revisión",
  needs_changes: "Cambios solicitados",
  approved: "Aprobado",
  active: "Publicado",
  rejected: "Rechazado",
}[value] || value || "Sin estado");

export default function AdminPage() {
  const [access, setAccess] = useState("Comprobando acceso...");
  const [email, setEmail] = useState("");
  const [section, setSection] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("pending");
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [customerCategory, setCustomerCategory] = useState("");
  const [customerSubcategory, setCustomerSubcategory] = useState("");
  const [selectedDocuments, setSelectedDocuments] = useState([]);

  // Gestión de vendedores y compradores.
  const [userRows, setUserRows] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [usersSearch, setUsersSearch] = useState("");
  const [userSavingId, setUserSavingId] = useState("");

  // Gestión de pedidos y finanzas.
  const [orderRows, setOrderRows] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersFilter, setOrdersFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [nextOrderStatus, setNextOrderStatus] = useState("");

  // Editor del carrusel principal.
  const [carouselItems, setCarouselItems] = useState([]);
  const [carouselLoading, setCarouselLoading] = useState(false);
  const [carouselSaving, setCarouselSaving] = useState(false);
  const [carouselError, setCarouselError] = useState("");
  const [carouselNotice, setCarouselNotice] = useState("");
  const [carouselTitle, setCarouselTitle] = useState("");
  const [carouselDestination, setCarouselDestination] = useState("#explorar");
  const [carouselFile, setCarouselFile] = useState(null);
  const [draggedCarouselId, setDraggedCarouselId] = useState(null);


  // Gestión independiente del catálogo propio de Werbox.
  const [companyCategories, setCompanyCategories] = useState([]);
  const [companyFormOpen, setCompanyFormOpen] = useState(false);
  const [companyEditing, setCompanyEditing] = useState(null);
  const [companySaving, setCompanySaving] = useState(false);
  const [companyImageFiles, setCompanyImageFiles] = useState([]);
  const [companyDocumentFiles, setCompanyDocumentFiles] = useState([]);
  const [companyImagePreviews, setCompanyImagePreviews] = useState([]);

  useEffect(() => {
    const previews = companyImageFiles.map(file => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setCompanyImagePreviews(previews);

    return () => {
      previews.forEach(preview => URL.revokeObjectURL(preview.url));
    };
  }, [companyImageFiles]);

  const [companyExistingImages, setCompanyExistingImages] = useState([]);
  const [companyExistingDocuments, setCompanyExistingDocuments] = useState([]);
  const [companySearch, setCompanySearch] = useState("");
  const [companyForm, setCompanyForm] = useState({
    title: "",
    brand: "",
    manufacturer: "",
    country_of_origin: "",
    shipping_lead_time: "",
    category: "",
    subcategory: "",
    price: "",
    stock: "1",
    city: "",
    description: "",
    weight_kg: "",
    package_length_cm: "",
    package_width_cm: "",
    package_height_cm: "",
  });

  const [companySpecifications, setCompanySpecifications] = useState({});
  const [companyLegalityAccepted, setCompanyLegalityAccepted] = useState(false);
  const [companyStep, setCompanyStep] = useState(1);

  const isCompanyBook =
    companyForm.category === "Ocio y coleccionismo" &&
    companyForm.subcategory === "Libros";

  const visibleCompanyFields = isCompanyBook
    ? werboxSpecFields.filter((field) =>
        field.category === "Ocio y coleccionismo" &&
        field.whenSubcategory === "Libros"
      )
    : werboxSpecFields.filter((field) =>
        field.category === companyForm.category &&
        (!field.whenKey ||
          companySpecifications[field.whenKey] === field.whenValue) &&
        (!field.whenSubcategory ||
          companyForm.subcategory === field.whenSubcategory)
      );

  const authorized = access === "Autorizado";

  useEffect(() => {
    if (authorized && section === "carousel") {
      loadCarouselItems();
    }
  }, [authorized, section]);

  async function loadCarouselItems() {
    if (!supabase) return;

    setCarouselLoading(true);
    setCarouselError("");

    try {
      const { data, error } = await supabase
        .from("home_carousel_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) throw error;
      setCarouselItems(data || []);
    } catch (err) {
      setCarouselError(err.message || "No se pudieron cargar las imágenes.");
    } finally {
      setCarouselLoading(false);
    }
  }

  async function uploadCarouselImage(file) {
    if (!file) throw new Error("Selecciona una imagen.");
    if (!file.type.startsWith("image/")) {
      throw new Error("El archivo debe ser una imagen.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("La imagen no puede superar los 5 MB.");
    }

    const safeName = file.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "-");

    const path = `home-carousel/${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(path);

    return { path, url: data.publicUrl };
  }

  async function addCarouselItem(event) {
    event.preventDefault();
    if (!carouselFile || !supabase) {
      setCarouselError("Selecciona una imagen antes de continuar.");
      return;
    }

    setCarouselSaving(true);
    setCarouselError("");
    setCarouselNotice("");

    let uploadedPath = null;

    try {
      const uploaded = await uploadCarouselImage(carouselFile);
      uploadedPath = uploaded.path;

      const { data, error } = await supabase
        .from("home_carousel_items")
        .insert({
          title: carouselTitle.trim(),
          image_url: uploaded.url,
          storage_path: uploaded.path,
          destination_url: carouselDestination.trim() || "#",
          sort_order: carouselItems.length,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      setCarouselItems(items => [...items, data]);
      setCarouselTitle("");
      setCarouselDestination("#explorar");
      setCarouselFile(null);
      event.target.reset();
      setCarouselNotice("Imagen añadida correctamente.");
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage.from("product-images").remove([uploadedPath]);
      }
      setCarouselError(err.message || "No se pudo añadir la imagen.");
    } finally {
      setCarouselSaving(false);
    }
  }

  async function saveCarouselField(id, changes) {
    setCarouselError("");
    setCarouselNotice("");

    try {
      const { error } = await supabase
        .from("home_carousel_items")
        .update({ ...changes, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;

      setCarouselItems(items =>
        items.map(item => item.id === id ? { ...item, ...changes } : item)
      );
      setCarouselNotice("Cambios guardados.");
    } catch (err) {
      setCarouselError(err.message || "No se pudieron guardar los cambios.");
      loadCarouselItems();
    }
  }

  async function replaceCarouselImage(item, file) {
    if (!file) return;

    setCarouselSaving(true);
    setCarouselError("");
    setCarouselNotice("");

    let uploadedPath = null;

    try {
      const uploaded = await uploadCarouselImage(file);
      uploadedPath = uploaded.path;

      const { error } = await supabase
        .from("home_carousel_items")
        .update({
          image_url: uploaded.url,
          storage_path: uploaded.path,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      if (item.storage_path) {
        await supabase.storage
          .from("product-images")
          .remove([item.storage_path]);
      }

      setCarouselItems(items =>
        items.map(current =>
          current.id === item.id
            ? { ...current, image_url: uploaded.url, storage_path: uploaded.path }
            : current
        )
      );
      setCarouselNotice("Imagen sustituida correctamente.");
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage.from("product-images").remove([uploadedPath]);
      }
      setCarouselError(err.message || "No se pudo sustituir la imagen.");
    } finally {
      setCarouselSaving(false);
    }
  }

  async function deleteCarouselItem(item) {
    if (!window.confirm("¿Seguro que quieres eliminar esta imagen del carrusel?")) {
      return;
    }

    setCarouselSaving(true);
    setCarouselError("");
    setCarouselNotice("");

    try {
      const { error } = await supabase
        .from("home_carousel_items")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      if (item.storage_path) {
        await supabase.storage
          .from("product-images")
          .remove([item.storage_path]);
      }

      const remaining = carouselItems.filter(current => current.id !== item.id);
      setCarouselItems(remaining);

      await Promise.all(
        remaining.map((current, index) =>
          supabase
            .from("home_carousel_items")
            .update({ sort_order: index })
            .eq("id", current.id)
        )
      );

      setCarouselNotice("Imagen eliminada.");
    } catch (err) {
      setCarouselError(err.message || "No se pudo eliminar la imagen.");
      loadCarouselItems();
    } finally {
      setCarouselSaving(false);
    }
  }

  async function moveCarouselItem(targetId) {
    if (!draggedCarouselId || draggedCarouselId === targetId) return;

    const reordered = [...carouselItems];
    const from = reordered.findIndex(item => item.id === draggedCarouselId);
    const to = reordered.findIndex(item => item.id === targetId);

    if (from < 0 || to < 0) return;

    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);

    setDraggedCarouselId(null);
    setCarouselItems(reordered);
    setCarouselSaving(true);
    setCarouselError("");
    setCarouselNotice("");

    try {
      const results = await Promise.all(
        reordered.map((item, index) =>
          supabase
            .from("home_carousel_items")
            .update({ sort_order: index })
            .eq("id", item.id)
        )
      );

      const failed = results.find(result => result.error);
      if (failed) throw failed.error;

      setCarouselNotice("Orden del carrusel actualizado.");
    } catch (err) {
      setCarouselError(err.message || "No se pudo guardar el nuevo orden.");
      loadCarouselItems();
    } finally {
      setCarouselSaving(false);
    }
  }


  useEffect(() => {
    if (!selected) {
      setCustomerCategory("");
      setCustomerSubcategory("");
      return;
    }

    setCustomerCategory(selected.category || "");
    setCustomerSubcategory(selected.subcategory || "");
  }, [selected]);

  useEffect(() => {
    let cancelled = false;

    async function loadSelectedDocuments() {
      setSelectedDocuments([]);
      if (!selected?.id || !supabase) return;

      const { data, error } = await supabase
        .from("product_documents")
        .select("*")
        .eq("product_id", selected.id)
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        setNotice("No se pudieron cargar los documentos: " + error.message);
        return;
      }

      const documents = await Promise.all(
        (data || []).map(async document => {
          const { data: signed, error: signedError } = await supabase
            .storage
            .from("product-documents")
            .createSignedUrl(document.storage_path, 3600);

          return {
            ...document,
            signedUrl: signedError ? "" : signed?.signedUrl || "",
            linkError: signedError?.message || "",
          };
        })
      );

      if (!cancelled) setSelectedDocuments(documents);
    }

    loadSelectedDocuments();

    return () => {
      cancelled = true;
    };
  }, [selected]);


  const loadData = useCallback(async () => {
    if (!supabase) return;

    setLoading(true);
    setError("");

    const [productResult, reviewResult] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("product_moderation_reviews")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (productResult.error) {
      setError("Error cargando productos: " + productResult.error.message);
    } else {
      setProducts(productResult.data || []);
    }

    if (reviewResult.error) {
      setError(current =>
        current
          ? current + " | Error cargando revisiones: " + reviewResult.error.message
          : "Error cargando revisiones: " + reviewResult.error.message
      );
    } else {
      setReviews(reviewResult.data || []);
    }

    setLoading(false);
  }, []);

  const loadUsers = useCallback(async (targetSection = section) => {
    if (!supabase || !["sellers", "buyers"].includes(targetSection)) return;

    setUsersLoading(true);
    setUsersError("");

    try {
      const action = targetSection === "sellers"
        ? "list_sellers"
        : "list_buyers";

      const { data, error } = await supabase.functions.invoke(
        "admin-user-management",
        { body: { action } }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const rows = data?.users || data?.sellers || data?.buyers || [];
      setUserRows(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setUsersError(
        err?.message || "No se pudieron cargar las cuentas de usuario."
      );
      setUserRows([]);
    } finally {
      setUsersLoading(false);
    }
  }, [section]);

  async function changeSellerStatus(userId, isActive) {
    if (!supabase || !userId) return;

    setUserSavingId(userId);
    setUsersError("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-user-management",
        {
          body: {
            action: "set_seller_active",
            user_id: userId,
            is_active: isActive,
          },
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      await loadUsers("sellers");
    } catch (err) {
      setUsersError(
        err?.message || "No se pudo actualizar el estado del vendedor."
      );
    } finally {
      setUserSavingId("");
    }
  }

  const loadOrders = useCallback(async () => {
    if (!supabase) return;

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-orders-management",
        { body: { action: "list_orders" } }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const rows = data?.orders || data?.data || [];
      setOrderRows(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setOrdersError(
        err?.message || "No se pudieron cargar los pedidos."
      );
      setOrderRows([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadOrderDetail = useCallback(async (orderId) => {
    if (!supabase || !orderId) return;

    setOrderDetailLoading(true);
    setOrdersError("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-orders-management",
        { body: { action: "get_order", order_id: orderId } }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const detail = data?.order || data?.data || data;
      setSelectedOrder(detail);
      setNextOrderStatus(detail?.status || "");
    } catch (err) {
      setOrdersError(
        err?.message || "No se pudo cargar el detalle del pedido."
      );
    } finally {
      setOrderDetailLoading(false);
    }
  }, []);

  async function updateOrderStatus() {
    const orderId = selectedOrder?.id;
    if (!orderId || !nextOrderStatus) return;

    setOrderSaving(true);
    setOrdersError("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-orders-management",
        {
          body: {
            action: "update_status",
            order_id: orderId,
            status: nextOrderStatus,
          },
        }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      await loadOrders();
      await loadOrderDetail(orderId);
    } catch (err) {
      setOrdersError(
        err?.message || "No se pudo actualizar el estado del pedido."
      );
    } finally {
      setOrderSaving(false);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function checkAccess() {
      if (!supabase) {
        if (mounted) setAccess("Supabase no está configurado.");
        return;
      }

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session?.user) {
        window.location.replace("/");
        return;
      }

      const user = sessionData.session.user;

      const { data: role, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!mounted) return;

      if (roleError || role?.role !== "admin") {
        setAccess("Acceso denegado. No tienes permisos de administrador.");
        return;
      }

      setEmail(user.email || "");
      setAccess("Autorizado");
    }

    checkAccess().catch(() => {
      if (mounted) setAccess("No se pudo verificar el acceso.");
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!authorized) return;

    loadData();

    const refreshDashboard = () => {
      if (document.visibilityState === "visible") {
        loadData();
      }
    };

    const intervalId = window.setInterval(
      refreshDashboard,
      30000
    );

    window.addEventListener("focus", refreshDashboard);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshDashboard);
    };
  }, [authorized, loadData]);

  useEffect(() => {
    if (authorized && (section === "sellers" || section === "buyers")) {
      setUsersSearch("");
      loadUsers(section);
    }
  }, [authorized, section, loadUsers]);

  useEffect(() => {
    if (authorized && section === "orders") {
      setOrdersSearch("");
      setOrdersFilter("all");
      setSelectedOrder(null);
      loadOrders();
    }
  }, [authorized, section, loadOrders]);

  async function logout() {
    if (!supabase) {
      window.location.replace("/");
      return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      setNotice("No se pudo cerrar la sesión: " + error.message);
      return;
    }

    window.location.replace("/");
  }

  const customerProducts = useMemo(
    () => products.filter(p => p.listing_source !== "werbox"),
    [products]
  );

  const companyProducts = useMemo(
    () => products.filter(product => product.listing_source === "werbox"),
    [products]
  );

  const visibleCompanyProducts = useMemo(() => {
    const query = companySearch.trim().toLowerCase();
    if (!query) return companyProducts;

    return companyProducts.filter(product =>
      [
        product.title,
        product.category,
        product.subcategory,
        product.brand,
        product.city,
      ].some(value => String(value || "").toLowerCase().includes(query))
    );
  }, [companyProducts, companySearch]);

  const counts = useMemo(() => ({
    total: customerProducts.length,
    totalAll: products.length,
    companyTotal: companyProducts.length,

    companyPublished: companyProducts.filter(
      p => p.status === "active"
    ).length,

    pending: customerProducts.filter(
      p => p.moderation_status === "pending_review"
    ).length,

    changes: customerProducts.filter(
      p => p.moderation_status === "needs_changes"
    ).length,

    published: customerProducts.filter(
      p =>
        p.status === "active" &&
        p.moderation_status === "approved"
    ).length,

    rejected: customerProducts.filter(
      p =>
        p.status === "rejected" ||
        p.moderation_status === "rejected"
    ).length,
  }), [customerProducts, companyProducts, products]);

  const recentProducts = useMemo(
    () => products.slice(0, 8),
    [products]
  );

  const visibleProducts = useMemo(() => {
    return customerProducts.filter(product => {
      const state = product.moderation_status || product.status;

      let matchesFilter = true;

      if (filter === "pending") {
        matchesFilter = state === "pending_review";
      }

      if (filter === "changes") {
        matchesFilter = state === "needs_changes";
      }

      if (filter === "published") {
        matchesFilter =
          product.status === "active" &&
          state === "approved";
      }

      if (filter === "rejected") {
        matchesFilter =
          state === "rejected" ||
          product.status === "rejected";
      }

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        [
          product.title,
          product.category,
          product.city,
          product.brand,
          product.description,
        ].some(value =>
          String(value || "").toLowerCase().includes(query)
        );

      return matchesFilter && matchesSearch;
    });
  }, [customerProducts, filter, search]);

  useEffect(() => {
    if (!authorized || !supabase) return;

    let mounted = true;

    async function loadCompanyCategories() {
      const { data, error } = await supabase
        .from("product_categories")
        .select("id,name,subcategories")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (!mounted) return;

      if (error) {
        setError("No se pudieron cargar las categorías: " + error.message);
        return;
      }

      setCompanyCategories(data || []);
    }

    loadCompanyCategories();

    return () => {
      mounted = false;
    };
  }, [authorized]);

  function resetCompanyForm() {
    setCompanyEditing(null);
    setCompanyImageFiles([]);
    setCompanyExistingImages([]);
    setCompanyDocumentFiles({});
    setCompanyExistingDocuments([]);
    setCompanySpecifications({});
    setCompanyLegalityAccepted(false);
    setCompanyStep(1);
    setCompanyForm({
      title: "",
      brand: "",
      manufacturer: "",
      country_of_origin: "",
      shipping_lead_time: "",
      category: "",
      subcategory: "",
      price: "",
      stock: "1",
      city: "",
      description: "",
      weight_kg: "",
      package_length_cm: "",
      package_width_cm: "",
      package_height_cm: "",
    });
  }

  async function editCompanyProduct(product) {
    setCompanyEditing(product.id);
    setCompanyExistingImages(
      product.image_urls?.length
        ? product.image_urls
        : product.image_url
          ? [product.image_url]
          : []
    );
    setCompanyImageFiles([]);
    setCompanyDocumentFiles({});
    setCompanySpecifications(product.specifications || {});
    setCompanyLegalityAccepted(Boolean(product.legality_declaration));
    setCompanyStep(1);

    setCompanyForm({
      title: product.title || "",
      brand: product.brand || "",
      manufacturer: product.manufacturer || "",
      country_of_origin: product.country_of_origin || "",
      shipping_lead_time: String(product.shipping_lead_time ?? ""),
      category: product.category || "",
      subcategory: product.subcategory || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 1),
      city: product.city || "",
      description: product.description || "",
      weight_kg: product.weight_kg ?? "",
      package_length_cm: product.package_length_cm ?? "",
      package_width_cm: product.package_width_cm ?? "",
      package_height_cm: product.package_height_cm ?? "",
    });

    setCompanyExistingDocuments([]);

    if (supabase) {
      const { data, error } = await supabase
        .from("product_documents")
        .select("*")
        .eq("product_id", product.id)
        .order("created_at", { ascending: false });

      if (error) {
        setNotice("No se pudieron cargar los documentos existentes: " + error.message);
      } else {
        setCompanyExistingDocuments(data || []);
      }
    }

    setCompanyFormOpen(true);
    setNotice("");
  }

  async function saveCompanyProduct(event) {
    event.preventDefault();

    if (!supabase || companySaving) return;

    const price = companyForm.price.trim() === ""
      ? null
      : Number(companyForm.price);

    const stock = companyForm.stock.trim() === ""
      ? 1
      : Math.floor(Number(companyForm.stock));

    const shippingLeadTime = companyForm.shipping_lead_time.trim() === ""
      ? null
      : Number(companyForm.shipping_lead_time);

    if (price !== null && (!Number.isFinite(price) || price <= 0)) {
      setNotice("Si introduces un precio, debe ser mayor que cero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 1) {
      setNotice("Si introduces stock, debe ser un número entero de al menos 1.");
      return;
    }

    if (
      shippingLeadTime !== null &&
      (!Number.isInteger(shippingLeadTime) || shippingLeadTime < 1)
    ) {
      setNotice("Si introduces un plazo de envío, debe ser un número válido de días.");
      return;
    }

    const dimensionFields = [
      ["peso", "weight_kg"],
      ["largo", "package_length_cm"],
      ["ancho", "package_width_cm"],
      ["alto", "package_height_cm"],
    ];

    for (const [label, field] of dimensionFields) {
      const value = companyForm[field];
      if (value !== "" && (!Number.isFinite(Number(value)) || Number(value) <= 0)) {
        setNotice("Comprueba el valor del campo " + label + ".");
        return;
      }
    }

    const invalidDocument = Object.entries(companyDocumentFiles).find(([, file]) =>
      file && (
        !["application/pdf", "image/jpeg", "image/png"].includes(file.type) ||
        file.size > 10 * 1024 * 1024
      )
    );

    if (invalidDocument) {
      setNotice("Los documentos deben ser PDF, JPG o PNG y no superar 10 MB.");
      return;
    }

    const totalImages = companyExistingImages.length + companyImageFiles.length;

    if (totalImages > 8) {
      setNotice("Puedes añadir un máximo de 8 fotografías.");
      return;
    }

    setCompanySaving(true);
    setNotice("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData?.user) {
        throw new Error(authError?.message || "No se ha encontrado la sesión del administrador.");
      }

      const productId = companyEditing || crypto.randomUUID();
      const uploadedUrls = [];

      for (const file of companyImageFiles) {
        const extensions = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        };

        const extension = extensions[file.type];

        if (!extension || file.size > 5 * 1024 * 1024) {
          throw new Error("Cada imagen debe ser JPEG, PNG o WebP y pesar como máximo 5 MB.");
        }

        const imagePath =
          `${authData.user.id}/werbox/${productId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(imagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error("Error subiendo una fotografía: " + uploadError.message);
        }

        const { data: publicImage } = supabase.storage
          .from("product-images")
          .getPublicUrl(imagePath);

        if (!publicImage?.publicUrl) {
          throw new Error("No se pudo obtener la dirección de una fotografía.");
        }

        uploadedUrls.push(publicImage.publicUrl);
      }

      const allImages = [...companyExistingImages, ...uploadedUrls];

      const productData = {
        title: companyForm.title.trim(),
        description: companyForm.description.trim(),
        price,
        category: companyForm.category || null,
        subcategory: companyForm.subcategory || null,
        city: companyForm.city.trim(),
        condition: "Nuevo",
        brand: companyForm.brand.trim(),
        manufacturer: companyForm.manufacturer.trim(),
        country_of_origin: companyForm.country_of_origin.trim(),
        shipping_lead_time: shippingLeadTime,
        legality_declaration: Boolean(companyLegalityAccepted),
        legality_accepted_at: companyLegalityAccepted
          ? new Date().toISOString()
          : null,
        stock,
        weight_kg: companyForm.weight_kg === "" ? null : Number(companyForm.weight_kg),
        package_length_cm: companyForm.package_length_cm === "" ? null : Number(companyForm.package_length_cm),
        package_width_cm: companyForm.package_width_cm === "" ? null : Number(companyForm.package_width_cm),
        package_height_cm: companyForm.package_height_cm === "" ? null : Number(companyForm.package_height_cm),
        specifications: companySpecifications,
        image_url: allImages[0] || null,
        image_urls: allImages,
        listing_source: "werbox",
        status: "active",
        moderation_status: "approved",
        moderation_feedback: null,
        moderation_reviewed_at: new Date().toISOString(),
        published_at: new Date().toISOString(),
      };

      let result;

      if (companyEditing) {
        result = await supabase
          .from("products")
          .update(productData)
          .eq("id", productId)
          .eq("listing_source", "werbox");
      } else {
        result = await supabase
          .from("products")
          .insert({
            ...productData,
            id: productId,
            seller_id: authData.user.id,
          });
      }

      if (result.error) {
        throw new Error(result.error.message);
      }

      const uploadedDocuments = [];

      for (const [documentType, file] of Object.entries(companyDocumentFiles)) {
        if (!file) continue;

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath =
          `${authData.user.id}/${productId}/${crypto.randomUUID()}-${safeName}`;

        const { error: documentUploadError } = await supabase.storage
          .from("product-documents")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (documentUploadError) {
          throw new Error("El producto se ha guardado, pero no se pudo subir el documento " + file.name + ": " + documentUploadError.message);
        }

        uploadedDocuments.push({
          product_id: productId,
          seller_id: authData.user.id,
          document_type: documentType,
          file_name: file.name,
          storage_path: storagePath,
          mime_type: file.type,
          size_bytes: file.size,
          review_status: "pending",
        });
      }

      if (uploadedDocuments.length) {
        const { error: documentRowsError } = await supabase
          .from("product_documents")
          .insert(uploadedDocuments);

        if (documentRowsError) {
          throw new Error("El producto se ha guardado, pero no se pudieron registrar los documentos: " + documentRowsError.message);
        }
      }

      await loadData();
      resetCompanyForm();
      setCompanyFormOpen(false);
      setNotice(companyEditing
        ? "Producto de Werbox actualizado y publicado."
        : "Producto de Werbox creado y publicado.");
    } catch (err) {
      setNotice(err?.message || "No se pudo guardar el producto.");
    } finally {
      setCompanySaving(false);
    }
  }

  async function deleteCompanyProduct(product) {
    if (!supabase || !product?.id) return;

    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar "${product.title}" del catálogo de Werbox?`
    );

    if (!confirmed) return;

    setCompanySaving(true);
    setNotice("");

    try {
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id)
        .eq("listing_source", "werbox");

      if (deleteError) throw deleteError;

      await loadData();

      if (companyEditing === product.id) {
        resetCompanyForm();
        setCompanyFormOpen(false);
      }

      setNotice("Producto eliminado del catálogo de Werbox.");
    } catch (err) {
      setNotice("No se pudo eliminar el producto: " + (err?.message || "Error desconocido."));
    } finally {
      setCompanySaving(false);
    }
  }

  async function reanalyze(product) {
    if (!product?.id) return;

    setSaving(true);
    setNotice("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "review-product",
        {
          body: {
            product_id: product.id,
            force: true,
          },
        }
      );

      if (error || !data?.success) {
        setNotice(
          data?.error ||
          error?.message ||
          "No se pudo completar el análisis automático."
        );
        return;
      }

      const updated = {
        ai_review_status: data.ai_review_status,
        ai_review_checks: data.checks || {},
        ai_review_summary: data.summary || "",
        ai_reviewed_at: new Date().toISOString(),
      };

      setSelected(current =>
        current?.id === product.id ? { ...current, ...updated } : current
      );

      setProducts(current =>
        current.map(item =>
          item.id === product.id ? { ...item, ...updated } : item
        )
      );

      setNotice("Análisis automático actualizado. La decisión final sigue siendo tuya.");
    } catch (error) {
      setNotice(error?.message || "Error al repetir el análisis automático.");
    } finally {
      setSaving(false);
    }
  }

  async function moderate(product, decision) {
    if (!product?.id) return;

    if (decision !== "approved" && !feedback.trim()) {
      setNotice("Debes indicar el motivo de esta decisión.");
      return;
    }

    setSaving(true);
    setNotice("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-product-decision",
        {
          body: {
            product_id: product.id,
            decision,
            note: decision === "approved" ? "" : feedback.trim(),
          },
        }
      );

      if (error || !data?.success) {
        setNotice(
          data?.error ||
          error?.message ||
          "No se pudo guardar la decisión. Comprueba que la función esté desplegada."
        );
        setSaving(false);
        return;
      }

      await loadData();

      setSelected(null);
      setFeedback("");

      setNotice(
        data.message +
        (data.email_warning ? " " + data.email_warning : "")
      );
    } catch (error) {
      setNotice(
        error?.message || "Se produjo un error al revisar el anuncio."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveCustomerClassification() {
    if (!selected?.id || !customerCategory) {
      setNotice("Selecciona una categoría antes de guardar.");
      return;
    }

    setSaving(true);
    setNotice("");

    const updatedClassification = {
      category: customerCategory,
      subcategory: customerSubcategory || null,
    };

    try {
      const { error } = await supabase
        .from("products")
        .update(updatedClassification)
        .eq("id", selected.id);

      if (error) throw error;

      setSelected(current =>
        current
          ? { ...current, ...updatedClassification }
          : current
      );

      await loadData();

      setNotice("Clasificación del producto actualizada correctamente.");
    } catch (err) {
      setNotice(
        "No se pudo guardar la clasificación: " +
        (err?.message || "Error desconocido.")
      );
    } finally {
      setSaving(false);
    }
  }

  if (!authorized) {
    return (
      <main style={styles.authPage}>
        <div style={styles.authCard}>
          <Brand />
          <h1>Panel de administración</h1>
          <p>{access}</p>

          {access.startsWith("Acceso denegado") && (
            <button
              style={styles.primary}
              onClick={() => window.location.replace("/")}
            >
              Volver a Werbox
            </button>
          )}
        </div>
      </main>
    );
  }

  const currentTitle =
    MENU.find(item => item[0] === section)?.[1] || "Dashboard";

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <Brand />

        <div style={styles.account}>
          <div style={styles.avatar}>
            {(email[0] || "A").toUpperCase()}
          </div>

          <div>
            <strong>Administrador</strong>
            <small>{email}</small>
          </div>
        </div>

        <nav style={styles.navigation}>
          {[
            "GENERAL",
            "CONTENIDO",
            "USUARIOS",
            "OPERACIONES",
            "MONETIZACIÓN",
            "SEGURIDAD",
            "SISTEMA",
          ].map(group => (
            <div key={group}>
              <div style={styles.groupTitle}>{group}</div>

              {MENU.filter(item => item[2] === group).map(item => (
                <button
                  key={item[0]}
                  onClick={() => {
                    setSection(item[0]);
                    setNotice("");
                  }}
                  style={{
                    ...styles.navButton,
                    ...(section === item[0]
                      ? styles.navActive
                      : {}),
                  }}
                >
                  {item[1]}

                  {item[0] === "products" && counts.pending > 0 && (
                    <span style={styles.counter}>
                      {counts.pending}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <button style={styles.logout} onClick={logout}>
          Cerrar sesión
        </button>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img
                src="/werbox-logo.jpg"
                alt="Werbox"
                style={{
                  width: 150,
                  maxHeight: 65,
                  objectFit: "contain",
                  display: "block",
                }}
              />
              <span style={styles.eyebrow}>ADMINISTRACIÓN</span>
            </div>
            <h1>{currentTitle}</h1>
          </div>

          <span style={styles.secure}>● Sesión autorizada</span>
        </header>

        {notice && (
          <div style={styles.notice} role="status">
            {notice}
          </div>
        )}

        {error && (
          <div style={styles.error} role="alert">
            {error}
          </div>
        )}

        {section === "dashboard" && (
          <>
            <div style={styles.sectionIntro}>
              <div>
                <h2>Resumen general</h2>
                <p>Estado actual de la actividad de Werbox.</p>
              </div>

              <button
                style={styles.secondary}
                onClick={loadData}
                disabled={loading}
              >
                {loading ? "Actualizando..." : "Actualizar"}
              </button>
            </div>

            <div style={styles.stats}>
              <Stat
                title="Productos registrados"
                value={counts.totalAll}
                description="Clientes y Werbox"
              />

              <Stat
                title="Pendientes de revisión"
                value={counts.pending}
                description="Esperando aprobación"
                accent
              />

              <Stat
                title="Publicados de clientes"
                value={counts.published}
                description="Aprobados y activos"
              />

              <Stat
                title="Cambios solicitados"
                value={counts.changes}
                description="Pendientes del vendedor"
              />

              <Stat
                title="Productos de Werbox"
                value={counts.companyTotal}
                description="Catálogo propio"
              />

              <Stat
                title="Werbox publicados"
                value={counts.companyPublished}
                description="Activos en la tienda"
              />
            </div>

            <div style={styles.columns}>
              <section style={styles.panel}>
                <div style={styles.panelHeader}>
                  <div>
                    <h3>Productos pendientes</h3>
                    <p>Anuncios que necesitan revisión.</p>
                  </div>

                  <button
                    style={styles.textButton}
                    onClick={() => {
                      setSection("products");
                      setFilter("pending");
                    }}
                  >
                    Ver todos →
                  </button>
                </div>

                {customerProducts
                  .filter(p => p.moderation_status === "pending_review")
                  .slice(0, 6)
                  .map(product => (
                    <button
                      key={product.id}
                      style={styles.recent}
                      onClick={() => {
                        setSection("products");
                        setFilter("pending");
                        setSelected(product);
                        setFeedback("");
                      }}
                    >
                      <Thumbnail product={product} />

                      <span style={styles.recentText}>
                        <strong>{product.title}</strong>
                        <small>{date(product.created_at)}</small>
                      </span>

                      <b>{money(product.price)}</b>
                    </button>
                  ))}

                {!counts.pending && (
                  <Empty text="No hay productos pendientes." />
                )}
              </section>

              <section style={styles.panel}>
                <h3>Moderación</h3>

                <Progress
                  title="Pendientes"
                  value={counts.pending}
                  total={counts.total}
                />

                <Progress
                  title="Publicados"
                  value={counts.published}
                  total={counts.total}
                  color="#2d9872"
                />

                <Progress
                  title="Cambios solicitados"
                  value={counts.changes}
                  total={counts.total}
                  color="#d69a27"
                />

                <Progress
                  title="Rechazados"
                  value={counts.rejected}
                  total={counts.total}
                  color="#b95d54"
                />

                <p style={styles.hint}>
                  Los indicadores financieros y de usuarios se conectarán
                  cuando estén disponibles sus tablas y operaciones.
                </p>
              </section>
            </div>

            <section style={{ ...styles.panel, marginTop: 18 }}>
              <div style={styles.panelHeader}>
                <div>
                  <h3>Últimos productos incorporados</h3>
                  <p>Productos de clientes y del catálogo propio de Werbox.</p>
                </div>
              </div>

              {recentProducts.map(product => (
                <button
                  key={product.id}
                  type="button"
                  style={styles.recent}
                  onClick={() => {
                    if (product.listing_source === "werbox") {
                      setSection("companyProducts");
                    } else {
                      setSection("products");
                      setFilter(
                        product.moderation_status === "needs_changes"
                          ? "changes"
                          : product.moderation_status === "rejected"
                            ? "rejected"
                            : product.status === "active"
                              ? "published"
                              : "pending"
                      );
                    }
                    setSelected(product);
                    setFeedback("");
                  }}
                >
                  <Thumbnail product={product} />

                  <span style={styles.recentText}>
                    <strong>{product.title}</strong>
                    <small>
                      {product.listing_source === "werbox"
                        ? "Catálogo Werbox"
                        : "Anuncio de cliente"}
                      {" · "}
                      {date(product.created_at)}
                    </small>
                  </span>

                  <span style={styles.pill}>
                    {product.status === "active"
                      ? "Publicado"
                      : labelStatus(
                          product.moderation_status || product.status
                        )}
                  </span>
                </button>
              ))}

              {!recentProducts.length && (
                <Empty text="Todavía no hay productos registrados." />
              )}
            </section>

            <section style={{ ...styles.panel, marginTop: 18 }}>
              <h3>Historial de moderación</h3>

              {reviews.slice(0, 8).map(review => (
                <div
                  key={review.review_id}
                  style={styles.activity}
                >
                  <span style={styles.activityDot} />

                  <div style={styles.recentText}>
                    <strong>{review.product_title}</strong>
                    <small>
                      {date(review.created_at)} · {labelStatus(review.decision)}
                    </small>
                  </div>

                  <span style={styles.pill}>
                    {labelStatus(review.decision)}
                  </span>
                </div>
              ))}

              {!reviews.length && (
                <Empty text="Todavía no hay revisiones registradas." />
              )}
            </section>
          </>
        )}

        {section === "products" && (
          <>
            <div style={styles.sectionIntro}>
              <div>
                <h2>Moderación de productos</h2>
                <p>
                  Ningún producto debe publicarse sin la revisión correspondiente.
                </p>
              </div>

              <button
                style={styles.secondary}
                onClick={loadData}
                disabled={loading}
              >
                {loading ? "Cargando..." : "Actualizar"}
              </button>
            </div>

            <div style={styles.miniStats}>
              <Mini title="Pendientes" value={counts.pending} />
              <Mini title="Cambios solicitados" value={counts.changes} />
              <Mini title="Publicados" value={counts.published} />
              <Mini title="Rechazados" value={counts.rejected} />
            </div>

            <div style={styles.toolbar}>
              <input
                style={styles.search}
                placeholder="Buscar producto, categoría o ciudad..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              <select
                style={styles.select}
                value={filter}
                onChange={event => setFilter(event.target.value)}
              >
                <option value="pending">Pendientes</option>
                <option value="changes">Cambios solicitados</option>
                <option value="published">Publicados</option>
                <option value="rejected">Rechazados</option>
                <option value="all">Todos</option>
              </select>
            </div>

            <div style={styles.productList}>
              {visibleProducts.map(product => (
                <article key={product.id} style={styles.productRow}>
                  <Thumbnail product={product} large />

                  <div style={styles.productInfo}>
                    <div style={styles.productHeading}>
                      <h3>{product.title}</h3>
                      <span style={styles.pill}>
                        {labelStatus(
                          product.moderation_status || product.status
                        )}
                      </span>
                    </div>

                    <p>
                      {product.category || "Sin categoría"} ·{" "}
                      {product.city || "Sin ubicación"} ·{" "}
                      {date(product.created_at)}
                    </p>

                    <small>
                      {product.description || "Sin descripción."}
                    </small>

                    {product.moderation_feedback && (
                      <p style={styles.feedback}>
                        Observación: {product.moderation_feedback}
                      </p>
                    )}
                  </div>

                  <div style={styles.productActions}>
                    <strong>{money(product.price)}</strong>

                    <button
                      style={styles.primary}
                      onClick={() => {
                        setSelected(product);
                        setFeedback(
                          product.moderation_feedback || ""
                        );
                      }}
                    >
                      Revisar
                    </button>
                  </div>
                </article>
              ))}

              {loading && <Empty text="Cargando productos..." />}

              {!loading && !visibleProducts.length && (
                <Empty text="No hay productos en este filtro." />
              )}
            </div>
          </>
        )}

        {section === "companyProducts" && (
          <>
            <div style={styles.sectionIntro}>
              <div>
                <h2>Catálogo propio de Werbox</h2>
                <p>
                  Productos publicados por Werbox, independientes de los anuncios de los clientes.
                </p>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  style={styles.secondary}
                  onClick={loadData}
                  disabled={loading || companySaving}
                >
                  Actualizar
                </button>
                <button
                  style={styles.primary}
                  onClick={() => {
                    resetCompanyForm();
                    setCompanyFormOpen(value => !value);
                    setNotice("");
                  }}
                  disabled={companySaving}
                >
                  {companyFormOpen ? "Cerrar formulario" : "Añadir producto"}
                </button>
              </div>
            </div>

            <div style={styles.miniStats}>
              <Mini title="Productos propios" value={companyProducts.length} />
              <Mini
                title="Publicados"
                value={companyProducts.filter(p => p.status === "active").length}
              />
              <Mini
                title="Unidades en stock"
                value={companyProducts.reduce((sum, p) => sum + Number(p.stock || 0), 0)}
              />
            </div>

            {companyFormOpen && (
              <form
                noValidate
                onSubmit={saveCompanyProduct}
                style={{ ...styles.panel, marginTop: 18 }}
              >
                <div style={styles.panelHeader}>
                  <div>
                    <h3>{companyEditing ? "Editar producto propio" : "Nuevo producto de Werbox"}</h3>
                    <p>Los productos se publicarán directamente en el catálogo.</p>
                  </div>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 13,
                  marginTop: 16,
                }}>
                  <label style={companyFieldStyle}>
                    Título *
                    <input
                      required
                      style={companyInputStyle}
                      value={companyForm.title}
                      onChange={e => setCompanyForm(f => ({ ...f, title: e.target.value }))}
                      maxLength={140}
                      placeholder="Nombre del producto"
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Marca
                    <input
                      style={companyInputStyle}
                      value={companyForm.brand}
                      onChange={e => setCompanyForm(f => ({ ...f, brand: e.target.value }))}
                      placeholder="Marca del producto"
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Fabricante{isCompanyBook ? "" : " *"}
                    <input
                      required={!isCompanyBook}
                      style={companyInputStyle}
                      value={companyForm.manufacturer}
                      onChange={e => setCompanyForm(f => ({ ...f, manufacturer: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    País de origen{isCompanyBook ? "" : " *"}
                    <input
                      required={!isCompanyBook}
                      style={companyInputStyle}
                      value={companyForm.country_of_origin}
                      onChange={e => setCompanyForm(f => ({ ...f, country_of_origin: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Plazo de envío (días){isCompanyBook ? "" : " *"}
                    <input
                      required={!isCompanyBook}
                      type="number"
                      min="1"
                      step="1"
                      style={companyInputStyle}
                      value={companyForm.shipping_lead_time}
                      onChange={e => setCompanyForm(f => ({ ...f, shipping_lead_time: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Categoría *
                    <select
                      required
                      style={companyInputStyle}
                      value={companyForm.category}
                      onChange={e => setCompanyForm(f => ({
                        ...f,
                        category: e.target.value,
                        subcategory: "",
                      }))}
                    >
                      <option value="">Selecciona una categoría</option>
                      {companyCategories.map(category => (
                        <option key={category.id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label style={companyFieldStyle}>
                    Subcategoría
                    <select
                      style={companyInputStyle}
                      value={companyForm.subcategory}
                      onChange={e => setCompanyForm(f => ({ ...f, subcategory: e.target.value }))}
                    >
                      <option value="">Selecciona una subcategoría</option>
                      {(companyCategories.find(c => c.name === companyForm.category)?.subcategories || []).map(subcategory => (
                        <option key={subcategory} value={subcategory}>{subcategory}</option>
                      ))}
                    </select>
                  </label>

                  <label style={companyFieldStyle}>
                    Precio (€) *
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      style={companyInputStyle}
                      value={companyForm.price}
                      onChange={e => setCompanyForm(f => ({ ...f, price: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Unidades disponibles *
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      style={companyInputStyle}
                      value={companyForm.stock}
                      onChange={e => setCompanyForm(f => ({ ...f, stock: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Ciudad *
                    <input
                      required
                      style={companyInputStyle}
                      value={companyForm.city}
                      onChange={e => setCompanyForm(f => ({ ...f, city: e.target.value }))}
                      placeholder="Ciudad"
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Peso (kg)
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      style={companyInputStyle}
                      value={companyForm.weight_kg}
                      onChange={e => setCompanyForm(f => ({ ...f, weight_kg: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Largo del paquete (cm)
                    <input
                      type="number"
                      min="0.01"
                      step="0.1"
                      style={companyInputStyle}
                      value={companyForm.package_length_cm}
                      onChange={e => setCompanyForm(f => ({ ...f, package_length_cm: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Ancho del paquete (cm)
                    <input
                      type="number"
                      min="0.01"
                      step="0.1"
                      style={companyInputStyle}
                      value={companyForm.package_width_cm}
                      onChange={e => setCompanyForm(f => ({ ...f, package_width_cm: e.target.value }))}
                    />
                  </label>

                  <label style={companyFieldStyle}>
                    Alto del paquete (cm)
                    <input
                      type="number"
                      min="0.01"
                      step="0.1"
                      style={companyInputStyle}
                      value={companyForm.package_height_cm}
                      onChange={e => setCompanyForm(f => ({ ...f, package_height_cm: e.target.value }))}
                    />
                  </label>
                </div>

                <div className="new-product-warning" role="note" style={{ marginTop: 14 }}>
                  <strong>Importante: solo productos nuevos</strong>
                  <p>
                    Werbox no permite artículos de segunda mano. Si detectamos
                    que un producto no es nuevo, podremos retirar o cancelar su
                    anuncio y aplicar las medidas previstas en nuestras normas.
                  </p>
                  <p>
                    Al publicar, confirmas que el artículo es nuevo y que la
                    información proporcionada es correcta.
                  </p>
                </div>

                <label style={{ ...companyFieldStyle, marginTop: 14 }}>
                  Descripción *
                  <textarea
                    required
                    rows={5}
                    style={{ ...companyInputStyle, resize: "vertical" }}
                    value={companyForm.description}
                    onChange={e => setCompanyForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe las características del producto..."
                  />
                </label>

                {companyForm.category && (
                  <section style={{
                    marginTop: 18,
                    padding: 15,
                    border: "1px solid #dce5e8",
                    borderRadius: 12,
                    display: "grid",
                    gap: 13,
                  }}>
                    <h4 style={{ margin: 0 }}>Especificaciones de {companyForm.category}</h4>
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: 13,
                    }}>
                      {visibleCompanyFields.map(field => (
                        <label key={field.key} style={companyFieldStyle}>
                          {field.label}{field.required ? " *" : ""}
                          {field.type === "document" ? (
                            <>
                              <input
                                type="file"
                                accept="application/pdf,image/jpeg,image/png"
                                required={
                                  field.required &&
                                  !companyExistingDocuments.some(doc => doc.document_type === field.key)
                                }
                                style={{ ...companyInputStyle, padding: 9 }}
                                onChange={e => {
                                  const file = e.target.files?.[0] || null;
                                  setCompanyDocumentFiles(current => ({
                                    ...current,
                                    [field.key]: file,
                                  }));
                                }}
                              />
                              {companyExistingDocuments.some(doc => doc.document_type === field.key) && (
                                <small>Documento guardado. Puedes seleccionar otro para añadir una nueva versión.</small>
                              )}
                              {companyDocumentFiles[field.key] && (
                                <small>{companyDocumentFiles[field.key].name}</small>
                              )}
                            </>
                          ) : field.type === "select" ? (
                            <select
                              required={field.required}
                              style={companyInputStyle}
                              value={companySpecifications[field.key] || ""}
                              onChange={e => setCompanySpecifications(current => ({
                                ...current,
                                [field.key]: e.target.value,
                              }))}
                            >
                              <option value="">Selecciona una opción</option>
                              {(field.options || []).map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              required={field.required}
                              type={field.type === "number" ? "number" : "text"}
                              min={field.type === "number" ? "0" : undefined}
                              step={field.type === "number" ? "any" : undefined}
                              style={companyInputStyle}
                              value={companySpecifications[field.key] ?? ""}
                              onChange={e => setCompanySpecifications(current => ({
                                ...current,
                                [field.key]: e.target.value,
                              }))}
                            />
                          )}
                        </label>
                      ))}
                    </div>
                  </section>
                )}

                <div style={{ marginTop: 15 }}>
                  <label style={companyFieldStyle}>
                    Fotografías del producto (opcional, máximo 8)

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      style={{ ...companyInputStyle, padding: 9 }}
                      onChange={e => {
                        const selectedFiles = Array.from(e.target.files || []);
                        const validFiles = selectedFiles.filter(file =>
                          ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
                          file.size <= 5 * 1024 * 1024
                        );

                        if (validFiles.length !== selectedFiles.length) {
                          setNotice("Se han omitido imágenes no válidas o superiores a 5 MB.");
                        }

                        setCompanyImageFiles(current => {
                          const remaining = Math.max(
                            0,
                            8 - companyExistingImages.length - current.length
                          );
                          const accepted = validFiles.slice(0, remaining);

                          if (accepted.length < validFiles.length) {
                            setNotice("Solo puedes añadir hasta 8 fotografías en total.");
                          }

                          return [...current, ...accepted];
                        });
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {companyExistingImages.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <small>Fotografías actuales</small>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
                        {companyExistingImages.map((url, index) => (
                          <div key={url + index} style={{ position: "relative" }}>
                            <img
                              src={url}
                              alt=""
                              style={{ width: 82, height: 82, objectFit: "cover", borderRadius: 8, border: "1px solid #dce5e8" }}
                            />
                            <button
                              type="button"
                              onClick={() => setCompanyExistingImages(current => current.filter((_, i) => i !== index))}
                              style={{ position: "absolute", top: 3, right: 3, border: 0, borderRadius: 20, background: "#fff", cursor: "pointer" }}
                              aria-label="Quitar fotografía"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {companyImagePreviews.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <small>Fotografías nuevas</small>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
                        {companyImagePreviews.map((preview, index) => (
                          <div key={`${preview.file.name}-${index}`} style={{ position: "relative" }}>
                            <img
                              src={preview.url}
                              alt={`Vista previa ${index + 1}`}
                              style={{
                                width: 82,
                                height: 82,
                                objectFit: "cover",
                                borderRadius: 8,
                                border: "1px solid #dce5e8",
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setCompanyImageFiles(current =>
                                current.filter((_, i) => i !== index)
                              )}
                              style={{
                                position: "absolute",
                                top: 3,
                                right: 3,
                                border: 0,
                                borderRadius: 20,
                                background: "#fff",
                                cursor: "pointer",
                              }}
                              aria-label={`Quitar fotografía nueva ${index + 1}`}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <p style={styles.hint}>
                        {companyImagePreviews.length} fotografía(s) nueva(s) seleccionada(s).
                      </p>
                    </div>
                  )}
                </div>

                <label style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  marginTop: 18,
                  padding: 13,
                  border: "1px solid #dce5e8",
                  borderRadius: 10,
                  lineHeight: 1.5,
                }}>
                  <input
                    type="checkbox"
                    checked={companyLegalityAccepted}
                    onChange={e => setCompanyLegalityAccepted(e.target.checked)}
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    Declaro que el producto es nuevo, auténtico, cumple la normativa aplicable,
                    dispongo de los derechos y documentos necesarios para comercializarlo y
                    que la información facilitada es veraz. *
                  </span>
                </label>

                <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginTop: 18 }}>
                  <button type="submit" style={styles.approve} disabled={companySaving}>
                    {companySaving ? "Guardando..." : companyEditing ? "Guardar cambios" : "Crear y publicar"}
                  </button>
                  <button
                    type="button"
                    style={styles.secondary}
                    disabled={companySaving}
                    onClick={() => {
                      resetCompanyForm();
                      setCompanyFormOpen(false);
                    }}
                  >
                    Cancelar
                  </button>
                </div>

                <p style={styles.hint}>
                  Estado de publicación: activo. Condición: Nuevo. Estos productos no pasan por la moderación de los anuncios de clientes.
                </p>
              </form>
            )}

            <section style={{ ...styles.panel, marginTop: 18 }}>
              <div style={styles.toolbar}>
                <input
                  style={styles.search}
                  placeholder="Buscar en los productos de Werbox..."
                  value={companySearch}
                  onChange={e => setCompanySearch(e.target.value)}
                />
              </div>

              {visibleCompanyProducts.map(product => (
                <article key={product.id} style={styles.productRow}>
                  <Thumbnail product={product} large />

                  <div style={styles.productInfo}>
                    <div style={styles.productHeading}>
                      <h3>{product.title}</h3>
                      <span style={styles.pill}>
                        {product.status === "active" ? "Publicado" : labelStatus(product.status)}
                      </span>
                    </div>
                    <p>
                      {product.category || "Sin categoría"}
                      {product.subcategory ? " · " + product.subcategory : ""}
                      {" · "}{product.city || "Sin ciudad"}
                    </p>
                    <small>
                      Marca: {product.brand || "No indicada"} · Stock: {product.stock ?? 0}
                    </small>
                  </div>

                  <div style={styles.productActions}>
                    <strong>{money(product.price)}</strong>
                    <button
                      type="button"
                      style={styles.secondary}
                      onClick={() => editCompanyProduct(product)}
                      disabled={companySaving}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      style={styles.danger}
                      onClick={() => deleteCompanyProduct(product)}
                      disabled={companySaving}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}

              {loading && <Empty text="Cargando productos..." />}
              {!loading && !visibleCompanyProducts.length && (
                <Empty text="Todavía no hay productos propios de Werbox." />
              )}
            </section>
          </>
        )}

        {(section === "sellers" || section === "buyers") && (
          <section style={{ ...styles.panel, background: "#FFF9ED", border: "1px solid #E7DDCA" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div>
                <span style={{ color: "#1B5E7B", fontSize: 12, fontWeight: 800, letterSpacing: 1 }}>
                  GESTIÓN DE USUARIOS
                </span>
                <h2 style={{ color: "#173B50", margin: "7px 0 4px" }}>
                  {section === "sellers" ? "Vendedores" : "Compradores"}
                </h2>
                <p style={{ color: "#61717B", margin: 0 }}>
                  {section === "sellers"
                    ? "Consulta las tiendas registradas y administra su estado."
                    : "Consulta las cuentas registradas que no tienen perfil de vendedor."}
                </p>
              </div>

              <button
                type="button"
                style={styles.secondary}
                onClick={() => loadUsers(section)}
                disabled={usersLoading}
              >
                {usersLoading ? "Actualizando..." : "Actualizar"}
              </button>
            </div>

            <div style={{ marginTop: 20, padding: 15, borderRadius: 12, background: "#F1EBDD", color: "#173B50" }}>
              <strong>{section === "sellers"
                ? userRows.length
                : userRows.filter(user => !user.is_vendor).length}</strong>
              <span style={{ marginLeft: 7 }}>
                {section === "sellers" ? "perfiles de vendedor" : "cuentas de comprador"}
              </span>
            </div>

            <input
              type="search"
              value={usersSearch}
              onChange={event => setUsersSearch(event.target.value)}
              placeholder={section === "sellers"
                ? "Buscar por tienda, nombre o correo..."
                : "Buscar por nombre o correo..."}
              style={{
                width: "100%",
                boxSizing: "border-box",
                marginTop: 16,
                padding: "12px 14px",
                borderRadius: 9,
                border: "1px solid #C8D7DF",
                background: "#FFFFFF",
                color: "#173B50",
                fontSize: 14,
              }}
            />

            {usersError && (
              <div style={{
                marginTop: 14,
                padding: 13,
                borderRadius: 9,
                border: "1px solid #D8A6A0",
                background: "#FFF0EC",
                color: "#8B3028",
              }}>
                {usersError}
              </div>
            )}

            {usersLoading && (
              <p style={{ color: "#1B5E7B", marginTop: 18 }}>
                Cargando cuentas...
              </p>
            )}

            {!usersLoading && !usersError && (() => {
              const query = usersSearch.trim().toLowerCase();

              const visibleUsers = userRows.filter(user => {
                if (section === "buyers" && user.is_vendor) return false;

                const searchable = [
                  user.email,
                  user.full_name,
                  user.store_name,
                  user.id,
                ].join(" ").toLowerCase();

                return !query || searchable.includes(query);
              });

              if (!visibleUsers.length) {
                return (
                  <div style={{
                    marginTop: 18,
                    padding: 24,
                    textAlign: "center",
                    border: "1px dashed #C8D7DF",
                    borderRadius: 12,
                    color: "#61717B",
                  }}>
                    {userRows.length
                      ? "No hay resultados para esta búsqueda."
                      : "Todavía no hay cuentas registradas en este apartado."}
                  </div>
                );
              }

              return (
                <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
                  {visibleUsers.map(user => (
                    <article
                      key={user.id || user.user_id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 14,
                        padding: 16,
                        borderRadius: 12,
                        border: "1px solid #E2D9C9",
                        background: "#FFFFFF",
                      }}
                    >
                      <div style={{ minWidth: 0, flex: "1 1 240px" }}>
                        <strong style={{ display: "block", color: "#173B50", fontSize: 15 }}>
                          {section === "sellers"
                            ? (user.store_name || user.full_name || "Tienda sin nombre")
                            : (user.full_name || "Usuario sin nombre")}
                        </strong>

                        <span style={{ display: "block", color: "#536A78", marginTop: 5, overflowWrap: "anywhere" }}>
                          {user.email || "Sin correo"}
                        </span>

                        <small style={{ display: "block", color: "#71818A", marginTop: 7 }}>
                          Registro: {date(user.created_at)}
                        </small>

                        {section === "sellers" && (
                          <small style={{ display: "block", color: "#536A78", marginTop: 5 }}>
                            Plan: {user.plan === "own_store" ? "Tienda propia" : user.plan === "commission" ? "Comisión" : "No indicado"}
                            {" · "}
                            {user.is_active ? "Activo" : "Desactivado"}
                          </small>
                        )}

                        {user.last_sign_in_at && (
                          <small style={{ display: "block", color: "#71818A", marginTop: 5 }}>
                            Último acceso: {date(user.last_sign_in_at)}
                          </small>
                        )}
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap" }}>
                        {user.email_confirmed_at ? (
                          <span style={{
                            padding: "6px 9px",
                            borderRadius: 20,
                            background: "#EAF2F5",
                            color: "#1B5E7B",
                            fontSize: 12,
                            fontWeight: 700,
                          }}>
                            Correo verificado
                          </span>
                        ) : (
                          <span style={{
                            padding: "6px 9px",
                            borderRadius: 20,
                            background: "#F5EBDD",
                            color: "#85612B",
                            fontSize: 12,
                            fontWeight: 700,
                          }}>
                            Correo pendiente
                          </span>
                        )}

                        {section === "sellers" && (
                          <button
                            type="button"
                            style={user.is_active ? styles.danger : styles.secondary}
                            disabled={userSavingId === (user.id || user.user_id)}
                            onClick={() => changeSellerStatus(
                              user.id || user.user_id,
                              !user.is_active
                            )}
                          >
                            {userSavingId === (user.id || user.user_id)
                              ? "Guardando..."
                              : user.is_active ? "Desactivar" : "Activar"}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}
          </section>
        )}

        {section === "orders" && (
          <section style={{
            ...styles.panel,
            background: "#FFF9ED",
            border: "1px solid #E7DDCA",
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 18,
            }}>
              <div>
                <span style={{
                  color: "#1B5E7B",
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1,
                }}>
                  OPERACIONES
                </span>
                <h2 style={{ color: "#173B50", margin: "7px 0 4px" }}>
                  Gestión de pedidos
                </h2>
                <p style={{ color: "#61717B", margin: 0 }}>
                  Consulta pedidos, pagos, compradores, vendedores e historial.
                </p>
              </div>

              <button
                type="button"
                style={styles.secondary}
                onClick={loadOrders}
                disabled={ordersLoading}
              >
                {ordersLoading ? "Actualizando..." : "Actualizar pedidos"}
              </button>
            </div>

            {ordersError && (
              <div style={styles.error} role="alert">
                {ordersError}
              </div>
            )}

            <div style={{
              display: "grid",
              gridTemplateColumns: "minmax(180px, 1fr) minmax(160px, 220px)",
              gap: 10,
              marginBottom: 16,
            }}>
              <input
                value={ordersSearch}
                onChange={event => setOrdersSearch(event.target.value)}
                placeholder="Buscar por número de pedido o identificador..."
                style={companyInputStyle}
              />

              <select
                value={ordersFilter}
                onChange={event => setOrdersFilter(event.target.value)}
                style={companyInputStyle}
              >
                <option value="all">Todos los estados</option>
                <option value="pending_payment">Pendiente de pago</option>
                <option value="paid">Pagado</option>
                <option value="processing">En preparación</option>
                <option value="shipped">Enviado</option>
                <option value="delivered">Entregado</option>
                <option value="cancelled">Cancelado</option>
                <option value="refunded">Reembolsado</option>
                <option value="partially_refunded">Reembolso parcial</option>
                <option value="disputed">En disputa</option>
              </select>
            </div>

            {(() => {
              const query = ordersSearch.trim().toLowerCase();
              const visibleOrders = orderRows.filter(order => {
                const matchesStatus =
                  ordersFilter === "all" || order.status === ordersFilter;

                const matchesSearch = !query || [
                  order.order_number,
                  order.id,
                  order.buyer_email,
                  order.seller_email,
                  order.buyer_name,
                  order.seller_name,
                ].some(value =>
                  String(value || "").toLowerCase().includes(query)
                );

                return matchesStatus && matchesSearch;
              });

              if (ordersLoading && !orderRows.length) {
                return <Empty text="Cargando pedidos..." />;
              }

              if (!visibleOrders.length) {
                return (
                  <Empty text={
                    orderRows.length
                      ? "No hay pedidos que coincidan con la búsqueda."
                      : "Todavía no hay pedidos registrados."
                  } />
                );
              }

              return (
                <div style={{ display: "grid", gap: 10 }}>
                  {visibleOrders.map(order => (
                    <article
                      key={order.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 14,
                        padding: 16,
                        border: "1px solid #E2D9C9",
                        borderRadius: 12,
                        background: "#FFFFFF",
                      }}
                    >
                      <div style={{ minWidth: 0, flex: "1 1 240px" }}>
                        <strong style={{
                          display: "block",
                          color: "#173B50",
                          fontSize: 15,
                        }}>
                          Pedido #{order.order_number || order.id}
                        </strong>
                        <span style={{
                          display: "block",
                          color: "#536A78",
                          marginTop: 5,
                        }}>
                          {order.buyer_name || order.buyer_email || "Comprador"}
                          {" · "}
                          {order.order_type === "werbox"
                            ? "Venta de Werbox"
                            : "Marketplace"}
                        </span>
                        <small style={{
                          display: "block",
                          color: "#71818A",
                          marginTop: 6,
                        }}>
                          {date(order.created_at)}
                          {" · "}
                          Pago: {order.payment_status || "Sin información"}
                        </small>
                      </div>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                      }}>
                        <div style={{ textAlign: "right" }}>
                          <strong style={{
                            display: "block",
                            color: "#173B50",
                            fontSize: 16,
                          }}>
                            {money(Number(order.total_cents || 0) / 100)}
                          </strong>
                          <small style={{ color: "#61717B" }}>
                            {order.status || "Sin estado"}
                          </small>
                        </div>

                        <button
                          type="button"
                          style={styles.secondary}
                          onClick={() => loadOrderDetail(order.id)}
                        >
                          Ver pedido
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}

            {selectedOrder && (
              <section style={{
                marginTop: 22,
                padding: 20,
                border: "1px solid #C8D7DF",
                borderRadius: 12,
                background: "#FFFFFF",
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}>
                  <h3 style={{ color: "#173B50", margin: 0 }}>
                    Detalle del pedido #{selectedOrder.order_number || selectedOrder.id}
                  </h3>
                  <button
                    type="button"
                    style={styles.secondary}
                    onClick={() => setSelectedOrder(null)}
                  >
                    Cerrar detalle
                  </button>
                </div>

                {orderDetailLoading ? (
                  <Empty text="Cargando detalle del pedido..." />
                ) : (
                  <>
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                      gap: 12,
                      marginTop: 16,
                    }}>
                      <Mini
                        title="Estado"
                        value={selectedOrder.status || "—"}
                      />
                      <Mini
                        title="Estado del pago"
                        value={selectedOrder.payment_status || "—"}
                      />
                      <Mini
                        title="Total"
                        value={money(Number(selectedOrder.total_cents || 0) / 100)}
                      />
                      <Mini
                        title="Comisión registrada"
                        value={money(Number(selectedOrder.commission_cents || 0) / 100)}
                      />
                      <Mini
                        title="Neto del vendedor"
                        value={money(Number(selectedOrder.seller_net_cents || 0) / 100)}
                      />
                    </div>

                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: 14,
                      marginTop: 18,
                    }}>
                      <div>
                        <strong style={{ color: "#173B50" }}>Comprador</strong>
                        <p style={{ color: "#536A78" }}>
                          {selectedOrder.buyer_name || "—"}<br />
                          {selectedOrder.buyer_email || "—"}
                        </p>
                      </div>
                      <div>
                        <strong style={{ color: "#173B50" }}>Vendedor</strong>
                        <p style={{ color: "#536A78" }}>
                          {selectedOrder.seller_name || "—"}<br />
                          {selectedOrder.seller_email || "—"}
                        </p>
                      </div>
                    </div>

                    <h4 style={{ color: "#173B50", marginBottom: 8 }}>
                      Artículos
                    </h4>
                    {(selectedOrder.items || selectedOrder.order_items || []).length
                      ? (selectedOrder.items || selectedOrder.order_items).map((item, index) => (
                        <div key={item.id || index} style={{
                          padding: "10px 0",
                          borderBottom: "1px solid #E9E2D5",
                          color: "#536A78",
                        }}>
                          <strong style={{ color: "#173B50" }}>
                            {item.product_title || item.title || "Artículo"}
                          </strong>
                          {" · Cantidad: "}{item.quantity || 1}
                          {" · "}
                          {money(Number(item.unit_price_cents || item.price_cents || 0) / 100)}
                        </div>
                      ))
                      : <Empty text="Este pedido no contiene artículos disponibles en el detalle." />
                    }

                    <h4 style={{ color: "#173B50", marginBottom: 8, marginTop: 20 }}>
                      Historial de estados
                    </h4>
                    {(selectedOrder.events || selectedOrder.order_status_events || []).length
                      ? (selectedOrder.events || selectedOrder.order_status_events).map((event, index) => (
                        <div key={event.id || index} style={{
                          padding: "9px 0",
                          borderBottom: "1px solid #E9E2D5",
                          color: "#536A78",
                        }}>
                          <strong style={{ color: "#173B50" }}>
                            {event.to_status || event.status || event.event_type || "Actualización"}
                          </strong>
                          {" · "}{date(event.created_at)}
                          {event.note ? <div>{event.note}</div> : null}
                        </div>
                      ))
                      : <Empty text="Todavía no hay eventos de historial." />
                    }

                    <div style={{
                      marginTop: 20,
                      padding: 14,
                      borderRadius: 10,
                      background: "#F5F0E6",
                    }}>
                      <strong style={{ color: "#173B50" }}>
                        Actualizar estado del pedido
                      </strong>
                      <div style={{
                        display: "flex",
                        gap: 10,
                        flexWrap: "wrap",
                        marginTop: 10,
                      }}>
                        <select
                          value={nextOrderStatus}
                          onChange={event => setNextOrderStatus(event.target.value)}
                          style={{ ...companyInputStyle, maxWidth: 260 }}
                        >
                          <option value="pending_payment">Pendiente de pago</option>
                          <option value="paid">Pagado</option>
                          <option value="processing">En preparación</option>
                          <option value="shipped">Enviado</option>
                          <option value="delivered">Entregado</option>
                          <option value="cancelled">Cancelado</option>
                          <option value="refunded">Reembolsado</option>
                          <option value="partially_refunded">Reembolso parcial</option>
                          <option value="disputed">En disputa</option>
                        </select>
                        <button
                          type="button"
                          style={styles.secondary}
                          disabled={orderSaving || nextOrderStatus === selectedOrder.status}
                          onClick={updateOrderStatus}
                        >
                          {orderSaving ? "Guardando..." : "Guardar estado"}
                        </button>
                      </div>
                      <p style={{ color: "#61717B", fontSize: 12, marginBottom: 0 }}>
                        El servidor comprobará las reglas del pedido y del pago antes de aceptar el cambio.
                        Este control no ejecuta cobros ni reembolsos en Stripe.
                      </p>
                    </div>
                  </>
                )}
              </section>
            )}
          </section>
        )}


        {section === "carousel" && (
          <section style={{ display: "grid", gap: 18 }}>
            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={{ margin: "0 0 7px" }}>Carrusel superior</h2>
                  <p style={{ color: "#64747a", fontSize: 12, margin: 0 }}>
                    Administra las imágenes que aparecen en la página principal de Werbox.
                  </p>
                </div>
                <span style={styles.pill}>
                  {carouselItems.length} imágenes
                </span>
              </div>

              {carouselError && (
                <div style={styles.error}>{carouselError}</div>
              )}
              {carouselNotice && (
                <div style={styles.notice}>{carouselNotice}</div>
              )}

              <form
                onSubmit={addCarouselItem}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
                  gap: 12,
                  marginTop: 20,
                  alignItems: "end",
                }}
              >
                <label style={{ display: "grid", gap: 6, fontSize: 11 }}>
                  Título de la imagen
                  <input
                    value={carouselTitle}
                    onChange={event => setCarouselTitle(event.target.value)}
                    placeholder="Ej. Auriculares inalámbricos"
                    required
                    style={carouselInputStyle}
                  />
                </label>

                <label style={{ display: "grid", gap: 6, fontSize: 11 }}>
                  Enlace de destino
                  <input
                    value={carouselDestination}
                    onChange={event => setCarouselDestination(event.target.value)}
                    placeholder="https://..."
                    style={carouselInputStyle}
                  />
                </label>

                <label style={{ display: "grid", gap: 6, fontSize: 11 }}>
                  Imagen (máximo 5 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    onChange={event => setCarouselFile(event.target.files?.[0] || null)}
                    style={{ ...carouselInputStyle, padding: 7 }}
                  />
                </label>

                <button
                  type="submit"
                  disabled={carouselSaving}
                  style={styles.primary}
                >
                  {carouselSaving ? "Guardando..." : "+ Añadir imagen"}
                </button>
              </form>
            </div>

            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h3 style={{ margin: 0 }}>Imágenes del carrusel</h3>
                  <p style={{ color: "#64747a", fontSize: 11 }}>
                    Arrastra las tarjetas para cambiar su posición.
                  </p>
                </div>
                <button
                  type="button"
                  style={styles.secondary}
                  onClick={loadCarouselItems}
                  disabled={carouselLoading || carouselSaving}
                >
                  Actualizar
                </button>
              </div>

              {carouselLoading ? (
                <p>Cargando imágenes...</p>
              ) : carouselItems.length === 0 ? (
                <p>No hay imágenes en el carrusel.</p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))",
                    gap: 14,
                    marginTop: 15,
                  }}
                >
                  {carouselItems.map((item, index) => (
                    <article
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedCarouselId(item.id)}
                      onDragOver={event => event.preventDefault()}
                      onDrop={() => moveCarouselItem(item.id)}
                      onDragEnd={() => setDraggedCarouselId(null)}
                      style={{
                        border: "1px solid #E9E2D5",
                        borderRadius: 10,
                        padding: 11,
                        background: "#FFFDF8",
                        opacity: draggedCarouselId === item.id ? 0.45 : 1,
                        cursor: "grab",
                      }}
                    >
                      <img
                        src={item.image_url}
                        alt={item.title || "Imagen del carrusel"}
                        style={{
                          width: "100%",
                          aspectRatio: "16 / 9",
                          objectFit: "cover",
                          borderRadius: 7,
                          background: "#eee",
                        }}
                      />

                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        margin: "10px 0",
                      }}>
                        <strong style={{ fontSize: 12 }}>
                          Imagen {index + 1}
                        </strong>
                        <span style={{
                          fontSize: 10,
                          color: item.is_active ? "#24734c" : "#a33c30",
                          fontWeight: 700,
                        }}>
                          {item.is_active ? "ACTIVA" : "DESACTIVADA"}
                        </span>
                      </div>

                      <label style={{ display: "grid", gap: 5, fontSize: 10 }}>
                        Título
                        <input
                          defaultValue={item.title || ""}
                          key={`${item.id}-title-${item.title}`}
                          onBlur={event => {
                            if (event.target.value !== (item.title || "")) {
                              saveCarouselField(item.id, {
                                title: event.target.value,
                              });
                            }
                          }}
                          style={carouselInputStyle}
                        />
                      </label>

                      <label style={{
                        display: "grid",
                        gap: 5,
                        fontSize: 10,
                        marginTop: 9,
                      }}>
                        Enlace
                        <input
                          defaultValue={item.destination_url || ""}
                          key={`${item.id}-url-${item.destination_url}`}
                          onBlur={event => {
                            if (event.target.value !== (item.destination_url || "")) {
                              saveCarouselField(item.id, {
                                destination_url: event.target.value,
                              });
                            }
                          }}
                          style={carouselInputStyle}
                        />
                      </label>

                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 7,
                        marginTop: 11,
                      }}>
                        <button
                          type="button"
                          style={styles.secondary}
                          disabled={carouselSaving}
                          onClick={() => saveCarouselField(item.id, {
                            is_active: !item.is_active,
                          })}
                        >
                          {item.is_active ? "Desactivar" : "Activar"}
                        </button>

                        <label style={{
                          ...styles.secondary,
                          textAlign: "center",
                          cursor: "pointer",
                        }}>
                          Sustituir
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={carouselSaving}
                            onChange={event => {
                              const file = event.target.files?.[0];
                              if (file) replaceCarouselImage(item, file);
                              event.target.value = "";
                            }}
                            style={{ display: "none" }}
                          />
                        </label>
                      </div>

                      <button
                        type="button"
                        style={{
                          ...styles.secondary,
                          width: "100%",
                          marginTop: 7,
                          color: "#a33c30",
                        }}
                        disabled={carouselSaving}
                        onClick={() => deleteCarouselItem(item)}
                      >
                        Eliminar imagen
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.panel}>
              <h3 style={{ marginTop: 0 }}>Vista previa</h3>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
                gap: 10,
              }}>
                {carouselItems.filter(item => item.is_active).map(item => (
                  <a
                    key={item.id}
                    href={item.destination_url || "#"}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: "inherit",
                      textDecoration: "none",
                      border: "1px solid #E9E2D5",
                      borderRadius: 8,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{
                        width: "100%",
                        aspectRatio: "16/9",
                        objectFit: "cover",
                      }}
                    />
                    <p style={{ padding: "0 10px", fontSize: 11 }}>
                      {item.title || "Sin título"}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {section !== "dashboard" &&
          section !== "products" &&
          section !== "companyProducts" &&
          section !== "sellers" &&
          section !== "buyers" &&
          section !== "orders" &&
          section !== "carousel" && (
            <section style={styles.panel}>
              <span style={styles.coming}>MÓDULO PLANIFICADO</span>
              <h2>{currentTitle}</h2>
              <p>
                Este apartado ya está organizado en el panel. Falta conectar
                sus datos, permisos y operaciones reales antes de activarlo.
              </p>
            </section>
          )}
      </main>

      {selected && (
        <div
          style={styles.overlay}
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setSelected(null);
            }
          }}
        >
          <section
            style={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
          >
            <header style={styles.modalHeader}>
              <div>
                <small style={styles.eyebrow}>
                  MODERACIÓN / PRODUCTOS
                </small>
                <h2 id="review-title">Revisar producto</h2>
              </div>

              <button
                style={styles.close}
                disabled={saving}
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </header>

            <div style={styles.reviewContent}>
              <div style={styles.gallery}>
                {(selected.image_urls?.length
                  ? selected.image_urls
                  : selected.image_url
                    ? [selected.image_url]
                    : []
                ).map((url, index) => (
                  <img
                    key={url + index}
                    src={url}
                    alt={selected.title}
                    style={styles.reviewImage}
                  />
                ))}

                {!selected.image_url &&
                  !selected.image_urls?.length && (
                    <Empty text="Este producto no tiene imágenes." />
                  )}
              </div>

              <div style={styles.details}>
                <h3>{selected.title}</h3>
                <strong style={styles.price}>
                  {money(selected.price)}
                </strong>

                <p>
                  {selected.category || "Sin categoría"} ·{" "}
                  {selected.city || "Sin ubicación"}
                </p>

                <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
                  <label style={{ display: "grid", gap: 6, fontWeight: 700 }}>
                    Categoría del producto
                    <select
                      style={styles.textarea}
                      value={customerCategory}
                      onChange={event => {
                        setCustomerCategory(event.target.value);
                        setCustomerSubcategory("");
                      }}
                      disabled={saving}
                    >
                      <option value="">Selecciona una categoría</option>
                      {companyCategories.map(category => (
                        <option key={category.id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label style={{ display: "grid", gap: 6, fontWeight: 700 }}>
                    Subcategoría
                    <select
                      style={styles.textarea}
                      value={customerSubcategory}
                      onChange={event => setCustomerSubcategory(event.target.value)}
                      disabled={saving || !customerCategory}
                    >
                      <option value="">Selecciona una subcategoría</option>
                      {(
                        companyCategories.find(
                          category => category.name === customerCategory
                        )?.subcategories || []
                      ).map(subcategory => (
                        <option key={subcategory} value={subcategory}>
                          {subcategory}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <button
                      type="button"
                      style={styles.secondary}
                      disabled={saving || !customerCategory}
                      onClick={saveCustomerClassification}
                    >
                      {saving ? "Guardando..." : "Guardar clasificación"}
                    </button>
                  </div>
                </div>

                <section
                  style={{
                    marginTop: 18,
                    padding: 14,
                    border: "1px solid #d8e1e7",
                    borderRadius: 12,
                    background: "#f7f9fa",
                    display: "grid",
                    gap: 9,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <strong>Revisión automática de IA</strong>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>
                      {{
                        not_reviewed: "Sin analizar",
                        ready: "Comprobaciones superadas",
                        review: "Necesita revisión",
                        rejected: "Posibles incidencias",
                        error: "Error técnico",
                      }[selected.ai_review_status || "not_reviewed"] || "Sin analizar"}
                    </span>
                  </div>

                  <p style={{ margin: 0, lineHeight: 1.5 }}>
                    {selected.ai_review_summary || "Todavía no hay un análisis automático guardado."}
                  </p>

                  {selected.ai_reviewed_at && (
                    <small style={{ color: "#64748b" }}>
                      Último análisis: {date(selected.ai_reviewed_at)}
                    </small>
                  )}

                  {Object.entries(selected.ai_review_checks || {}).map(([key, check]) => (
                    <div
                      key={key}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(125px, 0.35fr) 1fr",
                        gap: 8,
                        paddingTop: 7,
                        borderTop: "1px solid #e2e8f0",
                        fontSize: 13,
                      }}
                    >
                      <strong>
                        {check?.passed ? "Correcto" : check?.technical_error ? "Error técnico" : "Revisar"} · {key.replaceAll("_", " ")}
                      </strong>
                      <span>{check?.reason || "Sin detalles."}</span>
                    </div>
                  ))}

                  <div>
                    <button
                      type="button"
                      style={styles.secondary}
                      disabled={saving}
                      onClick={() => reanalyze(selected)}
                    >
                      {saving ? "Analizando..." : "Reanalizar con IA"}
                    </button>
                  </div>

                  <small style={{ color: "#64748b" }}>
                    La IA solo aporta información. No publica, aprueba ni rechaza anuncios.
                  </small>
                </section>

                <p>{selected.description || "Sin descripción."}</p>

                <section style={{
                  marginTop: 18,
                  padding: 15,
                  border: "1px solid #d8e1e7",
                  borderRadius: 12,
                  display: "grid",
                  gap: 10,
                }}>
                  <h3 style={{ margin: 0 }}>Datos de publicación</h3>

                  <dl>
                    <dt>Marca</dt>
                    <dd>{selected.brand || "No indicada"}</dd>

                    <dt>Fabricante</dt>
                    <dd>{selected.manufacturer || "No indicado"}</dd>

                    <dt>País de origen</dt>
                    <dd>{selected.country_of_origin || "No indicado"}</dd>

                    <dt>Plazo de envío</dt>
                    <dd>{selected.shipping_lead_time || "No indicado"}</dd>

                    <dt>Stock disponible</dt>
                    <dd>{selected.stock ?? "No indicado"}</dd>

                    <dt>Condición</dt>
                    <dd>Nuevo</dd>

                    <dt>Ciudad</dt>
                    <dd>{selected.city || "No indicada"}</dd>

                    <dt>Vendedor</dt>
                    <dd>{selected.seller_id || "—"}</dd>

                    <dt>Fecha de publicación</dt>
                    <dd>{date(selected.created_at)}</dd>

                    <dt>Estado</dt>
                    <dd>
                      {labelStatus(
                        selected.moderation_status || selected.status
                      )}
                    </dd>
                  </dl>
                </section>

                <section style={{
                  marginTop: 14,
                  padding: 15,
                  border: "1px solid #d8e1e7",
                  borderRadius: 12,
                  display: "grid",
                  gap: 9,
                }}>
                  <h3 style={{ margin: 0 }}>Información logística</h3>
                  <dl>
                    <dt>Peso (kg)</dt>
                    <dd>{selected.weight_kg ?? "No indicado"}</dd>

                    <dt>Largo (cm)</dt>
                    <dd>{selected.package_length_cm ?? "No indicado"}</dd>

                    <dt>Ancho (cm)</dt>
                    <dd>{selected.package_width_cm ?? "No indicado"}</dd>

                    <dt>Alto (cm)</dt>
                    <dd>{selected.package_height_cm ?? "No indicado"}</dd>
                  </dl>
                </section>

                <section style={{
                  marginTop: 14,
                  padding: 15,
                  border: "1px solid #d8e1e7",
                  borderRadius: 12,
                  display: "grid",
                  gap: 9,
                }}>
                  <h3 style={{ margin: 0 }}>Declaración legal</h3>
                  <strong style={{
                    color: selected.legality_declaration ? "#18794e" : "#b42318"
                  }}>
                    {selected.legality_declaration
                      ? "Declaración aceptada por el vendedor"
                      : "Declaración no aceptada o no registrada"}
                  </strong>
                  {selected.legality_accepted_at && (
                    <small>
                      Fecha de aceptación: {date(selected.legality_accepted_at)}
                    </small>
                  )}
                </section>

                <section style={{
                  marginTop: 14,
                  padding: 15,
                  border: "1px solid #d8e1e7",
                  borderRadius: 12,
                  display: "grid",
                  gap: 10,
                }}>
                  <h3 style={{ margin: 0 }}>Especificaciones del producto</h3>
                  {selected.specifications &&
                  Object.keys(selected.specifications).length > 0 ? (
                    <dl>
                      {Object.entries(selected.specifications).map(([key, value]) => (
                        <div key={key}>
                          <dt>{key.replaceAll("_", " ")}</dt>
                          <dd>
                            {Array.isArray(value)
                              ? value.join(", ")
                              : value && typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value ?? "—")}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p style={{ margin: 0 }}>No hay especificaciones adicionales.</p>
                  )}
                </section>

                <section style={{
                  marginTop: 14,
                  padding: 15,
                  border: "1px solid #d8e1e7",
                  borderRadius: 12,
                  display: "grid",
                  gap: 10,
                }}>
                  <h3 style={{ margin: 0 }}>Documentación adjunta</h3>

                  {selectedDocuments.length ? (
                    selectedDocuments.map(document => (
                      <div
                        key={document.id || document.storage_path}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          flexWrap: "wrap",
                          padding: "9px 0",
                          borderBottom: "1px solid #e5eaf0",
                        }}
                      >
                        <div>
                          <strong>{document.file_name || "Documento"}</strong>
                          <small style={{ display: "block", color: "#64748b" }}>
                            {(document.document_type || "Documento").replaceAll("_", " ")}
                            {" · "}
                            {document.review_status || "Pendiente de revisión"}
                          </small>
                          {document.admin_feedback && (
                            <small>{document.admin_feedback}</small>
                          )}
                        </div>

                        {document.signedUrl ? (
                          <a
                            href={document.signedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#1B5E7B", fontWeight: 700 }}
                          >
                            Abrir documento
                          </a>
                        ) : (
                          <small style={{ color: "#b42318" }}>
                            Enlace no disponible
                          </small>
                        )}
                      </div>
                    ))
                  ) : (
                    <p style={{ margin: 0 }}>
                      No hay documentos adjuntos para este producto.
                    </p>
                  )}
                </section>
              </div>
            </div>

            <div style={styles.reviewFooter}>
              <label htmlFor="moderation-feedback">
                Motivo o mensaje para el vendedor
              </label>

              <textarea
                id="moderation-feedback"
                rows={3}
                style={styles.textarea}
                value={feedback}
                onChange={event => setFeedback(event.target.value)}
                placeholder="Explica qué debe corregir el vendedor..."
              />

              <div style={styles.actions}>
                <button
                  style={styles.warning}
                  disabled={saving}
                  onClick={() => moderate(selected, "needs_changes")}
                >
                  Solicitar cambios
                </button>

                <button
                  style={styles.danger}
                  disabled={saving}
                  onClick={() => moderate(selected, "rejected")}
                >
                  Rechazar
                </button>

                <button
                  style={styles.approve}
                  disabled={saving}
                  onClick={() => moderate(selected, "approved")}
                >
                  {saving ? "Guardando..." : "Aprobar y publicar"}
                </button>
              </div>

              <p style={styles.hint}>
                Aprobar cambia el estado a activo. Rechazar o solicitar
                cambios mantiene el producto fuera del catálogo público.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

const companyFieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  color: "#526a73",
  fontSize: 11,
  fontWeight: 700,
};

const companyInputStyle = {
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  border: "1px solid #d7e2e5",
  borderRadius: 8,
  background: "#fff",
  color: "#18323b",
  padding: "11px 12px",
  font: "inherit",
  fontWeight: 400,
};

function Brand() {
  return (
    <div style={styles.brand}>
      Werbox<span>.</span>
      <small>ADMIN</small>
    </div>
  );
}

function Stat({ title, value, description, accent }) {
  return (
    <div
      style={{
        ...styles.stat,
        ...(accent ? styles.statAccent : {}),
      }}
    >
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  );
}

function Mini({ title, value }) {
  return (
    <div style={styles.mini}>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Thumbnail({ product, large }) {
  const src =
    product.image_urls?.[0] || product.image_url;

  if (src) {
    return (
      <img
        src={src}
        alt=""
        style={large ? styles.thumbLarge : styles.thumb}
      />
    );
  }

  return (
    <div
      style={large ? styles.thumbEmptyLarge : styles.thumbEmpty}
    >
      IMG
    </div>
  );
}

function Empty({ text }) {
  return <div style={styles.empty}>{text}</div>;
}

function Progress({ title, value, total, color }) {
  const percentage = total
    ? Math.min(100, (value / total) * 100)
    : 0;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={styles.progressHeader}>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>

      <div style={styles.track}>
        <div
          style={{
            width: percentage + "%",
            height: "100%",
            background: color || "#1B5E7B",
          }}
        />
      </div>
    </div>
  );
}

const styles = {
  layout: {
    minHeight: "100vh",
    display: "flex",
    background: "#FAF9F6",
    color: "#18323b",
    fontFamily: "Inter, system-ui, sans-serif",
  },

  sidebar: {
    width: 260,
    flex: "0 0 260px",
    background: "#123f52",
    color: "#FFFDF8",
    padding: "24px 16px 18px",
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    boxSizing: "border-box",
  },

  brand: {
    color: "#FFFDF8",
    fontSize: 25,
    fontWeight: 850,
    letterSpacing: "-1px",
    padding: "3px 9px 23px",
  },

  account: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "14px 8px",
    borderTop: "1px solid #FFFDF8fff25",
    borderBottom: "1px solid #FFFDF8fff25",
    marginBottom: 12,
    fontSize: 11,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 11,
    display: "grid",
    placeItems: "center",
    background: "#F2A900",
    color: "#123f52",
    fontWeight: 800,
  },

  navigation: {
    flex: 1,
    overflowY: "auto",
  },

  groupTitle: {
    color: "#9db8c3",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: "1px",
    padding: "13px 10px 5px",
  },

  navButton: {
    width: "100%",
    border: 0,
    borderRadius: 7,
    background: "transparent",
    color: "#d9e5e9",
    padding: "9px 10px",
    textAlign: "left",
    fontSize: 11,
    display: "flex",
    justifyContent: "space-between",
    cursor: "pointer",
  },

  navActive: {
    background: "#FFFDF8fff19",
    color: "#FFFDF8",
    fontWeight: 750,
    boxShadow: "inset 3px 0 #F2A900",
  },

  counter: {
    background: "#F2A900",
    color: "#173d4e",
    borderRadius: 20,
    padding: "2px 7px",
  },

  logout: {
    border: "1px solid #FFFDF8fff38",
    background: "transparent",
    color: "#FFFDF8",
    padding: 10,
    borderRadius: 8,
    cursor: "pointer",
    marginTop: 12,
    fontSize: 11,
  },

  main: {
    flex: 1,
    minWidth: 0,
    padding: "0 28px 40px",
  },

  header: {
    minHeight: 94,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #E9E2D5",
    marginBottom: 25,
  },

  eyebrow: {
    color: "#84969d",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: "1.2px",
  },

  secure: {
    color: "#638078",
    fontSize: 11,
  },

  sectionIntro: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18,
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
  },

  stat: {
    background: "#FFFDF8",
    border: "1px solid #E9E2D5",
    borderRadius: 11,
    padding: 17,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    fontSize: 11,
    color: "#73858c",
  },

  statAccent: {
    borderColor: "#e8c66f",
    background: "#FFFDF8",
  },

  columns: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.5fr) minmax(250px, .8fr)",
    gap: 16,
    marginTop: 18,
  },

  panel: {
    background: "#FFFDF8",
    border: "1px solid #E9E2D5",
    borderRadius: 11,
    padding: 19,
    minWidth: 0,
  },

  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
  },

  textButton: {
    border: 0,
    background: "transparent",
    color: "#1B5E7B",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 11,
  },

  recent: {
    width: "100%",
    border: 0,
    borderTop: "1px solid #EAE4D8",
    background: "#FFFDF8",
    padding: "10px 0",
    display: "flex",
    alignItems: "center",
    gap: 10,
    textAlign: "left",
    cursor: "pointer",
    fontSize: 11,
  },

  recentText: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    flex: 1,
    minWidth: 0,
    fontSize: 11,
  },

  thumb: {
    width: 42,
    height: 42,
    objectFit: "cover",
    borderRadius: 7,
    background: "#F3F0E8",
    flex: "0 0 auto",
  },

  thumbEmpty: {
    width: 42,
    height: 42,
    display: "grid",
    placeItems: "center",
    borderRadius: 7,
    background: "#F3F0E8",
    color: "#91a2a8",
    fontSize: 9,
  },

  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    color: "#62777f",
    fontSize: 11,
    marginBottom: 6,
  },

  track: {
    height: 6,
    background: "#EAE4D8",
    borderRadius: 8,
    overflow: "hidden",
  },

  hint: {
    color: "#91a0a5",
    fontSize: 10,
    lineHeight: 1.6,
    marginTop: 13,
  },

  activity: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    borderTop: "1px solid #EAE4D8",
    padding: "10px 0",
  },

  activityDot: {
    width: 7,
    height: 7,
    borderRadius: 9,
    background: "#1B5E7B",
  },

  pill: {
    background: "#eef3f5",
    color: "#526d78",
    borderRadius: 25,
    padding: "5px 8px",
    fontSize: 9,
    fontWeight: 700,
    whiteSpace: "nowrap",
  },

  notice: {
    background: "#edf7f2",
    border: "1px solid #c9e6d7",
    color: "#28694f",
    padding: 11,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 11,
  },

  error: {
    background: "#FFFDF81ef",
    border: "1px solid #f0cbc6",
    color: "#a33c30",
    padding: 11,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 11,
  },

  secondary: {
    border: "1px solid #DED7CA",
    background: "#FFFDF8",
    color: "#315b6b",
    borderRadius: 8,
    padding: "10px 13px",
    fontWeight: 700,
    fontSize: 11,
    cursor: "pointer",
  },

  primary: {
    border: 0,
    background: "#1B5E7B",
    color: "#FFFDF8",
    borderRadius: 8,
    padding: "10px 13px",
    fontWeight: 750,
    fontSize: 11,
    cursor: "pointer",
  },

  miniStats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 9,
    marginBottom: 13,
  },

  mini: {
    background: "#FFFDF8",
    border: "1px solid #E9E2D5",
    borderRadius: 8,
    padding: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 7,
    fontSize: 10,
    color: "#71838a",
  },

  toolbar: {
    display: "flex",
    gap: 9,
    marginBottom: 12,
  },

  search: {
    flex: 1,
    minWidth: 0,
    border: "1px solid #DED7CA",
    borderRadius: 8,
    padding: 11,
    fontSize: 11,
    background: "#FFFDF8",
  },

  select: {
    border: "1px solid #DED7CA",
    borderRadius: 8,
    padding: "10px 12px",
    background: "#FFFDF8",
    fontSize: 11,
    color: "#31515d",
  },

  productList: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },

  productRow: {
    display: "flex",
    alignItems: "center",
    gap: 13,
    background: "#FFFDF8",
    border: "1px solid #E9E2D5",
    borderRadius: 10,
    padding: 12,
    minWidth: 0,
  },

  thumbLarge: {
    width: 76,
    height: 76,
    objectFit: "cover",
    borderRadius: 8,
    background: "#F3F0E8",
    flex: "0 0 auto",
  },

  thumbEmptyLarge: {
    width: 76,
    height: 76,
    display: "grid",
    placeItems: "center",
    borderRadius: 8,
    background: "#F3F0E8",
    color: "#91a2a8",
    fontSize: 10,
    flex: "0 0 auto",
  },

  productInfo: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
  },

  productHeading: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  productActions: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 9,
    whiteSpace: "nowrap",
    fontSize: 13,
  },

  feedback: {
    color: "#a35c27",
  },

  empty: {
    padding: 25,
    textAlign: "center",
    color: "#91a0a5",
    fontSize: 11,
  },

  coming: {
    display: "inline-block",
    color: "#8a6416",
    background: "#FFFDF85d9",
    borderRadius: 20,
    padding: "5px 9px",
    fontSize: 9,
    fontWeight: 800,
    marginBottom: 12,
  },

  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 80,
    background: "#102b35a8",
    display: "grid",
    placeItems: "center",
    padding: 16,
    boxSizing: "border-box",
  },

  modal: {
    background: "#FFFDF8",
    width: "min(880px, 100%)",
    maxHeight: "92vh",
    overflowY: "auto",
    borderRadius: 14,
    boxShadow: "0 22px 80px #0003",
  },

  modalHeader: {
    padding: "18px 22px",
    borderBottom: "1px solid #E9E2D5",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  close: {
    border: 0,
    background: "#f0f4f5",
    color: "#49636c",
    borderRadius: 8,
    width: 34,
    height: 34,
    fontSize: 22,
    cursor: "pointer",
  },

  reviewContent: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
    padding: 22,
  },

  gallery: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    alignContent: "flex-start",
  },

  reviewImage: {
    width: "100%",
    maxWidth: 300,
    maxHeight: 260,
    objectFit: "contain",
    borderRadius: 8,
    background: "#F3F0E8",
  },

  details: {
    minWidth: 0,
    fontSize: 11,
    color: "#516a73",
    lineHeight: 1.6,
  },

  price: {
    color: "#1B5E7B",
    fontSize: 19,
  },

  reviewFooter: {
    borderTop: "1px solid #E9E2D5",
    padding: "17px 22px 21px",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #DED7CA",
    borderRadius: 8,
    padding: 11,
    font: "inherit",
    marginTop: 8,
  },

  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 11,
  },

  warning: {
    border: "1px solid #e8d39a",
    background: "#FFFDF88e6",
    color: "#876018",
    borderRadius: 8,
    padding: 10,
    fontSize: 10,
    fontWeight: 750,
    cursor: "pointer",
  },

  danger: {
    border: "1px solid #efcfcb",
    background: "#FFFDF82f0",
    color: "#a33c30",
    borderRadius: 8,
    padding: 10,
    fontSize: 10,
    fontWeight: 750,
    cursor: "pointer",
  },

  approve: {
    border: 0,
    background: "#1d805c",
    color: "#FFFDF8",
    borderRadius: 8,
    padding: 10,
    fontSize: 10,
    fontWeight: 750,
    cursor: "pointer",
  },

  authPage: {
    minHeight: "100vh",
    background: "#FAF9F6",
    display: "grid",
    placeItems: "center",
    padding: 20,
    boxSizing: "border-box",
  },

  authCard: {
    width: "min(560px, 100%)",
    background: "#FFFDF8",
    border: "1px solid #DED7CA",
    borderRadius: 16,
    padding: 28,
    color: "#18323b",
    boxSizing: "border-box",
  },
};
