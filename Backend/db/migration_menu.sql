-- Menú administrable desde el panel: categoría, descripción, foto y orden por producto; archivado = ya no sale en el menú.
-- Generado a partir del menú que antes estaba escrito en el frontend. Se puede ejecutar varias veces:
-- el menú inicial solo se carga la primera vez (cuando no hay categorías), para no pisar cambios del admin.
-- Los precios de productos que ya existen NO se cambian: manda lo que está en la base (es lo que se cobra).
ALTER TABLE productos ADD COLUMN IF NOT EXISTS categoria   VARCHAR(60);
ALTER TABLE productos ADD COLUMN IF NOT EXISTS descripcion TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS foto        TEXT;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS orden       INTEGER NOT NULL DEFAULT 0;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS archivado   BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS categorias (
  nombre VARCHAR(60) PRIMARY KEY,
  nota   TEXT,
  orden  INTEGER NOT NULL DEFAULT 0
);
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE r RECORD;
BEGIN
  IF EXISTS (SELECT 1 FROM categorias) THEN RETURN; END IF;

  INSERT INTO categorias (nombre, nota, orden) VALUES
    ('Brunch', NULL, 0),
    ('Emparedados', NULL, 1),
    ('Desayunos', NULL, 2),
    ('Omelet', NULL, 3),
    ('Montaditos', NULL, 4),
    ('Bowls y Fruta', NULL, 5),
    ('Bebidas', NULL, 6),
    ('Batidos', NULL, 7),
    ('Frappes', 'Si deseas tu frappe en leche de almendras tiene un costo adicional de $2.500', 8),
    ('Combos', NULL, 9),
    ('Café', NULL, 10),
    ('Bebidas calientes sin café', NULL, 11),
    ('Bebidas frías con café', NULL, 12),
    ('Bebidas frías sin café', NULL, 13),
    ('Hojaldres', NULL, 14),
    ('Vinos y cócteles', NULL, 15);

  FOR r IN SELECT * FROM (VALUES
      ('Pizzeta pesto', 'Brunch', 31000, NULL, 0),
      ('Pizzeta carne', 'Brunch', 31000, NULL, 1),
      ('Picada especial', 'Brunch', 52200, NULL, 2),
      ('Sopa de tomate', 'Brunch', 24000, NULL, 3),
      ('Bowl salado', 'Brunch', 24000, NULL, 4),
      ('Emparedado de lomo', 'Emparedados', 25000, NULL, 0),
      ('Choripan', 'Emparedados', 20500, NULL, 1),
      ('Emparedado integral', 'Emparedados', 26500, NULL, 2),
      ('Emparedado de cerdo', 'Emparedados', 24000, NULL, 3),
      ('Emparedado de huevo', 'Emparedados', 21000, NULL, 4),
      ('Emparedado de salami', 'Emparedados', 21000, NULL, 5),
      ('Croburger', 'Emparedados', 26000, NULL, 6),
      ('Criollito', 'Desayunos', 22800, NULL, 0),
      ('Hayaca tradicional', 'Desayunos', 17500, NULL, 1),
      ('Hayaca picante', 'Desayunos', 17500, NULL, 2),
      ('Wraps de espinaca', 'Desayunos', 17300, NULL, 3),
      ('Wraps de cerdo', 'Desayunos', 27500, NULL, 4),
      ('Desayuno Llanero', 'Desayunos', 14800, NULL, 5),
      ('Omelet Opción 1', 'Omelet', 18800, 'Huevos, cebolla caramelizada, pimentón, champiñones, jamón y queso mozzarella', 0),
      ('Omelet Opción 2', 'Omelet', 18800, 'Huevos, pasta de tomate, lomo de res molido y queso mozzarella', 1),
      ('Omelet Opción 3', 'Omelet', 18800, 'Huevos, salsa pesto, tomate y queso mozzarella', 2),
      ('Montadito de huevo', 'Montaditos', 12500, NULL, 0),
      ('Montadito napolitano', 'Montaditos', 17200, NULL, 1),
      ('Montadito de carne', 'Montaditos', 15000, NULL, 2),
      ('Bowl de yogurt', 'Bowls y Fruta', 23000, NULL, 0),
      ('Mini bowl de yogurt', 'Bowls y Fruta', 16500, NULL, 1),
      ('Bowl de avena', 'Bowls y Fruta', 16000, NULL, 2),
      ('Bowl de açaí', 'Bowls y Fruta', 23000, NULL, 3),
      ('Cuchareable de açaí', 'Bowls y Fruta', 16000, NULL, 4),
      ('Fruta fresca', 'Bowls y Fruta', 14200, NULL, 5),
      ('Soda Hatsu', 'Bebidas', 8000, 'Frambuesa, limón-hierbabuena, sandía, uva blanca', 0),
      ('Colombiano', 'Bebidas', 5900, 'Café tipo americano', 1),
      ('Acacireño', 'Bebidas', 6600, NULL, 2),
      ('Capuchino', 'Bebidas', 8200, 'Café y leche deslactosada', 3),
      ('Batido Guayuriba', 'Batidos', 12500, 'Frutos amarillos: Mango, maracuyá, piña y naranja', 0),
      ('Batido Corocora', 'Batidos', 12500, 'Frutos rojos: Fresa, zanahoria, papaya y uchuva', 1),
      ('Batido Sardinata', 'Batidos', 12500, 'Frutos verdes: Apio, espinaca, pepino, manzana verde', 2),
      ('Batido Açaí', 'Batidos', 14000, NULL, 3),
      ('Frappe de café', 'Frappes', 18000, 'Café, leche en polvo y eritritol', 0),
      ('Frappe mocca', 'Frappes', 18000, 'Café, chocolate, leche en polvo y eritritol', 1),
      ('Frappe arequipe', 'Frappes', 18000, 'Café, arequipe, leche en polvo y eritritol', 2),
      ('Frappe baileys', 'Frappes', 22300, 'Café, licor baileys, leche en polvo y eritritol', 3),
      ('Frappe té chai', 'Frappes', 18000, 'Té chai, leche en polvo y eritritol', 4),
      ('Caños cristales', 'Frappes', 18000, 'Té flor azul, leche en polvo, vainilla y eritritol', 5),
      ('Caños negros', 'Frappes', 18000, 'Carbón activado, limón, naranja y hierbabuena', 6),
      ('Macarena', 'Frappes', 18000, 'Té rosado con proteínas, leche en polvo y eritritol', 7),
      ('Hayaca + Chocolate', 'Combos', 24000, NULL, 0),
      ('Hayaca + Capuchino', 'Combos', 24000, NULL, 1),
      ('Hayaca + Aguapanela', 'Combos', 24000, NULL, 2),
      ('Hayaca + Colombiano', 'Combos', 24000, NULL, 3),
      ('Hayaca + bebida', 'Combos', 24000, NULL, 4),
      ('Combo chocolate', 'Combos', 14800, NULL, 5),
      ('Combo aguapanela', 'Combos', 12500, NULL, 6),
      ('Croissant jamón y queso + capuchino', 'Combos', 17500, NULL, 7),
      ('Croissant arequipe + capuchino', 'Combos', 15000, NULL, 8),
      ('Espresso', 'Café', 6300, NULL, 0),
      ('Espresso doble', 'Café', 7700, NULL, 1),
      ('CapuChai', 'Café', 12500, NULL, 2),
      ('Capuchino saborizado', 'Café', 11700, NULL, 3),
      ('Mocaccino', 'Café', 11800, NULL, 4),
      ('Capuchino Baileys', 'Café', 16200, NULL, 5),
      ('Latte', 'Café', 9700, NULL, 6),
      ('Café Irlandés', 'Café', 19400, NULL, 7),
      ('Carajillo', 'Café', 11400, NULL, 8),
      ('Chocolate llanero', 'Bebidas calientes sin café', 11400, NULL, 0),
      ('Chúcula', 'Bebidas calientes sin café', 11400, NULL, 1),
      ('Infusiones en tisana', 'Bebidas calientes sin café', 6800, NULL, 2),
      ('Infusión de la casa', 'Bebidas calientes sin café', 9000, NULL, 3),
      ('Aguapanela', 'Bebidas calientes sin café', 7000, NULL, 4),
      ('Té carbón activado', 'Bebidas calientes sin café', 11400, NULL, 5),
      ('Té azul relajante', 'Bebidas calientes sin café', 11400, NULL, 6),
      ('Té matcha', 'Bebidas calientes sin café', 11400, NULL, 7),
      ('Té chai', 'Bebidas calientes sin café', 11400, NULL, 8),
      ('Té leche dorada', 'Bebidas calientes sin café', 11400, NULL, 9),
      ('Café acacireño frío', 'Bebidas frías con café', 10000, NULL, 0),
      ('Vencejo llanero', 'Bebidas frías con café', 12500, NULL, 1),
      ('Latte frío', 'Bebidas frías con café', 11000, NULL, 2),
      ('Latte frío Baileys', 'Bebidas frías con café', 17800, NULL, 3),
      ('Affogato llanero', 'Bebidas frías con café', 16500, NULL, 4),
      ('Limonada de café', 'Bebidas frías con café', 12500, NULL, 5),
      ('Alborada llanera', 'Bebidas frías sin café', 12500, NULL, 0),
      ('Vespertina llanera', 'Bebidas frías sin café', 12500, NULL, 1),
      ('Puesta del sol', 'Bebidas frías sin café', 13600, NULL, 2),
      ('Sol naciente', 'Bebidas frías sin café', 14500, NULL, 3),
      ('Cuarzo', 'Bebidas frías sin café', 12500, NULL, 4),
      ('Flor de jamaica', 'Bebidas frías sin café', 9700, NULL, 5),
      ('Aguapanela fría', 'Bebidas frías sin café', 7000, NULL, 6),
      ('Croissant de jamón y queso', 'Hojaldres', 12500, NULL, 0),
      ('Croissant de arequipe', 'Hojaldres', 9000, NULL, 1),
      ('Croissant de paté de pollo', 'Hojaldres', 12500, NULL, 2),
      ('Espresso Martini', 'Vinos y cócteles', 22000, NULL, 0),
      ('Campari Spritz', 'Vinos y cócteles', 24000, NULL, 1),
      ('Mexican Mule', 'Vinos y cócteles', 25000, NULL, 2),
      ('Vino de verano', 'Vinos y cócteles', 16000, NULL, 3),
      ('Copa de vino', 'Vinos y cócteles', 12500, NULL, 4)
    ) AS v(nombre, categoria, precio, descripcion, orden)
  LOOP
    UPDATE productos SET categoria = r.categoria, descripcion = r.descripcion, orden = r.orden
      WHERE nombre = r.nombre AND tipo = 'extra';
    IF NOT FOUND THEN
      INSERT INTO productos (nombre, tipo, precio, categoria, descripcion, orden)
      VALUES (r.nombre, 'extra', r.precio, r.categoria, r.descripcion, r.orden);
    END IF;
  END LOOP;

  -- Ingredientes del bowl. "categoria = tipo" marca los que están en el menú
  FOR r IN SELECT * FROM (VALUES
      ('Arroz integral', 'base', 12000, 0),
      ('Papa criolla', 'base', 12000, 1),
      ('Quinoa', 'base', 12000, 2),
      ('Aguacate', 'topping', 0, 0),
      ('Champiñones', 'topping', 0, 1),
      ('Cherry', 'topping', 0, 2),
      ('Maíz', 'topping', 0, 3),
      ('Zanahoria', 'topping', 0, 4),
      ('Pepino', 'topping', 0, 5),
      ('Guacamole', 'topping', 0, 6),
      ('Repollo morado', 'topping', 0, 7),
      ('Piña asada', 'topping', 0, 8),
      ('Mango', 'topping', 0, 9),
      ('Pico de gallo', 'topping', 0, 10),
      ('Nueces', 'topping', 0, 11),
      ('Nachos', 'topping', 0, 12),
      ('Brócoli', 'topping', 0, 13),
      ('Queso', 'topping', 0, 14),
      ('Pollo', 'proteina', 8500, 0),
      ('Atún', 'proteina', 8500, 1),
      ('Carne molida', 'proteina', 6500, 2),
      ('Falafel', 'proteina', 5000, 3),
      ('Huevo', 'proteina', 4000, 4),
      ('Lomo de res', 'proteina', 10000, 5),
      ('Cerdo', 'proteina', 8500, 6),
      ('Limonada', 'bebida', 0, 0),
      ('Agua y limón', 'bebida', 0, 1)
    ) AS v(nombre, tipo, precio, orden)
  LOOP
    UPDATE productos SET categoria = r.tipo, orden = r.orden WHERE nombre = r.nombre AND tipo = r.tipo;
    IF NOT FOUND THEN
      INSERT INTO productos (nombre, tipo, precio, categoria, orden) VALUES (r.nombre, r.tipo, r.precio, r.tipo, r.orden);
    END IF;
  END LOOP;

  -- Lo que no salía en la página queda archivado (se conserva para los pedidos viejos)
  UPDATE productos SET archivado = true, activo = false
    WHERE tipo IN ('extra', 'base', 'topping', 'proteina', 'bebida') AND categoria IS NULL;
  -- Filas repetidas: queda una sola
  UPDATE productos p SET archivado = true, activo = false
    WHERE EXISTS (SELECT 1 FROM productos o WHERE o.nombre = p.nombre AND o.tipo = p.tipo AND NOT o.archivado AND o.id < p.id);
END $$;
