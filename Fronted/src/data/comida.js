// Dibuja cada ingrediente del bowl en un lienzo de 240x240 (centro en 0,0). Semilla fija por nombre: siempre sale igual.
const TAU = Math.PI * 2;
const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const azar = (txt) => {
  let a = 7;
  for (const c of txt) a = (a * 31 + c.charCodeAt(0)) | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

const sombra = (c, k = 1) => { c.shadowColor = "rgba(40,22,5,.5)"; c.shadowBlur = 7 * k; c.shadowOffsetX = 2 * k; c.shadowOffsetY = 4 * k; };
const sinSombra = (c) => { c.shadowColor = "transparent"; };
const elige = (R, l) => l[Math.floor(R() * l.length)];

// n piezas repartidas en un montón de radio r: primero las de afuera, las del centro quedan encima
const monton = (c, R, n, r, pieza) => {
  for (let i = n; i-- > 0;) {
    const a = i * 2.39996 + R() * 0.5, d = r * Math.sqrt((i + 0.4) / n) + (R() - 0.5) * r * 0.12, rot = R() * TAU;
    c.save(); c.translate(d * Math.cos(a), d * Math.sin(a)); c.rotate(rot); sombra(c, 0.7);
    pieza(rot, i);
    c.restore();
  }
};

// Luz siempre desde arriba a la izquierda, aunque la pieza esté girada
const luz = (c, r, rot, claro, medio, oscuro) => {
  const x = r * 0.55 * Math.cos(-2.2 - rot), y = r * 0.55 * Math.sin(-2.2 - rot);
  const g = c.createRadialGradient(x, y, r * 0.05, x * 0.4, y * 0.4, r * 1.3);
  g.addColorStop(0, claro); g.addColorStop(0.5, medio); g.addColorStop(1, oscuro);
  return g;
};

// Relleno bajo los granos para que no se vean huecos
const fondo = (c, r, color) => { const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r); g.addColorStop(0, color); g.addColorStop(1, color + "00"); ovalo(c, 0, 0, r); pinta(c, g); };

const forma = (c, puntos) => { // curva cerrada y suave
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = puntos.length;
  c.beginPath(); c.moveTo(...m(puntos[n - 1], puntos[0]));
  puntos.forEach((p, i) => c.quadraticCurveTo(...p, ...m(p, puntos[(i + 1) % n])));
  c.closePath();
};
const bulto = (c, R, rx, ry = rx, irr = 0.15, n = 10) =>
  forma(c, Array.from({ length: n }, (_, i) => { const k = 1 - irr + R() * irr * 2, a = (i / n) * TAU; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }));
const ovalo = (c, x, y, rx, ry = rx, g = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, g, 0, TAU); };
const pinta = (c, f) => { c.fillStyle = f; c.fill(); };
const brillo = (c, rot, r, rx, ry, al = 0.55) => {
  sinSombra(c);
  ovalo(c, r * Math.cos(-2.2 - rot), r * Math.sin(-2.2 - rot), rx, ry, -0.7 - rot); pinta(c, `rgba(255,255,255,${al})`);
};
const motas = (c, R, n, r, colores, t = 1.5) => { sinSombra(c); while (n--) { const a = R() * TAU, d = r * Math.sqrt(R()); ovalo(c, Math.cos(a) * d, Math.sin(a) * d, t * (0.5 + R()), t * (0.4 + R() * 0.7), a); pinta(c, elige(R, colores)); } };

