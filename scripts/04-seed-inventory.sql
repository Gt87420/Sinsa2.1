-- Seed inventory data for SINSA Nicaragua
-- Distributing products across branches with realistic stock levels

-- Get branch IDs (we'll use the codes to reference them)
DO $$
DECLARE
  hq_id UUID;
  mga_id UUID;
  leo_id UUID;
  gra_id UUID;
  mas_id UUID;
  est_id UUID;
  mat_id UUID;
  chi_id UUID;
BEGIN
  -- Get branch IDs
  SELECT id INTO hq_id FROM branches WHERE code = 'HQ';
  SELECT id INTO mga_id FROM branches WHERE code = 'MGA-01';
  SELECT id INTO leo_id FROM branches WHERE code = 'LEO-01';
  SELECT id INTO gra_id FROM branches WHERE code = 'GRA-01';
  SELECT id INTO mas_id FROM branches WHERE code = 'MAS-01';
  SELECT id INTO est_id FROM branches WHERE code = 'EST-01';
  SELECT id INTO mat_id FROM branches WHERE code = 'MAT-01';
  SELECT id INTO chi_id FROM branches WHERE code = 'CHI-01';

  -- Seed inventory for Casa Matriz (HQ) - Highest stock levels
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, hq_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 500 + floor(random() * 500)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 100 + floor(random() * 200)::int
      ELSE 200 + floor(random() * 300)::int
    END,
    CASE 
      WHEN category IN ('Cemento', 'Blocks') THEN 100
      ELSE 20
    END,
    CASE 
      WHEN category IN ('Cemento', 'Blocks') THEN 2000
      ELSE 500
    END,
    'Bodega Principal'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Managua Centro - High stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, mga_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 300 + floor(random() * 400)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 50 + floor(random() * 150)::int
      ELSE 100 + floor(random() * 200)::int
    END,
    CASE 
      WHEN category IN ('Cemento', 'Blocks') THEN 80
      ELSE 15
    END,
    CASE 
      WHEN category IN ('Cemento', 'Blocks') THEN 1500
      ELSE 400
    END,
    'Bodega A'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for León - Medium stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, leo_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 200 + floor(random() * 300)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 30 + floor(random() * 100)::int
      ELSE 80 + floor(random() * 150)::int
    END,
    50,
    1000,
    'Bodega León'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Granada - Medium stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, gra_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 180 + floor(random() * 280)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 25 + floor(random() * 90)::int
      ELSE 70 + floor(random() * 140)::int
    END,
    40,
    900,
    'Bodega Granada'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Masaya - Medium-Low stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, mas_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 150 + floor(random() * 250)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 20 + floor(random() * 80)::int
      ELSE 60 + floor(random() * 120)::int
    END,
    30,
    800,
    'Bodega Masaya'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Estelí - Medium-Low stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, est_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 140 + floor(random() * 240)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 18 + floor(random() * 75)::int
      ELSE 55 + floor(random() * 110)::int
    END,
    30,
    750,
    'Bodega Estelí'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Matagalpa - Low-Medium stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, mat_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 120 + floor(random() * 220)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 15 + floor(random() * 70)::int
      ELSE 50 + floor(random() * 100)::int
    END,
    25,
    700,
    'Bodega Matagalpa'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

  -- Seed inventory for Chinandega - Low-Medium stock
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, location)
  SELECT id, chi_id, 
    CASE 
      WHEN category IN ('Cemento', 'Blocks', 'Hierro') THEN 130 + floor(random() * 230)::int
      WHEN category IN ('Herramientas', 'Electricidad') THEN 16 + floor(random() * 72)::int
      ELSE 52 + floor(random() * 105)::int
    END,
    25,
    700,
    'Bodega Chinandega'
  FROM products
  ON CONFLICT (product_id, branch_id) DO NOTHING;

END $$;
