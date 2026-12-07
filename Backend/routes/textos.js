const express = require("express");
const pool = require("../db");
const { authenticate, requireAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Solo se pueden cambiar estos textos, con este máximo de letras (deben coincidir con Fronted/src/data/textos.js)
const MAXIMOS = {
  "nav-inicio": 20,
  "nav-ubicacion": 20,
  "nav-sugerencias": 28,
  "nav-pedir": 18,
  "hero-etiqueta": 60,
  "hero-titulo": 40,
  "hero-texto": 180,
  "hero-boton": 24,
  "esencia-etiqueta": 30,
  "esencia-titulo": 80,
  "esencia-texto": 300,
  "esencia-cita": 220,
  "esencia-dato1": 30,
  "esencia-dato2": 30,
  "esencia-dato3": 30,
  "temporada-titulo": 40,
  "card1-etiqueta": 24,
  "card1-titulo": 40,
  "card1-texto": 160,
  "card1-precio": 20,
  "card2-etiqueta": 24,
  "card2-titulo": 40,
  "card2-texto": 180,
  "card2-precio": 20,
  "card3-etiqueta": 24,
  "card3-titulo": 40,
  "card3-texto": 160,
  "card3-precio": 20,
  "temporada-boton": 28,
  "cierre-titulo": 44,
  "cierre-texto": 220,
  "cierre-boton": 24,
  "cierre-dato1": 30,
  "cierre-dato2": 30,
  "cierre-dato3": 30,
};

const claveValida = (req, res, next) =>
  Object.hasOwn(MAXIMOS, req.params.clave) ? next() : res.status(404).json({ error: "Ese texto no se puede cambiar" });

// GET /api/textos — público: solo los que fueron cambiados
router.get("/", async (_req, res) => {
  const { rows } = await pool.query("SELECT clave, valor FROM textos");
  res.json(rows);
});

router.put("/:clave", authenticate, requireAdmin, claveValida, async (req, res) => {
  const crudo = req.body?.valor;
  // Una sola línea y sin caracteres invisibles de control
  const valor = typeof crudo === "string" ? crudo.replace(/\s+/g, " ").replace(/\p{Cc}/gu, "").trim() : "";
  const max = MAXIMOS[req.params.clave];
  if (!valor) return res.status(400).json({ error: "El texto no puede quedar vacío" });
  if (valor.length > max) return res.status(400).json({ error: `Máximo ${max} letras` });
  await pool.query(
    `INSERT INTO textos (clave, valor) VALUES ($1, $2)
     ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor, actualizado = NOW()`,
    [req.params.clave, valor]
  );
  res.json({ ok: true });
});

router.delete("/:clave", authenticate, requireAdmin, claveValida, async (req, res) => {
  await pool.query("DELETE FROM textos WHERE clave = $1", [req.params.clave]);
  res.json({ ok: true });
});

module.exports = router;
