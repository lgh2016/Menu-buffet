const normalize = value => (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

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
    const hits = rows.filter(({ product, pi }) =>
      matches([product.name, product.description].join(" ")) || editing === `name-${cat.id}-${pi}`
    );
    if (hits.length) return { cat, index, rows: hits };
    if (matches([cat.name, cat.short].join(" "))) return { cat, index, rows };
    return null;
  }).filter(Boolean);
}
