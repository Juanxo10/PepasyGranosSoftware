-- Actualiza el precio base del bowl sin alterar proteinas, toppings ni empaques.
INSERT INTO configuracion (clave, valor) VALUES ('bowl_base', 13500)
ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor;

-- Actualiza el texto anterior solo si conserva el valor predeterminado.
UPDATE textos
SET valor = 'Desde $13.500', actualizado = NOW()
WHERE clave = 'card2-precio' AND valor = 'Desde $12.000';