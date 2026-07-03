-- Complete fix for all errors and proper SINSA setup
-- This script should be run after the basic table creation scripts

-- Step 1: Fix product_category enum
DO $$
BEGIN
  -- Drop the old enum if it exists and recreate with SINSA categories
  DROP TYPE IF EXISTS product_category CASCADE;
  
  CREATE TYPE product_category AS ENUM (
    'Cemento y Concreto',
    'Hierro y Acero',
    'Madera y Derivados',
    'Pintura y Acabados',
    'Herramientas Manuales',
    'Herramientas Eléctricas',
    'Plomería',
    'Electricidad',
    'Ferretería General',
    'Construcción',
    'Decoración'
  );
  
  -- Recreate the category column in products table
  ALTER TABLE products 
    DROP COLUMN IF EXISTS category CASCADE;
    
  ALTER TABLE products 
    ADD COLUMN category product_category;
    
  RAISE NOTICE 'Product category enum created successfully';
END $$;

-- Step 2: Ensure SINSA branches exist with correct codes
DO $$
BEGIN
  -- Delete existing branches to avoid duplicates
  DELETE FROM branches;
  
  -- Insert SINSA branches
  INSERT INTO branches (name, code, address, phone, subdomain, is_headquarters) VALUES
  ('SINSA Casa Matriz Managua', 'SINSA-MGA', 'Km 5.5 Carretera Norte, Managua', '+505 2255-5555', 'managua', true),
  ('SINSA Matagalpa', 'SINSA-MAT', 'Frente al Parque Morazán, Matagalpa', '+505 2772-3333', 'matagalpa', false),
  ('SINSA León', 'SINSA-LEO', 'Costado Oeste Catedral, León', '+505 2311-4444', 'leon', false),
  ('SINSA Granada', 'SINSA-GRA', 'Calle La Calzada, Granada', '+505 2552-6666', 'granada', false),
  ('SINSA Masaya', 'SINSA-MAS', 'Del Mercado Municipal 2c al Norte, Masaya', '+505 2522-7777', 'masaya', false)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    subdomain = EXCLUDED.subdomain,
    is_headquarters = EXCLUDED.is_headquarters;
    
  RAISE NOTICE 'SINSA branches created successfully';
END $$;

-- Step 3: Clear and populate products
TRUNCATE products CASCADE;

INSERT INTO products (sku, name, description, category, price, cost) VALUES
-- Cemento y Concreto
('CEM-001', 'Cemento Portland Holcim 50kg', 'Cemento de alta resistencia para construcción', 'Cemento y Concreto', 285.00, 220.00),
('CEM-002', 'Cemento Gris Cemex 50kg', 'Cemento para uso general en construcción', 'Cemento y Concreto', 280.00, 215.00),
('CEM-003', 'Bloque de Concreto 15x20x40cm', 'Bloque estándar para construcción', 'Cemento y Concreto', 18.50, 12.00),
('CEM-004', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 450.00, 320.00),
('CEM-005', 'Grava Triturada m³', 'Grava para concreto y construcción', 'Cemento y Concreto', 520.00, 380.00),

-- Hierro y Acero
('HIE-001', 'Varilla Corrugada 3/8" x 6m', 'Varilla de acero para refuerzo', 'Hierro y Acero', 145.00, 110.00),
('HIE-002', 'Varilla Corrugada 1/2" x 6m', 'Varilla de acero para refuerzo estructural', 'Hierro y Acero', 245.00, 185.00),
('HIE-003', 'Alambre de Amarre Galvanizado kg', 'Alambre para amarrar varillas', 'Hierro y Acero', 35.00, 25.00),
('HIE-004', 'Malla Electrosoldada 6x6', 'Malla de acero para losas', 'Hierro y Acero', 1250.00, 950.00),
('HIE-005', 'Perfil Metálico C 4"', 'Perfil de acero para estructura', 'Hierro y Acero', 185.00, 140.00),

