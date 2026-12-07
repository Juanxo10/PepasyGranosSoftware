const pool = require("../db");

const INGREDIENTES = ["base", "topping", "proteina", "bebida"]; // partes del bowl
const TIPOS = ["extra", ...INGREDIENTES];
const CON_PRECIO = ["extra", "proteina"]; // el resto se cobra con los valores de `configuracion`
const CAT_FRAPPES = "Frappes"; // esta categoría ofrece leche de almendras

// Precios generales: la misma lectura para cobrar y para mostrar
async function leerPrecios(db = pool) {
  const { rows } = await db.query("SELECT LOWER(clave) AS clave, valor FROM configuracion");
  const c = Object.fromEntries(rows.map((r) => [r.clave, Number(r.valor)]));
  return {
    domicilio:      c.domicilio       ?? c.precio_domicilio     ?? 6000,
    bowlBase:       c.bowl_base       ?? c.precio_base_bowl     ?? 12000,
    toppingsGratis: c.toppings_gratis ?? c.toppings_incluidos   ?? 4,
    toppingExtra:   c.topping_extra   ?? c.precio_topping_extra ?? 3000,
    lecheAlmendras: c.leche_almendras ?? 2500,
    caja:           c.caja ?? 1000,
    vaso:           c.vaso ?? 1000,
  };
}

// Menú público: adicionales por categoría, ingredientes del bowl y precios generales
async function menu() {
  const { rows } = await pool.query(
    `SELECT p.id, p.nombre, p.tipo, p.precio, p.descripcion, p.foto, p.categoria, c.nota
     FROM productos p LEFT JOIN categorias c ON c.nombre = p.categoria
     WHERE p.tipo = ANY($1) AND NOT p.archivado
     ORDER BY COALESCE(c.orden, 999), p.categoria, p.orden, p.id`,
    [TIPOS]
  );
  const item = (r) => ({ id: r.id, name: r.nombre, price: r.precio, desc: r.descripcion || undefined, foto: r.foto || undefined });
  const cats = [];
  for (const r of rows.filter((x) => x.tipo === "extra" && x.categoria)) {
    if (cats.at(-1)?.cat !== r.categoria) cats.push({ cat: r.categoria, note: r.nota || undefined, items: [] });
    cats.at(-1).items.push(item(r));
  }
  const bowl = Object.fromEntries(INGREDIENTES.map((t) => [t, rows.filter((r) => r.tipo === t).map(item)]));
  return { menu: cats, bowl, precios: await leerPrecios(), catFrappes: CAT_FRAPPES };
}

// El pedido y los agotados buscan por nombre: no puede repetirse entre productos vigentes
async function nombreLibre(nombre, id) {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM productos WHERE nombre = $1 AND NOT archivado AND id IS DISTINCT FROM $2",
    [nombre, id]
  );
  if (rowCount) throw { status: 409, message: "Ya existe un producto con ese nombre" };
}

// Categoría nueva = va al final del menú
const asegurarCategoria = (cat) =>
  pool.query(
    "INSERT INTO categorias (nombre, orden) SELECT $1, COALESCE(MAX(orden), 0) + 1 FROM categorias ON CONFLICT (nombre) DO NOTHING",
    [cat]
  );

async function crear({ tipo, nombre, categoria, precio, descripcion, foto }) {
  await nombreLibre(nombre, null);
  if (tipo === "extra") await asegurarCategoria(categoria);
  const { rows } = await pool.query(
    `INSERT INTO productos (nombre, tipo, precio, categoria, descripcion, foto, orden)
     SELECT $1, $2::varchar, $3, $4::varchar, $5::text, $6::text, COALESCE(MAX(orden), -1) + 1 FROM productos WHERE categoria = $4::varchar
     RETURNING id`,
    [nombre, tipo, precio, categoria, descripcion, foto]
  );
  return rows[0];
}

// El tipo no se cambia: un adicional no se convierte en ingrediente
async function actualizar(id, { tipo, nombre, categoria, precio, descripcion, foto }) {
  await nombreLibre(nombre, id);
  if (tipo === "extra") await asegurarCategoria(categoria);
  const { rows } = await pool.query(
    `UPDATE productos SET nombre = $2, categoria = $3, precio = $4, descripcion = $5, foto = $6
     WHERE id = $1 AND tipo = $7 AND NOT archivado RETURNING id`,
    [id, nombre, categoria, precio, descripcion, foto, tipo]
  );
  if (!rows.length) throw { status: 404, message: "Producto no encontrado" };
  return rows[0];
}

// Archiva en vez de borrar: los pedidos viejos lo siguen referenciando. activo = false para que ya no se pueda pedir.
async function archivar(id) {
  const { rowCount } = await pool.query(
    "UPDATE productos SET archivado = true, activo = false WHERE id = $1 AND tipo = ANY($2) AND NOT archivado",
    [id, TIPOS]
  );
  if (!rowCount) throw { status: 404, message: "Producto no encontrado" };
}

module.exports = { menu, crear, actualizar, archivar, leerPrecios, TIPOS, CON_PRECIO, CAT_FRAPPES };
