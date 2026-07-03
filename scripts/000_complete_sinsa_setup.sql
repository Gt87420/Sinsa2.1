-- ============================================
-- SCRIPT COMPLETO Y DEFINITIVO PARA SINSA
-- ============================================
-- Sistema de Gestión para SINSA Nicaragua
-- Ferretería y Materiales de Construcción
-- Este script configura TODO el sistema desde cero

BEGIN;

-- ============================================
-- PASO 1: LIMPIAR DATOS EXISTENTES
-- ============================================

DELETE FROM audit_logs;
DELETE FROM return_items;
DELETE FROM returns;
DELETE FROM sale_items;
DELETE FROM sales;
DELETE FROM incidents;
DELETE FROM branch_request_items;
DELETE FROM branch_requests;
DELETE FROM inventory;
DELETE FROM products;

-- ============================================
-- PASO 2: CONFIGURAR ENUM DE CATEGORÍAS
-- ============================================

DROP TYPE IF EXISTS product_category CASCADE;

CREATE TYPE product_category AS ENUM (
  'Cemento y Concreto',
  'Hierro y Acero',
  'Madera',
  'Pintura',
  'Herramientas Manuales',
  'Herramientas Eléctricas',
  'Plomería',
  'Electricidad',
  'Ferretería General',
  'Acabados',
  'Seguridad'
);

ALTER TABLE products 
  ADD COLUMN IF NOT EXISTS category product_category NOT NULL DEFAULT 'Ferretería General';

-- ============================================
-- PASO 3: CONFIGURAR LAS 5 SUCURSALES SINSA
-- ============================================

DELETE FROM branches WHERE code IN ('MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001');

INSERT INTO branches (code, name, address, phone, subdomain, is_headquarters)
VALUES 
  ('MGA-001', 'Casa Matriz Managua', 'Km 5.5 Carretera Norte, Managua', '2255-5555', 'managua', true),
  ('JIN-001', 'Sucursal Jinotepe', 'Del Parque Central 2c al Sur, Jinotepe', '2532-2222', 'jinotepe', false),
  ('MSY-001', 'Sucursal Masaya', 'Frente al Mercado Municipal, Masaya', '2522-3333', 'masaya', false),
  ('MTG-001', 'Sucursal Matagalpa', 'Costado Norte Catedral, Matagalpa', '2772-4444', 'matagalpa', false),
  ('LEO-001', 'Sucursal León', 'De la Catedral 1c al Oeste, León', '2311-6666', 'leon', false);

-- ============================================
-- PASO 4: INSERTAR PRODUCTOS (44 artículos)
-- ============================================

INSERT INTO products (sku, name, description, category, price, cost) VALUES
-- Cemento y Concreto (4)
('CEM-001', 'Cemento Holcim 50kg', 'Cemento gris uso general', 'Cemento y Concreto', 285.00, 220.00),
('CEM-002', 'Cemento Blanco 50kg', 'Cemento blanco para acabados', 'Cemento y Concreto', 450.00, 350.00),
('CEM-003', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 650.00, 500.00),
('CEM-004', 'Piedrín m³', 'Piedrín triturado 3/4', 'Cemento y Concreto', 750.00, 600.00),

