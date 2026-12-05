export const isBookProduct = (category, subcategory) =>
  category === "Ocio y coleccionismo" &&
  subcategory === "Libros";

export const BOOK_FIELDS = [
  {
    key: "author",
    label: "Autor",
    placeholder: "Nombre del autor",
  },
  {
    key: "publisher",
    label: "Editorial",
    placeholder: "Nombre de la editorial",
  },
  {
    key: "isbn",
    label: "ISBN",
    placeholder: "ISBN del libro",
  },
];

export function getAdminSpecificationFields(
  category,
  subcategory,
  existingFields = []
) {
  if (isBookProduct(category, subcategory)) {
    return BOOK_FIELDS;
  }

  return existingFields;
}

export function validateAdminSpecifications(
  category,
  subcategory,
  specifications = {}
) {
  if (!isBookProduct(category, subcategory)) {
    return [];
  }

  return BOOK_FIELDS
    .filter(({ key }) => !String(specifications[key] ?? "").trim())
    .map(({ label }) => `El campo ${label} es obligatorio.`);
}

export function cleanAdminSpecifications(specifications = {}) {
  return Object.fromEntries(
    Object.entries(specifications).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    )
  );
}
