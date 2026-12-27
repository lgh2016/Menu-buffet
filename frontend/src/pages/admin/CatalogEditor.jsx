import { searchCatalog } from "@/lib/searchCatalog";
import { buffetSection, sectionNames } from "@/lib/menuSections";
import { defaultKitchenPhotos } from "@/lib/menuPhotos";
import GalleryEditor from "./GalleryEditor";
import { useRef, useState, useLayoutEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Plus, Save, Search, Trash2, X } from "lucide-react";

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-blue-600 focus:outline-none";
const smallBtn =
  "inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50";

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `cat-${Date.now()}`;

const ImageField = ({ value, onChange, testId }) => {
  const fileRef = useRef(null);
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/upload", fd);
      onChange(data.url);
      toast.success("Imagen subida");
    } catch {
      toast.error("No se pudo subir la imagen");
    }
  };
  return (
    <div className="flex items-center gap-2">
      {value ? (
        <img src={value} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover ring-1 ring-gray-200" />
      ) : (
        <div className="h-10 w-10 shrink-0 rounded-md bg-gray-100" />
      )}
      <input
        data-testid={testId}
        className={inputCls}
        placeholder="URL de imagen (opcional)"
        value={value || ""}
        onChange={(e) => onChange(e.target.value || null)}
      />
      <button type="button" className={smallBtn} onClick={() => fileRef.current?.click()}>
        <ImagePlus className="h-3.5 w-3.5" /> Subir
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} />
    </div>
  );
};

