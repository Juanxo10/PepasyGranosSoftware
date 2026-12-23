// El menú y los precios viven en la base de datos (editables desde el panel) y se leen con useMenu().
// No hay copia fija en el código: así nunca se muestra un precio distinto al que se cobra.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { armarMenu } from "./precios";

let actual = null;
let promesa = null;
let actualizadoEn = 0;
const CACHE_TTL = 30_000;
const oyentes = new Set(); // setState de cada useMenu montado: cargarMenu(true) los refresca a todos

export const cargarMenu = (forzar = false) => {
  if (!forzar && actual && Date.now() - actualizadoEn < CACHE_TTL) return Promise.resolve(actual);
  if (promesa) return promesa;
  promesa = fetch(`${API_URL}/api/productos/menu`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("menu"))))
    .then((m) => {
      actual = armarMenu(m);
      actualizadoEn = Date.now();
      oyentes.forEach((f) => f(actual));
      return actual;
    })
    .catch(() => null)
    .finally(() => { promesa = null; });
  return promesa;
};

export function useMenu({ revalidar = false } = {}) {
  const [datos, setDatos] = useState(revalidar ? null : actual);
  useEffect(() => {
    oyentes.add(setDatos);
    if (revalidar) setDatos(null);
    cargarMenu(revalidar).then((menu) => { if (menu) setDatos(menu); });
    const refrescar = () => cargarMenu();
    const t = setInterval(refrescar, CACHE_TTL);
    window.addEventListener("focus", refrescar);
    return () => {
      oyentes.delete(setDatos);
      clearInterval(t);
      window.removeEventListener("focus", refrescar);
    };
  }, [revalidar]);
  return datos;
}
