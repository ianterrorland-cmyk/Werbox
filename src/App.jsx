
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
  RefreshCw, ShoppingCart, PackageCheck,
  Smartphone,
  Tablet,
  Tv,
  Headphones,
  Lightbulb,
  Cpu,
  Cable,
} from "lucide-react";

import AuthPanel from "./AuthPanel";
import { supabase } from "./lib/supabase";
import "./style.css";

const categoryIcons = {
  "Móviles y telefonía": Smartphone,
  "Informática y ordenadores": Laptop,
  "Tablets y lectores electrónicos": Tablet,
  "Televisores y entretenimiento": Tv,
  "Audio y sonido": Headphones,
  "Gaming y videojuegos": Gamepad2,
  "Fotografía y vídeo": Camera,
  "Smartwatches y wearables": Watch,
  "Hogar inteligente": Lightbulb,
  "Gadgets y electrónica": Package,
  "Componentes y redes": Cpu,
  "Cables, cargadores y accesorios": Cable,
};

const categoryColors = {
  "Móviles y telefonía": "#DDEBFA",
  "Informática y ordenadores": "#E1E7ED",
  "Tablets y lectores electrónicos": "#EAE0F7",
  "Televisores y entretenimiento": "#DDEFF1",
  "Audio y sonido": "#F6E1E8",
  "Gaming y videojuegos": "#E9E8F8",
  "Fotografía y vídeo": "#F9E9CB",
  "Smartwatches y wearables": "#DFF0E5",
  "Hogar inteligente": "#DDEFF1",
  "Gadgets y electrónica": "#EEEAE3",
  "Componentes y redes": "#DDEBFA",
  "Cables, cargadores y accesorios": "#E1E7ED",
};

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
    ordersLoginRequired: "Inicia sesión para consultar tus pedidos.",
    cartPending: "La cesta y el proceso de compra están pendientes de implementación.",
    setupError:
      "No se ha podido conectar con la base de datos. Comprueba la configuración de Supabase.",
    loadError: "No se han podido cargar los anuncios.",
    publishError: "No se ha podido publicar el anuncio.",
    published: "Anuncio enviado a revisión. El equipo de Werbox lo revisará antes de publicarlo.",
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
      "Descobreix mòbils, informàtica, gaming, electrònica i els últims gadgets. Tot el que necessites en tecnologia, en un sol lloc.",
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
    ordersLoginRequired: "Inicia sessió per consultar les teves comandes.",
    cartPending: "La cistella i el procés de compra estan pendents d'implementació.",
    setupError:
      "No s'ha pogut connectar amb la base de dades. Comprova la configuració de Supabase.",
    loadError: "No s'han pogut carregar els anuncis.",
    publishError: "No s'ha pogut publicar l'anunci.",
    published: "Anunci enviat a revisió. L’equip de Werbox el revisarà abans de publicar-lo.",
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

const catalanCategories = {
  "Hogar": "Llar",
  "Tecnología": "Tecnologia",
  "Moda": "Moda",
  "Deporte": "Esport",
  "Niños": "Nens",
  "Motor": "Motor",
  "Electrodomésticos": "Electrodomèstics",
  "Ocio y coleccionismo": "Oci i col·leccionisme",
  "Otros": "Altres",
};

function getCategory(name) {
  return {
    icon: categoryIcons[name] || Package,
    color: categoryColors[name] || "#EEEAE3",
  };
}

function formatPrice(price) {
  return Number(price).toLocaleString(
    "es-ES",
    {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 2,
    }
  );
}

function ProductCard({ product, liked, onFavorite, onOpen }) {
  const category = getCategory(product.category);
  const Icon = category?.icon || Package;
  const condition = product.condition;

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
            <MapPin size={12} /> {product.city}
          </span>
        </div>
      </button>
    </article>
  );
}

