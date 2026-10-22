
import { useEffect, useMemo, useState } from "react";
import {
  House,
  Laptop,
  Shirt,
  Dumbbell,
  ToyBrick,
  CarFront,
  Refrigerator,
  Gamepad2,
  Package,
  MapPin,
  Heart,
  Search,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  X,
  ShoppingBag,
  Sofa,
  Camera,
  Watch,
  Bike,
  BookOpen,
  Armchair,
  ChevronDown,
  LoaderCircle,
  Image as ImageIcon,
  MessageCircle,
  RefreshCw, ShoppingCart, PackageCheck} from "lucide-react";

import AuthPanel from "./AuthPanel";
import { supabase } from "./lib/supabase";
import "./style.css";

const categories = [
  { name: "Hogar", icon: House, color: "#E9E8F8" },
  { name: "Tecnología", icon: Laptop, color: "#DDEBFA" },
  { name: "Moda", icon: Shirt, color: "#F6E1E8" },
  { name: "Deporte", icon: Dumbbell, color: "#DFF0E5" },
  { name: "Niños", icon: ToyBrick, color: "#F9E9CB" },
  { name: "Motor", icon: CarFront, color: "#E1E7ED" },
  {
    name: "Electrodomésticos",
    icon: Refrigerator,
    color: "#DDEFF1",
  },
  {
    name: "Ocio y coleccionismo",
    icon: Gamepad2,
    color: "#EAE0F7",
  },
  { name: "Otros", icon: Package, color: "#EEEAE3" },
];

const conditions = ["Nuevo"];

const translations = {
  es: {
    tagline: "El mercado de tu comunidad",
    explore: "Explorar",
    favorites: "Favoritos",
    sell: "Vender",
    heroTitle: "Lo que buscas,",
    heroHighlight: "más cerca.",
    heroText:
      "Descubre y compra productos nuevos. Encuentra lo que necesitas en Werbox.",
    searchPlaceholder: "¿Qué estás buscando?",
    searchButton: "Buscar",
    categories: "Explora por categorías",
    categoriesText: "Encuentra algo que te encaje.",
    latest: "Recién publicados",
    latestText: "Descubre lo que hay cerca de ti.",
    all: "Todos",
    recent: "Más recientes",
    lowPrice: "Precio: menor a mayor",
    highPrice: "Precio: mayor a menor",
    noResults: "Todavía no hay anuncios",
    noResultsText:
      "Cuando alguien publique un producto, aparecerá aquí.",
    clear: "Quitar filtros",
    price: "Precio máximo",
    town: "Localidad",
    townPlaceholder: "Ej. Barcelona",
    condition: "Estado",
    allConditions: "Todos los estados",
    apply: "Aplicar filtros",
    safeTitle: "Compra y vende con tranquilidad",
    safeText:
      "Conoce a la otra persona, revisa el producto y acuerda la entrega de forma segura.",
    howTitle: "Tu comunidad, más conectada",
    howText:
      "Descubre productos nuevos de hogar, tecnología, moda y mucho más en un solo lugar.",
    step1: "Encuentra",
    step1Text: "Busca productos y filtra por categoría o localidad.",
    step2: "Contacta",
    step2Text: "Habla con la persona que vende antes de acordar nada.",
    step3: "Acuerda",
    step3Text: "Organizad la entrega y revisad el producto.",
    freeTitle: "Un mercado hecho para las personas",
    freeText:
      "Publicar anuncios en Werbox no tiene comisión por venta.",
    footer: "El mercado local, de una forma más sencilla.",
    sellTitle: "Publica tu producto",
    sellText: "Cuéntale a la comunidad qué quieres vender.",
    productTitle: "Nombre del producto",
    productTitlePlaceholder: "Ej. Bicicleta urbana",
    category: "Categoría",
    selectCategory: "Selecciona una categoría",
    productPrice: "Precio en euros",
    productTown: "Localidad",
    productCondition: "Estado del producto",
    description: "Descripción",
    descriptionPlaceholder: "Explica el estado y los detalles del producto",
    imageUrl: "URL de la imagen (opcional)",
    imagePlaceholder: "https://...",
    publish: "Publicar anuncio",
    publishing: "Publicando...",
    cancel: "Cancelar",
    loginRequired: "Inicia sesión para publicar un anuncio.",
    setupError:
      "No se ha podido conectar con la base de datos. Comprueba la configuración de Supabase.",
    loadError: "No se han podido cargar los anuncios.",
    publishError: "No se ha podido publicar el anuncio.",
    published: "¡Anuncio publicado!",
    required: "Completa todos los campos obligatorios.",
    minPrice: "El precio debe ser igual o superior a cero.",
    image: "Imagen del producto",
    viewAll: "Ver todos",
    messages: "Mensajes",
    favoritesEmpty: "Aún no tienes favoritos.",
    filters: "Filtros",
    reset: "Restablecer",
    retry: "Volver a cargar",
    madeFor: "Hecho para tu comunidad",
  },
  ca: {
    tagline: "El mercat de la teva comunitat",
    explore: "Explorar",
    favorites: "Preferits",
    sell: "Vendre",
    heroTitle: "El que busques,",
    heroHighlight: "més a prop.",
    heroText:
      "Descobreix i compra productes nous. Troba el que necessites a Werbox.",
    searchPlaceholder: "Què estàs buscant?",
    searchButton: "Buscar",
    categories: "Explora per categories",
    categoriesText: "Troba allò que t'encaixa.",
    latest: "Publicats recentment",
    latestText: "Descobreix què hi ha a prop teu.",
    all: "Tots",
    recent: "Més recents",
    lowPrice: "Preu: de menor a major",
    highPrice: "Preu: de major a menor",
    noResults: "Encara no hi ha anuncis",
    noResultsText:
      "Quan algú publiqui un producte, apareixerà aquí.",
    clear: "Treure filtres",
    price: "Preu màxim",
    town: "Localitat",
    townPlaceholder: "Ex. Barcelona",
    condition: "Estat",
    allConditions: "Tots els estats",
    apply: "Aplicar filtres",
    safeTitle: "Compra i ven amb tranquil·litat",
    safeText:
      "Coneix l'altra persona, revisa el producte i acorda el lliurament amb seguretat.",
    howTitle: "La teva comunitat, més connectada",
    howText:
      "Descobreix productes nous de llar, tecnologia, moda i molt més en un sol lloc.",
    step1: "Troba",
    step1Text: "Busca productes i filtra per categoria o localitat.",
    step2: "Contacta",
    step2Text: "Parla amb la persona venedora abans d'acordar res.",
    step3: "Acorda",
    step3Text: "Organitzeu el lliurament i reviseu el producte.",
    freeTitle: "Un mercat fet per a les persones",
    freeText:
      "Publicar anuncis a Werbox no té comissió per venda.",
    footer: "El mercat local, d'una manera més senzilla.",
    sellTitle: "Publica el teu producte",
    sellText: "Explica a la comunitat què vols vendre.",
    productTitle: "Nom del producte",
    productTitlePlaceholder: "Ex. Bicicleta urbana",
    category: "Categoria",
    selectCategory: "Selecciona una categoria",
    productPrice: "Preu en euros",
    productTown: "Localitat",
    productCondition: "Estat del producte",
    description: "Descripció",
    descriptionPlaceholder: "Explica l'estat i els detalls del producte",
    imageUrl: "URL de la imatge (opcional)",
    imagePlaceholder: "https://...",
    publish: "Publicar anunci",
    publishing: "Publicant...",
    cancel: "Cancel·lar",
    loginRequired: "Inicia sessió per publicar un anunci.",
    setupError:
      "No s'ha pogut connectar amb la base de dades. Comprova la configuració de Supabase.",
    loadError: "No s'han pogut carregar els anuncis.",
    publishError: "No s'ha pogut publicar l'anunci.",
    published: "Anunci publicat!",
    required: "Completa tots els camps obligatoris.",
    minPrice: "El preu ha de ser igual o superior a zero.",
    image: "Imatge del producte",
    viewAll: "Veure tots",
    messages: "Missatges",
    favoritesEmpty: "Encara no tens preferits.",
    filters: "Filtres",
    reset: "Restablir",
    retry: "Torna-ho a carregar",
    madeFor: "Fet per a la teva comunitat",
  },
};