-- Madera y Derivados
('MAD-001', 'Tabla de Pino 1x12x8', 'Madera de pino para construcción', 'Madera y Derivados', 285.00, 210.00),
('MAD-002', 'Plywood 4x8 15mm', 'Lámina de madera contrachapada', 'Madera y Derivados', 850.00, 650.00),
('MAD-003', 'Regla de Pino 2x4x8', 'Regla de madera para estructura', 'Madera y Derivados', 165.00, 120.00),
('MAD-004', 'MDF 4x8 18mm', 'Tablero de fibra de densidad media', 'Madera y Derivados', 720.00, 550.00),
('MAD-005', 'Moldura Colonial 2"', 'Moldura decorativa de madera', 'Madera y Derivados', 45.00, 30.00),

-- Pintura y Acabados
('PIN-001', 'Pintura Látex Blanco Galón', 'Pintura látex para interiores', 'Pintura y Acabados', 385.00, 280.00),
('PIN-002', 'Pintura Esmalte Sintético Galón', 'Esmalte para metal y madera', 'Pintura y Acabados', 425.00, 310.00),
('PIN-003', 'Sellador Acrílico Galón', 'Sellador para paredes nuevas', 'Pintura y Acabados', 295.00, 215.00),
('PIN-004', 'Brocha 4 Pulgadas', 'Brocha profesional para pintura', 'Pintura y Acabados', 85.00, 55.00),
('PIN-005', 'Rodillo con Extensión', 'Rodillo para pintar paredes', 'Pintura y Acabados', 125.00, 85.00),

-- Herramientas Manuales
('HER-001', 'Martillo de Uña 16oz', 'Martillo con mango de fibra de vidrio', 'Herramientas Manuales', 185.00, 125.00),
('HER-002', 'Destornillador Set 6 Piezas', 'Juego de destornilladores planos y estrella', 'Herramientas Manuales', 245.00, 165.00),
('HER-003', 'Alicate Universal 8"', 'Alicate multiuso profesional', 'Herramientas Manuales', 165.00, 110.00),
('HER-004', 'Llave Inglesa 12"', 'Llave ajustable profesional', 'Herramientas Manuales', 285.00, 195.00),
('HER-005', 'Serrucho 22"', 'Serrucho para madera', 'Herramientas Manuales', 195.00, 135.00),

-- Herramientas Eléctricas
('HEL-001', 'Taladro Percutor 1/2" 850W', 'Taladro eléctrico con percusión', 'Herramientas Eléctricas', 2850.00, 2100.00),
('HEL-002', 'Esmeril Angular 4.5" 850W', 'Esmeril para corte y desbaste', 'Herramientas Eléctricas', 1950.00, 1450.00),
('HEL-003', 'Sierra Circular 7.25" 1400W', 'Sierra circular para madera', 'Herramientas Eléctricas', 3250.00, 2400.00),
('HEL-004', 'Rotomartillo 3/4" 800W', 'Rotomartillo para concreto', 'Herramientas Eléctricas', 4500.00, 3300.00),
('HEL-005', 'Lijadora Orbital 1/4 Hoja', 'Lijadora eléctrica orbital', 'Herramientas Eléctricas', 1850.00, 1350.00),

-- Plomería
('PLO-001', 'Tubo PVC 4" x 6m', 'Tubo PVC para desagüe', 'Plomería', 385.00, 280.00),
('PLO-002', 'Tubo PVC 1/2" x 6m', 'Tubo PVC para agua potable', 'Plomería', 125.00, 85.00),
('PLO-003', 'Codo PVC 90° 4"', 'Codo para tubería de desagüe', 'Plomería', 45.00, 30.00),
('PLO-004', 'Llave de Chorro Cromada', 'Llave mezcladora para lavamanos', 'Plomería', 485.00, 350.00),
('PLO-005', 'Inodoro Completo Blanco', 'Inodoro de porcelana con tanque', 'Plomería', 2850.00, 2100.00),

-- Electricidad
('ELE-001', 'Cable THHN #12 AWG', 'Cable eléctrico por metro', 'Electricidad', 18.50, 12.00),
('ELE-002', 'Breaker 2x20 Amp', 'Interruptor termomagnético', 'Electricidad', 285.00, 210.00),
('ELE-003', 'Tomacorriente Doble Blanco', 'Tomacorriente polarizado', 'Electricidad', 45.00, 30.00),
('ELE-004', 'Interruptor Simple Blanco', 'Interruptor de luz', 'Electricidad', 35.00, 22.00),
('ELE-005', 'Caja Eléctrica Metálica', 'Caja para breakers 12 espacios', 'Electricidad', 850.00, 620.00),

