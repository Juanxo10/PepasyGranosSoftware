// Productos del menú: crear, editar y quitar (solo admin). Incluye los ingredientes del bowl.
import { useState, useEffect } from "react";
import { API_URL } from "../config";
import { apiFetch } from "../data/api";
import { cargarMenu } from "../data/menuData";

const CSS = `
.ins-wrap{display:flex;flex-direction:column;gap:1.25rem;}
.ins-card{background:#fff;border:1.5px solid var(--border);border-radius:16px;padding:1rem;box-shadow:0 2px 8px rgba(0,0,0,.06);min-width:0;}
.ins-card h3{font-size:.8rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.3rem;}
.ins-kpi{font-size:2rem;font-weight:800;line-height:1;}
.ins-hint{font-size:.78rem;color:var(--muted);margin-bottom:.8rem;}
.ins-scroll{max-height:68vh;overflow-y:auto;}
.ins-table{width:100%;border-collapse:collapse;}
.ins-table td{font-size:.85rem;font-weight:600;padding:.45rem .4rem;border-bottom:1px solid #f0ede8;vertical-align:middle;}
.ins-table td.num{text-align:right;white-space:nowrap;}
.ins-row{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;}
.ins-in{border:1.5px solid var(--border);border-radius:8px;padding:.3rem .5rem;font-family:'Plus Jakarta Sans',sans-serif;font-size:.8rem;font-weight:600;width:6rem;background:#fff;}
.ins-in.grow{flex:1;min-width:8rem;}
.ins-in.full{width:100%;}
.ins-btn{border:none;border-radius:8px;padding:.32rem .75rem;font-family:'Plus Jakarta Sans',sans-serif;font-size:.74rem;font-weight:700;cursor:pointer;background:var(--g800);color:#fff;white-space:nowrap;}
.ins-btn.alt{background:#eee;color:#333;}
.ins-btn.del{background:#fee2e2;color:#991b1b;}
.ins-btn:disabled{opacity:.5;cursor:not-allowed;}
.ins-err{color:#991b1b;font-size:.8rem;font-weight:600;}
.ins-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:.6rem;margin-bottom:.8rem;}
.ins-form label{display:flex;flex-direction:column;gap:.2rem;font-size:.7rem;font-weight:700;color:var(--muted);}
.ins-form .span{grid-column:1/-1;}
.ins-cat{font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);background:#fafaf7;cursor:pointer;user-select:none;}
.ins-over{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:300;display:flex;align-items:flex-start;justify-content:center;padding:4vh 1rem;overflow-y:auto;}
.ins-modal{background:#fff;border-radius:16px;padding:1.2rem;width:100%;max-width:640px;box-shadow:0 12px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:.6rem;}
.ins-modal h2{font-size:1rem;font-weight:800;margin:0;}
.ins-drop{border:2px dashed var(--border);border-radius:12px;padding:.8rem;text-align:center;font-size:.78rem;font-weight:600;color:var(--muted);cursor:pointer;background:#fafaf7;}
.ins-drop.over{border-color:var(--g800);background:#fff7ed;}
.ins-drop img{max-height:120px;max-width:100%;border-radius:8px;display:block;margin:0 auto .4rem;}
.ins-conf{max-width:440px;}
.ins-conf p{font-size:.88rem;line-height:1.5;margin:0;color:#333;}
.ins-conf p.warn{color:#991b1b;font-weight:700;}
@media(max-width:1000px){.ins-scroll{max-height:none;}}
`;

const TIPOS = { extra: "Producto adicional", base: "Base del bowl", topping: "Topping", proteina: "Proteína", bebida: "Bebida del bowl" };
const CON_PRECIO = ["extra", "proteina"]; // base, toppings y bebida se cobran con los precios generales del bowl
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VACIO = { tipo: "extra", nombre: "", categoria: "", precio: "", descripcion: "", foto: "" };

