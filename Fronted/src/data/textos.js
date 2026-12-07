// Textos de la portada y del menú superior que el dueño puede corregir con "Editar mi página".
// Las tarjetas destacadas muestran el precio como texto: si cambia en el menú, hay que corregirlo aquí también.
// Sin cambio guardado se muestra el original. El precio del domicilio NO está aquí: cambiarlo como texto no cambiaría el cobro.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { almacenLocal } from "./almacen";

// clave: [texto original, máximo de letras]. Claves y máximos deben coincidir con Backend/routes/textos.js
export const TEXTOS = {
  "nav-inicio": ["Inicio", 20],
  "nav-ubicacion": ["Ubicación", 20],
  "nav-sugerencias": ["Sugerencias", 28],
  "nav-pedir": ["Pedir Ahora", 18],

  "hero-etiqueta": ["Nutriendo tu alma en cada sorbo y bocado", 60],
  "hero-titulo": ["Bowls armados por ti", 40],
  "hero-texto": ["Elige tu base, tus toppings favoritos y la proteína que prefieras. Lo preparamos al momento y lo llevamos a tu puerta.", 180],
  "hero-boton": ["Armar mi Bowl", 24],

  "esencia-etiqueta": ["NUESTRA ESENCIA", 30],
  "esencia-titulo": ["Un Compromiso con la Claridad, la Calidad y el Bienestar.", 80],
  "esencia-texto": ["Armamos cada bowl al momento con ingredientes frescos, sin conservantes ni congelados. Tú eliges tu base, tus toppings y tu proteína, y lo llevamos hasta tu puerta en 30–45 minutos, con precios siempre transparentes.", 300],
  "esencia-cita": ["\"No solo servimos comida; servimos vitalidad. Nuestro menú es un recorrido curado por sabores de temporada que respetan tanto el paladar como el cuerpo.\"", 220],
  "esencia-dato1": ["Ingredientes Frescos", 30],
  "esencia-dato2": ["Entrega en 30–45 min", 30],
  "esencia-dato3": ["Pago Contraentrega", 30],

  "temporada-titulo": ["La Curaduría de Temporada", 40],
  "card1-etiqueta": ["Panadería", 24],
  "card1-titulo": ["Croissant de Paté de Pollo", 40],
  "card1-texto": ["Horneado y relleno con paté de pollo, queso sabanero, lechuga y pepino fresco.", 160],
  "card1-precio": ["$12.500", 20],
  "card2-etiqueta": ["Favorito de la Casa", 24],
  "card2-titulo": ["Bowl Pepas Clásico", 40],
  "card2-texto": ["Arroz integral, aguacate, tomate cherry, repollo morado, mango y pollo a la plancha. Arma el tuyo eligiendo base, toppings y proteína.", 180],
  "card2-precio": ["Desde $12.000", 20],
  "card3-etiqueta": ["Café", 24],
  "card3-titulo": ["Latte", 40],
  "card3-texto": ["Espresso y leche vaporizada, suave y equilibrado. El acompañante perfecto para tu bowl.", 160],
  "card3-precio": ["$9.700", 20],
  "temporada-boton": ["Ver Menú Completo", 28],

  "cierre-titulo": ["Frescura que Llega a tu Puerta", 44],
  "cierre-texto": ["Cada bowl se prepara al momento con ingredientes reales, listo para disfrutar donde estés. Sin filas, sin complicaciones: solo pides y esperas en casa.", 220],
  "cierre-boton": ["Pedir Ahora", 24],
  "cierre-dato1": ["Entrega en 30–45 min", 30],
  "cierre-dato2": ["Domicilio $6.000", 30],
  "cierre-dato3": ["Pago Contraentrega", 30],
};

// Se guarda una copia para no mostrar el texto original un instante en cada visita
const GUARDADO = "pepas_textos";
let cambios = {};
try { cambios = JSON.parse(almacenLocal.get(GUARDADO)) || {}; } catch { /* sin copia */ }
let promesa = null;
const oyentes = new Set();

export const cargarTextos = (forzar = false) => {
  if (forzar) promesa = null;
  promesa ||= fetch(`${API_URL}/api/textos`, forzar ? { cache: "no-store" } : undefined)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((filas) => {
      cambios = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
      almacenLocal.set(GUARDADO, JSON.stringify(cambios));
      oyentes.forEach((f) => f(cambios));
    })
    .catch(() => { promesa = null; });
  return promesa;
};

export function useTexto(clave) {
  const [actuales, setActuales] = useState(cambios);
  useEffect(() => {
    oyentes.add(setActuales);
    cargarTextos().then(() => setActuales(cambios));
    return () => oyentes.delete(setActuales);
  }, []);
  return actuales[clave] || TEXTOS[clave][0];
}