-- Ferretería General
('FER-001', 'Clavos 3" Libra', 'Clavos de acero para construcción', 'Ferretería General', 28.00, 18.00),
('FER-002', 'Tornillos para Madera 2" Caja', 'Caja de 100 tornillos', 'Ferretería General', 85.00, 55.00),
('FER-003', 'Candado de Seguridad 50mm', 'Candado de alta seguridad', 'Ferretería General', 185.00, 125.00),
('FER-004', 'Bisagra de Puerta 3"', 'Bisagra de acero cromado', 'Ferretería General', 45.00, 28.00),
('FER-005', 'Cerradura de Pomo', 'Cerradura para puerta interior', 'Ferretería General', 385.00, 275.00),

-- Construcción
('CON-001', 'Pala Cuadrada Mango Largo', 'Pala para construcción', 'Construcción', 285.00, 195.00),
('CON-002', 'Pico con Mango', 'Pico para excavación', 'Construcción', 325.00, 225.00),
('CON-003', 'Carretilla de Construcción', 'Carretilla metálica 5 pies³', 'Construcción', 1250.00, 900.00),
('CON-004', 'Nivel de Burbuja 24"', 'Nivel de aluminio profesional', 'Construcción', 285.00, 195.00),
('CON-005', 'Cinta Métrica 8m', 'Cinta métrica profesional', 'Construcción', 125.00, 85.00),

-- Decoración
('DEC-001', 'Cerámica Piso 45x45cm', 'Cerámica para piso por m²', 'Decoración', 385.00, 275.00),
('DEC-002', 'Cerámica Pared 30x60cm', 'Cerámica para pared por m²', 'Decoración', 425.00, 310.00),
('DEC-003', 'Pegamento para Cerámica 25kg', 'Adhesivo para cerámica', 'Decoración', 285.00, 210.00),
('DEC-004', 'Lámpara LED 12W', 'Lámpara LED de bajo consumo', 'Decoración', 125.00, 85.00),
('DEC-005', 'Cortina Enrollable 1.20m', 'Cortina para ventana', 'Decoración', 485.00, 350.00);

-- Step 4: Populate inventory for all branches
DO $$
DECLARE
  v_casa_matriz_id UUID;
  v_matagalpa_id UUID;
  v_leon_id UUID;
  v_granada_id UUID;
  v_masaya_id UUID;
BEGIN
  -- Get branch IDs
  SELECT id INTO v_casa_matriz_id FROM branches WHERE code = 'SINSA-MGA';
  SELECT id INTO v_matagalpa_id FROM branches WHERE code = 'SINSA-MAT';
  SELECT id INTO v_leon_id FROM branches WHERE code = 'SINSA-LEO';
  SELECT id INTO v_granada_id FROM branches WHERE code = 'SINSA-GRA';
  SELECT id INTO v_masaya_id FROM branches WHERE code = 'SINSA-MAS';

  -- Clear existing inventory
  TRUNCATE inventory CASCADE;

  -- Insert inventory for Casa Matriz (highest stock)
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_casa_matriz_id,
    FLOOR(RANDOM() * 200 + 100)::INTEGER,
    20,
    300,
    NOW() - (RANDOM() * INTERVAL '30 days')
  FROM products;

  -- Insert inventory for Matagalpa
  INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
  SELECT 
    id,
    v_matagalpa_id,
    FLOOR(RANDOM() * 100 + 30)::INTEGER,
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
  
  RAISE NOTICE 'Inventory populated successfully for all branches';
END $$;

-- Step 5: Create sample users for each branch
DO $$
DECLARE
  v_branch_id UUID;
  v_branch_code TEXT;
