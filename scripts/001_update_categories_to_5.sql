-- Script para actualizar el sistema a solo 5 categorías principales
-- Categorías: Pintura, Electricidad, Cemento y Concreto, Herramientas Manuales, Acabados

BEGIN;

-- ============================================
-- PASO 1: RECREAR ENUM CON SOLO 5 CATEGORÍAS
-- ============================================

DROP TYPE IF EXISTS product_category CASCADE;

CREATE TYPE product_category AS ENUM (
  'Pintura',
  'Electricidad',
  'Cemento y Concreto',
  'Herramientas Manuales',
  'Acabados'
);

-- Recrear la columna category en products
ALTER TABLE products 
  ADD COLUMN IF NOT EXISTS category product_category NOT NULL DEFAULT 'Acabados';

-- ============================================
-- PASO 2: LIMPIAR PRODUCTOS ANTIGUOS
-- ============================================

DELETE FROM sale_items;
DELETE FROM sales;
DELETE FROM return_items;
DELETE FROM returns;
DELETE FROM branch_request_items;
DELETE FROM branch_requests;
DELETE FROM inventory;
DELETE FROM products;

-- ============================================
-- PASO 3: INSERTAR PRODUCTOS CON 5 CATEGORÍAS (40 artículos)
-- ============================================

INSERT INTO products (sku, name, description, category, price, cost) VALUES
-- Cemento y Concreto (8)
('CEM-001', 'Cemento Holcim 50kg', 'Cemento gris uso general', 'Cemento y Concreto', 285.00, 220.00),
('CEM-002', 'Cemento Blanco 50kg', 'Cemento blanco para acabados', 'Cemento y Concreto', 450.00, 350.00),
('CEM-003', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 650.00, 500.00),
('CEM-004', 'Piedrín m³', 'Piedrín triturado 3/4', 'Cemento y Concreto', 750.00, 600.00),
('CEM-005', 'Bloque Concreto 15x20x40', 'Bloque estándar para construcción', 'Cemento y Concreto', 18.50, 14.00),
('CEM-006', 'Grava para Hormigón m³', 'Grava 1" para mezclas', 'Cemento y Concreto', 600.00, 450.00),
('CEM-007', 'Cal Hidratada 50kg', 'Cal para mortero', 'Cemento y Concreto', 125.00, 95.00),
('CEM-008', 'Aditivo Plastificante 5L', 'Aditivo para concreto', 'Cemento y Concreto', 285.00, 220.00),

-- Herramientas Manuales (8)
('HER-001', 'Martillo Carpintero 16oz', 'Mango fibra de vidrio', 'Herramientas Manuales', 185.00, 145.00),
('HER-002', 'Destornillador Plano 1/4"', 'Punta plana cromada', 'Herramientas Manuales', 45.00, 35.00),
('HER-003', 'Destornillador Phillips 1/4"', 'Punta cruz cromada', 'Herramientas Manuales', 45.00, 35.00),
('HER-004', 'Alicate Universal 8"', 'Corte lateral acero forjado', 'Herramientas Manuales', 125.00, 95.00),
('HER-005', 'Llave Inglesa 12"', 'Llave ajustable cromada', 'Herramientas Manuales', 145.00, 110.00),
('HER-006', 'Serrucho 22"', 'Serrucho carpintero', 'Herramientas Manuales', 165.00, 130.00),
('HER-007', 'Nivel de Burbuja 24"', 'Nivel de aluminio', 'Herramientas Manuales', 185.00, 145.00),
('HER-008', 'Cinta Métrica 5m', 'Flexómetro metálico', 'Herramientas Manuales', 65.00, 50.00),

