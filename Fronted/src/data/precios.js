// Cálculos de precio para mostrar (el cobro lo calcula el servidor con los mismos valores).
export const MENU_VACIO = {
  menu: [], bowl: { base: [], topping: [], proteina: [], bebida: [] }, extras: [], bases: [], toppings: [], proteinas: [], bebidas: [], frappes: new Set(),
  precios: { domicilio: 0, bowlBase: 0, toppingsGratis: 0, toppingExtra: 0, lecheAlmendras: 0, caja: 0, vaso: 0 },
};

// Respuesta de /api/productos/menu -> forma que usan las páginas
export const armarMenu = ({ menu, bowl, precios, catFrappes }) => ({
  menu,
  bowl,
  precios,
  extras: menu.flatMap((c) => c.items),
  bases: bowl.base.map((i) => i.name),
  toppings: bowl.topping.map((i) => i.name),
  proteinas: bowl.proteina,
  bebidas: bowl.bebida.map((i) => i.name),
  frappes: new Set(menu.filter((c) => c.cat === catFrappes).flatMap((c) => c.items.map((i) => i.name))),
});

export const calcBowlPrice = ({ precios, proteinas }, tops = [], prots = [], bev = null, sinEmpaque = false) => {
  const toppings = Math.max(0, tops.length - precios.toppingsGratis) * precios.toppingExtra;
  const protes = prots.reduce((s, p) => s + (proteinas.find((x) => x.name === p)?.price ?? 0), 0);
  return precios.bowlBase + toppings + protes + (sinEmpaque ? 0 : precios.caja + (bev ? precios.vaso : 0));
};