BEGIN
  FOR v_branch_id, v_branch_code IN 
    SELECT id, code FROM branches 
  LOOP
    -- Create admin user for each branch
    INSERT INTO profiles (id, email, full_name, role, branch_id, is_active)
    VALUES (
      gen_random_uuid(),
      'admin.' || LOWER(REPLACE(v_branch_code, 'SINSA-', '')) || '@sinsa.com.ni',
      'Administrador ' || v_branch_code,
      'Administrador',
      v_branch_id,
      true
    ) ON CONFLICT (email) DO NOTHING;
    
    -- Create cashier user for each branch
    INSERT INTO profiles (id, email, full_name, role, branch_id, is_active)
    VALUES (
      gen_random_uuid(),
      'cajero.' || LOWER(REPLACE(v_branch_code, 'SINSA-', '')) || '@sinsa.com.ni',
      'Cajero ' || v_branch_code,
      'Cajero',
      v_branch_id,
      true
    ) ON CONFLICT (email) DO NOTHING;
  END LOOP;
  
  RAISE NOTICE 'Sample users created successfully';
END $$;

-- Step 6: Generate sample sales data
DO $$
DECLARE
  v_branch_id UUID;
  v_cashier_id UUID;
  v_sale_id UUID;
  v_product_id UUID;
  v_quantity INTEGER;
  v_unit_price DECIMAL;
  v_subtotal DECIMAL;
  v_total DECIMAL;
  v_invoice_num TEXT;
  v_counter INTEGER := 1;
BEGIN
  -- Clear existing sales
  TRUNCATE sales CASCADE;
  
  -- Generate sales for each branch
  FOR v_branch_id IN SELECT id FROM branches LOOP
    -- Get a cashier from this branch
    SELECT id INTO v_cashier_id 
    FROM profiles 
    WHERE branch_id = v_branch_id AND role IN ('Cajero', 'Supervisor', 'Administrador')
    LIMIT 1;
    
    IF v_cashier_id IS NULL THEN
      CONTINUE;
    END IF;
    
    -- Generate 20-30 sales per branch
    FOR i IN 1..FLOOR(RANDOM() * 10 + 20)::INTEGER LOOP
      v_invoice_num := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(v_counter::TEXT, 6, '0');
      v_counter := v_counter + 1;
      
      -- Create sale
      INSERT INTO sales (
        invoice_number,
        branch_id,
        cashier_id,
        customer_name,
        subtotal,
        tax,
        discount,
        total,
        payment_method,
        sale_date,
        status
      ) VALUES (
        v_invoice_num,
        v_branch_id,
        v_cashier_id,
        CASE FLOOR(RANDOM() * 5)
          WHEN 0 THEN 'Carlos Martínez'
          WHEN 1 THEN 'María González'
          WHEN 2 THEN 'José Hernández'
          WHEN 3 THEN 'Ana López'
          ELSE 'Cliente General'
        END,
        0,
        0,
        FLOOR(RANDOM() * 100)::DECIMAL,
        0,
        CASE FLOOR(RANDOM() * 3)
          WHEN 0 THEN 'Efectivo'
          WHEN 1 THEN 'Tarjeta'
          ELSE 'Transferencia'
        END::payment_method,
        NOW() - (RANDOM() * INTERVAL '60 days'),
        'completado'
      ) RETURNING id INTO v_sale_id;
      
      -- Add 1-5 items to the sale
      v_subtotal := 0;
      FOR j IN 1..FLOOR(RANDOM() * 4 + 1)::INTEGER LOOP
        SELECT id, price INTO v_product_id, v_unit_price
        FROM products
        ORDER BY RANDOM()
        LIMIT 1;
        
        v_quantity := FLOOR(RANDOM() * 5 + 1)::INTEGER;
        
        INSERT INTO sale_items (
          sale_id,
          product_id,
          quantity,
          unit_price,
          subtotal
        ) VALUES (
          v_sale_id,
          v_product_id,
          v_quantity,
          v_unit_price,
          v_quantity * v_unit_price
        );
        
        v_subtotal := v_subtotal + (v_quantity * v_unit_price);
      END LOOP;
      
      -- Update sale totals
      v_total := v_subtotal - (SELECT discount FROM sales WHERE id = v_sale_id);
      UPDATE sales 
      SET subtotal = v_subtotal, total = v_total
      WHERE id = v_sale_id;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Sample sales data generated successfully';
END $$;

-- Final verification
SELECT 'Setup Complete!' as status;
SELECT COUNT(*) as total_branches FROM branches;
SELECT COUNT(*) as total_products FROM products;
SELECT COUNT(*) as total_inventory_records FROM inventory;
SELECT COUNT(*) as total_users FROM profiles;
SELECT COUNT(*) as total_sales FROM sales;
