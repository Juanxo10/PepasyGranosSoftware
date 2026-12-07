// El menú y los precios viven en la base de datos (editables desde el panel) y se leen con useMenu().
// No hay copia fija en el código: así nunca se muestra un precio distinto al que se cobra.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { armarMenu } from "./precios";

let actual = null;
let promesa = null;
const oyentes = new Set(); // setState de cada useMenu montado: cargarMenu(true) los refresca a todos

export const cargarMenu = (forzar = false) => {
  if (forzar) promesa = null;
  promesa ||= fetch(`${API_URL}/api/productos/menu`, forzar ? { cache: "no-store" } : undefined)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("menu"))))
    .then((m) => { actual = armarMenu(m); oyentes.forEach((f) => f(actual)); })
    .catch(() => { promesa = null; });
  return promesa;
};

// null mientras carga; si falla se reintenta cada 5 s
export function useMenu() {
  const [datos, setDatos] = useState(actual);
  useEffect(() => {
    oyentes.add(setDatos);
    cargarMenu().then(() => setDatos(actual));
    const t = setInterval(() => { if (!actual) cargarMenu(); }, 5000);
    return () => { oyentes.delete(setDatos); clearInterval(t); };
  }, []);
  return datos;
}
