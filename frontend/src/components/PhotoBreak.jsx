import GalleryVideo from "./GalleryVideo";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PhotoBreak({ photos, caption, drinks = false, dark = false, testId }) {
  const track = useRef(null);
  const [slideWidth, setSlideWidth] = useState(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const measure = () => {
      const left = row.scrollLeft > 1;
      const right = row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    };
    const observer = new ResizeObserver(() => {
      const gap = parseFloat(getComputedStyle(row).columnGap);
      const available = row.clientWidth - 8;
      const size = window.matchMedia("(min-width: 768px)").matches ? 224 : 176;
      const count = Math.max(1, Math.floor((available + gap) / (size + gap)));
      setSlideWidth(photos.length > count ? (available + gap) / count - gap : null);
      measure();
    });
    observer.observe(row);
    observer.observe(row.firstElementChild);
    row.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, [photos]);

  if (!photos?.length) return null;
  const overflow = edges.left || edges.right;
  const step = direction => {
    const row = track.current;
    const width = row.firstElementChild.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
    row.scrollBy({ left: width * direction, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const control = "grid h-11 w-11 place-items-center rounded-full border border-current disabled:opacity-30";
  return (
    <section data-testid={testId || `fotos-${caption.replace(/\s+/g, "-").toLowerCase()}`}
      aria-label={`Galería de ${caption}`} aria-roledescription={overflow ? "carrusel" : undefined}
      className={`my-12 md:my-16 ${dark ? "text-[#c9a227]" : "text-azul"}`}>
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pb-6 pt-2 md:gap-10">
        {photos.map((photo, i) => (
          <figure key={photo.src + i} style={{ width: slideWidth }} className="w-44 max-w-full shrink-0 snap-start first:ml-auto last:mr-auto md:w-56">
            <div className="group mx-auto max-w-56 overflow-hidden rounded-2xl bg-white shadow-[0_18px_44px_-20px_rgba(18,62,133,0.45)] ring-1 ring-black/10">
              {photo.src.endsWith(".mp4") ? <GalleryVideo src={photo.src} alt={photo.alt} /> : <img src={photo.src} alt={photo.alt} loading="lazy"
                className={`aspect-square w-full transition-transform duration-700 ease-out group-hover:scale-105 ${drinks ? "object-contain" : "object-cover"}`} />}
            </div>
            <figcaption className="font-menu mt-3 break-words text-center text-[11px] font-semibold uppercase tracking-[0.3em]">
              {photo.alt}
            </figcaption>
          </figure>
        ))}
      </div>
      {overflow && (
        <div className="flex items-center justify-center gap-4">
          <button className={control} aria-label="Anterior" disabled={!edges.left} onClick={() => step(-1)}><ChevronLeft size={20} /></button>
          <span className="font-menu text-sm uppercase tracking-widest">{photos.length} {photos.some(p => p.src.endsWith(".mp4")) ? "elementos" : "fotos"}</span>
          <button className={control} aria-label="Siguiente" disabled={!edges.right} onClick={() => step(1)}><ChevronRight size={20} /></button>
        </div>
      )}
    </section>
  );
}
