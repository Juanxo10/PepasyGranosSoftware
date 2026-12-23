// node --test src/data
import { test } from "node:test";
import assert from "node:assert";
import { armarMenu, calcBowlPrice, calcBowlPriceBreakdown } from "./precios.js";

const datos = armarMenu({
  menu: [{ cat: "Frappes", items: [{ name: "Frappe mocca", price: 18000 }] }],
  bowl: { base: [], topping: [], proteina: [{ name: "Pollo", price: 8500 }], bebida: [] },
  precios: { bowlBase: 13500, toppingsGratis: 4, toppingExtra: 3000, caja: 1000, vaso: 1000 },
  catFrappes: "Frappes",
});

test("precio de un bowl", () => {
  const tops = ["a", "b", "c", "d", "e"];
  assert.equal(calcBowlPrice(datos, tops, ["Pollo"], "Limonada"), 27000);
  assert.equal(calcBowlPrice(datos, tops, ["Pollo"], "Limonada", true), 25000);
  assert.equal(calcBowlPrice(datos, [], [], null), 14500);
  assert.ok(datos.frappes.has("Frappe mocca"));
});

test("precio base exacto del bowl", () => {
  const sinEmpaque = { ...datos, precios: { ...datos.precios, caja: 0 } };
  assert.equal(calcBowlPrice(sinEmpaque), 13500);
});

test("desglose del bowl suma el total mostrado", () => {
  const desglose = calcBowlPriceBreakdown(datos, ["a", "b", "c", "d", "e"], ["Pollo"], "Limonada");
  assert.deepEqual(desglose, {
    base: 13500,
    toppings: 3000,
    proteinas: 8500,
    caja: 1000,
    vaso: 1000,
    total: 27000,
  });
});
