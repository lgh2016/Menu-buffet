import { assetUrl } from "@/lib/api";
import Copyright from "./Copyright";
import { ArrowLeft, ChevronRight, Sandwich, Utensils } from "lucide-react";
import MenuSection from "./MenuSection";

export function menuType(category) {
  const name = category.name.trim().toLowerCase().replace(/[¡!]/g, "").replace(/\s+/g, " ");
  if (name === "a la carta") return "carta";
  if (name === "snacks a la carta") return "snacks";
  return "buffet";
}

const options = [
  { key: "carta", label: "A la carta", Icon: Utensils },
  { key: "snacks", label: "Snacks a la carta", Icon: Sandwich },
];

export function MenuChoices({ menus, open }) {
  if (!menus.carta.length && !menus.snacks.length) return null;
  return (
    <div className="mx-auto flex max-w-5xl gap-2 px-3 pt-2 sm:px-4" role="group" aria-label="Otros menús">
      {options.map(({ key, label, Icon }) => menus[key].length > 0 && (
        <button key={key} onClick={() => open(key)}
          className="font-menu text-naranja flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-current bg-white px-1 py-2.5 text-[13px] font-semibold uppercase tracking-wide transition-colors hover:bg-orange-50 sm:gap-3 sm:text-base">
          <Icon size={16} aria-hidden="true" />{label}<ChevronRight size={15} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export function SeparateMenu({ sections, back }) {
  return (
    <div className="restaurant-menu min-h-screen">
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <button onClick={back} className="font-menu bg-azul inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-wide text-white">
            <ArrowLeft size={18} aria-hidden="true" /> Volver al buffet
          </button>
          <img src={assetUrl("/images/logo-oficial.jpeg")} alt="Los Andariegos" className="h-12 w-12 rounded-full" />
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        {sections.map(cat => <MenuSection key={cat.id} category={cat} standalone />)}
      </main>
      <footer className="pb-10"><Copyright /></footer>
    </div>
  );
}