const werboxDemoAds = [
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
  const [ads, setAds] = useState([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadAds() {
      if (!supabase) return;

      const { data, error } = await supabase
        .from("home_carousel_items")
        .select("id,title,image_url,destination_url,sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!mounted) return;
      if (!error) setAds(data || []);
    }

    loadAds();

    return () => {
      mounted = false;
    };
  }, []);

  const totalPages = Math.ceil(ads.length / 4);
  const pageAds = ads.slice(page * 4, page * 4 + 4);

  useEffect(() => {
    setPage(current => Math.min(current, Math.max(0, totalPages - 1)));
  }, [totalPages]);

  if (ads.length === 0) return null;

  return (
    <section className="werbox-sponsored-section" aria-label="Anuncios patrocinados">
      <div className="werbox-sponsored-track">
        <div className="werbox-sponsored-carousel">
          {pageAds.map(ad => (
            <a
              className="werbox-sponsored-card"
              key={ad.id}
              href={ad.destination_url || "#"}
              aria-label={`Ver: ${ad.title || "Descubrir"}`}
            >
              <div className="werbox-sponsored-image-wrap">
                <img
                  src={ad.image_url}
                  alt={ad.title || "Imagen destacada"}
                  className="werbox-sponsored-image"
                  loading="lazy"
                />
              </div>
              <div className="werbox-sponsored-copy">
                <h3>{ad.title || "Descubrir"}</h3>
                <span className="werbox-sponsored-link">Descubrir ›</span>
              </div>
            </a>
          ))}
        </div>

        {totalPages > 1 && (
          <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
            padding: "12px 0",
          }}>
            <button
              type="button"
              onClick={() => setPage(current => Math.max(0, current - 1))}
              disabled={page === 0}
              aria-label="Página anterior"
            >
              ‹
            </button>
            <span>{page + 1} / {totalPages}</span>
            <button
              type="button"
              onClick={() => setPage(current => Math.min(totalPages - 1, current + 1))}
              disabled={page >= totalPages - 1}
              aria-label="Página siguiente"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export default function App() {
  const language = "es";
  const [internalPage, setInternalPage] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sort, setSort] = useState("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState("");

  const [maxPrice, setMaxPrice] = useState("");
  const [town, setTown] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("Indica tu ubicación");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const [condition, setCondition] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadMessage, setLoadMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sellStep, setSellStep] = useState(1);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [sellingGuideOpen, setSellingGuideOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailImageIndex, setDetailImageIndex] = useState(0);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState("");

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [specifications, setSpecifications] = useState({});
  const [documentFiles, setDocumentFiles] = useState({});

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

  const werboxSpecFields = [
    // HOGAR
    { category: "Hogar", key: "material", label: "Material", required: true },
    { category: "Hogar", key: "dimensions", label: "Medidas (alto × ancho × fondo, cm)", required: true },
    { category: "Hogar", key: "color", label: "Color" },
    { category: "Hogar", key: "weight", label: "Peso (kg)", type: "number" },
    { category: "Hogar", key: "assembly", label: "¿Requiere montaje?", type: "select", options: ["Sí", "No"] },
    { category: "Hogar", key: "electrical", label: "¿Es eléctrico?", type: "select", options: ["Sí", "No"] },
    { category: "Hogar", key: "voltage", label: "Voltaje", required: true, whenKey: "electrical", whenValue: "Sí" },
    { category: "Hogar", key: "ce_mark", label: "Marcado CE", type: "select", options: ["Sí", "No"], required: true, whenKey: "electrical", whenValue: "Sí" },
    { category: "Hogar", key: "safety_warnings", label: "Advertencias de seguridad" },

    // TECNOLOGÍA
    { category: "Tecnología", key: "model", label: "Modelo", required: true },
    { category: "Tecnología", key: "ean_reference", label: "Referencia / EAN", required: true },
    { category: "Tecnología", key: "warranty_months", label: "Garantía (meses)", type: "number", required: true },
    { category: "Tecnología", key: "ce_mark", label: "Marcado CE", type: "select", options: ["Sí", "No"], required: true },
    { category: "Tecnología", key: "voltage", label: "Voltaje" },
    { category: "Tecnología", key: "charger", label: "Tipo de cargador incluido" },
    { category: "Tecnología", key: "has_battery", label: "¿Lleva batería?", type: "select", options: ["Sí", "No"] },
    { category: "Tecnología", key: "battery_type", label: "Tipo de batería", type: "select", options: ["Litio", "Otra"], required: true, whenKey: "has_battery", whenValue: "Sí" },
    { category: "Tecnología", key: "battery_capacity", label: "Capacidad de batería (mAh)", type: "number", required: true, whenKey: "has_battery", whenValue: "Sí" },
    { category: "Tecnología", key: "box_contents", label: "Contenido de la caja" },
    { category: "Tecnología", key: "manual_language", label: "Idioma de las instrucciones" },
    { category: "Tecnología", key: "proof_of_origin", label: "Factura o prueba de procedencia", type: "document", required: true },

    // MODA
    { category: "Moda", key: "gender", label: "Género", type: "select", options: ["Mujer", "Hombre", "Unisex", "Infantil"], required: true },
    { category: "Moda", key: "size", label: "Talla", required: true },
    { category: "Moda", key: "color", label: "Color", required: true },
    { category: "Moda", key: "composition", label: "Composición y porcentaje de materiales", required: true },
    { category: "Moda", key: "washing", label: "Instrucciones de lavado" },
    { category: "Moda", key: "manufacturer_reference", label: "Referencia del fabricante", required: true },
    { category: "Moda", key: "brand_authorization", label: "Autorización o factura del proveedor de marca", type: "document", required: true },
    { category: "Moda", key: "is_jewelry", label: "¿Es reloj o joyería?", type: "select", options: ["Sí", "No"] },
    { category: "Moda", key: "jewelry_material", label: "Material de la pieza", required: true, whenKey: "is_jewelry", whenValue: "Sí" },
    { category: "Moda", key: "authenticity_certificate", label: "Certificado de autenticidad", type: "document", required: true, whenKey: "is_jewelry", whenValue: "Sí" },

    // DEPORTE
    { category: "Deporte", key: "sport_use", label: "Deporte o uso previsto", required: true },
    { category: "Deporte", key: "model", label: "Modelo", required: true },
    { category: "Deporte", key: "reference", label: "Referencia", required: true },
    { category: "Deporte", key: "size", label: "Talla" },
    { category: "Deporte", key: "material", label: "Material" },
    { category: "Deporte", key: "weight", label: "Peso (kg)", type: "number" },
    { category: "Deporte", key: "max_load", label: "Carga máxima (kg)", type: "number" },
    { category: "Deporte", key: "is_protection", label: "¿Es casco, protección o equipo de escalada?", type: "select", options: ["Sí", "No"] },
    { category: "Deporte", key: "homologation", label: "Norma de homologación", required: true, whenKey: "is_protection", whenValue: "Sí" },
    { category: "Deporte", key: "ce_mark", label: "Marcado CE", type: "select", options: ["Sí", "No"], required: true, whenKey: "is_protection", whenValue: "Sí" },
    { category: "Deporte", key: "is_electric", label: "¿Es eléctrico?", type: "select", options: ["Sí", "No"] },
    { category: "Deporte", key: "voltage", label: "Voltaje", required: true, whenKey: "is_electric", whenValue: "Sí" },

    // NIÑOS
    { category: "Niños", key: "recommended_age", label: "Edad recomendada", required: true },
    { category: "Niños", key: "max_weight", label: "Peso máximo soportado (kg)", type: "number" },
    { category: "Niños", key: "ce_mark", label: "Marcado CE", type: "select", options: ["Sí", "No"], required: true },
    { category: "Niños", key: "applicable_standard", label: "Norma aplicable", required: true },
    { category: "Niños", key: "small_parts", label: "¿Contiene piezas pequeñas?", type: "select", options: ["Sí", "No"], required: true },
    { category: "Niños", key: "materials", label: "Materiales", required: true },
    { category: "Niños", key: "safety_warnings", label: "Advertencias de seguridad", required: true },
    { category: "Niños", key: "manufacturer_address", label: "Dirección del fabricante", required: true },
    { category: "Niños", key: "instruction_manual", label: "Manual de instrucciones", type: "document", required: true },
    { category: "Niños", key: "is_car_seat", label: "¿Es silla de coche?", type: "select", options: ["Sí", "No"] },
    { category: "Niños", key: "car_seat_approval", label: "Homologación ECE R44 o R129/i-Size", required: true, whenKey: "is_car_seat", whenValue: "Sí" },
    { category: "Niños", key: "car_seat_group", label: "Grupo de silla", required: true, whenKey: "is_car_seat", whenValue: "Sí" },

    // MOTOR
    { category: "Motor", key: "oem_reference", label: "Referencia OEM", required: true },
    { category: "Motor", key: "vehicle_brand", label: "Marca del vehículo compatible", required: true },
    { category: "Motor", key: "vehicle_model_year", label: "Modelo y año del vehículo", required: true },
    { category: "Motor", key: "warranty_months", label: "Garantía (meses)", type: "number", required: true },
    { category: "Motor", key: "power", label: "Potencia" },
    { category: "Motor", key: "voltage", label: "Voltaje" },
    { category: "Motor", key: "safety_part", label: "¿Es pieza de seguridad (frenos, dirección, airbag o cinturón)?", type: "select", options: ["Sí", "No"] },
    { category: "Motor", key: "approval_document", label: "Documento de homologación", type: "document", required: true, whenKey: "safety_part", whenValue: "Sí" },
    { category: "Motor", key: "electric_mobility", label: "¿Es patinete o movilidad eléctrica?", type: "select", options: ["Sí", "No"] },
    { category: "Motor", key: "max_speed", label: "Velocidad máxima", required: true, whenKey: "electric_mobility", whenValue: "Sí" },
    { category: "Motor", key: "battery", label: "Tipo y características de batería", required: true, whenKey: "electric_mobility", whenValue: "Sí" },
    { category: "Motor", key: "conformity_certificate", label: "Certificado de conformidad", type: "document", required: true, whenKey: "electric_mobility", whenValue: "Sí" },

    // ELECTRODOMÉSTICOS
    { category: "Electrodomésticos", key: "model", label: "Modelo", required: true },
    { category: "Electrodomésticos", key: "ean_reference", label: "Referencia / EAN", required: true },
    { category: "Electrodomésticos", key: "power_w", label: "Potencia (W)", type: "number", required: true },
    { category: "Electrodomésticos", key: "voltage", label: "Voltaje", required: true },
    { category: "Electrodomésticos", key: "energy_class", label: "Clase energética" },
    { category: "Electrodomésticos", key: "ce_mark", label: "Marcado CE", type: "select", options: ["Sí", "No"], required: true },
    { category: "Electrodomésticos", key: "warranty_months", label: "Garantía (meses)", type: "number", required: true },
    { category: "Electrodomésticos", key: "dimensions", label: "Medidas" },
    { category: "Electrodomésticos", key: "weight", label: "Peso (kg)", type: "number" },
    { category: "Electrodomésticos", key: "spanish_manual", label: "Manual en español", type: "document", required: true },
    { category: "Electrodomésticos", key: "safety_warnings", label: "Advertencias de uso para calefacción o climatización" },

    // OCIO Y COLECCIONISMO
    { category: "Ocio y coleccionismo", key: "product_type", label: "Tipo de producto", required: true },
    { category: "Ocio y coleccionismo", key: "edition", label: "Edición o versión" },
    { category: "Ocio y coleccionismo", key: "language", label: "Idioma" },
    { category: "Ocio y coleccionismo", key: "platform", label: "Plataforma (videojuegos o consolas)", required: true, whenSubcategory: "Videojuegos y consolas" },
    { category: "Ocio y coleccionismo", key: "pegi", label: "Clasificación PEGI", whenSubcategory: "Videojuegos y consolas" },
    { category: "Ocio y coleccionismo", key: "author", label: "Autor", required: true, whenSubcategory: "Libros" },
    { category: "Ocio y coleccionismo", key: "publisher", label: "Editorial", required: true, whenSubcategory: "Libros" },
    { category: "Ocio y coleccionismo", key: "isbn", label: "ISBN", required: true, whenSubcategory: "Libros" },
    { category: "Ocio y coleccionismo", key: "format", label: "Formato", required: true, whenSubcategory: "Música" },
    { category: "Ocio y coleccionismo", key: "record_label", label: "Sello discográfico", whenSubcategory: "Música" },
    { category: "Ocio y coleccionismo", key: "official_license", label: "Licencia oficial", type: "select", options: ["Sí", "No"], required: true, whenSubcategory: "Coleccionismo" },
    { category: "Ocio y coleccionismo", key: "serial_number", label: "Número de serie", whenSubcategory: "Coleccionismo" },
    { category: "Ocio y coleccionismo", key: "authenticity_certificate", label: "Certificado de autenticidad", type: "document", required: true, whenSubcategory: "Coleccionismo" },
    { category: "Ocio y coleccionismo", key: "model", label: "Modelo del instrumento", required: true, whenSubcategory: "Instrumentos musicales" },

    // OTROS
    { category: "Otros", key: "intended_use", label: "Descripción detallada del uso", required: true },
    { category: "Otros", key: "composition", label: "Composición o materiales", required: true },
    { category: "Otros", key: "dimensions", label: "Medidas" },
    { category: "Otros", key: "weight", label: "Peso (kg)", type: "number" },
    { category: "Otros", key: "ce_if_applicable", label: "Marcado CE (si aplica)" },
    { category: "Otros", key: "safety_warnings", label: "Advertencias de seguridad" },
    { category: "Otros", key: "target_species", label: "Especie destinataria (si es para mascotas)", whenSubcategory: "Mascotas" },
    { category: "Otros", key: "no_restricted_substances", label: "Confirmo que no contiene medicamentos ni sustancias restringidas", type: "select", options: ["Sí", "No"], required: true },
    { category: "Otros", key: "not_prohibited", label: "Confirmo que no es un producto prohibido o regulado", type: "select", options: ["Sí", "No"], required: true },
  ];

  const visibleWerboxFields = werboxSpecFields.filter((field) =>
    field.category === form.category &&
    (!field.whenKey || specifications[field.whenKey] === field.whenValue) &&
    (!field.whenSubcategory || selectedSubcategory === field.whenSubcategory)
  );

  const internalPages = {
    about: ["Sobre Werbox", "Werbox es un marketplace que conecta a personas que buscan productos con quienes los ofrecen. Werbox actúa como intermediario y no vende inventario propio."],
    how: ["Cómo funciona", "Explora los productos, consulta sus detalles y contacta con quien los vende. Antes de comprar, comprueba las condiciones, el precio y la entrega. Para vender, crea un anuncio con información veraz y espera a que se revise."],
    jobs: ["Trabaja con nosotros", "Cuéntanos tu experiencia, tus habilidades y cómo te gustaría contribuir al desarrollo de Werbox."],
    sustainability: ["Sostenibilidad", "Queremos facilitar el acceso a productos y fomentar decisiones de compra más conscientes. Trabajamos para mejorar la información y la experiencia de compra. No atribuimos a Werbox resultados ambientales que todavía no hayamos medido."],
    contact: ["Contacto", "Envíanos tu consulta mediante el formulario. El envío quedará pendiente de conectar con un servicio seguro."],
    collaboration: ["Colaboraciones y marcas", "¿Representas a una marca o empresa? Cuéntanos quiénes sois, qué colaboración proponéis y qué presupuesto tenéis previsto."],
    sell: ["Vender en Werbox", "Para publicar un producto, utiliza el formulario de venta de Werbox. Necesitarás iniciar sesión. Los anuncios deben incluir información exacta y pasar el proceso de revisión."],
    sellingGuide: ["Cómo empezar a vender", "1. Inicia sesión o crea tu cuenta. 2. Abre la opción Vender. 3. Añade título, categoría, precio, localidad, descripción e imágenes. 4. Completa la información de marca y envío que corresponda. 5. Envía el anuncio a revisión. La publicación no debe considerarse aprobada hasta que el sistema lo confirme."],
    manageProducts: ["Gestionar mis productos", "Desde aquí podrás consultar tus anuncios, su estado de revisión y las opciones disponibles para modificarlos. La gestión completa de anuncios todavía debe conectarse."],
    advertising: ["Publicidad y productos destacados", "Estamos preparando las opciones de promoción para marcas y vendedores. Las tarifas, la duración, las condiciones y el pago deberán mostrarse claramente antes de contratar una promoción. Actualmente no se puede contratar desde esta página."],
    brand: ["Colaborar como marca o empresa", "Presenta tu empresa y la propuesta de colaboración mediante nuestro formulario."],
    account: ["Mi cuenta", "Utiliza el acceso de la cabecera para registrarte o iniciar sesión sin salir de Werbox."],
    orders: ["Mis compras y pedidos", "Consulta tus pedidos desde la opción Pedidos de la cabecera. El sistema de pedidos y pagos todavía está pendiente de completar."],
    favorites: ["Mis favoritos", "Utiliza el icono de favoritos de la cabecera para ver los productos que has marcado."],
    payments: ["Métodos de pago", "Werbox prevé utilizar Stripe para los pagos de la plataforma. Los métodos disponibles, el proceso de pago y cualquier función de tarjetas guardadas dependerán de la integración efectiva. No se afirma que los pagos estén ya operativos."],
    shipping: ["Envíos y entregas", "Antes de confirmar una compra, será necesario conocer el método de entrega, el coste y los plazos aplicables. El cálculo automático de envío está pendiente de implementación."],
    help: ["Centro de ayuda", "Encuentra información sobre las cuentas, la publicación de anuncios, las compras, los pagos y las entregas. Si necesitas ayuda, utiliza la página de Atención al cliente."],
    support: ["Atención al cliente", "Describe tu consulta e indica cómo podemos responderte. El envío del formulario requiere conectar un canal seguro de atención."],
    safePurchase: ["Compra segura", "Revisa la información del producto y las condiciones antes de pagar. Las medidas de seguridad y cualquier protección aplicable dependerán de las funciones efectivamente implementadas y de las condiciones de cada operación."],
    returns: ["Devoluciones y reembolsos", "Las devoluciones y los reembolsos se regirán por la legislación aplicable y las condiciones que correspondan a cada operación. Esta información deberá completarse y revisarse legalmente antes de publicar una política definitiva."],
    report: ["Denunciar un anuncio", "Puedes informar de anuncios sospechosos, productos prohibidos, datos engañosos o posibles fraudes. El formulario necesita una conexión segura para enviar y gestionar las denuncias."],
    accessibility: ["Accesibilidad", "Queremos que Werbox pueda utilizarse con teclado, lectores de pantalla y distintos dispositivos. Si encuentras una barrera de acceso, descríbela para que podamos revisarla. El formulario de aviso necesita conexión segura."],
    legal: ["Aviso legal", "Esta página deberá incluir la identidad y los datos legales del titular de Werbox, así como la información exigida por la normativa aplicable. Los datos del titular deben completarse antes de publicar el aviso."],
    terms: ["Condiciones de uso", "Las condiciones deberán explicar el funcionamiento del marketplace, las obligaciones de compradores y vendedores, las reglas de los anuncios y las responsabilidades aplicables. El texto definitivo requiere revisión legal."],
    privacy: ["Política de privacidad", "La política deberá explicar qué datos se recogen, para qué se utilizan, su base jurídica, los plazos de conservación, los destinatarios y cómo ejercer los derechos de protección de datos. Debe ajustarse a las operaciones reales de Werbox."],
    cookies: ["Política de cookies", "La política deberá identificar las cookies y tecnologías utilizadas, sus finalidades, duración y proveedores, de acuerdo con la configuración real del sitio."],
    cookieSettings: ["Configuración de cookies", "Los controles para aceptar, rechazar o configurar cookies no esenciales deben conectarse al sistema de consentimiento del sitio. Todavía no se puede afirmar que esta página cambie las preferencias efectivas."],
    faq: ["Preguntas frecuentes", "Respuestas orientativas sobre el funcionamiento de Werbox. Las funciones que todavía no estén disponibles se indican expresamente."],
    communityRules: ["Normas de la comunidad", "Las personas usuarias deben actuar de forma honesta, respetuosa y conforme a la ley. Estas normas deberán completarse y aplicarse mediante procedimientos de moderación."],
    prohibitedItems: ["Productos prohibidos y propiedad intelectual", "No publiques artículos cuya venta esté prohibida por la ley, productos falsificados ni contenido que infrinja derechos de terceros. La lista definitiva debe adaptarse a la legislación aplicable y a las categorías admitidas en Werbox."],
    reviews: ["Reseñas y valoraciones", "Las reseñas deben reflejar experiencias auténticas y no deben comprarse, manipularse ni utilizarse para acosar o engañar. La publicación y moderación de valoraciones dependerán de las funciones disponibles."],
    commissions: ["Comisiones y tarifas", "Werbox no debe anunciar tarifas ni comisiones hasta que estén aprobadas y configuradas. Antes de confirmar una operación o promoción, deberán mostrarse claramente los importes aplicables y quién los paga."],
    professionalSellers: ["Información para vendedores profesionales", "Los vendedores que actúen como profesionales deberán facilitar la información legal que corresponda. Los procesos de verificación, identificación y presentación de datos deben completarse antes de anunciar que están operativos."],
    affiliate: ["Programa de afiliación", "El programa de afiliación está pendiente de definir. No se ofrecen actualmente comisiones, enlaces de seguimiento ni condiciones de participación desde esta página."],
    sitemap: ["Mapa del sitio", "Desde el pie de página puedes acceder a la información de Werbox, las opciones para vender, las páginas de compras y cuenta, el centro de ayuda y la documentación legal."]
  };

  const internalPageDetails = {
    faq: [
      { title: "¿Necesito una cuenta?", text: "Puedes explorar los productos sin registrarte. Para utilizar las funciones de compra o venta que requieran una cuenta, deberás iniciar sesión." },
      { title: "¿Cómo publico un producto?", text: "Inicia sesión, abre Vender, completa los datos del producto y envía el anuncio a revisión. No lo consideres aprobado hasta recibir una confirmación del sistema." },
      { title: "¿Werbox vende los productos?", text: "Werbox funciona como marketplace intermediario y no vende inventario propio. Las condiciones concretas de cada operación deben mostrarse antes de contratar." },
      { title: "¿Qué métodos de pago y entregas hay disponibles?", text: "Dependerán de las integraciones que estén activas. No introduzcas datos de pago fuera de un proceso de pago habilitado por la plataforma." },
      { title: "¿Cómo puedo informar de un problema?", text: "Utiliza Atención al cliente o Denunciar un anuncio. Mientras los formularios no estén conectados a un servicio seguro, no se transmiten las solicitudes." }
    ],
    communityRules: [
      { title: "Información honesta", text: "Describe el producto con precisión e indica su estado real, precio, características, defectos relevantes y condiciones de entrega." },
      { title: "Respeto y seguridad", text: "No se permiten amenazas, acoso, discriminación, suplantación de identidad, fraude ni solicitudes de datos sensibles innecesarios." },
      { title: "Reseñas auténticas", text: "No publiques valoraciones falsas, compradas, coordinadas para manipular la reputación ni que revelen información privada." },
      { title: "Moderación", text: "Los anuncios pueden ser revisados y requerir correcciones. Las medidas aplicables deben comunicarse de acuerdo con las reglas y la normativa correspondiente." }
    ],
    prohibitedItems: [
      { title: "Artículos ilegales o peligrosos", text: "No publiques productos cuya venta, distribución o posesión esté prohibida o restringida y no cumplas los requisitos legales aplicables." },
      { title: "Falsificaciones y productos engañosos", text: "No publiques falsificaciones ni atribuyas a un producto una marca, origen, autenticidad o característica que no puedas justificar." },
      { title: "Derechos de terceros", text: "Utiliza únicamente imágenes, marcas, textos y materiales para los que tengas autorización o derechos suficientes." },
      { title: "Aplicación de las reglas", text: "Esta información es una guía inicial, no una lista legal exhaustiva. La política definitiva deberá concretar categorías prohibidas, restricciones y procedimiento de denuncia." }
    ],
    reviews: [
      { title: "Experiencias reales", text: "Valora únicamente experiencias propias y describe los hechos de manera objetiva." },
      { title: "Contenido permitido", text: "No publiques datos personales de terceros, amenazas, insultos, publicidad encubierta ni acusaciones que no puedas fundamentar." },
      { title: "Revisión de contenido", text: "El procedimiento para denunciar, revisar o impugnar valoraciones debe publicarse cuando esté implementado." }
    ],
    commissions: [
      { title: "Transparencia de precios", text: "Antes de confirmar una operación, deben conocerse el precio del producto, los gastos de envío y cualquier comisión o cargo aplicable." },
      { title: "Tarifas pendientes", text: "Los porcentajes, importes, impuestos, responsables del pago y condiciones de devolución de tarifas están pendientes de aprobación y configuración. No se debe interpretar esta página como una oferta comercial vigente." },
      { title: "Promociones", text: "Los productos destacados y la publicidad solo deberán contratarse cuando se muestren previamente el precio, la duración, el alcance y las condiciones." }
    ],
    professionalSellers: [
      { title: "Identificación y transparencia", text: "Cuando corresponda legalmente, deberán recogerse y mostrarse los datos identificativos del vendedor profesional y la información exigida para sus ofertas." },
      { title: "Obligaciones del vendedor", text: "Cada vendedor es responsable de cumplir las obligaciones que le correspondan en materia de información, fiscalidad, seguridad de producto, garantías y derechos de consumidores." },
      { title: "Verificación pendiente", text: "Los documentos solicitados, las verificaciones y la forma de mostrar los datos deberán definirse antes de habilitar esta función." }
    ],
    affiliate: [
      { title: "Estado del programa", text: "El programa no está habilitado por esta página. No se generan enlaces de afiliación ni derechos a comisión." },
      { title: "Condiciones futuras", text: "Si se activa, Werbox deberá publicar los requisitos de participación, el método de seguimiento, la atribución de ventas, las comisiones, los pagos y las reglas publicitarias." }
    ],
    sitemap: [
      { title: "Conócenos", text: "Sobre Werbox, Cómo funciona, Trabaja con nosotros, Sostenibilidad, Contacto y Colaboraciones." },
      { title: "Vender", text: "Vender en Werbox, Cómo empezar a vender, Gestionar mis productos, Publicidad y productos destacados, y Vendedores profesionales." },
      { title: "Compras y ayuda", text: "Mi cuenta, Mis compras y pedidos, Mis favoritos, Métodos de pago, Envíos y entregas, Preguntas frecuentes, Compra segura y Denunciar un anuncio." },
      { title: "Legal y comunidad", text: "Aviso legal, Condiciones de uso, Política de privacidad, Política de cookies, Configuración de cookies, Normas de la comunidad y Productos prohibidos." }
    ]
  };

  function navigatePage(page) {
    setInternalPage(page);
    setOrdersOpen(false);
    setMenuOpen(false);
    setSellingGuideOpen(false);
    setModalOpen(false);
    setSelectedProduct(null);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "auto" });
    window.history.replaceState(null, "", page ? `#pagina/${page}` : "#inicio");
  }

  function submitInternalForm(event) {
    event.preventDefault();
    setNotice("Este formulario todavía no envía datos. Falta conectar el envío seguro con el servidor.");
  }



  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);


  useEffect(() => {
    const openOrdersFromAccount = () => {
      setOrdersOpen(true);
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.addEventListener("werbox:show-orders", openOrdersFromAccount);
    return () =>
      window.removeEventListener("werbox:show-orders", openOrdersFromAccount);
  }, []);

  async function loadCategories() {
    if (!supabase) {
      setCategories([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("product_categories")
        .select("id,name,subcategories,sort_order")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Error cargando categorías de Werbox:", error);
        setCategories([]);
        return;
      }

      setCategories((data || []).map(category => ({
        ...category,
        icon: categoryIcons[category.name] || Package,
        color: categoryColors[category.name] || "#EEEAE3",
        subcategories: Array.isArray(category.subcategories)
          ? category.subcategories
          : [],
      })));
    } catch (error) {
      console.error("Error cargando categorías de Werbox:", error);
      setCategories([]);
    }
  }

  async function loadProducts() {
    setLoading(true);
    setLoadMessage("");

    if (!supabase) {
      setProducts([]);
      setLoadMessage(t.setupError);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("products")
        .select("id,title,category,subcategory,price,city,condition,description,image_url,image_urls,brand,stock,specifications,video_urls,created_at")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) {
        setProducts([]);
        setLoadMessage(t.loadError);
      } else {
        setProducts(data || []);
      }
    } catch {
      setProducts([]);
      setLoadMessage(t.loadError);
    } finally {
      setLoading(false);
    }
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
          product.subcategory,
          product.city,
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
        String(product.city || "")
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

  function requestAuthentication() {
    window.dispatchEvent(new Event("werbox:auth-required"));
  }

  async function openSell() {
    setNotice("");

    if (!supabase) {
      setNotice(t.setupError);
      return;
    }

    // Abrimos la pestaña durante el clic para evitar bloqueadores de ventanas.
    const onboardingTab = window.open("about:blank", "_blank");

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        onboardingTab?.close();
        setNotice(t.publishError);
        return;
      }

      if (!data.user) {
        onboardingTab?.close();
        setNotice(t.loginRequired);
        requestAuthentication();
        return;
      }

      const { data: vendor, error: vendorError } = await supabase
        .from("vendor_profiles")
        .select("is_active, seller_details")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (vendorError) throw vendorError;

      const details = vendor?.seller_details || {};
      const minorPending =
        details.minor === true &&
        details.guardian_verification !== "verified";

      if (vendor?.is_active === true && !minorPending) {
        onboardingTab?.close();
        setSellStep(1);
        setSelectedSubcategory("");
        setForm((previous) => ({ ...previous, category: "" }));
        setModalOpen(true);
        return;
      }

      if (onboardingTab) {
        onboardingTab.location.href = vendor
          ? "/vendedores"
          : "/vendedores/alta";
      } else {
        window.location.assign(vendor ? "/vendedores" : "/vendedores/alta");
      }
    } catch {
      onboardingTab?.close();
      setNotice(t.publishError);
    }
  }

  async function openOrders() {
    setNotice("");
    if (!supabase) {
      setNotice(t.setupError);
      return;
    }

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        setNotice(t.loadError);
        return;
      }
      if (!data.user) {
        setNotice(t.ordersLoginRequired);
        requestAuthentication();
        return;
      }
      setOrdersOpen(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setNotice(t.loadError);
    }
  }

  function handleImageSelection(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const accepted = [];

    for (const file of incoming) {
      if (!allowed.includes(file.type)) {
        setNotice("Selecciona imágenes JPG, PNG o WebP.");
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setNotice("Cada imagen puede ocupar como máximo 5 MB.");
        continue;
      }
      accepted.push(file);
    }

    setImageFiles((current) => {
      const combined = [...current, ...accepted];
      if (combined.length > 8) {
        setNotice("Puedes añadir un máximo de 8 imágenes por anuncio.");
        return combined.slice(0, 8);
      }
      return combined;
    });

    setImagePreviews((current) => {
      const combined = [...current, ...accepted.map((file) => URL.createObjectURL(file))];
      return combined.slice(0, 8);
    });

    if (accepted.length) setNotice("");
  }

  function removeSelectedImage(index) {
    setImagePreviews((current) => {
      if (current[index]) URL.revokeObjectURL(current[index]);
      return current.filter((_, i) => i !== index);
    });
    setImageFiles((current) => current.filter((_, i) => i !== index));
  }

  async function handleSell(event) {
    event.preventDefault();
    setNotice("");

    if (
      !form.title.trim() || !form.category ||
      !form.town.trim() || form.price === "" ||
      !form.description.trim() || !form.brand.trim() ||
      !form.manufacturer.trim() || !form.country_of_origin.trim() ||
      form.shipping_lead_time === "" || !form.legality_declaration ||
      !form.stock || Number(form.stock) < 1
    ) {
      setNotice("Completa todos los datos generales obligatorios y acepta la declaración legal.");
      return;
    }

    if (imageFiles.length < 3) {
      setNotice("Debes añadir al menos 3 fotografías reales del producto.");
      return;
    }

    const missingSpec = visibleWerboxFields.find((field) => {
      if (!field.required) return false;
      if (field.type === "document") return !documentFiles[field.key];
      return !String(specifications[field.key] ?? "").trim();
    });

    if (missingSpec) {
      setNotice(`Completa el campo obligatorio: ${missingSpec.label}.`);
      return;
    }

    const invalidDocument = Object.entries(documentFiles).find(([, file]) =>
      file && (
        !["application/pdf", "image/jpeg", "image/png"].includes(file.type) ||
        file.size > 10 * 1024 * 1024
      )
    );

    if (invalidDocument) {
      setNotice("Los documentos deben ser PDF, JPG o PNG y no superar 10 MB.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      setNotice(t.minPrice);
      return;
    }

    const packageFields = [
      ["peso", form.weight_kg, 0],
      ["largo", form.package_length_cm, 0],
      ["ancho", form.package_width_cm, 0],
      ["alto", form.package_height_cm, 0],
    ];

    const invalidPackageField = packageFields.find(([, value, minimum]) => {
      if (value === "") return false;
      const numericValue = Number(value);
      return !Number.isFinite(numericValue) || numericValue < minimum;
    });

    if (invalidPackageField) {
      setNotice(
        `Completa correctamente el ${invalidPackageField[0]} del paquete.`
      );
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

      if (authError) {
        setNotice(t.publishError);
        setPublishing(false);
        return;
      }

      if (!authData?.user) {
        setNotice(t.loginRequired);
        requestAuthentication();
        setPublishing(false);
        return;
      }

      const uploadedImageUrls = [];

      for (const file of imageFiles) {
        const extension = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        }[file.type];

        const imagePath = `${authData.user.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(imagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          setNotice(`No se ha podido subir una imagen: ${uploadError.message}`);
          setPublishing(false);
          return;
        }

        const { data: publicImage } = supabase.storage
          .from("product-images")
          .getPublicUrl(imagePath);

        if (!publicImage?.publicUrl) {
          setNotice("No se ha podido obtener la dirección de una imagen.");
          setPublishing(false);
          return;
        }

        uploadedImageUrls.push(publicImage.publicUrl);
      }

      const legacyImageUrl = form.image_url.trim() || null;
      const allImageUrls = uploadedImageUrls.length
        ? uploadedImageUrls
        : (legacyImageUrl ? [legacyImageUrl] : []);

      const newProduct = {
        id: crypto.randomUUID(),
        title: form.title.trim(),
        category: form.category,
        price: Number(form.price),
        city: form.town.trim(),
        condition: "Nuevo",
        description: form.description.trim(),
        image_url: allImageUrls[0] || null,
        image_urls: allImageUrls,
        brand: form.brand.trim(),
        manufacturer: form.manufacturer.trim(),
        country_of_origin: form.country_of_origin.trim(),
        shipping_lead_time: Number(form.shipping_lead_time),
        legality_declaration: true,
        legality_accepted_at: new Date().toISOString(),
        specifications: Object.fromEntries(
          Object.entries(specifications).filter(([, value]) =>
            value !== "" && value !== null && value !== undefined
          )
        ),
        stock: Math.max(1, Math.floor(Number(form.stock) || 1)),
        weight_kg: form.weight_kg === "" ? null : Number(form.weight_kg),
        package_length_cm: form.package_length_cm === "" ? null : Number(form.package_length_cm),
        package_width_cm: form.package_width_cm === "" ? null : Number(form.package_width_cm),
        package_height_cm: form.package_height_cm === "" ? null : Number(form.package_height_cm),
        seller_id: authData.user.id,
        status: "pending_review",
        moderation_status: "pending_review",
        published_at: null,
      };

      const { error } = await supabase
        .from("products")
        .insert(newProduct);

      if (error) {
        setNotice(
          `${t.publishError} ${error.message}` +
          (error.code ? ` (${error.code})` : "")
        );
        setPublishing(false);
        return;
      }

      let documentNotice = "";
      const uploadedDocuments = [];

      for (const [documentType, file] of Object.entries(documentFiles)) {
        if (!file) continue;

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${authData.user.id}/${newProduct.id}/${crypto.randomUUID()}-${safeName}`;

        const { error: documentUploadError } = await supabase.storage
          .from("product-documents")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (documentUploadError) {
          documentNotice = ` El producto se ha guardado, pero no se pudo subir el documento "${file.name}". Contacta con soporte antes de que se revise.`;
          console.error("Error al subir documento:", documentUploadError);
          break;
        }

        uploadedDocuments.push({
          product_id: newProduct.id,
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
          documentNotice = " Los archivos se han subido, pero no se pudieron registrar para revisión. Contacta con soporte.";
          console.error("Error al registrar documentos:", documentRowsError);
        }
      }

      let aiNotice = "";
      try {
        const { data: aiData, error: aiError } = await supabase.functions.invoke(
          "review-product",
          { body: { product_id: newProduct.id } }
        );

        if (aiError || !aiData?.success) {
          aiNotice =
            "El anuncio está guardado y pendiente de revisión. El análisis automático no se ha podido completar; el administrador podrá revisarlo manualmente. " +
            (aiData?.error || aiError?.message || "");
        } else {
          const aiLabels = {
            ready: "La IA ha completado las comprobaciones.",
            review: "La IA recomienda revisar algunos datos.",
            rejected: "La IA ha detectado posibles incidencias que revisará el administrador.",
            error: "El análisis automático ha tenido un problema técnico."
          };
          aiNotice =
            (aiLabels[aiData.ai_review_status] || "Análisis automático completado.") +
            " El anuncio sigue pendiente de decisión del equipo de Werbox.";
        }
      } catch (aiError) {
        console.error("No se pudo iniciar la revisión automática:", aiError);
        aiNotice =
          "El anuncio está guardado y pendiente de revisión manual. El análisis automático no se ha podido iniciar.";
      }

      imagePreviews.forEach((preview) => URL.revokeObjectURL(preview));
      setImageFiles([]);
      setImagePreviews([]);
      setSpecifications({});
      setDocumentFiles({});
      setSelectedSubcategory("");

      setForm({
        title: "",
        category: "",
        price: "",
        town: "",
        condition: "Nuevo",
        description: "",
        image_url: "",
        brand: "",
        manufacturer: "",
        country_of_origin: "",
        shipping_lead_time: "",
        legality_declaration: false,
        stock: "1",
        weight_kg: "",
        package_length_cm: "",
        package_width_cm: "",
        package_height_cm: "",
      });

      setModalOpen(false);
      setNotice((aiNotice || t.published) + documentNotice);
      await loadProducts();
    } catch (error) {
      setNotice(
        `${t.publishError} ${error.message || "Error de conexión desconocido."}`
      );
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
    setDetailImageIndex(0);
    setDetailQuantity(1);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" onClick={(event) => { event.preventDefault(); navigatePage(null); }} aria-label="Werbox, inicio">
          <img
            className="brand-logo-image"
            src="/werbox-logo.jpg"
            alt="Werbox"
          />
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
          <label className="sr-only" htmlFor="werbox-search">Buscar productos nuevos</label>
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
            id="werbox-search"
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


          <AuthPanel />

          <button
            type="button"
            className="werbox-orders-button"
            onClick={openOrders}
            aria-label="Pedidos"
          >
            <PackageCheck size={19} />
            <span className="werbox-header-label">
              <small>Consulta tus</small>
              <strong>Pedidos</strong>
            </span>
          </button>

          <button
            type="button"
            className="werbox-cart-button"
            onClick={() => setNotice(t.cartPending)}
            aria-label="Cesta, pendiente de implementación"
          >
            <span className="werbox-cart-icon">
              <ShoppingCart size={23} />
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

      {!ordersOpen && !internalPage && !selectedProduct && (
        <>
      <nav className="market-nav" aria-label="Categorías principales">
        <button
          type="button"
          className="market-nav-all"
          aria-expanded={menuOpen}
          aria-controls="werbox-drawer"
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
        <div className="werbox-drawer-layer">
          <button
            type="button"
            className="werbox-drawer-backdrop"
            aria-label="Cerrar menú"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            className="werbox-drawer"
            id="werbox-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menú principal de Werbox"
          >
            <div className="werbox-drawer-header">
              <div className="werbox-drawer-greeting">
                <span className="werbox-drawer-greeting-icon">W</span>
                <div>
                  <strong>Hola, bienvenido a Werbox</strong>
                  <span>Descubre productos nuevos</span>
                </div>
              </div>
              <button
                type="button"
                className="werbox-drawer-close"
                aria-label="Cerrar menú"
                onClick={() => setMenuOpen(false)}
              >×</button>
            </div>

            <div className="werbox-drawer-content">
              <section className="werbox-drawer-section">
                <h3>Tendencias</h3>
                <button type="button" className="werbox-drawer-link"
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
                <button type="button" className="werbox-drawer-link"
                  onClick={() => {
                    setActiveCategory("");
                    setSearch("");
                    setFavoritesOnly(false);
                    setMenuOpen(false);
                    document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                  }}>
                  Explorar todos los productos <span>›</span>
                </button>
                <button type="button" className="werbox-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    openSell();
                  }}>
                  Vender en Werbox <span>›</span>
                </button>

                <button type="button" className="werbox-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    setSellingGuideOpen(true);
                  }}>
                  Cómo vender con Werbox <span>›</span>
                </button>
              </section>

              <section className="werbox-drawer-section">
                <h3>Comprar por departamento</h3>
                <button type="button" className="werbox-drawer-link werbox-drawer-all"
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
                  <div className="werbox-drawer-category" key={name}>
                    <button
                      type="button"
                      className={`werbox-drawer-category-toggle ${activeCategory === name ? "is-active" : ""}`}
                      aria-expanded={expandedCategory === name}
                      onClick={() => setExpandedCategory(current => current === name ? "" : name)}
                    >
                      <span className="werbox-drawer-category-name">
                        <Icon size={19} strokeWidth={1.7} />
                        {name}
                      </span>
                      <span className={`werbox-drawer-chevron ${expandedCategory === name ? "is-open" : ""}`}>⌄</span>
                    </button>
                    {expandedCategory === name && (
                      <div className="werbox-drawer-subcategories">
                        <button type="button" onClick={() => {
                          setActiveCategory(name);
                          setSearch("");
                          setFavoritesOnly(false);
                          setMenuOpen(false);
                          document.getElementById("explorar")?.scrollIntoView({behavior:"smooth"});
                        }}>Ver todo en {name}</button>
                        {(categories.find(category => category.name === name)?.subcategories || []).map(subcategory => (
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

              <section className="werbox-drawer-section">
                <h3>Ayuda y ajustes</h3>
                <div className="werbox-drawer-account">
                  <strong>Mi cuenta</strong>
                  <p>Inicia sesión o crea tu cuenta de Werbox.</p>
                  <AuthPanel />
                </div>
                <div className="werbox-drawer-setting">
                  <span>País o región</span><strong>España</strong>
                </div>
                <div className="werbox-drawer-setting">
                  <span>Moneda</span><strong>EUR (€)</strong>
                </div>
                <button type="button" className="werbox-drawer-link"
                  onClick={() => {
                    setMenuOpen(false);
                    window.location.href = "mailto:soporte@werbox.es?subject=Ayuda%20con%20Werbox";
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


      {internalPage && internalPages[internalPage] && (
        <main className="werbox-internal-page">
          <button
            type="button"
            className="werbox-internal-back"
            onClick={() => navigatePage(null)}
          >
            ← Volver al inicio
          </button>

          <article className="werbox-internal-card">
            <span className="section-kicker">WERBOX</span>
            <h1>{internalPages[internalPage][0]}</h1>
            <p className="werbox-internal-intro">{internalPages[internalPage][1]}</p>

            {internalPageDetails[internalPage] && (
              <div className="werbox-internal-details">
                {internalPageDetails[internalPage].map((section) => (
                  <section key={section.title}>
                    <h2>{section.title}</h2>
                    <p>{section.text}</p>
                  </section>
                ))}
              </div>
            )}

            {["jobs", "contact", "collaboration", "brand", "support", "report", "accessibility"].includes(internalPage) && (
              <form className="werbox-internal-form" onSubmit={submitInternalForm}>
                {["collaboration", "brand"].includes(internalPage) && (
                  <>
                    <label>Nombre de la marca o empresa
                      <input name="company" required autoComplete="organization" />
                    </label>
                    <label>Persona de contacto
                      <input name="contactPerson" required autoComplete="name" />
                    </label>
                    <label>Web de la empresa
                      <input name="website" type="url" placeholder="https://" />
                    </label>
                    <label>Tipo de colaboración
                      <select name="collaborationType" required defaultValue="">
                        <option value="" disabled>Selecciona una opción</option>
                        <option>Publicidad</option>
                        <option>Productos destacados</option>
                        <option>Colaboración comercial</option>
                        <option>Inversión</option>
                        <option>Otra propuesta</option>
                      </select>
                    </label>
                    <label>Presupuesto o inversión prevista
                      <input name="budget" placeholder="Indica importe y moneda, si corresponde" />
                    </label>
                  </>
                )}

                {internalPage === "jobs" && (
                  <>
                    <label>Experiencia y habilidades
                      <textarea name="experience" rows="4" required />
                    </label>
                    <label>¿Cómo te gustaría contribuir?
                      <textarea name="contribution" rows="4" required />
                    </label>
                  </>
                )}

                {internalPage === "report" && (
                  <>
                    <label>Enlace o identificador del anuncio
                      <input name="listing" required />
                    </label>
                    <label>Motivo de la denuncia
                      <select name="reason" required defaultValue="">
                        <option value="" disabled>Selecciona un motivo</option>
                        <option>Posible fraude</option>
                        <option>Producto prohibido</option>
                        <option>Información engañosa</option>
                        <option>Otro motivo</option>
                      </select>
                    </label>
                  </>
                )}

                {internalPage === "accessibility" && (
                  <label>Describe la barrera de accesibilidad
                    <textarea name="barrier" rows="4" required />
                  </label>
                )}

                {["contact", "support"].includes(internalPage) && (
                  <label>Motivo de la consulta
                    <select name="reason" required defaultValue="">
                      <option value="" disabled>Selecciona un motivo</option>
                      <option>Cuenta y acceso</option>
                      <option>Compra o pedido</option>
                      <option>Venta o anuncio</option>
                      <option>Pagos o entregas</option>
                      <option>Privacidad</option>
                      <option>Otro motivo</option>
                    </select>
                  </label>
                )}

                <label>Nombre
                  <input name="name" autoComplete="name" required />
                </label>
                <label>Correo electrónico de respuesta
                  <input name="email" type="email" autoComplete="email" required />
                </label>
                {["collaboration", "brand"].includes(internalPage) && (
                  <label>Propuesta y detalles
                    <textarea name="proposal" rows="5" required />
                  </label>
                )}
                {!["jobs", "accessibility"].includes(internalPage) && (
                  <label>Mensaje
                    <textarea name="message" rows="5" required />
                  </label>
                )}
                <button type="submit" className="button button-primary">
                  Preparar solicitud
                </button>
                <p className="werbox-form-disclaimer">
                  El formulario aún no transmite ni almacena los datos. No incluyas información confidencial.
                </p>
                {notice && <p className="werbox-form-notice" role="status">{notice}</p>}
              </form>
            )}

            {internalPage === "sell" && (
              <button type="button" className="button button-primary" onClick={openSell}>
                Abrir formulario de venta
              </button>
            )}
            {internalPage === "sellingGuide" && (
              <button type="button" className="button button-primary" onClick={() => navigatePage("sell")}>
                Ir a vender
              </button>
            )}
            {internalPage === "account" && (
              <p>Usa el acceso de cuenta de la cabecera para iniciar sesión o registrarte.</p>
            )}
            {internalPage === "orders" && (
              <button type="button" className="button button-primary" onClick={openOrders}>
                Consultar mis pedidos
              </button>
            )}
            {internalPage === "favorites" && (
              <button type="button" className="button button-primary" onClick={() => {
                setFavoritesOnly(true);
                navigatePage(null);
              }}>
                Ver mis favoritos
              </button>
            )}
            {internalPage === "manageProducts" && (
              <button type="button" className="button button-primary" onClick={openSell}>
                Publicar un producto
              </button>
            )}
            {internalPage === "help" && (
              <button type="button" className="button button-primary" onClick={() => navigatePage("support")}>
                Contactar con atención al cliente
              </button>
            )}
          </article>
        </main>
      )}


      {!selectedProduct && (
      <footer className="site-footer">
        <button
          type="button"
          className="footer-back-top"
          onClick={() => internalPage ? navigatePage(null) : window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          {internalPage ? "Volver al inicio" : "Volver arriba"}
        </button>

        <div className="footer-main">
          <div className="footer-brand-column">
            <button type="button" className="brand footer-brand" onClick={() => navigatePage(null)}>
              <img
                className="brand-logo-image footer-logo-image"
                src="/werbox-logo.jpg"
                alt="Werbox"
              />
            </button>
            <p>{t.footer}</p>
            <span className="footer-local-note">Un mercado para descubrir, vender y conectar.</span>
          </div>

          <div className="footer-links-column">
            <h3>Conócenos</h3>
            <button onClick={() => navigatePage("about")}>Sobre Werbox</button>
            <button onClick={() => navigatePage("how")}>Cómo funciona</button>
            <button onClick={() => navigatePage("jobs")}>Trabaja con nosotros</button>
            <button onClick={() => navigatePage("sustainability")}>Sostenibilidad</button>
            <button onClick={() => navigatePage("contact")}>Contacto</button>
            <button onClick={() => navigatePage("collaboration")}>Colaboraciones</button>
          </div>

          <div className="footer-links-column">
            <h3>Gana dinero con Werbox</h3>
            <button onClick={() => navigatePage("sell")}>Vender en Werbox</button>
            <button onClick={() => navigatePage("sellingGuide")}>Cómo empezar a vender</button>
            <button onClick={() => navigatePage("manageProducts")}>Gestionar mis productos</button>
            <button onClick={() => navigatePage("advertising")}>Publicidad y productos destacados</button>
            <button onClick={() => navigatePage("brand")}>Colaborar como marca o empresa</button>
          </div>

          <div className="footer-links-column">
            <h3>Compras y cuenta</h3>
            <button onClick={() => navigatePage("account")}>Mi cuenta</button>
            <button onClick={() => navigatePage("orders")}>Mis compras y pedidos</button>
            <button onClick={() => navigatePage("favorites")}>Mis favoritos</button>
            <button onClick={() => navigatePage("payments")}>Métodos de pago</button>
            <button onClick={() => navigatePage("shipping")}>Envíos y entregas</button>
          </div>

          <div className="footer-links-column">
            <h3>Ayuda y seguridad</h3>
            <button onClick={() => navigatePage("help")}>Centro de ayuda</button>
            <button onClick={() => navigatePage("support")}>Atención al cliente</button>
            <button onClick={() => navigatePage("safePurchase")}>Compra segura</button>
            <button onClick={() => navigatePage("returns")}>Devoluciones y reembolsos</button>
            <button onClick={() => navigatePage("report")}>Denunciar un anuncio</button>
            <button onClick={() => navigatePage("accessibility")}>Accesibilidad</button>
            <button onClick={() => navigatePage("faq")}>Preguntas frecuentes</button>
            <button onClick={() => navigatePage("communityRules")}>Normas de la comunidad</button>
            <button onClick={() => navigatePage("prohibitedItems")}>Productos prohibidos</button>
            <button onClick={() => navigatePage("reviews")}>Reseñas y valoraciones</button>
            <button onClick={() => navigatePage("professionalSellers")}>Vendedores profesionales</button>
            <button onClick={() => navigatePage("commissions")}>Comisiones y tarifas</button>
          </div>
        </div>

        <div className="footer-bottom">
          <button type="button" className="footer-bottom-brand" onClick={() => navigatePage(null)}>Werbox</button>
          <div className="footer-legal-links">
            <button onClick={() => navigatePage("legal")}>Aviso legal</button>
            <button onClick={() => navigatePage("terms")}>Condiciones de uso</button>
            <button onClick={() => navigatePage("privacy")}>Política de privacidad</button>
            <button onClick={() => navigatePage("cookies")}>Política de cookies</button>
            <button onClick={() => navigatePage("cookieSettings")}>Configuración de cookies</button>
            <button onClick={() => navigatePage("affiliate")}>Programa de afiliación</button>
            <button onClick={() => navigatePage("sitemap")}>Mapa del sitio</button>
          </div>
          <span className="footer-note">© {new Date().getFullYear()} Werbox</span>
        </div>
      </footer>
      )}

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
            className="sell-modal werbox-selling-guide"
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

            <div className="werbox-selling-guide-content">
              <div className="werbox-guide-step">
                <span className="werbox-guide-number">1</span>
                <div>
                  <h3>Entra en la opción de venta</h3>
                  <p>
                    Abre el menú de Werbox y pulsa «Cómo vender con Werbox».
                    Desde esta guía podrás empezar a publicar tu producto.
                  </p>
                </div>
              </div>

              <div className="werbox-guide-step">
                <span className="werbox-guide-number">2</span>
                <div>
                  <h3>Inicia sesión o regístrate</h3>
                  <p>
                    Necesitas una cuenta para publicar productos y gestionar
                    tus anuncios y ventas.
                  </p>
                </div>
              </div>

              <div className="werbox-guide-step">
                <span className="werbox-guide-number">3</span>
                <div>
                  <h3>Completa la información del producto</h3>
                  <p>
                    Añade fotografías, nombre, categoría, precio, estado y
                    una descripción clara. Completa también el peso y las
                    medidas del paquete cuando se soliciten para el envío.
                  </p>
                </div>
              </div>

              <div className="werbox-guide-step">
                <span className="werbox-guide-number">4</span>
                <div>
                  <h3>Envía tu anuncio a revisión</h3>
                  <p>
                    Comprueba que los datos sean correctos y envía el anuncio.
                    Werbox lo revisará antes de publicarlo. Si hay algún
                    problema, sigue las indicaciones para corregirlo.
                  </p>
                </div>
              </div>

              <div className="werbox-guide-step">
                <span className="werbox-guide-number">5</span>
                <div>
                  <h3>Gestiona tus ventas</h3>
                  <p>
                    Cuando tu anuncio esté publicado, podrás gestionar tus
                    productos y consultar tu actividad desde tu cuenta.
                  </p>
                </div>
              </div>

              <p className="werbox-guide-note">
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

              {sellStep === 1 && (
                <div className="werbox-category-step">
                  <div className="werbox-step-heading">
                    <span className="section-kicker">PASO 1 DE 2</span>
                    <h3>¿Qué producto quieres vender?</h3>
                    <p>Selecciona la categoría de tu producto.</p>
                  </div>

                  <div className="werbox-category-picker">
                    {categories.map((item) => {
                      const CategoryIcon = item.icon || Package;
                      return (
                        <button
                          type="button"
                          key={item.id || item.name}
                          className={`werbox-category-option ${form.category === item.name ? "is-selected" : ""}`}
                          onClick={() => {
                            setForm((previous) => ({
                              ...previous,
                              category: item.name,
                            }));
                            setSelectedSubcategory("");
                          }}
                        >
                          <CategoryIcon size={22} />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>


                  <div className="werbox-step-actions">
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={!form.category}
                      onClick={() => {
                        setNotice("");
                        setSellStep(2);
                      }}
                    >
                      Seguir la publicación
                    </button>
                  </div>
                </div>
              )}

              {sellStep === 2 && (
                <>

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
                  Categoría
                  <div className="werbox-selected-category">
                    <strong>{form.category}</strong>
                  </div>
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

              <p className="section-kicker">DATOS DEL PAQUETE (OBLIGATORIOS)</p>
              <div className="form-row">
                <label>
                  Peso (kg) *
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.weight_kg}
                    onChange={(event) => setForm({ ...form, weight_kg: event.target.value })}
                    placeholder="Ej. 2.5"
                  />
                </label>
                <label>
                  Largo (cm) *
                  <input
                    required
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
                  Ancho (cm) *
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.package_width_cm}
                    onChange={(event) => setForm({ ...form, package_width_cm: event.target.value })}
                    placeholder="Ej. 20"
                  />
                </label>
                <label>
                  Alto (cm) *
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.1"
                    value={form.package_height_cm}
                    onChange={(event) => setForm({ ...form, package_height_cm: event.target.value })}
                    placeholder="Ej. 15"
                  />
                </label>
              </div>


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

              <div className="form-row">
                <label>
                  Fabricante *
                  <input required value={form.manufacturer || ""} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
                </label>
                <label>
                  País de origen *
                  <input required value={form.country_of_origin || ""} onChange={(e) => setForm({ ...form, country_of_origin: e.target.value })} placeholder="España" />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Plazo de envío (días) *
                  <input required type="number" min="1" step="1" value={form.shipping_lead_time || ""} onChange={(e) => setForm({ ...form, shipping_lead_time: e.target.value })} />
                </label>
                <label>
                  Marca *
                  <input required maxLength={100} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Marca del producto" />
                </label>
              </div>

              <div className="werbox-specifications">
                <p className="section-kicker">ESPECIFICACIONES DEL PRODUCTO</p>
                {visibleWerboxFields.map((field) => (
                  <label key={field.key}>
                    {field.label}{field.required ? " *" : ""}
                    {field.type === "document" ? (
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        required={Boolean(field.required)}
                        onChange={(e) => setDocumentFiles((current) => ({
                          ...current,
                          [field.key]: e.target.files?.[0] || null
                        }))}
                      />
                    ) : field.type === "select" ? (
                      <select
                        required={Boolean(field.required)}
                        value={specifications[field.key] || ""}
                        onChange={(e) => setSpecifications((current) => ({
                          ...current,
                          [field.key]: e.target.value
                        }))}
                      >
                        <option value="">Selecciona una opción</option>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type === "number" ? "number" : "text"}
                        min={field.type === "number" ? "0" : undefined}
                        required={Boolean(field.required)}
                        value={specifications[field.key] || ""}
                        onChange={(e) => setSpecifications((current) => ({
                          ...current,
                          [field.key]: e.target.value
                        }))}
                      />
                    )}
                  </label>
                ))}
              </div>

              <label className="werbox-legality-declaration">
                <input
                  type="checkbox"
                  required
                  checked={Boolean(form.legality_declaration)}
                  onChange={(e) => setForm({ ...form, legality_declaration: e.target.checked })}
                />
                Declaro que tengo derecho a vender este producto, que es nuevo,
                auténtico y que cumple la normativa aplicable. *
              </label>

              <div className="werbox-image-field">
                <span className="form-label-with-icon">
                  <ImageIcon size={15} /> Fotografías reales del producto (mínimo 3 y máximo 8)
                </span>
                <label
                  className="werbox-image-dropzone"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    handleImageSelection(event.dataTransfer.files);
                  }}
                >
                  <input
                    className="werbox-image-input"
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Elegir fotografías del producto"
                    onChange={(event) => {
                      handleImageSelection(event.target.files);
                      event.target.value = "";
                    }}
                  />
                  <div className="werbox-image-empty">
                    <ImageIcon size={30} />
                    <strong>Arrastra aquí tus fotografías</strong>
                    <span>o haz clic para elegir varias desde tu ordenador</span>
                    <small>Obligatorias 3 fotografías · JPG, PNG o WebP · Máximo 5 MB por foto</small>
                  </div>
                </label>
                {imagePreviews.length > 0 && (
                  <div className="werbox-image-gallery">
                    {imagePreviews.map((preview, index) => (
                      <div className="werbox-image-thumb" key={preview}>
                        <img src={preview} alt={`Fotografía ${index + 1} del producto`} />
                        <span>{index === 0 ? "Principal" : `Foto ${index + 1}`}</span>
                        <button
                          type="button"
                          onClick={() => removeSelectedImage(index)}
                          aria-label={`Quitar fotografía ${index + 1}`}
                        >
                          Quitar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {notice && (
                <p className="form-notice" role="alert">{notice}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setNotice("");
                    setSellStep(1);
                  }}
                >
                  Volver
                </button>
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
                            </>
              )}
</form>
          </section>
        </div>
      )}


      {ordersOpen && (
        <main className="werbox-orders-page">
          <div className="werbox-orders-breadcrumb">
            <button type="button" onClick={() => setOrdersOpen(false)}>Volver a la tienda</button>
            <span>›</span>
            <strong>Mis pedidos</strong>
          </div>

          <div className="werbox-orders-title-row">
            <h1>Mis pedidos</h1>
            <span className="werbox-orders-account-note">Tu actividad de compra en Werbox</span>
          </div>

          <section className="werbox-orders-empty">
            <div className="werbox-orders-empty-icon"><PackageCheck size={39} strokeWidth={1.5} /></div>
            <h2>La consulta de pedidos está pendiente</h2>
            <p>
              El sistema de pedidos y pagos todavía no está conectado. No hay
              datos de compras disponibles para mostrar.
            </p>
            <button type="button" className="werbox-orders-back" onClick={() => { setOrdersOpen(false); document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth" }); }}>
              Volver a explorar productos
            </button>
          </section>
        </main>
      )}

      {selectedProduct && (
        <main className="werbox-product-page">
          <div className="werbox-product-breadcrumb">
            <button type="button" onClick={() => setSelectedProduct(null)}>
              Volver a explorar
            </button>
            <span>›</span>
            <span>{selectedProduct.category}</span>
          </div>

          {(() => {
            const images = Array.isArray(selectedProduct.image_urls)
              ? selectedProduct.image_urls.filter(Boolean)
              : [];
            const allImages = images.length
              ? images
              : (selectedProduct.image_url ? [selectedProduct.image_url] : []);
            const activeImage = allImages[detailImageIndex] || allImages[0];
            const videos = Array.isArray(selectedProduct.video_urls)
              ? selectedProduct.video_urls.filter(Boolean)
              : [];
            const specifications =
              selectedProduct.specifications &&
              typeof selectedProduct.specifications === "object" &&
              !Array.isArray(selectedProduct.specifications)
                ? Object.entries(selectedProduct.specifications).filter(
                    ([key, value]) =>
                      key && value !== null && value !== undefined &&
                      String(value).trim() !== ""
                  )
                : [];

            return (
              <>

                {/* CARRUSEL DE PRODUCTOS RELACIONADOS */}
                {(() => {
                  const relatedProducts = products
                    .filter((product) =>
                      product.id !== selectedProduct.id &&
                      product.status === "active" &&
                      (
                        product.category === selectedProduct.category
                      )
                    )
                    .slice(0, 40);

                  if (!relatedProducts.length) return null;

                  return (
                    <section className="werbox-related-products">
                      <h2>Productos relacionados</h2>
                      <div className="werbox-related-track">
                        {relatedProducts.map((product) => {
                          const image =
                            product.image_url ||
                            (Array.isArray(product.image_urls)
                              ? product.image_urls[0]
                              : "");

                          const rating = Number(product.werbox_rating);

                          return (
                            <button
                              type="button"
                              className="werbox-related-card"
                              key={product.id}
                              onClick={() => openProduct(product)}
                            >
                              <div className="werbox-related-image">
                                {image
                                  ? <img src={image} alt={product.title} />
                                  : <span>Sin imagen</span>}
                              </div>
                              <div className="werbox-related-info">
                                <span className="werbox-related-name">
                                  {product.title}
                                </span>
                                <strong className="werbox-related-price">
                                  {Number(product.price).toLocaleString("es-ES", {
                                    style: "currency",
                                    currency: "EUR"
                                  })}
                                </strong>
                                {Number.isFinite(rating) &&
                                  rating >= 0 &&
                                  rating <= 5 && (
                                    <span className="werbox-related-rating">
                                      <span className="werbox-related-stars">
                                        {"★".repeat(Math.round(rating))}
                                        {"☆".repeat(5 - Math.round(rating))}
                                      </span>
                                      {rating.toFixed(1)}/5
                                    </span>
                                  )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })()}
                <div className="werbox-product-layout">
                  <section className="werbox-product-gallery" aria-label="Galería del producto">
                    <div className="werbox-product-thumbnails">
                      {allImages.map((url, index) => (
                        <button
                          type="button"
                          key={`${url}-${index}`}
                          className={`werbox-product-thumb ${index === detailImageIndex ? "is-active" : ""}`}
                          onClick={() => setDetailImageIndex(index)}
                          aria-label={`Ver fotografía ${index + 1}`}
                        >
                          <img src={url} alt="" />
                        </button>
                      ))}
                    </div>

                    <div className="werbox-product-main-media">
                      {activeImage ? (
                        <img
                          src={activeImage}
                          alt={selectedProduct.title}
                        />
                      ) : (
                        (() => {
                          const Icon =
                            getCategory(selectedProduct.category)?.icon || Package;
                          return <Icon size={90} strokeWidth={1.1} />;
                        })()
                      )}
                    </div>

                    {videos.length > 0 && (
                      <div className="werbox-product-videos">
                        <h3>Vídeos del producto</h3>
                        {videos.map((url, index) => (
                          <video
                            key={`${url}-${index}`}
                            src={url}
                            controls
                            preload="metadata"
                            aria-label={`Vídeo ${index + 1} del producto`}
                          />
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="werbox-product-information">
                    <span className="section-kicker">
                      {selectedProduct.category}
                    </span>

                    <h1 id="product-detail-title">{selectedProduct.title}</h1>

                    {selectedProduct.brand && (
                      <p className="werbox-product-brand">
                        Marca: <strong>{selectedProduct.brand}</strong>
                      </p>
                    )}

                    <div className="werbox-product-price">
                      {formatPrice(selectedProduct.price)}
                    </div>

                    <div className="werbox-product-meta">
                      {selectedProduct.condition && (
                        <span className="condition-tag">
                          {selectedProduct.condition}
                        </span>
                      )}
                      {selectedProduct.city && (
                        <span className="werbox-product-location">
                          <MapPin size={15} />
                          {selectedProduct.city}
                        </span>
                      )}
                    </div>

                    <div className="werbox-product-divider" />

                    <h2>Descripción del producto</h2>
                    <p className="werbox-product-description">
                      {selectedProduct.description ||
                        "El vendedor no ha añadido una descripción."}
                    </p>

                    {specifications.length > 0 && (
                      <section className="werbox-product-specifications">
                        <h2>Características y especificaciones</h2>
                        <dl>
                          {specifications.map(([key, value]) => (
                            <div key={key} className="werbox-specification-row">
                              <dt>{key.replace(/[_-]/g, " ")}</dt>
                              <dd>
                                {typeof value === "object"
                                  ? JSON.stringify(value)
                                  : String(value)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    )}

                    <button
                      type="button"
                      className="button button-secondary werbox-detail-favorite"
                      onClick={() => toggleFavorite(selectedProduct.id)}
                    >
                      <Heart
                        size={17}
                        fill={favorites.includes(selectedProduct.id)
                          ? "currentColor"
                          : "none"}
                      />
                      {favorites.includes(selectedProduct.id)
                        ? "Guardado en favoritos"
                        : "Añadir a favoritos"}
                    </button>
                  </section>

                  <aside className="werbox-product-buybox">
                    <span className="section-kicker">COMPRA EN WERBOX</span>
                    <div className="werbox-buybox-price">
                      {formatPrice(selectedProduct.price)}
                    </div>

                    <p className="werbox-buybox-note">
                      Producto anunciado por un vendedor independiente.
                    </p>

                    {selectedProduct.stock !== null &&
                      selectedProduct.stock !== undefined && (
                        <p className="werbox-buybox-stock">
                          Unidades indicadas por el vendedor:{" "}
                          <strong>{selectedProduct.stock}</strong>
                        </p>
                      )}

                    <label className="werbox-quantity-label">
                      Cantidad
                      <input
                        type="number"
                        min="1"
                        max={selectedProduct.stock || undefined}
                        value={detailQuantity}
                        onChange={(event) => {
                          const value = Math.max(
                            1,
                            Math.floor(Number(event.target.value) || 1)
                          );
                          setDetailQuantity(
                            selectedProduct.stock
                              ? Math.min(value, Number(selectedProduct.stock))
                              : value
                          );
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      className="button button-primary werbox-buy-button"
                      disabled
                      title="La cesta estará disponible cuando se implemente el proceso de compra."
                    >
                      Añadir a la cesta
                    </button>

                    <button
                      type="button"
                      className="button button-secondary werbox-buy-button"
                      disabled
                      title="El pago estará disponible cuando se implemente el proceso de compra."
                    >
                      Comprar ahora
                    </button>

                    <p className="werbox-buybox-legal">
                      La cesta y el pago todavía no están disponibles.
                      Consulta con el vendedor las condiciones de entrega
                      y devolución antes de realizar una compra.
                    </p>
                  </aside>
                </div>
              </>
            );
          })()}
        </main>
      )}
    </div>
  );
}
