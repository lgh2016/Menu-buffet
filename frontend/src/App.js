import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import MenuPage from "@/pages/MenuPage";
import AdminBuffets from "@/pages/admin/AdminBuffets";
import AdminBuffetEditor from "@/pages/admin/AdminBuffetEditor";
import AdminDrinks from "@/pages/admin/AdminDrinks";
import { api, panelPath, siteRoot, assetUrl } from "@/lib/api";

function Panel() {
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const expired = () => setState("login");
    window.addEventListener("session-expired", expired);
    api.get("/session").then(({ data }) => setState(data.authenticated ? "ready" : "login"))
      .catch(() => setState("missing"));
    return () => window.removeEventListener("session-expired", expired);
  }, []);

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/session", Object.fromEntries(new FormData(event.currentTarget)));
      setState("ready");
    } catch (e) {
      setError(e.response?.status === 429 ? "Demasiados intentos. Espera 15 minutos." :
        e.response?.status === 401 ? "Usuario o contraseña incorrectos." : "No se pudo iniciar sesión.");
    } finally {
      setBusy(false);
    }
  }

  if (state === "loading") return null;
  if (state === "missing") return <p className="p-10 text-center">Página no encontrada</p>;
  if (state === "login") return (
    <main className="grid min-h-screen place-items-center bg-blue-950 p-5">
      <form onSubmit={login} className="w-full max-w-sm space-y-5 rounded-3xl bg-white p-8 shadow-xl">
        <img className="mx-auto w-24 rounded-full" src={assetUrl("/images/logo-oficial.jpeg")} alt="Los Andariegos" />
        <h1 className="text-center text-xl font-bold text-blue-950">Administración del menú</h1>
        <label className="block">Usuario
          <input required name="user" autoComplete="username" className="mt-1 w-full rounded-lg border p-3" />
        </label>
        <label className="block">Contraseña
          <input required type="password" name="password" autoComplete="current-password" className="mt-1 w-full rounded-lg border p-3" />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-blue-800 p-3 font-semibold text-white">
          {busy ? "Verificando…" : "Iniciar sesión"}
        </button>
      </form>
    </main>
  );
  return (
    <Routes>
      <Route path="/" element={<AdminBuffets />} />
      <Route path="/editar/:id" element={<AdminBuffetEditor />} />
      <Route path="/bebidas" element={<AdminDrinks />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={panelPath || siteRoot}>
      <Toaster position="top-center" richColors />
      {panelPath ? <Panel /> : window.location.pathname === siteRoot ? <MenuPage /> :
        <p className="p-10 text-center">Página no encontrada</p>}
    </BrowserRouter>
  );
}