function getCategory(name) {
  return categories.find((category) => category.name === name);
}

function formatPrice(price) {
  return Number(price).toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  });
}

function ProductCard({ product, liked, onFavorite, onOpen }) {
  const category = getCategory(product.category);
  const Icon = category?.icon || Package;
  const condition = product.condition || "";

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image"
        style={{
          backgroundColor: category?.color || "#EEEAE3",
          cursor: "pointer",
          padding: 0,
          border: 0,
          overflow: "hidden",
          width: "100%",
          position: "relative",
        }}
        onClick={() => onOpen(product)}
        aria-label={product.title}
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <Icon
            className="product-emoji"
            size={78}
            strokeWidth={1.15}
            aria-label={product.title}
          />
        )}

        {condition && (
          <span className="condition-tag">{condition}</span>
        )}
      </button>

      <button
        type="button"
        className={`product-heart ${liked ? "liked" : ""}`}
        aria-label={liked ? "Quitar de favoritos" : "Añadir a favoritos"}
        onClick={() => onFavorite(product.id)}
      >
        <Heart size={18} fill={liked ? "currentColor" : "none"} />
      </button>

      <button
        type="button"
        className="product-info"
        onClick={() => onOpen(product)}
        style={{
          textAlign: "left",
          width: "100%",
          border: 0,
          background: "transparent",
          cursor: "pointer",
          color: "inherit",
        }}
      >
        <div className="product-category">{product.category}</div>
        <h3>{product.title}</h3>

        <div className="product-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <span>
            <MapPin size={12} /> {product.town}
          </span>
        </div>
      </button>
    </article>
  );
}