-- Pintura (8)
('PIN-001', 'Pintura Latex Blanco Galón', 'Pintura interior/exterior', 'Pintura', 385.00, 300.00),
('PIN-002', 'Pintura Latex Rojo Galón', 'Pintura látex roja', 'Pintura', 385.00, 300.00),
('PIN-003', 'Pintura Aceite Blanco Galón', 'Esmalte brillante', 'Pintura', 485.00, 380.00),
('PIN-004', 'Pintura Aceite Negro Galón', 'Esmalte negro brillante', 'Pintura', 485.00, 380.00),
('PIN-005', 'Thinner Galón', 'Solvente para pintura', 'Pintura', 165.00, 130.00),
('PIN-006', 'Brocha 4"', 'Brocha cerda natural', 'Pintura', 85.00, 65.00),
('PIN-007', 'Rodillo 9"', 'Rodillo con mango', 'Pintura', 95.00, 75.00),
('PIN-008', 'Bandeja Pintura Plástico', 'Bandeja para pintura', 'Pintura', 25.00, 18.00),

-- Electricidad (8)
('ELE-001', 'Cable THHN #12 AWG', 'Cable cobre por metro', 'Electricidad', 18.50, 14.00),
('ELE-002', 'Cable THHN #14 AWG', 'Cable cobre por metro', 'Electricidad', 12.50, 9.50),
('ELE-003', 'Breaker 2x20A', 'Interruptor termomagnético', 'Electricidad', 185.00, 145.00),
('ELE-004', 'Breaker 2x30A', 'Interruptor termomagnético', 'Electricidad', 225.00, 175.00),
('ELE-005', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Electricidad', 35.00, 25.00),
('ELE-006', 'Interruptor Simple', 'Interruptor de luz', 'Electricidad', 25.00, 18.00),
('ELE-007', 'Foco LED 9W', 'Bombilla LED luz blanca', 'Electricidad', 45.00, 35.00),
('ELE-008', 'Caja de Breaker 20 espacios', 'Panel de distribución', 'Electricidad', 1850.00, 1450.00),

-- Acabados (8)
('ACA-001', 'Cerámica 33x33 m²', 'Cerámica piso antideslizante', 'Acabados', 285.00, 220.00),
('ACA-002', 'Cerámica Pared 30x45 m²', 'Cerámica para pared', 'Acabados', 325.00, 250.00),
('ACA-003', 'Pegamento Cerámica 25kg', 'Adhesivo para cerámica', 'Acabados', 185.00, 145.00),
('ACA-004', 'Fragua Gris 5kg', 'Fragua para juntas', 'Acabados', 85.00, 65.00),
('ACA-005', 'Fragua Blanca 5kg', 'Fragua blanca para juntas', 'Acabados', 95.00, 75.00),
('ACA-006', 'Zócalo Cerámica 10x33', 'Zócalo por pieza', 'Acabados', 18.50, 14.00),
('ACA-007', 'Sellador Acrílico 1L', 'Sellador para juntas', 'Acabados', 125.00, 95.00),
('ACA-008', 'Masilla Blanca 5kg', 'Masilla para superficies', 'Acabados', 65.00, 50.00);

-- ============================================
-- PASO 4: CREAR INVENTARIO POR SUCURSAL
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_product RECORD;
  v_quantity INTEGER;
BEGIN
  FOR v_branch IN SELECT id, code, is_headquarters FROM branches LOOP
    FOR v_product IN SELECT id FROM products LOOP
      -- Casa Matriz: 100-300 unidades | Sucursales: 30-100 unidades
      IF v_branch.is_headquarters THEN
        v_quantity := 100 + floor(random() * 200)::INTEGER;
      ELSE
        v_quantity := 30 + floor(random() * 70)::INTEGER;
      END IF;
      
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        v_product.id,
        v_branch.id,
        v_quantity,
        20,
        250,
        NOW() - (random() * 30 || ' days')::INTERVAL
      );
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- PASO 5: GENERAR 20 VENTAS POR SUCURSAL
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_user_id UUID;
  v_sale_id UUID;
  v_product RECORD;
  v_subtotal NUMERIC;
  v_tax NUMERIC;
  v_total NUMERIC;
  v_items_count INTEGER;
  v_quantity INTEGER;
  v_sale_counter INTEGER := 1;
  v_payment_methods TEXT[] := ARRAY['Efectivo', 'Tarjeta', 'Transferencia'];
