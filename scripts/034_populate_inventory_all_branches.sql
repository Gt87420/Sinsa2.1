-- Populate inventory for all SINSA branches with realistic stock levels
-- Get branch IDs first
DO $$
DECLARE
  v_casa_matriz_id UUID;
  v_matagalpa_id UUID;
  v_leon_id UUID;
  v_granada_id UUID;
  v_masaya_id UUID;
BEGIN
  -- Get branch IDs
  SELECT id INTO v_casa_matriz_id FROM branches WHERE is_headquarters = true LIMIT 1;
  SELECT id INTO v_matagalpa_id FROM branches WHERE code = 'SINSA-MAT' LIMIT 1;
  SELECT id INTO v_leon_id FROM branches WHERE code = 'SINSA-LEO' LIMIT 1;
  SELECT id INTO v_granada_id FROM branches WHERE code = 'SINSA-GRA' LIMIT 1;
  SELECT id INTO v_masaya_id FROM branches WHERE code = 'SINSA-MAS' LIMIT 1;

  -- Added validation to ensure branches exist before inserting inventory
  IF v_casa_matriz_id IS NULL OR v_matagalpa_id IS NULL OR v_leon_id IS NULL OR v_granada_id IS NULL OR v_masaya_id IS NULL THEN
    RAISE EXCEPTION 'One or more branches not found. Please run script 029 or 031 first.';
  END IF;

  -- Insert inventory for Casa Matriz (highest stock)
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_casa_matriz_id,
    FLOOR(RANDOM() * 200 + 100)::INTEGER, -- 100-300 units
    20,
    300,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

  -- Insert inventory for Matagalpa
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_matagalpa_id,
    FLOOR(RANDOM() * 100 + 30)::INTEGER, -- 30-130 units
    10,
    150,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

  -- Insert inventory for León
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_leon_id,
    FLOOR(RANDOM() * 100 + 30)::INTEGER,
    10,
    150,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

  -- Insert inventory for Granada
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_granada_id,
    FLOOR(RANDOM() * 100 + 30)::INTEGER,
    10,
    150,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

  -- Insert inventory for Masaya
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_masaya_id,
    FLOOR(RANDOM() * 100 + 30)::INTEGER,
    10,
    150,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

END $$;

-- Verify inventory
SELECT 
  b.name as sucursal,
  COUNT(i.id) as productos,
  SUM(i.quantity) as total_unidades,
  AVG(i.quantity)::INTEGER as promedio_por_producto
FROM inventory i
JOIN branches b ON i.branch_id = b.id
GROUP BY b.name, b.is_headquarters
ORDER BY b.is_headquarters DESC, b.name;