const plazzoDemoAds = [
  {
    id: "demo-1",
    headline: "Auriculares inalámbricos",
    image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-2",
    headline: "Zapatillas urbanas",
    image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-3",
    headline: "Reloj minimalista",
    image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-4",
    headline: "Cafetera moderna",
    image_url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-5",
    headline: "Cámara fotográfica",
    image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-6",
    headline: "Sillón de diseño",
    image_url: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-7",
    headline: "Gafas de sol",
    image_url: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  },
  {
    id: "demo-8",
    headline: "Altavoz portátil",
    image_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80",
    destination_url: "#explorar"
  }
];

function SponsoredAdsCarousel() {
  const [page, setPage] = useState(0);
  const pageAds = plazzoDemoAds.slice(page * 4, page * 4 + 4);

  return (
    <section className="plazzo-sponsored-section" aria-label="Anuncios patrocinados">
      <div className="plazzo-sponsored-track">
        <button
          type="button"
          className="plazzo-sponsored-arrow"
          aria-label="Página anterior de anuncios"
          disabled={page === 0}
          onClick={() => setPage(0)}
        >
          &#8249;
        </button>

        <div className="plazzo-sponsored-carousel">
          {pageAds.map((ad) => (
            <a
              className="plazzo-sponsored-card"
              key={ad.id}
              href={ad.destination_url}
              aria-label={`Ver producto: ${ad.headline}`}
            >
              <div className="plazzo-sponsored-image-wrap">
                <img
                  src={ad.image_url}
                  alt={ad.headline}
                  className="plazzo-sponsored-image"
                  loading="lazy"
                />
                
              </div>
              <div className="plazzo-sponsored-copy">
                <h3>{ad.headline}</h3>
                <span className="plazzo-sponsored-link">
                  Descubrir <span aria-hidden="true">›</span>
                </span>
              </div>
            </a>
          ))}
        </div>

        <button
          type="button"
          className="plazzo-sponsored-arrow"
          aria-label="Página siguiente de anuncios"
          disabled={page === 1}
          onClick={() => setPage(1)}
        >
          &#8250;
        </button>
      </div>

      
    </section>
  );
}
export default function App() {
  const [language, setLanguage] = useState("es");
  const [products, setProducts] = useState([]);
  const [sponsoredAds, setSponsoredAds] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState("");
  const menuSubcategories = {
    "Hogar": ["Muebles", "Decoración", "Iluminación", "Textil y ropa de cama", "Cocina y menaje", "Jardín y terraza", "Organización y almacenaje"],
    "Tecnología": ["Móviles y teléfonos", "Ordenadores", "Tablets", "Televisores y pantallas", "Audio y auriculares", "Fotografía", "Accesorios tecnológicos"],
    "Moda": ["Ropa de mujer", "Ropa de hombre", "Calzado", "Bolsos y mochilas", "Relojes y joyería", "Accesorios de moda"],
    "Deporte": ["Fitness y gimnasio", "Ciclismo", "Running", "Deportes de equipo", "Montaña y exterior", "Otros deportes"],
    "Niños": ["Juguetes", "Bebé", "Ropa infantil", "Puericultura", "Juegos educativos", "Paseo y viaje"],
    "Motor": ["Coches y accesorios", "Motocicletas", "Bicicletas y movilidad", "Accesorios de vehículo", "Herramientas de automóvil"],
    "Electrodomésticos": ["Pequeños electrodomésticos", "Grandes electrodomésticos", "Aspiración y limpieza", "Cuidado personal", "Climatización"],
    "Ocio y coleccionismo": ["Videojuegos y consolas", "Libros", "Música", "Películas", "Coleccionismo", "Manualidades y hobbies", "Instrumentos musicales"],
    "Otros": ["Papelería", "Material de oficina", "Herramientas", "Mascotas", "Accesorios", "Otros productos"]
  };

  const [maxPrice, setMaxPrice] = useState("");
  const [town, setTown] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("Indica tu ubicación");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const [condition, setCondition] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadMessage, setLoadMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sellingGuideOpen, setSellingGuideOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersTab, setOrdersTab] = useState("Pedidos");
  const [ordersPeriod, setOrdersPeriod] = useState("3");

  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "",
    price: "",
    town: "",
    condition: "Nuevo",
    description: "",
    image_url: "",
    brand: "",
    stock: "1",
    weight_kg: "",
    package_length_cm: "",
    package_width_cm: "",
    package_height_cm: "",
  });

  const t = translations[language];

  useEffect(() => {
    loadProducts();
  }, []);
  useEffect(() => {
    let cancelled = false;

    async function loadSponsoredAds() {
      if (!supabase) return;

      const now = new Date().toISOString();

      try {
        const { data, error } = await supabase
          .from("ad_creatives")
          .select(`
            id,
            headline,
            body,
            image_url,
            destination_url,
            ad_campaigns!inner(
              id,
              placement_code,
              status,
              payment_status,
              starts_at,
              ends_at
            )
          `)
          .eq("status", "approved")
          .eq("ad_campaigns.status", "approved")
          .eq("ad_campaigns.payment_status", "paid")
          .eq("ad_campaigns.placement_code", "home_carousel")
          .lte("ad_campaigns.starts_at", now)
          .gte("ad_campaigns.ends_at", now);

        if (error) throw error;
        if (!cancelled) setSponsoredAds(data || []);
      } catch (error) {
        console.error("No se han podido cargar los anuncios de Werbox:", error.message);
        if (!cancelled) setSponsoredAds([]);
      }
    }

    loadSponsoredAds();

    return () => {
      cancelled = true;
    };
  }, []);


  async function loadProducts() {
    setLoading(true);
    setLoadMessage("");

    if (!supabase) {
      setProducts([]);
      setLoadMessage(t.setupError);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error cargando anuncios:", error);
      setProducts([]);
      setLoadMessage(t.loadError);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function clearFilters() {
    setSearch("");
    setActiveCategory("");
    setMaxPrice("");
    setTown("");
    setCondition("");
    setFavoritesOnly(false);
    setSort("recent");
  }

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const term = search.trim().toLowerCase();
    if (term) {
      result = result.filter((product) =>
        [
          product.title,
          product.category,
          product.town,
          product.description,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term))
      );
    }

    if (activeCategory) {
      result = result.filter(
        (product) => product.category === activeCategory
      );
    }

    if (town.trim()) {
      result = result.filter((product) =>
        String(product.town || "")
          .toLowerCase()
          .includes(town.trim().toLowerCase())
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      );
    }

    if (condition) {
      result = result.filter(
        (product) => product.condition === condition
      );
    }

    if (favoritesOnly) {
      result = result.filter((product) =>
        favorites.includes(product.id)
      );
    }

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    return result;
  }, [
    products,
    search,
    activeCategory,
    town,
    maxPrice,
    condition,
    favoritesOnly,
    favorites,
    sort,
  ]);

  function openSell() {
    setNotice("");

    if (!supabase) {
      setNotice(t.setupError);
      return;
    }

    setModalOpen(true);
  }

  async function handleSell(event) {
    event.preventDefault();
    setNotice("");

    if (!form.title.trim() || !form.category || !form.town.trim() ||
        form.price === "" || !form.condition) {
      setNotice(t.required);
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setNotice(t.minPrice);
      return;
    }

    if (!supabase) {
      setNotice(t.setupError);
      return;
    }

    setPublishing(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData?.user) {
        setNotice(t.loginRequired);
        setPublishing(false);
        return;
      }

      const newProduct = {
        title: form.title.trim(),
        category: form.category,
        price: Number(form.price),
        town: form.town.trim(),
        condition: form.condition,
        description: form.description.trim(),
        image_url: form.image_url.trim() || null,
        brand: form.brand.trim() || null,
        stock: Math.max(1, Math.floor(Number(form.stock) || 1)),
        weight_kg: form.weight_kg === "" ? null : Number(form.weight_kg),
        package_length_cm: form.package_length_cm === "" ? null : Number(form.package_length_cm),
        package_width_cm: form.package_width_cm === "" ? null : Number(form.package_width_cm),
        package_height_cm: form.package_height_cm === "" ? null : Number(form.package_height_cm),
        user_id: authData.user.id,
      };

      const { error } = await supabase
        .from("products")
        .insert(newProduct);

      if (error) {
        console.error("Error publicando anuncio:", error);
        setNotice(`${t.publishError} ${error.message}`);
        setPublishing(false);
        return;
      }

      setForm({
        title: "",
        category: "",
        price: "",
        town: "",
        condition: "Nuevo",
        description: "",
        image_url: "",
        brand: "",
        stock: "1",
        weight_kg: "",
        package_length_cm: "",
        package_width_cm: "",
        package_height_cm: "",
      });

      setModalOpen(false);
      setNotice(t.published);
      await loadProducts();
    } catch (error) {
      console.error(error);
      setNotice(t.publishError);
    }

    setPublishing(false);
  }


  async function detectDeviceLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Tu navegador no permite detectar la ubicación. Escríbela manualmente.");
      return;
    }

    setLocationLoading(true);
    setLocationMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&accept-language=es`
          );
          if (!response.ok) throw new Error("No se pudo obtener la localidad");

          const data = await response.json();
          const a = data.address || {};
          const place =
            a.city || a.town || a.village || a.municipality ||
            a.suburb || a.county || "";

          if (place) {
            setDeliveryLocation(place);
            setTown(place);
            setLocationMessage("Ubicación detectada. Puedes cambiarla cuando quieras.");
          } else {
            setLocationMessage("No hemos encontrado la localidad. Escríbela manualmente.");
          }
        } catch {
          setLocationMessage("No se pudo convertir la ubicación en una localidad. Escríbela manualmente.");
        } finally {
          setLocationLoading(false);
        }
      },
      () => {
        setLocationLoading(false);
        setLocationMessage("No se ha concedido acceso a la ubicación. Puedes escribir tu localidad.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function openProduct(product) {
    setSelectedProduct(product);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Werbox, inicio">
          <span className="brand-mark">W</span>
          <span>Werbox</span>
        </a>

        <div className="delivery-location">
          <MapPin size={18} />
          <div className="delivery-location-copy">
            <span>Tu ubicación de entrega</span>
            <button type="button" onClick={detectDeviceLocation} disabled={locationLoading}>
              {locationLoading ? "Detectando ubicación…" : deliveryLocation}
            </button>
          </div>
          <button
            type="button"
            className="location-edit"
            onClick={() => {
              const value = window.prompt("Escribe tu localidad o código postal:", town || "");
              if (value && value.trim()) {
                setTown(value.trim());
                setDeliveryLocation(value.trim());
                setLocationMessage("Ubicación actualizada.");
              }
            }}
            aria-label="Cambiar localidad"
            title="Cambiar localidad"
          >
            <ChevronDown size={15} />
          </button>
        </div>

        <form
          className="market-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <label className="sr-only" htmlFor="plazzo-search">Buscar productos nuevos</label>
          <select
            aria-label="Categoría de búsqueda"
            value={activeCategory}
            onChange={(event) => setActiveCategory(event.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories.map((item) => (
              <option key={item.name} value={item.name}>{item.name}</option>
            ))}
          </select>
          <input
            id="plazzo-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar productos nuevos en Werbox"
          />
          <button type="submit" aria-label="Buscar">
            <Search size={21} />
          </button>
        </form>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button header-favorites"
            onClick={() => {
              setFavoritesOnly((value) => !value);
              document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" });
            }}
            aria-label={t.favorites}
            title={t.favorites}
          >
            <Heart size={18} fill={favoritesOnly ? "currentColor" : "none"} />
            <span>{t.favorites}</span>
          </button>

          <label className="language-picker plazzo-locale-picker">
            <span className="sr-only">Idioma y región</span>
            <span className="plazzo-locale-flag" aria-hidden="true">🇪🇸</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label="Idioma"
            >
              <option value="es">ES</option>
              <option value="ca">CA</option>
            </select>
            <ChevronDown size={14} />
          </label>

          <AuthPanel />

          <button
            type="button"
            className="plazzo-orders-button"
            onClick={() => { setOrdersOpen(true); setOrdersTab("Pedidos"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            aria-label="Pedidos"
          >
            <PackageCheck size={19} />
            <span className="plazzo-header-label">
              <small>Consulta tus</small>
              <strong>Pedidos</strong>
            </span>
          </button>

          <button
            type="button"
            className="plazzo-cart-button"
            onClick={() => window.alert("Tu cesta está vacía.")}
            aria-label="Cesta, 0 productos"
          >
            <span className="plazzo-cart-icon">
              <ShoppingCart size={23} />
              <span className="plazzo-cart-count">0</span>
            </span>
            <strong>Cesta</strong>
          </button>

          <button
            type="button"
            className="button button-primary sell-button"
            onClick={openSell}
          >
            <Plus size={17} />
            {t.sell}
          </button>
        </div>
        {locationMessage && (
          <p className="location-message" role="status">{locationMessage}</p>
        )}
      </header>

      {!ordersOpen && (
        <>
      <nav className="market-nav" aria-label="Categorías principales">
        <button
          type="button"
          className="market-nav-all"
          aria-expanded={menuOpen}
          aria-controls="plazzo-drawer"
          onClick={() => setMenuOpen(true)}
        >☰ Todo</button>
        <a href="#explorar" onClick={() => { setActiveCategory(""); setSort("recent"); }}>Novedades</a>
        {categories.map((item) => (
          <button
            type="button"
            key={item.name}
            className={activeCategory === item.name ? "market-nav-active" : ""}
            onClick={() => {
              setActiveCategory(item.name);
              document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            {item.name}
          </button>
        ))}
      </nav>


      {menuOpen && (
        <div className="plazzo-drawer-layer">
          <button
            type="button"
            className="plazzo-drawer-backdrop"
            aria-label="Cerrar menú"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            className="plazzo-drawer"
            id="plazzo-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menú principal de Werbox"
          >
            <div className="plazzo-drawer-header">
              <div className="plazzo-drawer-greeting">
                <span className="plazzo-drawer-greeting-icon">W</span>
                <div>
                  <strong>Hola, bienvenido a Werbox</strong>
                  <span>Descubre productos nuevos</span>
                </div>
              </div>
              <button
                type="button"
                className="plazzo-drawer-close"
                aria-label="Cerrar menú"
                onClick={() => setMenuOpen(false)}
              >×</button>
            </div>

            <div className="plazzo-drawer-content">
              <section className="plazzo-drawer-section">
                <h3>Tendencias</h3>
                <button type="button" className="plazzo-drawer-link"
                  onClick={() => {
                    setActiveCategory("");
                    setSearch("");
                    setFavoritesOnly(false);
                    setSort("recent");
                    setMenuOpen(false);
                    document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                  }}>
                  Últimas novedades <span>›</span>
                </button>
                <button type="button" className="plazzo-drawer-link"
                  onClick={() => {
                    setActiveCategory("");
                    setSearch("");
                    setFavoritesOnly(false);
                    setMenuOpen(false);
                    document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                  }}>
                  Explorar todos los productos <span>›</span>
                </button>
                <button type="button" className="plazzo-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    openSell();
                  }}>
                  Vender en Werbox <span>›</span>
                </button>

                <button type="button" className="plazzo-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    setSellingGuideOpen(true);
                  }}>
                  Cómo vender con Werbox <span>›</span>
                </button>
              </section>

              <section className="plazzo-drawer-section">
                <h3>Comprar por departamento</h3>
                <button type="button" className="plazzo-drawer-link plazzo-drawer-all"
                  onClick={() => {
                    setActiveCategory("");
                    setSearch("");
                    setFavoritesOnly(false);
                    setMenuOpen(false);
                    document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                  }}>
                  Ver todas las categorías <span>›</span>
                </button>

                {categories.map(({name, icon: Icon}) => (
                  <div className="plazzo-drawer-category" key={name}>
                    <button
                      type="button"
                      className={`plazzo-drawer-category-toggle ${activeCategory === name ? "is-active" : ""}`}
                      aria-expanded={expandedCategory === name}
                      onClick={() => setExpandedCategory(current => current === name ? "" : name)}
                    >
                      <span className="plazzo-drawer-category-name">
                        <Icon size={19} strokeWidth={1.7} />
                        {name}
                      </span>
                      <span className={`plazzo-drawer-chevron ${expandedCategory === name ? "is-open" : ""}`}>⌄</span>
                    </button>
                    {expandedCategory === name && (
                      <div className="plazzo-drawer-subcategories">
                        <button type="button" onClick={() => {
                          setActiveCategory(name);
                          setSearch("");
                          setFavoritesOnly(false);
                          setMenuOpen(false);
                          document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                        }}>Ver todo en {name}</button>
                        {(menuSubcategories[name] || []).map(subcategory => (
                          <button type="button" key={subcategory} onClick={() => {
                            setActiveCategory(name);
                            setSearch(subcategory);
                            setFavoritesOnly(false);
                            setMenuOpen(false);
                            document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                          }}>{subcategory}</button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </section>

              <section className="plazzo-drawer-section">
                <h3>Ayuda y ajustes</h3>
                <div className="plazzo-drawer-account">
                  <strong>Mi cuenta</strong>
                  <p>Inicia sesión o crea tu cuenta de Werbox.</p>
                  <AuthPanel />
                </div>
                <div className="plazzo-drawer-setting">
                  <span>Idioma</span>
                  <select value={language} onChange={event => setLanguage(event.target.value)} aria-label="Idioma">
                    <option value="es">Español</option>
                    <option value="ca">Català</option>
                  </select>
                </div>
                <div className="plazzo-drawer-setting">
                  <span>País o región</span><strong>España</strong>
                </div>
                <div className="plazzo-drawer-setting">
                  <span>Moneda</span><strong>EUR (€)</strong>
                </div>
                <button type="button" className="plazzo-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    window.location.href = "mailto:soporte@plazzo.es?subject=Ayuda%20con%20Werbox";
                  }}>
                  Atención al cliente <span>›</span>
                </button>
              </section>
            </div>
          </aside>
        </div>
      )}

      <main>
        


        <SponsoredAdsCarousel />

        <section className="products-section" id="explorar">
          {filtersOpen && (
            <div className="filter-panel">
              <label>
                {t.price}
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="100"
                />
              </label>

              <label>
                {t.town}
                <input
                  value={town}
                  onChange={(event) => setTown(event.target.value)}
                  placeholder={t.townPlaceholder}
                />
              </label>

              <label>
                {t.condition}
                <select
                  value={condition}
                  onChange={(event) => setCondition(event.target.value)}
                >
                  <option value="">{t.allConditions}</option>
                  {conditions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="button button-secondary"
                onClick={clearFilters}
              >
                {t.reset}
              </button>
            </div>
          )}

          {notice && !modalOpen && (
            <div className="notice-message" role="status">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Cerrar aviso"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <LoaderCircle size={30} className="loading-spinner" />
              <p>{t.latest}…</p>
            </div>
          ) : loadMessage ? (
            <div className="empty-state">
              <Package size={30} />
              <p>{loadMessage}</p>
              <button
                type="button"
                className="button button-secondary"
                onClick={loadProducts}
              >
                <RefreshCw size={15} />
                {t.retry}
              </button>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  liked={favorites.includes(product.id)}
                  onFavorite={toggleFavorite}
                  onOpen={openProduct}
                />
              ))}
            </div>
          ) : null}
        </section>

        


      </main>
        </>
      )}

      <footer className="site-footer">
        <a
          href="#inicio"
          className="brand footer-brand"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <span className="brand-mark">W</span>
          <span>Werbox</span>
        </a>

        <p>{t.footer}</p>
        <span className="footer-note">© {new Date().getFullYear()} Werbox</span>
      </footer>

      {sellingGuideOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSellingGuideOpen(false);
            }
          }}
        >
          <section
            className="sell-modal plazzo-selling-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="selling-guide-title"
          >
            <div className="modal-heading">
              <div>
                <span className="section-kicker">WERBOX MARKETPLACE</span>
                <h2 id="selling-guide-title">Cómo vender con Werbox</h2>
                <p>Publicar tu producto es sencillo. Sigue estos pasos.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSellingGuideOpen(false)}
                aria-label="Cerrar guía"
              >
                <X size={20} />
              </button>
            </div>

            <div className="plazzo-selling-guide-content">
              <div className="plazzo-guide-step">
                <span className="plazzo-guide-number">1</span>
                <div>
                  <h3>Entra en la opción de venta</h3>
                  <p>
                    Abre el menú de Werbox y pulsa «Cómo vender con Werbox».
                    Desde esta guía podrás empezar a publicar tu producto.
                  </p>
                </div>
              </div>

              <div className="plazzo-guide-step">
                <span className="plazzo-guide-number">2</span>
                <div>
                  <h3>Inicia sesión o regístrate</h3>
                  <p>
                    Necesitas una cuenta para publicar productos y gestionar
                    tus anuncios y ventas.
                  </p>
                </div>
              </div>

              <div className="plazzo-guide-step">
                <span className="plazzo-guide-number">3</span>
                <div>
                  <h3>Completa la información del producto</h3>
                  <p>
                    Añade fotografías, nombre, categoría, precio, estado y
                    una descripción clara. Completa también el peso y las
                    medidas del paquete cuando se soliciten para el envío.
                  </p>
                </div>
              </div>

              <div className="plazzo-guide-step">
                <span className="plazzo-guide-number">4</span>
                <div>
                  <h3>Envía tu anuncio a revisión</h3>
                  <p>
                    Comprueba que los datos sean correctos y envía el anuncio.
                    Werbox lo revisará antes de publicarlo. Si hay algún
                    problema, sigue las indicaciones para corregirlo.
                  </p>
                </div>
              </div>

              <div className="plazzo-guide-step">
                <span className="plazzo-guide-number">5</span>
                <div>
                  <h3>Gestiona tus ventas</h3>
                  <p>
                    Cuando tu anuncio esté publicado, podrás gestionar tus
                    productos y consultar tu actividad desde tu cuenta.
                  </p>
                </div>
              </div>

              <p className="plazzo-guide-note">
                Publicar en Werbox no tiene comisión por venta.
              </p>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setSellingGuideOpen(false)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  setSellingGuideOpen(false);
                  openSell();
                }}
              >
                Empezar a vender
                <span aria-hidden="true"> ›</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <section
            className="sell-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sell-modal-title"
          >
            <div className="modal-heading">
              <div>
                <span className="section-kicker">WERBOX MARKETPLACE</span>
                <h2 id="sell-modal-title">{t.sellTitle}</h2>
                <p>{t.sellText}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModalOpen(false)}
                aria-label={t.cancel}
              >
                <X size={20} />
              </button>
            </div>

            <form className="sell-form" onSubmit={handleSell}>
              <label>
                {t.productTitle} *
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder={t.productTitlePlaceholder}
                />
              </label>

              <div className="form-row">
                <label>
                  {t.category} *
                  <select
                    required
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                  >
                    <option value="">{t.selectCategory}</option>
                    {categories.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  {t.productPrice} *
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm({ ...form, price: event.target.value })
                    }
                    placeholder="25"
                  />
                </label>
              </div>

              <label>
                {t.productTown} *
                <input
                  required
                  maxLength={100}
                  value={form.town}
                  onChange={(event) =>
                    setForm({ ...form, town: event.target.value })
                  }
                  placeholder={t.townPlaceholder}
                />
              </label>

              <div className="form-row">
                <label>
                  Marca (opcional)
                  <input
                    maxLength={100}
                    value={form.brand}
                    onChange={(event) => setForm({ ...form, brand: event.target.value })}
                    placeholder="Ej. Samsung"
                  />
                </label>
                <label>
                  Unidades disponibles *
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.stock}
                    onChange={(event) => setForm({ ...form, stock: event.target.value })}
                  />
                </label>
              </div>

              <p className="section-kicker">DATOS DEL PAQUETE (OPCIONALES)</p>
              <div className="form-row">
                <label>
                  Peso (kg)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.weight_kg}
                    onChange={(event) => setForm({ ...form, weight_kg: event.target.value })}
                    placeholder="Ej. 2.5"
                  />
                </label>
                <label>
                  Largo (cm)
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.package_length_cm}
                    onChange={(event) => setForm({ ...form, package_length_cm: event.target.value })}
                    placeholder="Ej. 30"
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Ancho (cm)
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.package_width_cm}
                    onChange={(event) => setForm({ ...form, package_width_cm: event.target.value })}
                    placeholder="Ej. 20"
                  />
                </label>
                <label>
                  Alto (cm)
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.package_height_cm}
                    onChange={(event) => setForm({ ...form, package_height_cm: event.target.value })}
                    placeholder="Ej. 15"
                  />
                </label>
              </div>

              <label>
                {t.productCondition} *
                <select
                  required
                  value={form.condition}
                  onChange={(event) =>
                    setForm({ ...form, condition: event.target.value })
                  }
                >
                  {conditions.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>

              <div className="new-product-warning" role="note">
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

              <label>
                {t.description}
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder={t.descriptionPlaceholder}
                />
              </label>

              <label>
                <span className="form-label-with-icon">
                  <ImageIcon size={15} /> {t.imageUrl}
                </span>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(event) =>
                    setForm({ ...form, image_url: event.target.value })
                  }
                  placeholder={t.imagePlaceholder}
                />
              </label>

              {notice && (
                <p className="form-notice" role="alert">{notice}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setModalOpen(false);
                    setNotice("");
                  }}
                >
                  {t.cancel}
                </button>

                <button
                  type="submit"
                  className="button button-primary"
                  disabled={publishing}
                >
                  {publishing ? (
                    <>
                      <LoaderCircle size={16} className="loading-spinner" />
                      {t.publishing}
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {t.publish}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}


      {ordersOpen && (
        <main className="plazzo-orders-page">
          <div className="plazzo-orders-breadcrumb">
            <button type="button" onClick={() => setOrdersOpen(false)}>Mi cuenta</button>
            <span>›</span>
            <strong>Mis pedidos</strong>
          </div>

          <div className="plazzo-orders-title-row">
            <h1>Mis pedidos</h1>
            <span className="plazzo-orders-account-note">Tu actividad de compra en Werbox</span>
          </div>

          <form className="plazzo-orders-search" onSubmit={event => event.preventDefault()}>
            <input
              value={ordersSearch}
              onChange={event => setOrdersSearch(event.target.value)}
              placeholder="Buscar todos los pedidos"
              aria-label="Buscar todos los pedidos"
            />
            <button type="submit">Buscar pedidos</button>
          </form>

          <div className="plazzo-orders-tabs" role="tablist" aria-label="Secciones de pedidos">
            {["Pedidos", "Volver a comprar", "Pendiente de envío", "Amazon Pay"].map(tab => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={ordersTab === tab}
                className={ordersTab === tab ? "is-active" : ""}
                onClick={() => setOrdersTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="plazzo-orders-filter-row">
            <label>
              <strong>0 pedidos realizados en</strong>
              <select value={ordersPeriod} onChange={event => setOrdersPeriod(event.target.value)}>
                <option value="3">últimos 3 meses</option>
                <option value="6">últimos 6 meses</option>
                <option value="12">últimos 12 meses</option>
                <option value="all">todo el historial</option>
              </select>
            </label>
            <button type="button" className="plazzo-orders-transactions" onClick={() => window.alert("Las transacciones estarán disponibles cuando se conecten los pagos y pedidos de Werbox.")}>
              Ver transacciones
            </button>
          </div>

          <section className="plazzo-orders-empty">
            <div className="plazzo-orders-empty-icon"><PackageCheck size={39} strokeWidth={1.5} /></div>
            <h2>
              {ordersTab === "Pedidos" ? "Todavía no tienes pedidos" :
               ordersTab === "Volver a comprar" ? "Aún no tienes productos para volver a comprar" :
               ordersTab === "Pendiente de envío" ? "No tienes pedidos pendientes de envío" :
               "Consulta tus pagos de Werbox"}
            </h2>
            <p>
              {ordersTab === "Pedidos"
                ? "Parece que no has realizado pedidos en los últimos tres meses."
                : ordersTab === "Volver a comprar"
                  ? "Cuando compres productos en Werbox, podrás encontrarlos aquí."
                  : ordersTab === "Pendiente de envío"
                    ? "Aquí aparecerán las compras que estén pendientes de envío."
                    : "La información de pagos aparecerá cuando el sistema de pagos esté conectado."}
            </p>
            <button type="button" className="plazzo-orders-year" onClick={() => { setOrdersPeriod("all"); setOrdersTab("Pedidos"); }}>
              Ver pedidos en 2026
            </button>
            <button type="button" className="plazzo-orders-back" onClick={() => { setOrdersOpen(false); document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" }); }}>
              Volver a explorar productos
            </button>
          </section>
        </main>
      )}

      {selectedProduct && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null);
          }}
        >
          <section
            className="product-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-detail-title"
          >
            <button
              type="button"
              className="detail-close icon-button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="detail-image">
              {selectedProduct.image_url ? (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.title}
                />
              ) : (
                (() => {
                  const Icon =
                    getCategory(selectedProduct.category)?.icon || Package;
                  return <Icon size={80} strokeWidth={1.1} />;
                })()
              )}
            </div>

            <div className="detail-content">
              <span className="section-kicker">
                {selectedProduct.category}
              </span>
              <h2 id="product-detail-title">{selectedProduct.title}</h2>
              <strong className="detail-price">
                {formatPrice(selectedProduct.price)}
              </strong>
              <p className="detail-town">
                <MapPin size={15} /> {selectedProduct.town}
              </p>

              {selectedProduct.condition && (
                <span className="condition-tag detail-condition">
                  {selectedProduct.condition}
                </span>
              )}

              <p className="detail-description">
                {selectedProduct.description || " "}
              </p>

              <button
                type="button"
                className="button button-primary detail-favorite"
                onClick={() => toggleFavorite(selectedProduct.id)}
              >
                <Heart
                  size={17}
                  fill={favorites.includes(selectedProduct.id) ? "currentColor" : "none"}
                />
                {favorites.includes(selectedProduct.id)
                  ? t.favorites
                  : "Añadir a favoritos"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
