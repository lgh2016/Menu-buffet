import { assetUrl } from "@/lib/api";
import { ArrowDown } from "lucide-react";

export default function Hero({ onEnter, title = "BUFFET", subtitle = "MAR Y TIERRA", backgroundImage, decorativeImage }) {
  return (
    <header data-testid="portada" className="restaurant-cover">
      <div className="cover-landscape">
        <img src={assetUrl(backgroundImage || "/images/fondo-jinetes.jpeg")} alt="" fetchPriority="high" />
      </div>
      <div className="cover-copy">
        <img src={assetUrl("/images/logo-oficial.jpeg")} alt="Los Andariegos" data-testid="logo-oficial" className="cover-seal" />
        <p className="cover-label">Restaurante</p>
        <h1 data-testid="portada-titulo">{title}</h1>
        <p className="cover-subtitle">{subtitle}</p>
        {decorativeImage && <img className="mt-5 max-h-12" src={assetUrl(decorativeImage)} alt="" />}
        <button data-testid="ver-menu-btn" onClick={onEnter}>
          Ver menú <ArrowDown size={17} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
