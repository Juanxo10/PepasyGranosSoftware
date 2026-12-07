import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_URL } from "../config";

const TIPOS = { sugerencia: "Sugerencia", queja: "Queja", reclamo: "Reclamo" };

export default function Sugerencias() {
  const [tipo, setTipo] = useState("sugerencia");
  const [form, setForm] = useState({ nombre: "", mensaje: "" });
  const [state, setState] = useState("idle"); // idle | loading | ok | error
  const [error, setError] = useState("");
  const [aceptaDatos, setAceptaDatos] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (form.mensaje.trim().length < 5) {
      setState("error");
      setError("El mensaje debe tener al menos 5 caracteres");
      return;
    }
    if (!aceptaDatos) {
      setState("error");
      setError("Debes autorizar el tratamiento de tus datos para enviar tu mensaje");
      return;
    }
    setState("loading");
    setError("");
    let res;
    try {
      res = await fetch(`${API_URL}/api/sugerencias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tipo, acepta_datos: aceptaDatos }),
      });
    } catch {
      setState("error");
      setError("No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setState("error");
      setError(data.error || "Ocurrió un error. Intenta de nuevo.");
      return;
    }
    setState("ok");
    setForm({ nombre: "", mensaje: "" });
    setAceptaDatos(false);
  };

  return (
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden min-h-screen flex flex-col">
      <Navbar active="sugerencias" />

      {/* Header */}
      <header className="bg-primary px-gutter py-16 md:py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-tertiary-fixed rounded-full mb-5">
          <span className="material-symbols-outlined text-sm">chat_bubble</span>
          <span className="font-label-md text-label-md">TU OPINIÓN IMPORTA</span>
        </div>
        <h1 className="font-headline-md text-headline-md md:text-display-lg-mobile text-white leading-tight">
          Sugerencias, quejas o reclamos
        </h1>
        <p className="font-body-md text-body-md text-white/70 mt-4 max-w-xl mx-auto">
          Tu sugerencia nos ayuda a mejorar cada bowl y cada entrega. Cuéntanos qué te gustó, qué cambiarías o
          qué quieres ver en el menú.
        </p>
      </header>

      {/* Content */}
      <main className="flex-1 py-section-gap px-gutter bg-surface-container-lowest">
        <div className="max-w-xl mx-auto">
          {state === "ok" ? (
            <div className="bg-surface-container rounded-xl p-10 text-center shadow-[0px_4px_20px_rgba(45,74,47,0.05)]">
              <div className="w-16 h-16 rounded-full bg-primary-container/10 text-primary-container flex items-center justify-center mx-auto mb-5">
                <span className="material-symbols-outlined text-3xl">check_circle</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">¡Gracias por tu mensaje!</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                Ya lo recibimos y lo vamos a tener en cuenta.
              </p>
              <button
                className="bg-primary-container text-white px-8 py-3 rounded-full font-label-md text-label-md hover:bg-primary transition-all duration-300"
                onClick={() => setState("idle")}
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form
              onSubmit={enviar}
              className="bg-surface-container rounded-xl p-8 md:p-10 space-y-6 shadow-[0px_4px_20px_rgba(45,74,47,0.05)]"
            >
              <fieldset className="space-y-2">
                <legend className="font-label-md text-label-md text-primary mb-2">¿Qué quieres contarnos? *</legend>
                <div className="flex flex-wrap gap-4">
                  {Object.entries(TIPOS).map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2 font-body-md text-body-md cursor-pointer">
                      <input type="radio" name="tipo" value={k} checked={tipo === k} onChange={() => setTipo(k)} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="space-y-2">
                <label htmlFor="sug-nombre" className="font-label-md text-label-md text-primary">
                  Tu nombre (opcional)
                </label>
                <input
                  id="sug-nombre"
                  type="text"
                  maxLength={100}
                  placeholder="Ej: María García"
                  className="w-full bg-surface-container-lowest border border-outline-variant px-4 py-3 rounded-lg focus:ring-2 focus:ring-primary-container outline-none transition-all font-body-md"
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="sug-mensaje" className="font-label-md text-label-md text-primary">
                  Tu {TIPOS[tipo].toLowerCase()} *
                </label>
                <textarea
                  id="sug-mensaje"
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={6}
                  placeholder="Escribe aquí tu idea, comentario o sugerencia..."
                  className="w-full bg-surface-container-lowest border border-outline-variant px-4 py-3 rounded-lg focus:ring-2 focus:ring-primary-container outline-none transition-all font-body-md resize-y"
                  value={form.mensaje}
                  onChange={(e) => setForm((f) => ({ ...f, mensaje: e.target.value }))}
                />
                <div className="flex justify-between items-center">
                  <span className="font-label-md text-label-md text-on-surface-variant normal-case tracking-normal">
                    {form.mensaje.length}/1000 caracteres
                  </span>
                </div>
              </div>

              <label className="flex items-start gap-3 font-body-md text-body-md text-on-surface-variant">
                <input type="checkbox" className="mt-1" checked={aceptaDatos} onChange={(e) => setAceptaDatos(e.target.checked)} />
                <span>Autorizo el tratamiento de mi mensaje y mi nombre (opcional) solo para atender esta solicitud, según la <a href="/privacidad" target="_blank" rel="noopener noreferrer" className="underline text-primary">Política de Privacidad</a>.</span>
              </label>

              {state === "error" && (
                <p className="font-body-md text-body-md text-error">{error}</p>
              )}

              <button
                type="submit"
                disabled={state === "loading"}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary-container text-white px-8 py-4 rounded-full font-label-md text-label-md hover:bg-primary transition-all duration-300 disabled:opacity-60"
              >
                {state === "loading" ? "Enviando…" : `Enviar ${TIPOS[tipo].toLowerCase()}`}
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
