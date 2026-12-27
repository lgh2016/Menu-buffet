import { motion } from "framer-motion";

const CategoryNav = ({ categories, activeId, onSelect, children }) => {
  return (
    <nav
      data-testid="nav-categorias"
      className="sticky top-0 z-40 border-b border-blue-900/10 bg-[#fffdf9]/92 backdrop-blur-md"
    >
      {children}
      <div className="no-scrollbar mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-4 py-3">
        {categories.map((cat, index) => {
          const active = cat.id === activeId;
          return (
            <motion.button
              key={cat.id}
              aria-current={active ? "location" : undefined}
              whileTap={{ scale: 0.94 }}
              onClick={() => onSelect(cat.id)}
              data-testid={`nav-cat-${cat.id}`}
              className={`font-menu shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold uppercase tracking-wider transition-colors duration-300 ${
                active
                  ? "border border-transparent bg-azul text-white shadow-md shadow-blue-900/20"
                  : "text-azul border border-blue-900/15 bg-white hover:border-blue-900/40"
              }`}
            >
              {cat.short?.trim() || cat.name?.trim() || `Categoría ${index + 1}`}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryNav;
