import GalleryVideo from "@/components/GalleryVideo";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

// Keep phone photos small enough for the menu and the reverse proxy.
async function preparePhoto(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) throw new Error("No se pudo procesar la foto");
  return blob;
}

const control = "rounded-lg p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-800 disabled:opacity-25";

export default function GalleryEditor({ kitchen = false, photos, onChange, busy, setUploading }) {
  const picker = useRef(null);
  const replaceIndex = useRef(null);
  function choose(index = null) {
    replaceIndex.current = index;
    picker.current.multiple = index === null;
    picker.current.click();
  }

  async function upload(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length) return;
    const index = replaceIndex.current;
    const next = [...photos];
    setUploading(true);
    try {
      for (const file of files) {
        try {
          const form = new FormData();
          const video = !kitchen && (file.type === "video/mp4" || /\.mp4$/i.test(file.name));
          if (video && file.size > 25 * 1024 * 1024) {
            toast.error(file.name + " supera los 25 MB");
            continue;
          }
          if (video) form.append("file", file.slice(0, file.size, "video/mp4"), "video.mp4");
          else form.append("file", await preparePhoto(file), "foto.webp");
          const { data } = await api.post(video ? "/upload-video" : "/upload", form);
          if (index === null) {
            const name = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
            next.push({ src: data.url, alt: name.slice(0, 80) || (kitchen ? "Platillo" : "Bebida") });
          } else {
            next[index] = { ...next[index], src: data.url };
          }
        } catch (error) {
          const detail = error.response?.data?.detail;
          toast.error(typeof detail === "string" ? detail : "No se pudo subir " + file.name);
        }
      }
      onChange(next);
    } finally {
      setUploading(false);
    }
  }

  function patch(i, values) {
    onChange(photos.map((photo, j) => i === j ? { ...photo, ...values } : photo));
  }
  function move(i, step) {
    const next = [...photos];
    next.splice(i + step, 0, next.splice(i, 1)[0]);
    onChange(next);
  }

  return (
    <fieldset disabled={busy} className="mt-6 min-w-0 rounded-xl border bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">{kitchen ? "Galería de platillos" : "Galería de bebidas"}</h2>
        <button type="button" className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white" onClick={() => choose()}>
          <ImagePlus size={17} /> Agregar fotos{!kitchen && " o videos"}
        </button>
        <input ref={picker} hidden type="file" accept={kitchen ? "image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp,video/mp4,.mp4"} onChange={upload} />
      </div>
      <p className="my-3 text-sm text-gray-600">Selecciona {kitchen ? "fotos" : "fotos o videos MP4 (H.264, hasta 25 MB cada uno)"} y escribe sus nombres. {kitchen
        ? "Aparecerán al final de la cocina de este buffet."
        : "Aparecerán al final de «Para tomar» en todos los buffets. Los videos empiezan sin sonido."} Si no caben en una fila, se mostrarán en carrusel.</p>
      <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 md:grid-cols-3">
        {photos.map((photo, i) => (
          <div key={photo.src + i} className="min-w-0 overflow-hidden rounded-xl border">
            <div className="relative bg-white">
              {photo.src.endsWith(".mp4") ? <GalleryVideo preview src={photo.src} alt={photo.alt} /> : <img src={photo.src} className={`aspect-square w-full object-contain ${photo.hidden ? "opacity-40" : ""}`} alt={photo.alt} />}
              {photo.hidden && <span className="absolute left-2 top-2 rounded bg-gray-800 px-2 py-1 text-xs text-white">Oculta</span>}
              <button type="button" onClick={() => choose(i)} className="absolute top-2 right-2 rounded-full border bg-white px-3 py-1 text-xs font-semibold text-blue-800 shadow">Cambiar</button>
            </div>
            <div className="p-2">
              <input aria-label={`Nombre de ${kitchen ? "platillo" : "bebida"} ${i + 1}`} maxLength={80} placeholder={kitchen ? "Nombre del platillo" : "Nombre de la bebida"} className="w-full rounded-md border px-2 py-2 text-sm" value={photo.alt} onChange={e => patch(i, { alt: e.target.value })} />
              <div className="mt-1 flex justify-between">
                <button className={control} title="Mover antes" disabled={!i} onClick={() => move(i, -1)}><ArrowLeft size={16} /></button>
                <button className={control} title="Mover después" disabled={i === photos.length - 1} onClick={() => move(i, 1)}><ArrowRight size={16} /></button>
                <button className={control} title={photo.hidden ? "Mostrar" : "Ocultar"} onClick={() => patch(i, { hidden: !photo.hidden })}>{photo.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                <button className={control} title="Quitar" onClick={() => {
                  if (window.confirm("¿Quitar este elemento de la galería?")) onChange(photos.filter((_, j) => j !== i));
                }}><Trash2 className="text-red-600" size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
