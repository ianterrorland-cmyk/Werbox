// Tarifas oficiales configurables de Werbox Vendedores.
// Los porcentajes representan la comisión de la modalidad sin cuota mensual.

export const VENDOR_CATEGORIES = [
  {
    name: "Tecnología",
    subcategories: [
      ["Maquinaria industrial y B2B", 3.5],
      ["Energía solar y renovables", 4.0],
      ["Productos industriales y científicos", 5.0, true],
      ["Smartphones y tablets", 5.0],
      ["Informática y portátiles", 5.5],
      ["Monitores y componentes de PC", 5.5, true],
      ["Videoconsolas y videojuegos", 6.0],
      ["Smartwatches y wearables", 6.0, true],
      ["Software en caja", 6.0, true],
      ["Seguridad y videovigilancia", 6.4],
      ["TV, audio y vídeo", 6.5],
      ["Drones", 6.9],
      ["Fotografía y cámaras", 7.0],
      ["Impresoras, tinta y tóner", 7.0, true],
      ["Smart home y domótica", 8.0],
      ["Auriculares y audio personal", 9.0, true],
      ["Cargadores, baterías y pilas", 12.0, true],
      ["Fundas y accesorios de móvil", 14.0, true],
      ["Accesorios electrónicos y cables", 13.5],
    ],
  },
  {
    name: "Hogar y electrodomésticos",
    subcategories: [
      ["Electrodomésticos grandes", 7.5],
      ["Climatización y calefacción", 7.5, true],
      ["Seguridad del hogar y cerraduras", 8.0, true],
      ["Piscinas y spa", 8.9],
      ["Pequeño electrodoméstico", 9.0],
      ["Baño y fontanería", 9.0, true],
      ["Muebles", 9.5],
      ["Iluminación", 9.8],
      ["Limpieza del hogar y droguería", 10.0, true],
      ["Cocina y menaje", 10.2],
      ["Hogar y decoración", 11.0],
      ["Organización y almacenaje", 11.0, true],
      ["Alfombras y cortinas", 12.0, true],
      ["Ropa de cama y textil hogar", 12.2],
    ],
  },
  {
    name: "Bricolaje, jardín e industria",
    subcategories: [
      ["Ferretería y material eléctrico", 7.8],
      ["Ropa de trabajo y EPIs", 7.9],
      ["Embalaje y logística", 8.0, true],
      ["Bricolaje y herramientas", 8.5],
      ["Jardín y exterior", 9.2],
    ],
  },
  {
    name: "Moda y complementos",
    subcategories: [
      ["Joyería y relojes", 12.0],
      ["Gafas y óptica (gafas de sol)", 12.4],
      ["Calzado", 12.5],
      ["Equipaje y viajes", 11.6],
      ["Moda infantil y bebé", 13.0],
      ["Ropa deportiva", 13.2],
      ["Moda hombre", 14.0],
      ["Lencería y ropa interior", 14.2],
      ["Moda mujer", 14.5],
      ["Bolsos y complementos", 15.0],
    ],
  },
  {
    name: "Belleza y salud",
    subcategories: [
      ["Material sanitario no regulado", 4.5],
      ["Cuidado personal y parafarmacia", 10.0],
      ["Perfumería", 10.5],
      ["Belleza y cosmética", 11.5],
    ],
  },
  {
    name: "Motor y movilidad",
    subcategories: [
      ["Neumáticos", 6.8],
      ["Bicicletas y movilidad eléctrica", 7.2],
      ["Repuestos y accesorios de coche", 8.2],
      ["Motos y accesorios", 8.8],
      ["Aceites, lubricantes y cuidado del coche", 9.0, true],
    ],
  },
  {
    name: "Ocio, cultura y familia",
    subcategories: [
      ["Libros", 6.2],
      ["Música: CDs y vinilos", 9.0, true],
      ["Cine y series: DVD y Blu-ray", 9.0, true],
      ["Instrumentos musicales", 8.4],
      ["Pañales y toallitas", 8.0, true],
      ["Puericultura", 9.7],
      ["Papelería y oficina", 9.4],
      ["Material escolar y universitario", 10.0, true],
      ["Mascotas", 10.6],
      ["Juguetes y juegos", 10.8],
      ["Modelismo, radiocontrol y hobbies", 10.0, true],
      ["Pesca y náutica", 10.0, true],
      ["Camping y outdoor", 11.2],
      ["Deportes y fitness", 11.8],
      ["Arte y manualidades", 12.8],
      ["Merchandising y coleccionismo (nuevo)", 13.8],
      ["Fiestas y regalos personalizados", 14.8],
    ],
  },
];

// Índice para consultar rápidamente la comisión por subcategoría.
export const VENDOR_COMMISSION_MAP = Object.fromEntries(
  VENDOR_CATEGORIES.flatMap((category) =>
    category.subcategories.map(([name, commission, featured = false]) => [
      name,
      {
        category: category.name,
        subcategory: name,
        commission,
        featured,
      },
    ])
  )
);

export function getVendorCommission(subcategory) {
  return VENDOR_COMMISSION_MAP[subcategory] ?? null;
}

export function calculateVendorCommission(subcategory, saleAmount) {
  const tariff = getVendorCommission(subcategory);

  if (!tariff || !Number.isFinite(Number(saleAmount)) || Number(saleAmount) < 0) {
    return null;
  }

  const amount = Number(saleAmount);
  const commission = Math.round(amount * tariff.commission) / 100;

  return {
    rate: tariff.commission,
    commission: Math.round(commission * 100) / 100,
    sellerReceives: Math.round((amount - commission) * 100) / 100,
  };
}

export function getVendorCategoryNames() {
  return VENDOR_CATEGORIES.map(({ name }) => name);
}

export function getVendorSubcategories(categoryName) {
  const category = VENDOR_CATEGORIES.find(({ name }) => name === categoryName);
  return category
    ? category.subcategories.map(([name, commission, featured = false]) => ({
        name,
        commission,
        featured,
      }))
    : [];
}
