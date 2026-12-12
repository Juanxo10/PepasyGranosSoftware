// Bowl visto desde arriba que se va llenando. carb: {name, foto} | null; toppings y proteinas: [{name, foto}] (repetidos si van dobles)
import { useEffect, useRef } from "react";
import { dibujar, dibujoDe, fotoDe } from "../data/comida";

const CSS = `
.bv{position:relative;width:min(270px,36vh);aspect-ratio:1;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 32% 25%,#59676b,#2f3a3e 45%,#1a2225 100%);box-shadow:0 18px 30px -6px rgba(40,25,10,.45),0 5px 10px rgba(40,25,10,.3),inset 2px 3px 4px rgba(255,255,255,.35),inset -3px -4px 7px rgba(0,0,0,.5);}
.bv-in{position:absolute;inset:4.5%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 56% 60%,#fbf6ea 0,#efe6d3 45%,#cdbfa4 72%,#8f8168 100%);}
.bv-in::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:9;box-shadow:inset 7px 11px 20px rgba(25,14,4,.6),inset -4px -6px 14px rgba(25,14,4,.35);}
.bv-p{position:absolute;transform:translate(-50%,-50%);transition:left .35s,top .35s,width .35s,height .35s;animation:bv-cae .5s cubic-bezier(.3,1.3,.6,1);}
.bv-p>*{rotate:var(--giro);width:100%;height:100%;display:block;object-fit:cover;border-radius:50%;}
.bv-p>canvas{border-radius:0;}
.bv-p>.bv-foto{border-radius:0;object-fit:contain;filter:drop-shadow(1px 4px 4px rgba(25,14,4,.6));}
.bv-n{rotate:none!important;display:flex!important;align-items:center;justify-content:center;text-align:center;background:radial-gradient(circle at 35% 30%,#f7e3b0,#d3a95a);font-size:.6rem;font-weight:700;color:#4a3208;}
.bv-p.bv-vaso{width:36%;height:36%;left:86%;top:85%;z-index:10;}
@keyframes bv-cae{from{opacity:0;transform:translate(-50%,-150%) scale(1.5) rotate(-25deg);}}
@media(prefers-reduced-motion:reduce){.bv-p{animation:none;transition:none;}}
`;

function Lienzo({ nombre }) {
  const ref = useRef(null);
  useEffect(() => dibujar(ref.current, nombre), [nombre]);
  return <canvas ref={ref} width={300} height={300} aria-hidden="true" />;
}

// Dentro del bowl manda la foto recortada o el dibujo (una foto con fondo se vería pegada); la foto solo si no hay dibujo
function Pieza({ name, foto, x, y, tam, n = 0 }) {
  return (
    <span className="bv-p" style={{ left: `${x}%`, top: `${y}%`, width: `${tam}%`, height: `${tam}%`, "--giro": `${n * 130}deg` }}>
      {fotoDe(name) ? <img className="bv-foto" src={fotoDe(name)} alt="" /> : dibujoDe(name) ? <Lienzo nombre={name} /> : foto ? <img src={foto} alt="" /> : <span className="bv-n">{name}</span>}
    </span>
  );
}

// Una pieza por porción: las repetidas quedan juntas y numeradas (n)
const porciones = (lista) => [...new Set(lista.map((p) => p.name))].flatMap((name) => lista.filter((p) => p.name === name).map((p, n) => ({ ...p, n })));

export default function BowlVista({ carb, toppings, proteinas, lechuga, bebida }) {
  const todo = [carb, ...toppings, ...proteinas].filter(Boolean);
  const tops = porciones(toppings);
  const prots = porciones(proteinas);
  // Toppings en anillo contra el borde; proteínas al centro
  const tamTop = Math.max(27, 50 - tops.length * 2);
  return (
    <div className="bv" role="img" aria-label={todo.length ? `Tu bowl: ${todo.map((p) => p.name).join(", ")}${lechuga ? ", con lechuga" : ""}${bebida ? `, y ${bebida}` : ""}` : `Tu bowl está vacío${bebida ? `, con ${bebida}` : ""}`}>
      <style>{CSS}</style>
      <div className="bv-in">
        {lechuga && todo.length > 0 && <Pieza name="Lechuga" x={50} y={50} tam={112} />}
        {carb && <Pieza key={`c-${carb.name}`} {...carb} x={50} y={50} tam={96} />}
        {tops.map((p, i) => {
          const a = (i / tops.length) * Math.PI * 2 - Math.PI / 2;
          const r = 33;
          return <Pieza key={`t-${p.name}-${p.n}`} {...p} x={50 + r * Math.cos(a)} y={50 + r * Math.sin(a)} tam={tamTop} />;
        })}
        {prots.map((p, i) => {
          const a = (i / prots.length) * Math.PI * 2 - Math.PI / 2;
          const r = prots.length > 2 ? 14 : prots.length > 1 ? 12 : 0;
          return <Pieza key={`p-${p.name}-${p.n}`} {...p} x={50 + r * Math.cos(a)} y={50 + r * Math.sin(a)} tam={prots.length > 2 ? 29 : prots.length > 1 ? 33 : 40} />;
        })}
      </div>
      {/* El vaso va al lado del bowl; una bebida sin imagen propia no se dibuja */}
      {bebida && fotoDe(bebida) && <span key={bebida} className="bv-p bv-vaso"><img className="bv-foto" src={fotoDe(bebida)} alt="" /></span>}
    </div>
  );
}
