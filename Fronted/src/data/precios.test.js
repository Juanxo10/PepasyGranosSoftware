// node --test src/data
import { test } from "node:test";
import assert from "node:assert";
import { armarMenu, calcBowlPrice } from "./precios.js";

const datos = armarMenu({
  menu: [{ cat: "Frappes", items: [{ name: "Frappe mocca", price: 18000 }] }],
  bowl: { base: [], topping: [], proteina: [{ name: "Pollo", price: 8500 }], bebida: [] },
  precios: { bowlBase: 12000, toppingsGratis: 4, toppingExtra: 3000, caja: 1000, vaso: 1000 },
  catFrappes: "Frappes",
});

test("precio de un bowl", () => {
  const tops = ["a", "b", "c", "d", "e"];
  assert.equal(calcBowlPrice(datos, tops, ["Pollo"], "Limonada"), 25500);
  assert.equal(calcBowlPrice(datos, tops, ["Pollo"], "Limonada", true), 23500);
  assert.equal(calcBowlPrice(datos, [], [], null), 13000);
  assert.ok(datos.frappes.has("Frappe mocca"));
});