// Cubo con cara superior y dos laterales
const cubo = (c, t, arriba, lado, fondo) => {
  const h = t * 0.5, p = h * 0.75;
  c.lineJoin = "round"; c.lineWidth = t * 0.14;
  const cara = (pts, f) => { c.beginPath(); pts.forEach((q) => c.lineTo(...q)); c.closePath(); c.fillStyle = c.strokeStyle = f; c.fill(); c.stroke(); };
  cara([[-h, -h], [h, -h], [h + p * 0.5, -h + p], [h + p * 0.5, h + p], [-h + p * 0.5, h + p], [-h, h]], fondo);
  sinSombra(c);
  cara([[-h, h], [h, h], [h + p * 0.5, h + p], [-h + p * 0.5, h + p]], lado);
  const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, arriba[0]); g.addColorStop(1, arriba[1]);
  cara([[-h, -h], [h, -h], [h, h], [-h, h]], g);
  ovalo(c, -h * 0.35, -h * 0.5, h * 0.35, h * 0.13, -0.5); pinta(c, "rgba(255,255,255,.35)");
};

const tira = (c, R, largo, ancho, oscuro, claro) => {
  const k = (R() - 0.5) * largo * 0.8, k2 = (R() - 0.5) * largo * 0.5;
  const trazo = (w, f, dy) => { c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(-largo / 2, dy); c.quadraticCurveTo(k2, k + dy, largo / 2, dy); c.stroke(); };
  trazo(ancho, oscuro, 0); sinSombra(c); trazo(ancho * 0.55, claro, -ancho * 0.12);
};

const asado = (c, R, w, h, rot, tonos, marcas = 3) => { // filete a la plancha
  bulto(c, R, w, h, 0.1, 12); pinta(c, luz(c, w, rot, ...tonos));
  c.save(); c.clip(); sinSombra(c);
  motas(c, R, 26, w, ["rgba(90,45,10,.25)", "rgba(255,235,190,.3)"], 2);
  c.strokeStyle = "rgba(60,25,5,.6)"; c.lineWidth = 4.5;
  for (let i = 0; i < marcas; i++) { const x = -w + ((i + 0.7) * 2 * w) / marcas; c.beginPath(); c.moveTo(x - 7, -h * 1.2); c.lineTo(x + 7, h * 1.2); c.stroke(); }
  c.restore();
};

