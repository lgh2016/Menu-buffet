import { useEffect, useRef, useState } from "react";

// Las animaciones de entrada cambian el rectángulo visual, no la posición de la fila.
function pageTop(element) {
  let y = 0;
  for (let node = element; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

export default function useCategoryScroll(categories, separate, lenisRef) {
  const [activeId, setActiveId] = useState(null);
  const selected = useRef(null);

  useEffect(() => {
    if (separate || !categories.length) return;
    const nav = document.querySelector("nav");
    const sections = Array.from(document.querySelectorAll("[data-nav-section]"));
    if (!nav || !sections.length) return;
    let rows = [];
    let frame;
    selected.current = null;

    function update() {
      const marker = window.scrollY + nav.offsetHeight + 32;
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const row = bottom ? rows[rows.length - 1] : rows.findLast(r => r.top <= marker) || rows[0];
      // Al pulsar una tarjeta de la derecha, respetar la elección dentro de su fila.
      if (row.ids.includes(selected.current)) {
        setActiveId(selected.current);
        return;
      }
      selected.current = null;
      const progress = (marker - row.top) / row.height;
      const index = bottom ? row.ids.length - 1 :
        Math.max(0, Math.min(row.ids.length - 1, Math.floor(progress * row.ids.length)));
      setActiveId(row.ids[index]);
    }

    function measure() {
      rows = [];
      for (const section of sections) {
        const top = pageTop(section);
        if (rows.at(-1)?.top !== top) rows.push({ top, height: 1, ids: [] });
        const row = rows.at(-1);
        row.height = Math.max(row.height, section.offsetHeight);
        row.ids.push(section.dataset.navSection);
      }
      update();
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(measure);
    [document.body, nav, ...sections].forEach(el => observer.observe(el));
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [categories, separate]);

  useEffect(() => {
    if (separate) return;
    const button = document.querySelector('nav button[aria-current="location"]');
    if (!button) return;
    const strip = button.parentElement;
    const bounds = strip.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    const clipped = rect.left < bounds.left || rect.right > bounds.right;
    strip.scrollTo({
      left: strip.scrollLeft + rect.left - bounds.left + (rect.width - bounds.width) / 2,
      behavior: clipped || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [activeId, separate]);

  function scrollTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const offset = -(document.querySelector("nav")?.offsetHeight || 60) - 16;
    const select = () => {
      selected.current = id;
      setActiveId(id);
    };
    selected.current = null;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(pageTop(target), { offset, duration: 1.1, onComplete: select });
    } else {
      window.scrollTo({ top: pageTop(target) + offset, behavior: "instant" });
      select();
    }
  }

  return { activeId, scrollTo };
}
