import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

const control = "grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white shadow-sm backdrop-blur-sm hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white";

export default function GalleryVideo({ src, alt, preview = false }) {
  const ref = useRef(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    let visible = false;
    function sync() {
      if (!visible || document.hidden) {
        video.pause();
        video.muted = true;
      } else if (!preview && !pausedByUser.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        video.play().catch(() => setPlaying(false));
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      sync();
    }, { threshold: 0.5 });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [preview]);

  function togglePlay() {
    const video = ref.current;
    pausedByUser.current = !video.paused;
    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  }

  function toggleSound() {
    const video = ref.current;
    if (video.muted) {
      document.querySelectorAll("video[data-gallery]").forEach(other => {
        if (other !== video) other.muted = true;
      });
      if (video.paused) togglePlay();
    }
    video.muted = !video.muted;
  }

  return (
    <div className="relative aspect-square w-full bg-black">
      <video ref={ref} data-gallery="" src={src} aria-label={alt} muted playsInline loop preload="metadata"
        className="absolute inset-0 h-full w-full object-contain"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onVolumeChange={e => setMuted(e.currentTarget.muted)} onError={() => setFailed(true)} />
      {failed ? <span className="absolute inset-0 grid place-items-center text-sm text-white">Video no disponible</span> :
        <div className="absolute inset-x-2 bottom-2 flex justify-between">
          <button type="button" className={control} onClick={togglePlay} aria-label={`${playing ? "Pausar" : "Reproducir"} video de ${alt}`}>
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button type="button" className={control} onClick={toggleSound} aria-label={`${muted ? "Activar sonido" : "Silenciar"} de ${alt}`}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>}
    </div>
  );
}
