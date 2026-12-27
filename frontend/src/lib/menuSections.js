export const sectionNames = {
  cocina: "Buffet · De la cocina",
  dulce: "Buffet · Para el antojo",
  bebidas: "Para tomar",
  carta: "A la carta",
  snacks: "Snacks a la carta",
};

// Las categorías anteriores a la selección de sección usaban el título para separar las cartas.
export function buffetSection(category) {
  if (category.group === "carta" || category.group === "snacks") return category.group;
  const name = category.name.trim().toLowerCase().replace(/[¡!]/g, "").replace(/\s+/g, " ");
  if (name === "a la carta") return "carta";
  if (name === "snacks a la carta") return "snacks";
  return category.group || "cocina";
}
