// node --test src/data
import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";

const leer = (r) => readFileSync(new URL(r, import.meta.url), "utf8");
const pares = (s, re) => Object.fromEntries([...s.matchAll(re)].map((m) => [m[1], Number(m[2])]));

test("los textos editables y sus máximos coinciden entre el sitio y el servidor", () => {
  const front = pares(leer("./textos.js"), /^ {2}"([a-z0-9-]+)": \[.*, (\d+)\],$/gm);
  const back = pares(leer("../../../Backend/routes/textos.js"), /^ {2}"([a-z0-9-]+)": (\d+),$/gm);
  assert.ok(Object.keys(front).length > 30);
  assert.deepEqual(front, back);
  for (const [, texto, max] of leer("./textos.js").matchAll(/^ {2}"[a-z0-9-]+": \[("(?:[^"\\]|\\.)*"), (\d+)\],$/gm)) assert.ok(JSON.parse(texto).length <= Number(max), texto);
});
