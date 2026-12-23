import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import BowlVista from "../components/BowlVista";
import Navbar from "../components/Navbar";
import { API_URL } from "../config";
import { useMenu } from "../data/menuData";
import { MENU_VACIO, calcBowlPrice, calcBowlPriceBreakdown, calcEmpaqueBowls } from "../data/precios";
import { almacenSesion } from "../data/almacen";

const fmt = (n) => "$" + n.toLocaleString("es-CO");

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
:root{--g900:#1a2e1b;--g800:#2D4A2F;--g700:#3a5e3c;--g600:#4A7C59;--g400:#7ab87a;--g200:#d4ead4;--g100:#edf7ed;--gold:#c8a84b;--cream:#f5f3ef;--border:#e2ddd6;--text:#1a2e1b;--muted:#6b7a6b;}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--cream);color:var(--text);min-height:100vh;}
.bowl-badge{background:var(--gold);color:var(--g900);border-radius:999px;font-size:.78rem;font-weight:700;padding:.3rem .9rem;display:flex;align-items:center;gap:.35rem;}
.home-btn{background:rgba(255,255,255,.1);color:#fff;border:none;border-radius:8px;padding:.38rem .9rem;font-family:'Plus Jakarta Sans',sans-serif;font-size:.78rem;font-weight:600;cursor:pointer;transition:background .15s;display:flex;align-items:center;gap:.4rem;white-space:nowrap;}
.home-btn:hover{background:rgba(255,255,255,.18);}
.dot{width:7px;height:7px;background:var(--g900);border-radius:50%;}
nav.glass-nav>div{max-width:none;}
.left-panel{padding:1.5rem 1.5rem 7rem;min-width:0;}
.sec-label{font-size:.65rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-bottom:.7rem;display:block;}
.always-row{display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:1.5rem;}
.tag-ck{display:flex;align-items:center;gap:.4rem;background:var(--g800);color:#fff;border-radius:999px;padding:.35rem .9rem;font-size:.8rem;font-weight:600;cursor:pointer;user-select:none;border:2px solid var(--g800);transition:all .15s;}
.tag-ck.off{background:#fff;color:var(--muted);border-color:var(--border);}
.tag-ck.off .chk{background:transparent;border-color:#bbb;color:transparent;}
.chk{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center;font-size:.6rem;color:var(--g900);background:var(--g400);border-color:var(--g400);flex-shrink:0;}
.sec-card{background:#fff;border-radius:14px;padding:1.2rem 1.3rem;margin-bottom:1rem;border:1px solid var(--border);box-shadow:0 1px 4px rgba(0,0,0,.06);}
.sec-head{display:flex;align-items:center;gap:.7rem;margin-bottom:1rem;}
.sec-num{width:26px;height:26px;border-radius:50%;background:var(--g800);color:#fff;font-size:.8rem;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.sec-title{font-size:.95rem;font-weight:700;}
.sec-hint{font-size:.68rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-top:.1rem;}
.cp{background:var(--g800);color:#fff;border-radius:999px;font-size:.7rem;font-weight:700;padding:.15rem .55rem;margin-left:.4rem;}
.cp.full{background:var(--gold);color:var(--g900);}
.add-btn{width:100%;padding:.85rem;background:var(--g800);color:#fff;border:none;border-radius:12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:.95rem;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.5rem;transition:all .15s;}
.add-btn:hover{background:var(--g700);}
.plus-ic{width:20px;height:20px;background:rgba(255,255,255,.2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.1rem;line-height:1;}
.cafgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:.55rem;}
.caf-item{border:1.5px solid var(--border);border-radius:10px;padding:.75rem .9rem;background:#fff;display:flex;flex-direction:column;gap:.3rem;}
.caf-item.sel{border-color:var(--g600);background:var(--g100);}
.caf-name{font-size:.85rem;font-weight:600;}
.caf-price{font-size:.78rem;color:var(--g600);font-weight:600;}
.qt-row{display:flex;align-items:center;gap:.5rem;margin-top:.3rem;}
.qt-btn{width:24px;height:24px;border-radius:50%;border:1.5px solid var(--border);background:#fff;cursor:pointer;font-size:1.1rem;line-height:1;display:flex;align-items:center;justify-content:center;color:var(--g800);font-weight:700;}
.qt-btn:hover{border-color:var(--g600);background:var(--g100);}
.qt-val{font-size:.88rem;font-weight:700;min-width:16px;text-align:center;}
.acc-head{display:flex;align-items:center;justify-content:space-between;padding:.7rem .9rem;background:var(--g100);border:1.5px solid var(--border);border-radius:10px;cursor:pointer;margin-bottom:.5rem;user-select:none;transition:all .15s;}
.acc-head:hover{border-color:var(--g400);background:var(--g200);}
.acc-head.open{border-color:var(--g600);background:var(--g200);border-radius:10px 10px 0 0;margin-bottom:0;}
.acc-label{font-size:.88rem;font-weight:700;color:var(--g800);display:flex;align-items:center;gap:.45rem;}
.acc-badge{background:var(--gold);color:var(--g900);border-radius:999px;font-size:.65rem;font-weight:700;padding:.1rem .5rem;min-width:18px;text-align:center;}
.acc-arrow{font-size:.8rem;color:var(--muted);transition:transform .2s;}
.acc-arrow.open{transform:rotate(180deg);}
.acc-body{border:1.5px solid var(--border);border-top:none;border-radius:0 0 10px 10px;padding:.6rem;margin-bottom:.5rem;background:#fff;}
.caf-desc{font-size:.7rem;color:var(--muted);line-height:1.4;margin-top:.15rem;}
.closed-screen{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2rem;background:var(--cream);}
.closed-icon{font-size:3.5rem;margin-bottom:1.2rem;}
.closed-title{font-size:clamp(1.6rem,5vw,2.4rem);font-weight:800;letter-spacing:-.03em;color:var(--g900);margin-bottom:.6rem;}
.closed-sub{font-size:.95rem;color:var(--muted);line-height:1.65;max-width:38ch;margin:0 auto 2rem;}
.closed-badge{display:inline-flex;align-items:center;gap:.5rem;background:#fee2e2;color:#991b1b;border:1.5px solid #fca5a5;border-radius:999px;padding:.45rem 1.1rem;font-size:.82rem;font-weight:700;margin-bottom:1.6rem;}
.closed-badge .cd{width:8px;height:8px;border-radius:50%;background:#991b1b;}
@media(max-width:720px){.home-btn{padding:.32rem .65rem;font-size:.72rem;}.bowl-badge{font-size:.7rem;padding:.25rem .7rem;}.cafgrid{grid-template-columns:1fr;}}
.op-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:.6rem;}
.op{position:relative;}
.op-btn{width:100%;height:100%;min-height:56px;display:flex;align-items:center;gap:.5rem;text-align:left;background:#fff;border:1.5px solid var(--border);border-radius:14px;padding:.5rem .65rem;font-family:inherit;color:var(--text);cursor:pointer;transition:border-color .15s,background .15s,box-shadow .15s;}
.op-btn:hover:not(:disabled){border-color:var(--g400);box-shadow:0 3px 10px rgba(26,46,27,.08);}
.op-btn:active:not(:disabled){transform:scale(.985);}
.op-btn:focus-visible{outline:3px solid var(--gold);outline-offset:2px;}
.op.sel .op-btn{border-color:var(--g600);background:var(--g100);box-shadow:inset 0 0 0 1px var(--g600);}
.op.quita .op-btn{padding-right:2rem;}
.op-check{flex-shrink:0;min-width:24px;height:24px;border-radius:999px;border:2px solid #c9c9bf;background:#fff;color:#fff;font-size:.72rem;font-weight:800;display:flex;align-items:center;justify-content:center;}
.op.sel .op-check{background:var(--g600);border-color:var(--g600);}
.op-check.varios{background:var(--gold)!important;border-color:var(--gold)!important;color:var(--g900);padding:0 .3rem;}
.op-txt{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:.1rem;}
.op-nom{font-size:.84rem;font-weight:600;line-height:1.2;overflow-wrap:anywhere;}
.op.sel .op-nom{font-weight:700;color:var(--g800);}
.op-precio{font-size:.76rem;font-weight:600;color:var(--g600);}
.op-btn:disabled{cursor:not-allowed;background:#f7f5f1;}
.op-btn:disabled .op-nom{color:var(--muted);text-decoration:line-through;}
.op-x{position:absolute;top:0;right:0;width:36px;height:100%;border:none;background:none;color:var(--muted);font-size:.85rem;font-weight:700;cursor:pointer;border-radius:0 14px 14px 0;}
.op-x:hover{color:#dc2626;}
/* Tu bowl: barra compacta arriba (celular y tablet) */
/* Tu pedido: tarjeta fija en PC; barra abajo + hoja en celular */
.pd-aside{display:none;}
.pd{background:#fff;border:1px solid var(--border);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 4px 18px rgba(26,46,27,.07);}
.pd h3{font-size:1.05rem;font-weight:800;padding:1rem 1.2rem;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
.pd-lines{padding:.3rem 1.2rem;max-height:calc(100vh - 430px);min-height:120px;overflow-y:auto;}
.pd-vacio{color:var(--muted);font-size:.86rem;line-height:1.5;text-align:center;padding:1.8rem 0;}
.pd-line{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.8rem 0;border-bottom:1px solid #f0ede8;}
.pd-line:last-child{border-bottom:none;}
.pd-n{font-size:.88rem;font-weight:700;line-height:1.25;}
.pd-d{font-size:.74rem;color:var(--muted);line-height:1.4;margin-top:.15rem;}
.pd-p{font-size:.82rem;font-weight:700;color:var(--g600);margin-top:.2rem;}
.pd-step{display:flex;align-items:center;flex-shrink:0;border:1.5px solid var(--g400);border-radius:999px;background:var(--g100);}
.pd-step button{width:34px;height:34px;border:none;background:none;color:var(--g800);font-size:1.15rem;font-weight:700;cursor:pointer;border-radius:50%;display:flex;align-items:center;justify-content:center;}
.pd-step button:hover{background:var(--g200);}
.pd-step span{min-width:1.3rem;text-align:center;font-size:.88rem;font-weight:800;}
.pd-tot{padding:1rem 1.2rem;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:.4rem;}
.pd-row{display:flex;justify-content:space-between;font-size:.84rem;color:var(--muted);}
.pd-row.big{color:var(--text);font-size:1.08rem;font-weight:800;margin-top:.2rem;}
.pd-go{margin-top:.6rem;width:100%;min-height:50px;background:var(--g800);color:#fff;border:none;border-radius:12px;font:800 .95rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;transition:background .15s;}
.pd-go:hover{background:var(--g700);}
.pd-go:disabled{background:#e6e2da;color:var(--muted);cursor:not-allowed;}
.pd-mas{min-height:44px;background:none;border:none;color:var(--g800);font:700 .9rem 'Plus Jakarta Sans',sans-serif;text-decoration:underline;cursor:pointer;}
.pd-x{width:44px;height:44px;margin:-.6rem -.8rem -.6rem 0;background:none;border:none;font-size:1.1rem;color:var(--text);cursor:pointer;}
.pd-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;padding:1rem 1rem calc(.75rem + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--cream) 35%);pointer-events:none;}
.pd-bar>*{pointer-events:auto;}
.pd-bar .add-btn,.pd-ver{min-height:54px;border-radius:14px;box-shadow:0 6px 20px rgba(26,46,27,.28);}
.pd-ver{width:100%;display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.7rem 1.1rem;border:none;background:var(--gold);color:var(--g900);font:800 .95rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;}
.pd-ver>span{display:flex;align-items:center;gap:.6rem;}
.pd-cuenta{min-width:26px;height:26px;padding:0 .4rem;border-radius:999px;background:var(--g900);color:#fff;font-size:.82rem;display:inline-flex;align-items:center;justify-content:center;}
.pd-btns{display:flex;gap:.6rem;max-width:640px;margin:0 auto;}
.pd-btns.dos .pd-ver{width:auto;flex-shrink:0;}
.pd-btns.dos .pd-largo{display:none;}
.pd-btns .plus-ic{flex-shrink:0;}
.pd-btns.dos .add-btn{padding:.7rem .8rem;}
.pd-aviso{width:fit-content;max-width:100%;margin:0 auto .5rem;padding:.55rem 1rem;border-radius:999px;background:#fff;font-size:.86rem;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.18);animation:pd-up .2s ease-out;}
.pd-aviso::before{content:"✓ ";color:var(--g600);}
.pd-hoja{position:fixed;inset:auto 0 0;margin:0 auto;width:100%;max-width:560px;max-height:88dvh;padding:0;border:none;border-radius:20px 20px 0 0;overflow:hidden;color:var(--text);animation:pd-up .22s ease-out;}
.pd-hoja[open]{display:flex;flex-direction:column;}
.pd-hoja::backdrop{background:rgba(15,25,15,.6);}
.pd-hoja .pd{border:none;border-radius:0;min-height:0;}
.pd-hoja .pd-lines{flex:1;max-height:none;min-height:0;overscroll-behavior:contain;}
.pd-hoja .pd-step button{width:42px;height:42px;}
.pd-hoja .pd-tot{padding-bottom:calc(1rem + env(safe-area-inset-bottom));}
html:has(.pd-hoja[open]){overflow:hidden;}
@keyframes pd-up{from{transform:translateY(40px);opacity:0;}}
@media(prefers-reduced-motion:reduce){.pd-hoja,.pd-aviso{animation:none;}}
.tb{position:sticky;top:72px;z-index:20;display:flex;align-items:center;gap:1rem;background:var(--cream);border-bottom:1px solid var(--border);padding:.6rem 1.5rem;box-shadow:0 6px 14px -10px rgba(26,46,27,.35);}
.tb .bv{width:112px;margin:0;flex-shrink:0;}
.tb .bv-in::after{box-shadow:inset 3px 5px 9px rgba(25,14,4,.5),inset -2px -3px 7px rgba(25,14,4,.3);}
.tb.sin-bowl{display:none;}
.tb-bowl{flex:1;min-width:0;display:flex;align-items:center;gap:1rem;}
.tb-info{flex:1;min-width:0;}
.tb-tit{font-size:1rem;font-weight:800;}
.tb-mini{font-size:.76rem;line-height:1.35;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:.1rem 0 .25rem;}
.tb-precio{font-size:1.05rem;font-weight:800;color:var(--g600);}
.tb-desglose{font-size:.68rem;line-height:1.4;color:var(--muted);overflow-wrap:anywhere;}
.tb-lista,.tb-add{display:none;}
@media(min-width:768px){.tb{top:96px;}.tb .bv{width:140px;}}
/* PC: tres columnas, con el bowl siempre a la vista */
@media(min-width:1080px){
.layout{padding:0 clamp(1rem,5vw,7rem);}
.armar{display:grid;grid-template-columns:minmax(0,1fr) clamp(430px,34vw,560px);gap:clamp(1rem,2.5vw,3rem);}
.left-panel{padding:1.6rem 0 2rem;}
.tb,.tb.sin-bowl{order:2;top:96px;max-height:calc(100vh - 96px);align-self:start;display:flex;flex-direction:column;align-items:stretch;gap:1rem;border:none;box-shadow:none;background:none;padding:1.6rem 4px 1.2rem;overflow-y:auto;scrollbar-width:none;}
.tb-bowl{flex:none;gap:1.3rem;background:#fff;border:1px solid var(--border);border-radius:18px;padding:1.1rem 1.2rem;box-shadow:0 4px 18px rgba(26,46,27,.07);}
.tb .bv{width:clamp(180px,15vw,230px);}
.tb .bv-in::after{box-shadow:inset 5px 8px 15px rgba(25,14,4,.55),inset -3px -5px 11px rgba(25,14,4,.35);}
.tb-mini{display:none;}
.tb-cab{display:flex;justify-content:space-between;align-items:baseline;}
.tb-lista{display:block;list-style:none;margin:.3rem 0 .7rem;}
.tb-lista li{display:flex;justify-content:space-between;gap:.8rem;font-size:.76rem;padding:.28rem 0;border-bottom:1px solid #f0ede8;color:var(--muted);}
.tb-lista b{color:var(--text);font-weight:600;text-align:right;}
.tb-lista li.falta b{color:#b45309;}
.tb-add{display:flex;padding:.7rem;}
.pd-aside{display:flex;flex:0 1 auto;min-height:330px;}
.pd-aside .pd{flex:1;min-width:0;}
.pd-aside .pd-lines{max-height:none;min-height:90px;flex:1 1 auto;}
.pd-aside .pd h3{padding:.75rem 1.2rem;}
.pd-aside .pd-tot{padding:.8rem 1.2rem;gap:.3rem;}
.pd-aside .pd-vacio{padding:1rem 0;}
.pd-bar{display:none;}
}
@media(max-width:720px){.left-panel{padding:1rem 1rem 7rem;}.tb{padding:.5rem 1rem;gap:.8rem;}.tb .bv{width:132px;}.sec-card{padding:1rem .85rem;}.mode-selector{margin-bottom:1rem;}}
@media(max-width:480px){.op-grid{grid-template-columns:1fr 1fr;gap:.5rem;}.op-btn{padding:.5rem .6rem;gap:.5rem;}.op-nom{font-size:.82rem;}.op.quita .op-btn{padding-right:2rem;}.op-x{width:36px;}}
@media(prefers-reduced-motion:reduce){.op-btn{transition:none;}}
.caf-item.disabled{opacity:.55;background:#faf9f7;border-color:var(--border);}
.no-stock-tag{font-size:.6rem;font-weight:700;color:#991b1b;background:#fee2e2;border-radius:999px;padding:.1rem .45rem;white-space:nowrap;}
.mode-selector{display:flex;gap:.5rem;margin-bottom:1.5rem;background:var(--g100);border-radius:12px;padding:.3rem;border:1px solid var(--border);}
.mode-btn{flex:1;padding:.6rem 1rem;border:none;border-radius:9px;font-family:'Plus Jakarta Sans',sans-serif;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .15s;background:transparent;color:var(--muted);}
.mode-btn.active{background:var(--g800);color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.15);}
`;

// Un ingrediente. count: cuántas porciones lleva el bowl
function Opcion({ name, count, agotado, precio, onElegir, onQuitar }) {
  const quitable = count > 0 && onQuitar && !agotado;
  return (
    <div className={`op${count ? " sel" : ""}${quitable ? " quita" : ""}`}>
      <button type="button" className="op-btn" disabled={agotado} aria-pressed={count > 0} onClick={onElegir}>
        <span className={`op-check${count > 1 ? " varios" : ""}`}>{count > 1 ? `×${count}` : count ? "✓" : ""}</span>
        <span className="op-txt">
          <span className="op-nom">{name}</span>
          {agotado ? <span className="no-stock-tag">Sin stock</span> : precio && <span className="op-precio">{precio}</span>}
        </span>
      </button>
      {quitable && <button type="button" className="op-x" aria-label={`Quitar ${name}`} onClick={onQuitar}>✕</button>}
    </div>
  );
}

// Una línea de "Tu pedido"
function Linea({ nombre, detalle, precio, cant, onMas, onMenos }) {
  return (
    <div className="pd-line">
      <div>
        <div className="pd-n">{nombre}</div>
        {detalle && <div className="pd-d">{detalle}</div>}
        <div className="pd-p">{precio}</div>
      </div>
      <div className="pd-step">
        <button type="button" aria-label={`Quitar ${nombre}`} onClick={onMenos}>
          {cant > 1 ? "−" : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>}
        </button>
        <span aria-live="polite">{cant}</span>
        <button type="button" aria-label={`Agregar ${nombre}`} onClick={onMas}>+</button>
      </div>
    </div>
  );
}

// ["Cherry","Cherry","Maíz"] -> "Cherry ×2, Maíz"
const resumir = (lista) => [...new Set(lista)].map((n) => { const c = lista.filter((x) => x === n).length; return c > 1 ? `${n} ×${c}` : n; }).join(", ");

// Pedido sin enviar: sobrevive recargar y volver del pago, no una visita nueva
const leerPedido = () => {
  try { const p = JSON.parse(almacenSesion.get("pepas_order")); return { ...p, bowls: Array.isArray(p?.bowls) ? p.bowls : [] }; }
  catch { return { bowls: [] }; }
};

export default function Menu() {
  const navigate = useNavigate();
  const datos = useMenu();
  const d = datos || MENU_VACIO;
  const { precios } = d;
  const [tiendaAbierta, setTiendaAbierta] = useState(null);
  const [desactivados, setDesactivados] = useState(new Set());
  const [guardado] = useState(leerPedido);
  const [bowls, setBowls] = useState(guardado.bowls);
  const [bid, setBid] = useState(Math.max(0, ...guardado.bowls.map((b) => b.id)));
  const [carb, setCarb] = useState("");
  const [toppings, setToppings] = useState([]);
  const [proteins, setProteins] = useState([]);
  const [bev, setBev] = useState("");
  const [extraItems, setExtraItems] = useState(guardado.extraItems ?? {});
  const [openCats, setOpenCats] = useState({});
  const [frappesAlmond, setFrappesAlmond] = useState(guardado.frappesAlmond ?? {});

  const [lechuga, setLechuga] = useState(true);
  const [vinagreta, setVinagreta] = useState(true);
  const [mode, setMode] = useState("bowl");
  const [aviso, setAviso] = useState("");
  const hoja = useRef(null);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  useEffect(() => {
    fetch(`${API_URL}/api/tienda/estado`)
      .then((r) => r.json())
      .then((d) => setTiendaAbierta(d.abierto))
      .catch(() => setTiendaAbierta(false));
    fetch(`${API_URL}/api/tienda/productos`)
      .then((r) => r.json())
      .then((d) => setDesactivados(new Set(d.desactivados)))
      .catch(() => {});
  }, []);

  const toggleCat = (cat) => setOpenCats(prev => ({ ...prev, [cat]: !prev[cat] }));

  // Precio visual del bowl en construcción (sin empaque: caja y vaso se muestran aparte en el pedido)
  const previewBreakdown = calcBowlPriceBreakdown(d, toppings, proteins, bev, true);
  const previewPrice = previewBreakdown.total;
  const previewAdicionales = previewBreakdown.toppings + previewBreakdown.proteinas;
  const previewDesglose = previewAdicionales > 0
    ? `${fmt(previewBreakdown.base)} base + ${fmt(previewAdicionales)} adicionales = ${fmt(previewPrice)}`
    : `${fmt(previewBreakdown.base)} base · caja y vaso aparte según entrega`;

  // Fotos de los ingredientes, por nombre
  const fotos = Object.fromEntries([...d.bowl.base, ...d.bowl.topping, ...d.bowl.proteina].map((i) => [i.name, i.foto]));
  const conFoto = (name) => ({ name, foto: fotos[name] });

  // Totales visuales
  const bowlsTotal = bowls.reduce((s, b) => s + calcBowlPrice(d, b.tops, b.prots, b.bev, true), 0);
  const empaque = calcEmpaqueBowls(d, bowls);
  const extrasTotal = d.extras.reduce((s, { name, price }) => {
    const qty = extraItems[name] || 0;
    const almondCost = (d.frappes.has(name) && frappesAlmond[name]) ? precios.lecheAlmendras * qty : 0;
    return s + qty * price + almondCost;
  }, 0);
  const grand = bowlsTotal + extrasTotal + empaque.total + precios.domicilio;

  const toggleTopping = (val) => {
    setToppings((prev) => {
      const count = prev.filter((t) => t === val).length;
      if (count === 0) return [...prev, val];
      if (count === 1) return [...prev, val];
      if (count === 2) return [...prev, val];
      return prev;
    });
  };

  const removeTopping = (val) => setToppings((prev) => prev.filter((t) => t !== val));

  const toggleProtein = (name) => {
    setProteins((prev) => {
      const count = prev.filter((x) => x === name).length;
      if (count === 0) return [...prev, name];
      if (count === 1) return [...prev, name];
      if (count === 2) return [...prev, name];
      return prev;
    });
  };

  const removeProtein = (name) => setProteins((prev) => prev.filter((x) => x !== name));

  const incExtra = (name) => { setExtraItems((prev) => ({ ...prev, [name]: (prev[name] || 0) + 1 })); setAviso(`Agregaste ${name}`); };
  const decExtra = (name) => {
    setExtraItems((prev) => {
      const q = (prev[name] || 0) - 1;
      if (q <= 0) {
        if (d.frappes.has(name)) setFrappesAlmond(fa => { const n = { ...fa }; delete n[name]; return n; });
        const n = { ...prev }; delete n[name]; return n;
      }
      return { ...prev, [name]: q };
    });
  };

  const addBowl = () => {
    if (!carb) { alert("Elige un carbohidrato."); return; }
    if (!toppings.length) { alert("Elige al menos 1 topping."); return; }
    if (!proteins.length) { alert("Elige al menos una proteina."); return; }
    const newId = bid + 1;
    setBid(newId);
    setBowls((prev) => [
      ...prev,
      { id: newId, carb, tops: [...toppings], prots: [...proteins], bev: bev || null, lechuga, vinagreta },
    ]);
    setAviso("Agregaste tu bowl");
    setCarb("");
    setToppings([]);
    setProteins([]);
    setBev("");
  };

  const removeBowl = (id) => setBowls((prev) => prev.filter((b) => b.id !== id));

  const repetirBowl = (b) => { setBid(bid + 1); setBowls((prev) => [...prev, { ...b, id: bid + 1 }]); };

  const n = bowls.length;
  // Bowls iguales = una sola línea con cantidad
  const grupos = Object.values(bowls.reduce((m, b) => { const k = JSON.stringify({ ...b, id: 0 }); (m[k] ||= []).push(b); return m; }, {}));
  const enCurso = carb || toppings.length > 0 || proteins.length > 0;
  // Solo lo que sigue en el menú: un producto borrado no se vería aquí y trabaría el pago
  const pedidos = Object.fromEntries(d.extras.filter(({ name }) => extraItems[name] > 0).map(({ name }) => [name, extraItems[name]]));
  const cuenta = n + Object.values(pedidos).reduce((s, q) => s + q, 0);
  const orden = JSON.stringify({ bowls, extraItems: pedidos, frappesAlmond });

  useEffect(() => {
    if (!datos) return;
    if (cuenta) almacenSesion.set("pepas_order", orden);
    else almacenSesion.remove("pepas_order");
  }, [datos, cuenta, orden]);

  const irAPago = () => {
    if (!cuenta) { alert("Agrega al menos un bowl o un producto adicional."); return; }
    almacenSesion.set("pepas_order", orden);
    navigate("/pago");
  };

  const cerrarHoja = () => hoja.current?.close();

  // Se usa dos veces: tarjeta en PC y hoja en celular
  const pedido = (enHoja) => (
    <div className="pd">
      <h3>Tu pedido{enHoja && <button type="button" className="pd-x" aria-label="Cerrar" onClick={cerrarHoja}>✕</button>}</h3>
      <div className="pd-lines">
        {!cuenta && <p className="pd-vacio">Aún no has agregado nada.<br />Arma tu bowl y toca «Agregar bowl».</p>}
        {grupos.map((g) => {
          const b = g[0];
          return (
            <Linea key={b.id} nombre={`Bowl de ${resumir(b.prots)}`} precio={fmt(calcBowlPrice(d, b.tops, b.prots, b.bev, true) * g.length)} cant={g.length}
              detalle={[b.carb, resumir(b.tops), b.bev, !b.lechuga && "sin lechuga", !b.vinagreta && "sin vinagreta"].filter(Boolean).join(" · ")} onMas={() => repetirBowl(b)} onMenos={() => removeBowl(g.at(-1).id)} />
          );
        })}
        {d.extras.filter(({ name }) => extraItems[name] > 0).map(({ name, price }) => {
          const almendras = d.frappes.has(name) && frappesAlmond[name];
          return (
            <Linea key={name} nombre={name} detalle={almendras ? "Con leche de almendras" : ""} cant={extraItems[name]}
              precio={fmt((price + (almendras ? precios.lecheAlmendras : 0)) * extraItems[name])} onMas={() => incExtra(name)} onMenos={() => decExtra(name)} />
          );
        })}
      </div>
      <div className="pd-tot">
        <div className="pd-row"><span>Productos</span><span>{fmt(bowlsTotal + extrasTotal)}</span></div>
        {empaque.caja > 0 && <div className="pd-row"><span>Caja ({bowls.length})</span><span>{fmt(empaque.caja)}</span></div>}
        {empaque.vaso > 0 && <div className="pd-row"><span>Vaso</span><span>{fmt(empaque.vaso)}</span></div>}
        <div className="pd-row"><span>Domicilio (centro)</span><span>{fmt(precios.domicilio)}</span></div>
        <div className="pd-row big"><span>Total estimado</span><span>{cuenta ? fmt(grand) : "—"}</span></div>
        <button type="button" className="pd-go" disabled={!cuenta} onClick={irAPago}>Continuar al pago</button>
        {enHoja && <button type="button" className="pd-mas" onClick={cerrarHoja}>Agregar más productos</button>}
      </div>
    </div>
  );

  return (
    <>
      <style>{CSS}</style>

      <Navbar
        active="menu"
        position="sticky"
        showLinks={false}
        rightSlot={
          <div className="bowl-badge">
            <span className="dot"></span>
            <span id="bowl-count">{n} bowl{n !== 1 ? "s" : ""}</span>
          </div>
        }
      />

      {(tiendaAbierta === null || (tiendaAbierta && !datos)) && (
        <div className="closed-screen">
          <div className="closed-icon">⏳</div>
          <h2 className="closed-title">Verificando disponibilidad…</h2>
        </div>
      )}

      {tiendaAbierta === false && (
        <div className="closed-screen">
          <div className="closed-badge"><span className="cd" /> Cerrado ahora</div>
          <div className="closed-icon"></div>
          <h2 className="closed-title">No estamos recibiendo pedidos</h2>
          <p className="closed-sub">
            En este momento la tienda está cerrada. Vuelve más tarde durante nuestro horario de servicio para armar tu bowl.
          </p>
          <button className="home-btn" style={{ fontSize: "1rem", padding: ".75rem 1.6rem", borderRadius: "12px", background: "var(--g800)", color: "#fff", border: "none" }} onClick={() => navigate("/")}>
            ← Volver al inicio
          </button>
        </div>
      )}

      {tiendaAbierta === true && datos && (
      <div className="layout">
        <div className="armar">
        <aside className={`tb${mode === "bowl" ? "" : " sin-bowl"}`} aria-label="Tu bowl y tu pedido">
          {mode === "bowl" && (
          <div className="tb-bowl">
            <BowlVista carb={carb ? conFoto(carb) : null} toppings={toppings.map(conFoto)} proteinas={proteins.map(conFoto)} lechuga={lechuga} bebida={bev} />
            <div className="tb-info">
              <div className="tb-cab">
                <div className="tb-tit">Tu bowl</div>
                <div className="tb-mini">{[carb, resumir(toppings), resumir(proteins), bev].filter(Boolean).join(", ") || "Elige tus ingredientes"}</div>
                <div className="tb-precio">{fmt(previewPrice)}</div>
              </div>
              <div className="tb-desglose">{previewDesglose}</div>
              <ul className="tb-lista">
                {[["Carbohidrato", carb], ["Toppings", resumir(toppings)], ["Proteína", resumir(proteins)]].map(([k, v]) => (
                  <li key={k} className={v ? "" : "falta"}><span>{k}</span><b>{v || "Por elegir"}</b></li>
                ))}
                <li><span>Bebida</span><b>{bev || "Sin bebida"}</b></li>
              </ul>
              <button type="button" className="add-btn tb-add" onClick={addBowl}><span className="plus-ic">+</span> Agregar bowl</button>
            </div>
          </div>
          )}
          <div className="pd-aside">{pedido(false)}</div>
        </aside>

        {/* ── Left panel ── */}
        <div className="left-panel">

          <div className="mode-selector">
            <button className={`mode-btn${mode === "bowl" ? " active" : ""}`} onClick={() => setMode("bowl")}>Armar bowl</button>
            <button className={`mode-btn${mode === "extras" ? " active" : ""}`} onClick={() => setMode("extras")}>Solo adicionales</button>
          </div>

          {mode === "bowl" && <span className="sec-label">Incluye siempre</span>}
          {mode === "bowl" && (
          <div className="always-row">
            <div className={`tag-ck${lechuga ? "" : " off"}`} onClick={() => setLechuga((v) => !v)}>
              <span className="chk">{lechuga ? "✓" : ""}</span> Lechuga
            </div>
            <div className={`tag-ck${vinagreta ? "" : " off"}`} onClick={() => setVinagreta((v) => !v)}>
              <span className="chk">{vinagreta ? "✓" : ""}</span> Vinagreta
            </div>
          </div>
          )}

          {/* 1 · Carbohidrato */}
          {mode === "bowl" && <div className="sec-card">
            <div className="sec-head">
              <div className="sec-num">1</div>
              <div>
                <div className="sec-title">Carbohidrato</div>
                <div className="sec-hint">Elige una opción</div>
              </div>
            </div>
            <div className="op-grid">
              {d.bases.map((c) => (
                <Opcion key={c} name={c} count={carb === c ? 1 : 0} agotado={desactivados.has(c)} onElegir={() => setCarb(c)} />
              ))}
            </div>
          </div>}

          {mode === "bowl" && <div className="sec-card">
            <div className="sec-head">
              <div className="sec-num">2</div>
              <div>
                <div className="sec-title">
                  Toppings{" "}
                  <span className={`cp${toppings.length > precios.toppingsGratis ? " full" : ""}`}>
                    {toppings.length} {toppings.length > precios.toppingsGratis ? `(+${toppings.length - precios.toppingsGratis} extra)` : `/${precios.toppingsGratis}`}
                  </span>
                </div>
                <div className="sec-hint">{precios.toppingsGratis} incluidos · extras {fmt(precios.toppingExtra)} · toca 2 o 3 veces para doble o triple</div>
              </div>
            </div>
            <div className="op-grid">
              {d.toppings.map((t) => (
                <Opcion key={t} name={t} count={toppings.filter((x) => x === t).length} agotado={desactivados.has(t)} onElegir={() => toggleTopping(t)} onQuitar={() => removeTopping(t)} />
              ))}
            </div>
          </div>}

          {mode === "bowl" && <div className="sec-card">
            <div className="sec-head">
              <div className="sec-num">3</div>
              <div>
                <div className="sec-title">Proteina</div>
                <div className="sec-hint">Una o más · toca 2 o 3 veces para doble o triple porción</div>
              </div>
            </div>
            <div className="op-grid">
              {d.proteinas.map(({ name, price }) => {
                const count = proteins.filter((x) => x === name).length;
                return <Opcion key={name} name={name} count={count} agotado={desactivados.has(name)} precio={fmt(price * (count || 1))} onElegir={() => toggleProtein(name)} onQuitar={() => removeProtein(name)} />;
              })}
            </div>
          </div>}

          {mode === "bowl" && <div className="sec-card">
            <div className="sec-head">
              <div className="sec-num">4</div>
              <div>
                <div className="sec-title">Bebida</div>
                <div className="sec-hint">Opcional · +{fmt(precios.vaso)} por vaso</div>
              </div>
            </div>
            <div className="op-grid">
              {[...d.bebidas, ""].map((b) => (
                <Opcion key={b} name={b || "Sin bebida"} count={bev === b ? 1 : 0} agotado={b !== "" && desactivados.has(b)} onElegir={() => setBev(b)} />
              ))}
            </div>
          </div>}

          {/* 5 · Productos adicionales */}
          <div className="sec-card">
            <div className="sec-head">
              <div className="sec-num">5</div>
              <div>
                <div className="sec-title">Productos adicionales</div>
                <div className="sec-hint">Opcional · Toca una categoría para desplegar</div>
              </div>
            </div>
            {d.menu.map(({ cat, items, note }) => {
              const open = !!openCats[cat];
              const catQty = items.reduce((s, it) => s + (extraItems[it.name] || 0), 0);
              return (
                <div key={cat}>
                  <div className={`acc-head${open ? " open" : ""}`} onClick={() => toggleCat(cat)}>
                    <span className="acc-label">
                      {cat}
                      {catQty > 0 && <span className="acc-badge">{catQty}</span>}
                    </span>
                    <span className={`acc-arrow${open ? " open" : ""}`}>▼</span>
                  </div>
                  {open && (
                    <div className="acc-body">
                      {note && (
                        <div style={{ background: "#fdf0ff", border: "1.5px solid #d8b4fe", borderRadius: "8px", padding: ".5rem .75rem", marginBottom: ".6rem", fontSize: ".75rem", color: "#6b21a8", fontWeight: 600 }}>
                          ⚠️ {note}
                        </div>
                      )}
                      <div className="cafgrid">
                        {items.map(({ name, price, desc, foto }) => {
                          const qty = extraItems[name] || 0;
                          const dis = desactivados.has(name);
                          return (
                            <div key={name} className={`caf-item${qty > 0 ? " sel" : ""}${dis ? " disabled" : ""}`}>
                              {foto && <img src={foto} alt="" loading="lazy" style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 8, marginBottom: ".4rem" }} />}
                              <span className="caf-name">{name}</span>
                              {desc && <span className="caf-desc">{desc}</span>}
                              {dis
                                ? <span className="no-stock-tag" style={{ alignSelf: "flex-start" }}>Sin stock</span>
                                : <>
                                    <span className="caf-price">{fmt(price)}{d.frappes.has(name) && frappesAlmond[name] ? ` +${fmt(precios.lecheAlmendras)}` : ""}</span>
                                    <div className="qt-row">
                                      <button className="qt-btn" onClick={() => decExtra(name)}>−</button>
                                      <span className="qt-val">{qty}</span>
                                      <button className="qt-btn" onClick={() => incExtra(name)}>+</button>
                                    </div>
                                    {d.frappes.has(name) && qty > 0 && (
                                      <label
                                        style={{ display: "flex", alignItems: "center", gap: ".35rem", cursor: "pointer", marginTop: ".4rem", fontSize: ".7rem", fontWeight: 600, color: "#6b21a8", userSelect: "none" }}
                                        onClick={(e) => { e.stopPropagation(); setFrappesAlmond(prev => ({ ...prev, [name]: !prev[name] })); }}
                                      >
                                        <span style={{ width: "14px", height: "14px", borderRadius: "3px", border: "1.5px solid #6b21a8", display: "flex", alignItems: "center", justifyContent: "center", background: frappesAlmond[name] ? "#6b21a8" : "transparent", color: "#fff", fontSize: ".6rem", flexShrink: 0 }}>
                                          {frappesAlmond[name] ? "✓" : ""}
                                        </span>
                                        Leche almendras +{fmt(precios.lecheAlmendras)}
                                      </label>
                                    )}
                                  </>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        </div>

        <div className="pd-bar">
          <div role="status">{aviso && <div className="pd-aviso">{aviso}</div>}</div>
          <div className={`pd-btns${cuenta > 0 && mode === "bowl" && enCurso ? " dos" : ""}`}>
            {cuenta > 0 && (
              <button type="button" className="pd-ver" aria-label={`Ver mi pedido: ${cuenta} productos, ${fmt(bowlsTotal + extrasTotal)}`} onClick={() => hoja.current.showModal()}>
                <span><span className="pd-cuenta">{cuenta}</span>Ver <span className="pd-largo">mi </span>pedido</span>
                <span className="pd-largo">{fmt(bowlsTotal + extrasTotal)} ›</span>
              </button>
            )}
            {mode === "bowl" && (enCurso || !cuenta) && (
              <button type="button" className="add-btn" onClick={addBowl}>
                <span className="plus-ic">+</span> <span>Agregar<span className="pd-largo"> bowl</span>{proteins.length > 0 && ` · ${fmt(previewPrice)}`}</span>
              </button>
            )}
          </div>
        </div>

        <dialog ref={hoja} className="pd-hoja" aria-label="Tu pedido" onClick={(e) => e.target === e.currentTarget && cerrarHoja()}>{pedido(true)}</dialog>
      </div>
      )}
    </>
  );
}