const CatalogEditor = ({ doc, onSave, title, subtitle, showName = false, showTheme = false, groupOptions = null }) => {
  const [data, setData] = useState(() => ({
    ...doc,
    categories: doc.categories.map(cat => ({
      ...cat, group: groupOptions ? buffetSection(cat) : cat.group || "bebidas",
    })),
  }));
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const searching = Boolean(query.trim());
  const searchInput = useRef(null);
  const searchBar = useRef(null);
  const pendingFocus = useRef(null);
  const changeSearch = value => {
    setEditing(null);
    setQuery(value);
  };

  useLayoutEffect(() => {
    const nav = document.querySelector('[data-testid="admin-nav"]');
    const bar = searchBar.current;
    if (!nav) return;
    const resize = () => { bar.style.top = nav.offsetHeight + "px"; };
    const observer = new ResizeObserver(resize);
    observer.observe(nav);
    resize();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (searching) window.scrollTo({ top: 0, behavior: "instant" });
  }, [query, searching]);
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    const field = document.getElementById(pendingFocus.current);
    pendingFocus.current = null;
    if (!field) return;
    field.closest("details").open = true;
    field.focus({ preventScroll: true });
    field.select();
    field.scrollIntoView({ block: "center" });
  }, [data.categories, searching]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const cats = data.categories;
  const results = searchCatalog(cats, query, editing);
  const total = results.reduce((sum, item) => sum + item.rows.length, 0);

  const setCats = (next) => setData((d) => ({ ...d, categories: next }));
  const patchCat = (i, patch) => setCats(cats.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  const moveIn = (arr, i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return arr;
    const copy = [...arr];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  };
  const patchProduct = (ci, pi, patch) =>
    patchCat(ci, { products: cats[ci].products.map((p, idx) => (idx === pi ? { ...p, ...patch } : p)) });
  const moveProductTo = (ci, pi, targetId) => {
    const target = cats.findIndex((c) => c.id === targetId);
    if (target < 0 || target === ci) return;
    const prod = cats[ci].products[pi];
    changeSearch("");
    pendingFocus.current = `name-${targetId}-${cats[target].products.length}`;
    setCats(
      cats.map((c, idx) => {
        if (idx === ci) return { ...c, products: c.products.filter((_, p) => p !== pi) };
        if (idx === target) return { ...c, products: [...c.products, prod] };
        return c;
      })
    );
  };

  const sections = [...new Set([...(groupOptions || ["bebidas", "dulce", "cocina"]), ...cats.map(c => c.group)])];
  const addProduct = (ci) => {
    const cat = cats[ci];
    changeSearch("");
    pendingFocus.current = `name-${cat.id}-${cat.products.length}`;
    patchCat(ci, { products: [...cat.products, { name: "", hidden: false }] });
  };
  const addCategory = (group) => {
    const id = slugify(`categoria-${cats.length + 1}-${Date.now()}`);
    pendingFocus.current = `name-${id}`;
    setCats([
      ...cats,
      {
        id,
        name: "NUEVA CATEGORIA",
        short: "",
        time: null,
        sharedPrice: null,
        group,
        hidden: false,
        products: [],
      },
    ]);
  };

  const save = async () => {
    if ((data.gallery ?? data.theme?.kitchenGallery)?.some(photo => !photo.alt.trim())) {
      toast.error("Escribe el nombre de cada elemento de la galería");
      return;
    }
    for (const cat of cats) {
      const empty = cat.products.findIndex(p => !p.name.trim());
      if (!cat.name.trim() || empty >= 0) {
        const id = !cat.name.trim() ? `name-${cat.id}` : `name-${cat.id}-${empty}`;
        if (searching) {
          pendingFocus.current = id;
          changeSearch("");
        } else {
          const field = document.getElementById(id);
          field.closest("details").open = true;
          field.focus();
          field.scrollIntoView({ block: "center" });
        }
        toast.error("Completa los nombres de las categorías y sus productos.");
        return;
      }
      if (groupOptions && buffetSection(cat) !== cat.group) {
        toast.error(`Elige la sección correspondiente a ${cat.name} o cambia el nombre de la categoría.`);
        return;
      }
    }
    setSaving(true);
    try {
      const normalized = {
        ...data,
        gallery: data.gallery?.map(photo => ({ ...photo, alt: photo.alt.trim() })),
        categories: data.categories.map((c) => ({
          ...c,
          time: c.time?.trim() || null,
          sharedPrice: c.sharedPrice?.trim() || null,
          products: c.products.map((p) => ({
            ...p,
            price: p.price?.trim() ? p.price.trim() : null,
            description: p.description?.trim() || null,
            image: p.image || null,
          })),
        })),
      };
      await onSave(normalized);
    } finally {
      setSaving(false);
    }
  };

  const theme = data.theme || {};

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6">
      <h1 className="font-menu text-xl font-bold uppercase tracking-wide text-gray-800">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}

      <div ref={searchBar} role="search" className="sticky z-30 bg-gray-50 py-3">
        <div className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 shadow-sm focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
          <Search size={19} className="shrink-0 text-slate-500" aria-hidden="true" />
          <input
            ref={searchInput}
            type="text"
            role="searchbox"
            aria-label="Buscar en el catálogo"
            placeholder={groupOptions ? "Buscar platillo, categoría o etiqueta…" : "Buscar bebida, categoría o etiqueta…"}
            className="min-w-0 flex-1 bg-transparent py-3 text-base text-gray-900 outline-none"
            value={query}
            onChange={e => changeSearch(e.target.value)}
            onKeyDown={e => { if (e.key === "Escape") changeSearch(""); }}
          />
          {query && (
            <button type="button" className="flex items-center gap-1 text-sm font-medium text-blue-700"
              onClick={() => { changeSearch(""); searchInput.current.focus(); }}>
              <X size={16} /> Limpiar
            </button>
          )}
        </div>
        <div role="status" className="text-sm text-slate-600">
          {searching && <p className="mt-2">{results.length
            ? `${total} ${total === 1 ? "producto" : "productos"} en ${results.length} ${results.length === 1 ? "categoría" : "categorías"}`
            : "Sin coincidencias. Prueba con otro nombre o limpia la búsqueda."}</p>}
        </div>
      </div>
      <div hidden={searching}>
        {data.gallery && (
          <GalleryEditor photos={data.gallery} busy={uploading || saving} setUploading={setUploading}
            onChange={gallery => setData(d => ({ ...d, gallery }))} />
        )}

        {showName && (
          <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5">
            <label className="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500">
              Nombre del buffet
            </label>
            <input
              data-testid="editor-nombre"
              className={inputCls}
              value={data.name}
              onChange={(e) => setData((d) => ({ ...d, name: e.target.value }))}
            />
          </div>
        )}

        {showTheme && (
          <GalleryEditor kitchen photos={theme.kitchenGallery ?? defaultKitchenPhotos}
            busy={uploading || saving} setUploading={setUploading}
            onChange={kitchenGallery => setData(d => ({ ...d, theme: { ...d.theme, kitchenGallery } }))} />
        )}

        {showTheme && (
          <div data-testid="editor-tema" className="mt-5 rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-menu mb-4 text-sm font-bold uppercase tracking-widest text-gray-700">
              Personalización
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-500">Título</label>
                <input
                  data-testid="tema-titulo"
                  className={inputCls}
                  value={theme.title || ""}
                  onChange={(e) => setData((d) => ({ ...d, theme: { ...d.theme, title: e.target.value } }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-500">Subtítulo</label>
                <input
                  data-testid="tema-subtitulo"
                  className={inputCls}
                  value={theme.subtitle || ""}
                  onChange={(e) => setData((d) => ({ ...d, theme: { ...d.theme, subtitle: e.target.value } }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-500">Plantilla visual</label>
                <select
                  data-testid="tema-plantilla"
                  className={inputCls}
                  value={theme.template || "classic"}
                  onChange={(e) => setData((d) => ({ ...d, theme: { ...d.theme, template: e.target.value } }))}
                >
                  <option value="classic">Clásica (Los Andariegos)</option>
                  <option value="mexican-independence">Edición 15 de Septiembre</option>
                </select>
              </div>
              {[
                ["primaryColor", "Color principal (títulos y precios)", "tema-color-principal"],
                ["secondaryColor", "Color secundario (nombres de platillos)", "tema-color-secundario"],
                ["backgroundColor", "Color de fondo", "tema-color-fondo"],
              ].map(([key, label, testId]) => (
                <div key={key} className="flex items-center gap-3">
                  <input
                    data-testid={testId}
                    type="color"
                    className="h-9 w-12 cursor-pointer rounded-md border border-gray-300"
                    value={theme[key] || "#ffffff"}
                    onChange={(e) => setData((d) => ({ ...d, theme: { ...d.theme, [key]: e.target.value } }))}
                  />
                  <span className="text-xs font-semibold text-gray-500">{label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {[
                ["heroImage", "Imagen principal / hero", "tema-hero"],
                ["backgroundImage", "Imagen de fondo", "tema-fondo"],
                ["banner", "Banner", "tema-banner"],
                ["decorativeImage", "Imagen decorativa (opcional)", "tema-decorativa"],
              ].map(([key, label, testId]) => (
                <div key={key}>
                  <label className="mb-1 block text-xs font-semibold text-gray-500">{label}</label>
                  <ImageField
                    testId={testId}
                    value={theme[key]}
                    onChange={(url) => setData((d) => ({ ...d, theme: { ...d.theme, [key]: url } }))}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 className="mt-8 text-xl font-semibold text-gray-900">Secciones del menú</h2>
        <p className="mb-4 text-sm text-gray-600">Abre una categoría para editar sus productos o agregar uno nuevo.</p>
      </div>
      {sections.map(group => {
        const members = results.filter(item => item.cat.group === group);
        if (searching && !members.length) return null;
        const count = members.reduce((total, { rows }) => total + rows.length, 0);
        const section = sectionNames[group] || group;
        return (
          <section key={group} className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <header className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 px-4 py-4 text-white">
              <div>
                <h3 className="text-lg font-semibold">{section}</h3>
                <p className="text-sm text-slate-200">{members.length} {members.length === 1 ? "categoría" : "categorías"} · {count} {count === 1 ? "producto" : "productos"}</p>
              </div>
              {!searching && <button className={smallBtn} onClick={() => addCategory(group)} aria-label={`Agregar categoría en ${section}`}>
                <Plus size={16} /> Agregar categoría
              </button>}
            </header>
            {!members.length && <p className="p-4 text-sm text-gray-500">Sin categorías en esta sección.</p>}
            {members.map(({ cat, index: ci, rows, categoryMatch, previousMatch }, position) => {
              const reorder = (step) => {
                const other = members[position + step]?.index;
                if (other !== undefined) setCats(moveIn(cats, ci, other - ci));
              };
              return (
                <details key={cat.id + (searching ? query : "")} open={searching || undefined} data-testid={`editor-cat-${cat.id}`} className="border-t border-gray-200">
                  <summary className="cursor-pointer bg-slate-50 px-4 py-4 text-slate-800 hover:bg-blue-50">
                    <strong className="ml-1">{cat.name || "Sin nombre"}</strong>
                    <span className="ml-3 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-900">
                      {rows.length} {groupOptions ? "platillo" : "producto"}{rows.length !== 1 && "s"}
                    </span>
                    {cat.short?.trim() && cat.short.trim().toLowerCase() !== cat.name.trim().toLowerCase() && (
                      <span className="ml-2 inline-block text-sm text-slate-600">En el menú · <strong>{cat.short}</strong></span>
                    )}
                    {previousMatch && (
                      <span className="ml-2 inline-block text-sm text-slate-600">Etiqueta anterior · <strong>{previousMatch}</strong></span>
                    )}
                    {cat.hidden && <span className="ml-2 text-sm text-amber-800">Oculta</span>}
                  </summary>
                  <div className="p-4">
                    {(!searching || categoryMatch) && <div className="grid gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3 sm:grid-cols-2">
                      {!searching && <label className="text-sm font-medium">Sección
                        <select className={inputCls} value={cat.group} onChange={e => {
                          pendingFocus.current = `name-${cat.id}`;
                          patchCat(ci, { group: e.target.value });
                        }}>
                          {sections.map(key => <option key={key} value={key}>{sectionNames[key] || key}</option>)}
                        </select>
                      </label>}
                      <label className="text-sm font-medium">Nombre de categoría
                        <input id={`name-${cat.id}`} data-testid={`cat-nombre-${cat.id}`} className={inputCls}
                          onFocus={() => { if (searching) setEditing(`category-${cat.id}`); }}
                          value={cat.name} onChange={e => patchCat(ci, { name: e.target.value })} />
                      </label>
                      <label className="text-sm font-medium">Etiqueta corta del menú
                        <input className={inputCls} placeholder={cat.name} value={cat.short || ""}
                          onFocus={() => { if (searching) setEditing(`category-${cat.id}`); }}
                          onChange={e => patchCat(ci, { short: e.target.value })} />
                      </label>
                      {!searching && (<>
                        <label className="text-sm font-medium">Tiempo de preparación
                          <input className={inputCls} placeholder="Ej. 5 a 10 min" value={cat.time || ""}
                            onChange={e => patchCat(ci, { time: e.target.value })} />
                        </label>
                        <label className="text-sm font-medium">Precio único
                          <input className={inputCls} placeholder="Opcional" value={cat.sharedPrice || ""}
                            onChange={e => patchCat(ci, { sharedPrice: e.target.value })} />
                        </label>
                        <div className="ml-auto flex items-center gap-1.5">
                          <button data-testid={`cat-toggle-${cat.id}`} className={smallBtn} onClick={() => patchCat(ci, { hidden: !cat.hidden })}>
                            {cat.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            {cat.hidden ? "Oculta" : "Visible"}
                          </button>
                          <button className={smallBtn} title="Subir categoría" disabled={!position} onClick={() => reorder(-1)}>
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button className={smallBtn} title="Bajar categoría" disabled={position === members.length - 1} onClick={() => reorder(1)}>
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            data-testid={`cat-eliminar-${cat.id}`}
                            className={`${smallBtn} text-red-600 hover:bg-red-50`}
                            title="Eliminar categoría" onClick={() => { if (!cat.products.length || window.confirm(`¿Eliminar ${cat.name} y sus ${cat.products.length} productos?`)) setCats(cats.filter((_, idx) => idx !== ci)); }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>)}
                    </div>}

                    <div className="mt-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-slate-800">{section} / {cat.name}</h4>
                        <button className={smallBtn} onClick={() => addProduct(ci)}>
                          <Plus size={16} /> {groupOptions ? "Agregar platillo" : "Agregar producto"}
                        </button>
                      </div>
                      {rows.map(({ product: p, pi }) => (
                        <div
                          key={pi}
                          data-testid={`editor-prod-${cat.id}-${pi}`}
                          className={`rounded-lg border border-gray-100 bg-gray-50 p-3 ${p.hidden ? "opacity-50" : ""}`}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              id={`name-${cat.id}-${pi}`}
                              placeholder={groupOptions ? "Nombre del platillo" : "Nombre del producto"}
                              aria-label={`Producto ${pi + 1} de ${cat.name}`}
                              className={`${inputCls} max-w-xs font-medium uppercase`}
                              value={p.name}
                              onFocus={e => { if (searching) setEditing(e.target.id); }}
                              onChange={(e) => patchProduct(ci, pi, { name: e.target.value })}
                            />
                            <input
                              data-testid={`prod-precio-${cat.id}-${pi}`}
                              className={`${inputCls} w-20`}
                              placeholder="$"
                              value={p.price || ""}
                              onChange={(e) => patchProduct(ci, pi, { price: e.target.value })}
                            />
                            <select
                              className="min-w-0 max-w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs"
                              value={cat.id}
                              onChange={(e) => moveProductTo(ci, pi, e.target.value)}
                              title="Mover a otra categoría"
                            >
                              {cats.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {sectionNames[c.group] || c.group} / {c.name}
                                </option>
                              ))}
                            </select>
                            <div className="ml-auto flex items-center gap-1.5">
                              <button className={smallBtn} onClick={() => patchProduct(ci, pi, { hidden: !p.hidden })}>
                                {p.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              </button>
                              <button
                                className={smallBtn}
                                disabled={searching}
                                title={searching ? "Limpia la búsqueda para reordenar" : undefined}
                                onClick={() => patchCat(ci, { products: moveIn(cat.products, pi, -1) })}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                className={smallBtn}
                                disabled={searching}
                                title={searching ? "Limpia la búsqueda para reordenar" : undefined}
                                onClick={() => patchCat(ci, { products: moveIn(cat.products, pi, 1) })}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                className={`${smallBtn} text-red-600 hover:bg-red-50`}
                                onClick={() => { setEditing(null); patchCat(ci, { products: cat.products.filter((_, idx) => idx !== pi) }); }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            <input
                              className={inputCls}
                              placeholder="Descripción (opcional)"
                              value={p.description || ""}
                              onChange={(e) => patchProduct(ci, pi, { description: e.target.value })}
                            />
                            <ImageField
                              testId={`prod-imagen-${cat.id}-${pi}`}
                              value={p.image}
                              onChange={(url) => patchProduct(ci, pi, { image: url })}
                            />
                          </div>
                        </div>
                      ))}
                      {!searching && cat.products.length > 0 && (
                        <button data-testid={`cat-agregar-prod-${cat.id}`} className={smallBtn} onClick={() => addProduct(ci)}>
                          <Plus size={16} /> Agregar {groupOptions ? "platillo" : "producto"} a {cat.name}
                        </button>
                      )}
                    </div>
                  </div>
                </details>
              );
            })}
          </section>
        );
      })}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-4xl justify-end">
          <button
            data-testid="editor-guardar"
            onClick={save}
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {uploading ? "Subiendo archivos..." : saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CatalogEditor;