-- Hierro y Acero (4)
('HIE-001', 'Varilla 3/8" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 95.00, 75.00),
('HIE-002', 'Varilla 1/2" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 165.00, 130.00),
('HIE-003', 'Alambre de Amarre kg', 'Alambre galvanizado calibre 18', 'Hierro y Acero', 35.00, 25.00),
('HIE-004', 'Malla Electrosoldada 6x2.4m', 'Malla 6x6 calibre 10', 'Hierro y Acero', 850.00, 680.00),

-- Madera (4)
('MAD-001', 'Regla 2x4x8', 'Madera de pino tratada', 'Madera', 185.00, 145.00),
('MAD-002', 'Regla 2x6x8', 'Madera de pino tratada', 'Madera', 275.00, 220.00),
('MAD-003', 'Plywood 4x8 1/2"', 'Triplay para construcción', 'Madera', 650.00, 520.00),
('MAD-004', 'Tabla 1x12x8', 'Tabla de pino cepillada', 'Madera', 195.00, 155.00),

-- Pintura (4)
('PIN-001', 'Pintura Latex Blanco Galón', 'Pintura interior/exterior', 'Pintura', 385.00, 300.00),
('PIN-002', 'Pintura Aceite Blanco Galón', 'Esmalte brillante', 'Pintura', 485.00, 380.00),
('PIN-003', 'Thinner Galón', 'Solvente para pintura', 'Pintura', 165.00, 130.00),
('PIN-004', 'Brocha 4"', 'Brocha cerda natural', 'Pintura', 85.00, 65.00),

-- Herramientas Manuales (4)
('HER-001', 'Martillo Carpintero 16oz', 'Mango fibra de vidrio', 'Herramientas Manuales', 185.00, 145.00),
('HER-002', 'Destornillador Plano 1/4"', 'Punta plana cromada', 'Herramientas Manuales', 45.00, 35.00),
('HER-003', 'Alicate Universal 8"', 'Corte lateral acero forjado', 'Herramientas Manuales', 125.00, 95.00),
('HER-004', 'Serrucho 22"', 'Serrucho carpintero', 'Herramientas Manuales', 165.00, 130.00),

-- Herramientas Eléctricas (4)
('HEL-001', 'Taladro 1/2" 600W', 'Taladro percutor reversible', 'Herramientas Eléctricas', 1850.00, 1450.00),
('HEL-002', 'Esmeril Angular 4.5"', 'Esmeril 850W', 'Herramientas Eléctricas', 1250.00, 980.00),
('HEL-003', 'Sierra Circular 7.25"', 'Sierra 1400W', 'Herramientas Eléctricas', 2150.00, 1680.00),
('HEL-004', 'Rotomartillo 3/4"', 'Rotomartillo 800W', 'Herramientas Eléctricas', 2850.00, 2250.00),

-- Plomería (4)
('PLO-001', 'Tubo PVC 1/2" x 6m', 'Presión 250 PSI', 'Plomería', 85.00, 65.00),
('PLO-002', 'Tubo PVC 3/4" x 6m', 'Presión 250 PSI', 'Plomería', 125.00, 95.00),
('PLO-003', 'Codo PVC 1/2" 90°', 'Presión 250 PSI', 'Plomería', 8.50, 6.50),
('PLO-004', 'Llave de Chorro 1/2"', 'Cromada con aireador', 'Plomería', 185.00, 145.00),

-- Electricidad (4)
('ELE-001', 'Cable THHN #12 AWG', 'Cable cobre por metro', 'Electricidad', 18.50, 14.00),
('ELE-002', 'Cable THHN #14 AWG', 'Cable cobre por metro', 'Electricidad', 12.50, 9.50),
('ELE-003', 'Breaker 2x20A', 'Interruptor termomagnético', 'Electricidad', 185.00, 145.00),
('ELE-004', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Electricidad', 35.00, 25.00),

-- Ferretería General (4)
('FER-001', 'Clavos 2" kg', 'Clavos acero galvanizado', 'Ferretería General', 28.50, 22.00),
('FER-002', 'Tornillos 2" x100', 'Tornillos para madera', 'Ferretería General', 65.00, 50.00),
('FER-003', 'Candado 40mm', 'Candado laminado', 'Ferretería General', 125.00, 95.00),
('FER-004', 'Bisagra 3"', 'Bisagra acero cromada', 'Ferretería General', 45.00, 35.00),

-- Acabados (4)
('ACA-001', 'Cerámica 33x33 m²', 'Cerámica piso antideslizante', 'Acabados', 285.00, 220.00),
('ACA-002', 'Pegamento Cerámica 25kg', 'Adhesivo para cerámica', 'Acabados', 185.00, 145.00),
('ACA-003', 'Fragua Gris 5kg', 'Fragua para juntas', 'Acabados', 85.00, 65.00),
('ACA-004', 'Zócalo Cerámica 10x33', 'Zócalo por pieza', 'Acabados', 18.50, 14.00),

-- Seguridad (4)
('SEG-001', 'Casco Seguridad', 'Casco construcción amarillo', 'Seguridad', 125.00, 95.00),
('SEG-002', 'Guantes Carnaza', 'Guantes soldador', 'Seguridad', 65.00, 50.00),
('SEG-003', 'Lentes Seguridad', 'Lentes protección clara', 'Seguridad', 45.00, 35.00),
('SEG-004', 'Chaleco Reflectivo', 'Chaleco alta visibilidad', 'Seguridad', 85.00, 65.00);

-- ============================================
-- PASO 5: GENERAR INVENTARIO POR SUCURSAL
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
    RAISE NOTICE 'Inventario: % productos en sucursal %', (SELECT COUNT(*) FROM products), v_branch.code;
  END LOOP;
END $$;

-- ============================================
-- PASO 6: GENERAR 20 VENTAS POR SUCURSAL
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
      
      RAISE NOTICE 'Ventas: 20 generadas en sucursal %', v_branch.code;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- PASO 7: GENERAR 3 DEVOLUCIONES POR SUCURSAL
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
      
      RAISE NOTICE 'Devoluciones: 3 generadas en sucursal %', v_branch.code;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- PASO 8: REGISTRAR EN AUDIT LOGS
-- ============================================

DO $$
DECLARE
  v_sale RECORD;
  v_branch_name TEXT;
  v_user_name TEXT;
BEGIN
  FOR v_sale IN 
    SELECT s.id, s.invoice_number, s.total, s.branch_id, s.cashier_id, s.sale_date
    FROM sales s
  LOOP
    SELECT name INTO v_branch_name FROM branches WHERE id = v_sale.branch_id;
    SELECT full_name INTO v_user_name FROM profiles WHERE id = v_sale.cashier_id;
    
    INSERT INTO audit_logs (
      user_id, user_name, user_role, branch_id, branch_name,
      module, action_type, entity_type, entity_id, entity_name, description
    ) VALUES (
      v_sale.cashier_id,
      COALESCE(v_user_name, 'Usuario'),
      'Cajero',
      v_sale.branch_id,
      v_branch_name,
      'Ventas',
      'create',
      'sale',
      v_sale.id,
      v_sale.invoice_number,
      'Venta: C$ ' || v_sale.total::TEXT || ' | ' || v_branch_name
    );
  END LOOP;
  
  RAISE NOTICE 'Audit logs: registrados para todas las ventas';
END $$;

-- ============================================
-- RESUMEN FINAL Y VALIDACIÓN
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_total_products INTEGER;
  v_total_inventory INTEGER;
  v_total_sales INTEGER;
  v_total_returns INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_total_products FROM products;
  SELECT COUNT(*) INTO v_total_inventory FROM inventory;
  SELECT COUNT(*) INTO v_total_sales FROM sales;
  SELECT COUNT(*) INTO v_total_returns FROM returns;
  
  RAISE NOTICE '';
  RAISE NOTICE '╔════════════════════════════════════════╗';
  RAISE NOTICE '║ ✓ SISTEMA SINSA CONFIGURADO EXITOSO   ║';
  RAISE NOTICE '╚════════════════════════════════════════╝';
  RAISE NOTICE '';
  RAISE NOTICE 'RESUMEN GENERAL:';
  RAISE NOTICE '  • Productos: %', v_total_products;
  RAISE NOTICE '  • Registros de Inventario: %', v_total_inventory;
  RAISE NOTICE '  • Ventas: %', v_total_sales;
  RAISE NOTICE '  • Devoluciones: %', v_total_returns;
  RAISE NOTICE '';
  RAISE NOTICE 'SUCURSALES CONFIGURADAS:';
  
  FOR v_branch IN SELECT code, name, is_headquarters FROM branches ORDER BY is_headquarters DESC, code LOOP
    RAISE NOTICE '  • % %', 
      CASE WHEN v_branch.is_headquarters THEN '📍' ELSE '  ' END,
      v_branch.code || ' - ' || v_branch.name;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE 'El sistema está completamente listo para usar.';
END $$;

COMMIT;