const DIBUJOS = {
  arroz: (c, R) => { fondo(c, 104, "#8f6b3d"); monton(c, R, 1100, 100, () => { const t = elige(R, [["#f0d9ae", "#b98d52"], ["#e2c08a", "#a67a42"], ["#f6e6c5", "#c79d62"]]); ovalo(c, 0, 0, 6, 2.2); const g = c.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, t[0]); g.addColorStop(1, t[1]); pinta(c, g); }); },
  quinoa: (c, R) => { fondo(c, 104, "#a8823f"); monton(c, R, 900, 100, (rot) => { const t = elige(R, [["#fff6dd", "#ecd9a8", "#b8985a"], ["#f7e7bd", "#dfc384", "#a67f41"], ["#e8b59a", "#b9664a", "#7d3b28"]]); ovalo(c, 0, 0, 4.4, 3.9); pinta(c, luz(c, 4.4, rot, ...t)); sinSombra(c); c.strokeStyle = "rgba(255,250,230,.85)"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 3.4, 0.3, 2.6); c.stroke(); }); },
  papa: (c, R) => monton(c, R, 26, 92, (rot) => { const w = 25 + R() * 6; bulto(c, R, w, w * 0.8, 0.08); pinta(c, luz(c, w, rot, "#ffe98a", "#f2bf3a", "#b9761a")); c.save(); c.clip(); motas(c, R, 16, w, ["rgba(150,80,15,.4)", "rgba(255,245,180,.5)", "rgba(60,110,30,.7)"], 2.2); c.restore(); brillo(c, rot, w * 0.45, 7, 3.5, 0.5); }),
  aguacate: (c) => { for (let i = 0; i < 7; i++) { c.save(); c.translate(-54 + i * 18, (i - 3) * (i - 3) * 2.2 - 8); c.rotate(-0.35 + i * 0.12); sombra(c);
    c.beginPath(); c.moveTo(6, -66); c.bezierCurveTo(-34, -50, -38, 44, 4, 68); c.bezierCurveTo(16, 60, 2, 40, 0, 22); c.bezierCurveTo(-5, -8, -2, -40, 6, -66); c.closePath();
    const g = c.createLinearGradient(-28, 0, 6, 0); g.addColorStop(0, "#37591c"); g.addColorStop(0.1, "#7ea63a"); g.addColorStop(0.4, "#bfd567"); g.addColorStop(1, "#f3efa0"); pinta(c, g);
    sinSombra(c); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(-9, -38); c.quadraticCurveTo(-17, -5, -11, 28); c.stroke(); c.restore(); } },
  champi: (c, R) => monton(c, R, 13, 66, () => { c.scale(1.15, 1.15);
    c.beginPath(); c.moveTo(-26, 4); c.bezierCurveTo(-28, -30, 28, -30, 26, 4); c.bezierCurveTo(20, 12, 12, 6, 8, 5); c.lineTo(9, 24); c.quadraticCurveTo(0, 30, -9, 24); c.lineTo(-8, 5); c.bezierCurveTo(-12, 6, -20, 12, -26, 4); c.closePath();
    const g = c.createLinearGradient(0, -22, 0, 26); g.addColorStop(0, "#d9b98c"); g.addColorStop(0.25, "#f6e8d0"); g.addColorStop(1, "#e2c9a2"); pinta(c, g); sinSombra(c); c.strokeStyle = "#9a6f3f"; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = "rgba(95,60,30,.75)"; c.lineWidth = 4; c.beginPath(); c.moveTo(-19, 2); c.quadraticCurveTo(-10, -7, -7, 3); c.moveTo(19, 2); c.quadraticCurveTo(10, -7, 7, 3); c.stroke(); }),
  cherry: (c, R) => monton(c, R, 12, 70, (rot, i) => { ovalo(c, 0, 0, 25, 24); pinta(c, luz(c, 25, rot, "#ff7a5c", "#e0281c", "#8e0f0c")); if (i % 4 === 1) return brillo(c, rot, 12, 7, 4, 0.75);
    sinSombra(c); ovalo(c, 0, 0, 20.5, 19.5); pinta(c, luz(c, 20, rot, "#ff8a6b", "#ee4a33", "#d02a1c"));
    for (const s of [-1, 1]) { ovalo(c, s * 9, 0, 7, 13); pinta(c, "rgba(190,45,15,.85)"); for (let k = 0; k < 6; k++) { ovalo(c, s * (6 + R() * 6), -9 + k * 3.6, 2.6, 1.6, R() * 3); pinta(c, "#ffd98a"); } }
    brillo(c, rot, 14, 6, 2.6, 0.6); }),
  maiz: (c, R) => monton(c, R, 150, 80, (rot) => { c.beginPath(); c.moveTo(-8, 5); c.bezierCurveTo(-12, -10, 12, -10, 8, 5); c.quadraticCurveTo(0, 13, -8, 5); c.closePath(); pinta(c, luz(c, 10, rot, "#fff3a0", elige(R, ["#ffd32e", "#fbc61a", "#ffdc50"]), "#d18a06")); sinSombra(c); ovalo(c, 0, 7, 3, 2); pinta(c, "rgba(255,250,220,.8)"); brillo(c, rot, 4, 2.6, 1.4, 0.8); }),
  zanahoria: (c, R) => monton(c, R, 110, 72, () => tira(c, R, 50 + R() * 26, 6, "#c9540a", elige(R, ["#ff8f2b", "#ff9f40", "#f98018"]))),
  pepino: (c, R) => monton(c, R, 11, 62, () => { ovalo(c, 0, 0, 31, 30); pinta(c, "#2f6b22"); sinSombra(c); ovalo(c, 0, 0, 28, 27); const g = c.createRadialGradient(0, 0, 3, 0, 0, 28); g.addColorStop(0, "#e4f3c0"); g.addColorStop(0.6, "#d3eaa6"); g.addColorStop(0.92, "#b5d97c"); g.addColorStop(1, "#7fb54c"); pinta(c, g);
    for (let k = 0; k < 15; k++) { const a = (k / 15) * TAU, r = k % 2 ? 9 : 14; ovalo(c, Math.cos(a) * r, Math.sin(a) * r, 4.2, 1.7, a); pinta(c, "rgba(250,255,225,.95)"); c.strokeStyle = "rgba(110,150,60,.5)"; c.lineWidth = 0.7; c.stroke(); } }),
  guacamole: (c, R) => { sombra(c); bulto(c, R, 86, 80, 0.06, 14); pinta(c, luz(c, 88, 0, "#cfe07a", "#94b83c", "#55801f")); c.save(); c.clip();
    monton(c, R, 80, 84, (rot) => { const w = 9 + R() * 8; bulto(c, R, w, w * 0.8, 0.2); c.shadowBlur = 4; pinta(c, luz(c, w, rot, "#dbe88c", "#a3c24a", "#6f9a2c")); }); 
    for (let i = 0; i < 26; i++) { c.save(); c.translate((R() - 0.5) * 140, (R() - 0.5) * 130); c.rotate(R() * 6); sombra(c, 0.3); c.fillStyle = elige(R, ["#d8392b", "#f5eef5", "#2f7a2a", "#2f7a2a"]); c.fillRect(-4, -3, 8, 6); c.restore(); } c.restore(); },
  repollo: (c, R) => monton(c, R, 95, 70, () => tira(c, R, 44 + R() * 34, 7, elige(R, ["#4d1450", "#5e1a63", "#701f70"]), elige(R, ["#9c3f9d", "#b25ab0", "#e9cfe8", "#8a2f8d"]))),
  pina: (c, R) => monton(c, R, 14, 70, () => { c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -20); c.lineTo(31, 22); c.quadraticCurveTo(0, 36, -31, 22); c.closePath(); const g = c.createLinearGradient(0, -20, 0, 30); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.6, "#ffd23c"); g.addColorStop(1, "#d8900f"); c.strokeStyle = "#e0a11c"; c.lineWidth = 4; c.stroke(); pinta(c, g); sinSombra(c); c.save(); c.clip();
    c.strokeStyle = "rgba(190,120,10,.45)"; c.lineWidth = 1.3; for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(0, -22); c.lineTo(k * 8, 34); c.stroke(); } c.strokeStyle = "rgba(85,40,5,.65)"; c.lineWidth = 5; for (const y of [2, 17]) { c.beginPath(); c.moveTo(-32, y + 5); c.lineTo(32, y - 5); c.stroke(); } c.restore(); }),
  mango: (c, R) => monton(c, R, 30, 74, () => cubo(c, 24 + R() * 5, ["#ffd765", "#ffae22"], "#ef8e10", "#d97a08")),
  pico: (c, R) => monton(c, R, 120, 80, (rot, i) => { if (i % 6 === 5) { bulto(c, R, 8, 5, 0.35, 7); return pinta(c, elige(R, ["#2e7d32", "#43963a"])); } i % 3 === 2 ? cubo(c, 9, ["#ffffff", "#efe3ee"], "#d9bfd6", "#c9a8c6") : cubo(c, 13, ["#ff6a4d", "#e0301f"], "#b81f14", "#9c150d"); }),
  nuez: (c, R) => monton(c, R, 18, 72, (rot) => { for (const s of [-1, 1]) { c.save(); c.translate(s * 9, 0); bulto(c, R, 13, 21, 0.2, 9); pinta(c, luz(c, 20, rot, "#e8bd84", "#b97d43", "#6e411c")); c.restore(); } sinSombra(c); c.strokeStyle = "rgba(80,42,14,.7)"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 18); for (const s of [-1, 1]) for (const y of [-11, -2, 7]) { c.moveTo(s * 4, y); c.quadraticCurveTo(s * 10, y - 6, s * 17, y + 3); } c.stroke(); }),
  nacho: (c, R) => monton(c, R, 10, 58, (rot) => { c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(26, -8, 40, 28); c.quadraticCurveTo(0, 40, -40, 28); c.quadraticCurveTo(-24, -8, 0, -42); c.closePath(); c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "#d9952b"; c.stroke(); pinta(c, luz(c, 42, rot, "#ffe08a", "#f5b942", "#d48f22")); c.save(); c.clip(); motas(c, R, 34, 44, ["rgba(170,95,20,.55)", "rgba(255,240,180,.7)"], 2.2); c.restore(); }),
  brocoli: (c, R) => monton(c, R, 8, 60, (rot) => { c.beginPath(); c.moveTo(-8, 4); c.lineTo(-7, 40); c.quadraticCurveTo(0, 45, 7, 40); c.lineTo(8, 4); c.closePath(); pinta(c, "#a9cc6c"); 
    for (let k = 0; k < 46; k++) { const a = R() * TAU, d = 27 * Math.sqrt(1 - k / 46), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 - 8; c.save(); c.translate(x, y); sombra(c, 0.35); bulto(c, R, 8, 7, 0.2, 8); pinta(c, luz(c, 8, rot, "#8cc653", "#4c9130", "#1f5518")); motas(c, R, 4, 6, ["#b4df7a", "#2c6b1f"], 1.2); c.restore(); } }),
  queso: (c, R) => monton(c, R, 32, 72, () => cubo(c, 23 + R() * 5, ["#fffbe9", "#fbeab8"], "#e9cf8a", "#d8b96c")),
  pollo: (c, R) => monton(c, R, 16, 68, (rot) => asado(c, R, 36, 17, rot, ["#fbe3b4", "#e0a75c", "#a5632a"])),
  atun: (c, R) => monton(c, R, 40, 74, (rot) => { const w = 18 + R() * 8; bulto(c, R, w, w * 0.6, 0.18, 9); pinta(c, luz(c, w, rot, "#f8dcc6", "#dba88a", "#a56c50")); c.save(); c.clip(); sinSombra(c); c.strokeStyle = "rgba(255,240,225,.55)"; c.lineWidth = 1.6; for (let k = -4; k < 5; k++) { c.beginPath(); c.moveTo(-w, k * 4); c.quadraticCurveTo(0, k * 4 - 5, w, k * 4); c.stroke(); } c.restore(); }),
  molida: (c, R) => monton(c, R, 150, 82, (rot) => { const w = 8 + R() * 6; bulto(c, R, w, w * 0.8, 0.28, 8); pinta(c, luz(c, w, rot, ...elige(R, [["#b9805a", "#7d4527", "#42200f"], ["#a56d48", "#693519", "#371808"], ["#c99269", "#8b5231", "#4c2512"]]))); motas(c, R, 2, w * 0.7, ["rgba(255,220,180,.4)"], 1.5); }),
  falafel: (c, R) => monton(c, R, 7, 58, (rot) => { bulto(c, R, 33, 32, 0.05, 14); pinta(c, luz(c, 34, rot, "#d49a52", "#94591f", "#4a260a")); c.save(); c.clip(); motas(c, R, 90, 32, ["rgba(60,28,6,.55)", "rgba(235,185,110,.55)", "rgba(90,120,40,.6)"], 2.4); c.restore(); }),
  huevo: (c, R) => monton(c, R, 5, 50, (rot) => { ovalo(c, 0, 0, 33, 40); pinta(c, luz(c, 42, rot, "#ffffff", "#fdfaf2", "#dcd3c0")); sinSombra(c); ovalo(c, 0, 5, 19, 20); pinta(c, luz(c, 20, rot, "#ffd94f", "#fbb21b", "#e58a08")); motas(c, R, 10, 14, ["rgba(255,235,150,.5)", "rgba(200,110,5,.25)"], 1.8); brillo(c, rot, 7, 6, 3, 0.5);}),
  res: (c, R) => monton(c, R, 11, 58, (rot) => { bulto(c, R, 39, 19, 0.08, 12); pinta(c, luz(c, 39, rot, "#8a5230", "#5c2d14", "#301306")); sinSombra(c); bulto(c, R, 32, 12.5, 0.08, 12); const g = c.createRadialGradient(0, 0, 2, 0, 0, 32); g.addColorStop(0, "#d9606a"); g.addColorStop(0.6, "#bd5a50"); g.addColorStop(1, "#8a4a30"); pinta(c, g); c.strokeStyle = "rgba(255,200,190,.3)"; c.lineWidth = 1.2; for (let k = -2; k < 3; k++) { c.beginPath(); c.moveTo(-24, k * 4); c.quadraticCurveTo(0, k * 4 - 4, 24, k * 4 + 1); c.stroke(); } }),
  cerdo: (c, R) => monton(c, R, 24, 70, () => { cubo(c, 27 + R() * 5, ["#e9ab6c", "#c2763a"], "#f0c9a6", "#a86a3c"); motas(c, R, 9, 12, ["rgba(85,35,8,.55)", "rgba(255,220,160,.5)"], 2.4); }),
  lechuga: (c, R) => monton(c, R, 60, 98, (rot) => { const w = 34 + R() * 10, n = 22, t = elige(R, [["#d3ec8a", "#8cc63f", "#4f9127"], ["#c0e070", "#74b432", "#3b7d1e"], ["#e6f5ae", "#a5d65a", "#6bab33"]]); forma(c, Array.from({ length: n }, (_, k) => { const a = (k / n) * TAU, q = (k % 2 ? 1.12 : 0.86) + R() * 0.1; return [Math.cos(a) * w * q, Math.sin(a) * w * 0.78 * q]; })); pinta(c, luz(c, w, rot, ...t)); sinSombra(c); c.strokeStyle = "rgba(245,255,215,.6)"; c.lineCap = "round"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-w * 0.75, 0); c.lineTo(w * 0.7, 0); c.stroke(); c.lineWidth = 1.1; c.beginPath(); for (let k = -2; k < 3; k++) for (const s of [-1, 1]) { c.moveTo(k * w * 0.26, 0); c.quadraticCurveTo(k * w * 0.26 + 6, s * w * 0.25, k * w * 0.26 + 13, s * w * 0.48); } c.stroke(); }),
};
// Cómo reconocer cada ingrediente por su nombre (el primero que coincida)
const ALIAS = [["arroz"], ["quinoa", "quinua"], ["papa"], ["guacamole"], ["aguacate"], ["limonada"], ["agua"], ["champi", "hongo"], ["cherry", "tomate"], ["maiz"], ["zanahoria"], ["pepino"], ["repollo"], ["pina"], ["mango"], ["pico"], ["nuez", "nueces"], ["nacho"], ["brocoli"], ["queso"], ["pollo"], ["atun"], ["molida"], ["falafel"], ["huevo"], ["res"], ["cerdo"], ["lechuga"]];

const palabra = (n, a) => n.split(/\s+/).some((p) => p.startsWith(a));
export const dibujoDe = (nombre) => ALIAS.find((as) => as.some((a) => palabra(norm(nombre), a)))?.[0];

// Fotos recortadas (assets/comida/<clave>.webp): si existe, reemplaza al dibujo
const FOTOS = import.meta.glob("../assets/comida/*.webp", { eager: true, import: "default", query: "?url" });
export const fotoDe = (nombre) => FOTOS[`../assets/comida/${dibujoDe(nombre)}.webp`];

export function dibujar(canvas, nombre) {
  const c = canvas.getContext("2d");
  c.setTransform(canvas.width / 240, 0, 0, canvas.height / 240, canvas.width / 2, canvas.height / 2);
  c.clearRect(-120, -120, 240, 240);
  const R = azar(nombre);
  c.save(); DIBUJOS[dibujoDe(nombre)](c, R); c.restore();
}
