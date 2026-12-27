// Etiquetas retiradas de la navegación que se pueden seguir buscando en el editor.
const previousLabels = new Map([
  ["categoria-15-1795381476990", "Nueva"],
]);

const normalize = value => (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function searchCatalog(categories, query, editing) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const matches = text => {
    const normalized = normalize(text);
    return terms.every(term => normalized.includes(term));
  };

  // Conservar las posiciones del catálogo original, incluso con nombres duplicados.
  return categories.map((cat, index) => {
    const rows = cat.products.map((product, pi) => ({ product, pi }));
    if (!terms.length) return { cat, index, rows };
    const previous = previousLabels.get(cat.id);
    const currentMatch = matches([cat.name, cat.short].join(" "));
    const previousMatch = !currentMatch && previous && matches(previous) ? previous : null;
    const categoryMatch = currentMatch || Boolean(previousMatch) || editing === `category-${cat.id}`;
    const hits = rows.filter(({ product, pi }) =>
      matches([product.name, product.description].join(" ")) || editing === `name-${cat.id}-${pi}`
    );
    if (categoryMatch || hits.length) {
      return { cat, index, categoryMatch, previousMatch, rows: hits.length ? hits : rows };
    }
    return null;
  }).filter(Boolean);
}
