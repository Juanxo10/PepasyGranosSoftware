// Imágenes y videos del sitio. El dueño los reemplaza con el botón "Editar mi página" del panel; sin reemplazo se usa el original.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { almacenLocal } from "./almacen";
import logo from "../assets/logo sin fondo.png";
import portada from "../assets/imageninicio.jpg";
import esencia from "../assets/5.jpeg";
import card1 from "../assets/4.jpeg";
import card2 from "../assets/1-crop.jpeg";
import card3 from "../assets/3.jpeg";
import cierre from "../assets/imaggg.jpg";

// Las claves deben coincidir con las de Backend/routes/medios.js
export const ESPACIOS = {
  logo: { titulo: "Logo", original: logo, soloImagen: true },
  "foto-portada": { titulo: "Portada", original: portada },
  "foto-esencia": { titulo: "Nuestra esencia", original: esencia },
  "foto-card1": { titulo: "Destacado 1", original: card1 },
  "foto-card2": { titulo: "Destacado 2", original: card2 },
  "foto-card3": { titulo: "Destacado 3", original: card3 },
  "foto-cierre": { titulo: "Foto final", original: cierre },
};

// Se recuerdan las versiones para no mostrar el original un instante en cada visita
const GUARDADO = "pepas_medios";
let versiones = {};
try { versiones = JSON.parse(almacenLocal.get(GUARDADO)) || {}; } catch { /* sin caché */ }
let promesa = null;
const oyentes = new Set();

export const cargarMedios = (forzar = false) => {
  if (forzar) promesa = null;
  promesa ||= fetch(`${API_URL}/api/medios`, forzar ? { cache: "no-store" } : undefined)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((filas) => {
      versiones = Object.fromEntries(filas.map((f) => [f.clave, { version: f.version, tipo: f.tipo }]));
      almacenLocal.set(GUARDADO, JSON.stringify(versiones));
      oyentes.forEach((f) => f(versiones));
    })
    .catch(() => { promesa = null; });
  return promesa;
};

// const medio = useMedios();  medio("logo") → URL a mostrar; medio.esVideo(clave) → si hay que pintar <video>
export function useMedios() {
  const [actuales, setActuales] = useState(versiones);
  useEffect(() => {
    oyentes.add(setActuales);
    cargarMedios().then(() => setActuales(versiones));
    return () => oyentes.delete(setActuales);
  }, []);
  return Object.assign(
    (clave) => (actuales[clave] ? `${API_URL}/api/medios/${clave}?v=${actuales[clave].version}` : ESPACIOS[clave].original),
    {
      cambiado: (clave) => Boolean(actuales[clave]),
      esVideo: (clave) => (actuales[clave] ? Boolean(actuales[clave].tipo?.startsWith("video/")) : Boolean(ESPACIOS[clave].video)),
    }
  );
}