BEGIN
  FOR v_branch IN SELECT id, code FROM branches LOOP
    SELECT id INTO v_user_id FROM profiles WHERE branch_id = v_branch.id LIMIT 1;
    
    IF v_user_id IS NULL THEN
      SELECT id INTO v_user_id FROM profiles LIMIT 1;
    END IF;
    
    IF v_user_id IS NOT NULL THEN
      FOR i IN 1..20 LOOP
        v_sale_id := gen_random_uuid();
        v_subtotal := 0;
        
        INSERT INTO sales (
          id, invoice_number, branch_id, cashier_id,
          customer_name, sale_date, payment_method,
          subtotal, tax, discount, total, status
        ) VALUES (
          v_sale_id,
          v_branch.code || '-INV-' || LPAD(v_sale_counter::TEXT, 6, '0'),
          v_branch.id,
          v_user_id,
          'Cliente ' || (i + floor(random() * 100)::INTEGER),
          NOW() - (random() * 60 || ' days')::INTERVAL,
          v_payment_methods[1 + floor(random() * 3)::INTEGER]::payment_method,
          0, 0, 0, 0,
          'completado'
        );
        
        -- Agregar 2-5 items aleatorios
        v_items_count := 2 + floor(random() * 4)::INTEGER;
        
        FOR j IN 1..v_items_count LOOP
          SELECT id, price INTO v_product FROM products ORDER BY random() LIMIT 1;
          v_quantity := 1 + floor(random() * 5)::INTEGER;
          
          INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
          VALUES (v_sale_id, v_product.id, v_quantity, v_product.price, v_quantity * v_product.price);
          
          v_subtotal := v_subtotal + (v_quantity * v_product.price);
        END LOOP;
        
        v_tax := v_subtotal * 0.15;
        v_total := v_subtotal + v_tax;
        
        UPDATE sales SET subtotal = v_subtotal, tax = v_tax, total = v_total WHERE id = v_sale_id;
        v_sale_counter := v_sale_counter + 1;
      END LOOP;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- PASO 6: GENERAR 3 DEVOLUCIONES POR SUCURSAL
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_sale RECORD;
  v_user_id UUID;
  v_return_id UUID;
  v_item RECORD;
BEGIN
  FOR v_branch IN SELECT id, code FROM branches LOOP
    SELECT id INTO v_user_id FROM profiles WHERE branch_id = v_branch.id LIMIT 1;
    
    IF v_user_id IS NULL THEN
      SELECT id INTO v_user_id FROM profiles LIMIT 1;
    END IF;
    
    IF v_user_id IS NOT NULL THEN
      FOR i IN 1..3 LOOP
        SELECT id, total, customer_name INTO v_sale
        FROM sales WHERE branch_id = v_branch.id
        ORDER BY random() LIMIT 1;
        
        IF v_sale.id IS NOT NULL THEN
          v_return_id := gen_random_uuid();
          
          INSERT INTO returns (
            id, return_number, sale_id, branch_id, processed_by,
            customer_name, reason, refund_amount, refund_method, return_date
          ) VALUES (
            v_return_id,
            v_branch.code || '-DEV-' || LPAD(i::TEXT, 6, '0'),
            v_sale.id,
            v_branch.id,
            v_user_id,
            v_sale.customer_name,
            CASE floor(random() * 3)::INTEGER
              WHEN 0 THEN 'Producto defectuoso'
              WHEN 1 THEN 'No cumple expectativas'
              ELSE 'Cambio de opinión'
            END,
            v_sale.total * (0.5 + random() * 0.5),
            'Efectivo'::payment_method,
            NOW() - (random() * 30 || ' days')::INTERVAL
          );
          
          FOR v_item IN SELECT product_id, quantity, unit_price, subtotal
                        FROM sale_items WHERE sale_id = v_sale.id LIMIT 2 LOOP
            INSERT INTO return_items (return_id, product_id, quantity, unit_price, subtotal)
            VALUES (v_return_id, v_item.product_id, v_item.quantity, v_item.unit_price, v_item.subtotal);
          END LOOP;
        END IF;
      END LOOP;
    END IF;
  END LOOP;
END $$;

COMMIT;