// Reduce la imagen y la devuelve como data URL (el backend corta a 400.000 caracteres).
// Adicionales: JPEG de 800px. Ingredientes: 240px con transparencia (WebP; Safari la entrega en PNG)
const imagenADataUrl = (file, ingrediente) => new Promise((ok, fail) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const k = Math.min(1, (ingrediente ? 240 : 800) / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    const ctx = c.getContext("2d");
    if (!ingrediente) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    ok(c.toDataURL(ingrediente ? "image/webp" : "image/jpeg", 0.8));
  };
  img.onerror = () => { URL.revokeObjectURL(url); fail(new Error("No se pudo leer la imagen")); };
  img.src = url;
});

function Modal({ titulo, onClose, children, className = "" }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="ins-over" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ins-modal ${className}`} role="dialog" aria-label={titulo}>
        <h2>{titulo}</h2>
        {children}
      </div>
    </div>
  );
}

export default function Productos({ token, datos }) {
  const [error, setError] = useState("");
  const [busq, setBusq] = useState("");
  const [prod, setProd] = useState(null); // modal: { id?, tipo, nombre, categoria, precio, descripcion, foto }
  const [conf, setConf] = useState(null); // confirmación para quitar: { id, nombre }
  const [arrastrando, setArrastrando] = useState(false);
  const [catNueva, setCatNueva] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (path, method, body) => {
    setGuardando(true);
    try {
      const res = await apiFetch(`${API_URL}/api/productos${path}`, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: body && JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se pudo guardar");
      await cargarMenu(true);
      setError("");
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const soltarFoto = async (e) => {
    e.preventDefault();
    setArrastrando(false);
    const f = (e.dataTransfer?.files || e.target.files)?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("El archivo debe ser una imagen (JPG, PNG o WebP).");
    try { const foto = await imagenADataUrl(f, prod.tipo !== "extra"); setProd((p) => ({ ...p, foto })); setError(""); }
    catch (err) { setError(err.message); }
  };

  const abrir = (p) => { setCatNueva(false); setError(""); setProd(p); };
  const guardar = async () => { if (await enviar(prod.id ? `/${prod.id}` : "", prod.id ? "PUT" : "POST", prod)) setProd(null); };

  const grupos = [
    ["base", "Bases del bowl", datos.bowl.base],
    ["topping", "Toppings", datos.bowl.topping],
    ["proteina", "Proteínas", datos.bowl.proteina],
    ["bebida", "Bebidas del bowl", datos.bowl.bebida],
    ...datos.menu.map((c) => ["extra", c.cat, c.items]),
  ];
  const q = norm(busq);
  const visibles = grupos.map(([tipo, titulo, items]) => ({ tipo, titulo, items: items.filter((p) => !q || norm(p.name).includes(q)) })).filter((g) => g.items.length);

  return (
    <div className="ins-wrap">
      <style>{CSS}</style>
      {error && !prod && <div className="ins-err" role="alert">{error}</div>}

      <div className="ins-card">
        <h3>Productos del menú</h3>
        <div className="ins-row" style={{ margin: ".5rem 0 .8rem" }}>
          <input className="ins-in grow" placeholder="Buscar producto…" aria-label="Buscar producto" value={busq} onChange={(e) => setBusq(e.target.value)} />
          <button className="ins-btn" onClick={() => abrir(VACIO)}>+ Nuevo producto</button>
        </div>
        <div className="ins-scroll">
          <table className="ins-table">
            <tbody>
              {!visibles.length && <tr><td>Sin resultados.</td></tr>}
              {visibles.map((g) => [
                <tr key={g.titulo}><td colSpan={2} className="ins-cat">{g.titulo} ({g.items.length})</td></tr>,
                ...g.items.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}{CON_PRECIO.includes(g.tipo) && <div style={{ color: "var(--muted)", fontSize: ".72rem" }}>${p.price.toLocaleString("es-CO")}</div>}</td>
                    <td className="num">
                      <div className="ins-row" style={{ justifyContent: "flex-end" }}>
                        <button className="ins-btn alt" onClick={() => abrir({ id: p.id, tipo: g.tipo, nombre: p.name, categoria: g.tipo === "extra" ? g.titulo : "", precio: p.price, descripcion: p.desc || "", foto: p.foto || "" })}>Editar</button>
                        <button className="ins-btn del" onClick={() => setConf({ id: p.id, nombre: p.name })}>Quitar</button>
                      </div>
                    </td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
      </div>

      {conf && (
        <Modal titulo="Quitar del menú" className="ins-conf" onClose={() => setConf(null)}>
          <p>¿Quitar <b>«{conf.nombre}»</b>? Dejará de aparecer en el menú. Los pedidos anteriores se conservan.</p>
          <p className="warn">Esta acción no se puede deshacer desde el panel.</p>
          <div className="ins-row" style={{ justifyContent: "flex-end" }}>
            <button className="ins-btn alt" onClick={() => setConf(null)}>Cancelar</button>
            <button className="ins-btn" style={{ background: "#b91c1c" }} onClick={() => { const { id } = conf; setConf(null); enviar(`/${id}`, "DELETE"); }}>Sí, quitar</button>
          </div>
        </Modal>
      )}

      {prod && (
        <Modal titulo={prod.id ? `Editar ${prod.nombre}` : "Nuevo producto"} onClose={() => setProd(null)}>
          <div className="ins-form">
            {!prod.id && (
              <label>Tipo
                <select className="ins-in full" value={prod.tipo} onChange={(e) => setProd({ ...prod, tipo: e.target.value })}>
                  {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            )}
            <label>Nombre<input className="ins-in full" maxLength={100} value={prod.nombre} onChange={(e) => setProd({ ...prod, nombre: e.target.value })} /></label>
            {prod.tipo === "extra" && (
              <label>Categoría
                {catNueva ? (
                  <input className="ins-in full" autoFocus maxLength={60} placeholder="Nombre de la nueva categoría" value={prod.categoria} onChange={(e) => setProd({ ...prod, categoria: e.target.value })} />
                ) : (
                  <select className="ins-in full" value={prod.categoria}
                    onChange={(e) => { const v = e.target.value; setCatNueva(v === "__nueva"); setProd({ ...prod, categoria: v === "__nueva" ? "" : v }); }}>
                    <option value="" disabled>Elige una categoría…</option>
                    {datos.menu.map((c) => <option key={c.cat} value={c.cat}>{c.cat}</option>)}
                    <option value="__nueva">+ Nueva categoría…</option>
                  </select>
                )}
              </label>
            )}
            {CON_PRECIO.includes(prod.tipo) && (
              <label>Precio (COP)<input className="ins-in full" type="number" min="1" step="100" value={prod.precio} onChange={(e) => setProd({ ...prod, precio: e.target.value })} /></label>
            )}
            {prod.tipo !== "bebida" && (
              <div className="span" style={{ display: "flex", flexDirection: "column", gap: ".2rem", fontSize: ".7rem", fontWeight: 700, color: "var(--muted)" }}>Foto (opcional){prod.tipo !== "extra" && " · mejor PNG sin fondo y cuadrada"}
                <label className={`ins-drop${arrastrando ? " over" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }} onDragLeave={() => setArrastrando(false)} onDrop={soltarFoto}>
                  {prod.foto && <img src={prod.foto} alt="Vista previa" />}
                  {prod.foto ? "Arrastra otra imagen o haz clic para cambiarla" : "Arrastra una imagen o haz clic para elegirla"}
                  <input type="file" accept="image/*" hidden onChange={soltarFoto} />
                </label>
                {prod.foto && <button type="button" className="ins-btn del" style={{ alignSelf: "flex-start" }} onClick={() => setProd({ ...prod, foto: "" })}>Quitar foto</button>}
              </div>
            )}
            {prod.tipo === "extra" && (
              <label className="span">Descripción
                <textarea className="ins-in full" rows={3} maxLength={1000} value={prod.descripcion} onChange={(e) => setProd({ ...prod, descripcion: e.target.value })} />
              </label>
            )}
          </div>
          {error && <div className="ins-err" role="alert">{error}</div>}
          <div className="ins-row">
            <button className="ins-btn" disabled={guardando} onClick={guardar}>Guardar producto</button>
            <button className="ins-btn alt" onClick={() => setProd(null)}>Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
