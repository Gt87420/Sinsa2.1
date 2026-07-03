-- ============================================
-- SCRIPT COMPLETO PARA SINSA - SISTEMA DE GESTIÓN
-- ============================================
-- Este script configura completamente la base de datos para SINSA
-- con las 5 sucursales y datos de ejemplo

-- ============================================
-- PASO 1: LIMPIAR DATOS EXISTENTES
-- ============================================

-- Eliminar datos en orden correcto (respetando foreign keys)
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
-- NO eliminamos profiles ni branches para mantener usuarios existentes

-- ============================================
-- PASO 2: ACTUALIZAR ENUM DE CATEGORÍAS PARA SINSA
-- ============================================

-- Eliminar el enum existente y recrearlo con categorías de ferretería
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

-- Recrear la columna category en products
ALTER TABLE products 
  ALTER COLUMN category TYPE product_category 
  USING category::text::product_category;

-- ============================================
-- PASO 3: ASEGURAR QUE EXISTEN LAS 5 SUCURSALES
-- ============================================

-- Insertar o actualizar las 5 sucursales de SINSA
INSERT INTO branches (id, code, name, address, phone, subdomain, is_headquarters)
VALUES 
  (gen_random_uuid(), 'MGA-001', 'Casa Matriz Managua', 'Km 5 Carretera Norte, Managua', '2222-3333', 'managua', true),
  (gen_random_uuid(), 'JIN-001', 'Sucursal Jinotepe', 'Frente al Parque Central, Jinotepe', '2532-1234', 'jinotepe', false),
  (gen_random_uuid(), 'MSY-001', 'Sucursal Masaya', 'Del Mercado 2c al Sur, Masaya', '2522-5678', 'masaya', false),
  (gen_random_uuid(), 'MTG-001', 'Sucursal Matagalpa', 'Barrio El Progreso, Matagalpa', '2772-9012', 'matagalpa', false),
  (gen_random_uuid(), 'LEO-001', 'Sucursal León', 'Frente a Catedral, León', '2311-3456', 'leon', false)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  subdomain = EXCLUDED.subdomain,
  is_headquarters = EXCLUDED.is_headquarters;

-- ============================================
-- PASO 4: INSERTAR PRODUCTOS DE FERRETERÍA
-- ============================================

INSERT INTO products (sku, name, description, category, price, cost) VALUES
-- Cemento y Concreto
('CEM-001', 'Cemento Holcim 50kg', 'Cemento gris uso general', 'Cemento y Concreto', 285.00, 220.00),
('CEM-002', 'Cemento Blanco 50kg', 'Cemento blanco para acabados', 'Cemento y Concreto', 450.00, 350.00),
('CEM-003', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 650.00, 500.00),
('CEM-004', 'Piedrín m³', 'Piedrín triturado 3/4', 'Cemento y Concreto', 750.00, 600.00),

-- Hierro y Acero
('HIE-001', 'Varilla 3/8" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 95.00, 75.00),
('HIE-002', 'Varilla 1/2" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 165.00, 130.00),
('HIE-003', 'Alambre de Amarre kg', 'Alambre galvanizado calibre 18', 'Hierro y Acero', 35.00, 25.00),
('HIE-004', 'Malla Electrosoldada 6x2.4m', 'Malla 6x6 calibre 10', 'Hierro y Acero', 850.00, 680.00),

-- Madera
('MAD-001', 'Regla 2x4x8', 'Madera de pino tratada', 'Madera', 185.00, 145.00),
('MAD-002', 'Regla 2x6x8', 'Madera de pino tratada', 'Madera', 275.00, 220.00),
('MAD-003', 'Plywood 4x8 1/2"', 'Triplay para construcción', 'Madera', 650.00, 520.00),
('MAD-004', 'Tabla 1x12x8', 'Tabla de pino cepillada', 'Madera', 195.00, 155.00),

-- Pintura
('PIN-001', 'Pintura Latex Blanco Galón', 'Pintura latex interior/exterior', 'Pintura', 385.00, 300.00),
('PIN-002', 'Pintura Aceite Blanco Galón', 'Esmalte brillante', 'Pintura', 485.00, 380.00),
('PIN-003', 'Thinner Galón', 'Solvente para pintura', 'Pintura', 165.00, 130.00),
('PIN-004', 'Brocha 4"', 'Brocha cerda natural', 'Pintura', 85.00, 65.00),

-- Herramientas Manuales
('HER-001', 'Martillo Carpintero 16oz', 'Martillo mango fibra de vidrio', 'Herramientas Manuales', 185.00, 145.00),
('HER-002', 'Destornillador Plano 1/4"', 'Destornillador punta plana', 'Herramientas Manuales', 45.00, 35.00),
('HER-003', 'Alicate Universal 8"', 'Alicate corte lateral', 'Herramientas Manuales', 125.00, 95.00),
('HER-004', 'Serrucho 22"', 'Serrucho carpintero', 'Herramientas Manuales', 165.00, 130.00),

-- Herramientas Eléctricas
('HEL-001', 'Taladro 1/2" 600W', 'Taladro percutor reversible', 'Herramientas Eléctricas', 1850.00, 1450.00),
('HEL-002', 'Esmeril Angular 4.5"', 'Esmeril 850W', 'Herramientas Eléctricas', 1250.00, 980.00),
('HEL-003', 'Sierra Circular 7.25"', 'Sierra 1400W', 'Herramientas Eléctricas', 2150.00, 1680.00),
('HEL-004', 'Rotomartillo 3/4"', 'Rotomartillo 800W', 'Herramientas Eléctricas', 2850.00, 2250.00),

-- Plomería
('PLO-001', 'Tubo PVC 1/2" x 6m', 'Tubo presión 250 PSI', 'Plomería', 85.00, 65.00),
('PLO-002', 'Tubo PVC 3/4" x 6m', 'Tubo presión 250 PSI', 'Plomería', 125.00, 95.00),
('PLO-003', 'Codo PVC 1/2"', 'Codo 90 grados', 'Plomería', 8.50, 6.50),
('PLO-004', 'Llave de Chorro 1/2"', 'Llave cromada', 'Plomería', 185.00, 145.00),

-- Electricidad
('ELE-001', 'Cable THHN #12 AWG', 'Cable cobre por metro', 'Electricidad', 18.50, 14.00),
('ELE-002', 'Cable THHN #14 AWG', 'Cable cobre por metro', 'Electricidad', 12.50, 9.50),
('ELE-003', 'Breaker 2x20A', 'Interruptor termomagnético', 'Electricidad', 185.00, 145.00),
('ELE-004', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Electricidad', 35.00, 25.00),

-- Ferretería General
('FER-001', 'Clavos 2" kg', 'Clavos acero', 'Ferretería General', 28.50, 22.00),
('FER-002', 'Tornillos 2" x100', 'Tornillos para madera', 'Ferretería General', 65.00, 50.00),
('FER-003', 'Candado 40mm', 'Candado laminado', 'Ferretería General', 125.00, 95.00),
('FER-004', 'Bisagra 3"', 'Bisagra acero cromada', 'Ferretería General', 45.00, 35.00),

-- Acabados
('ACA-001', 'Cerámica 33x33 m²', 'Cerámica piso', 'Acabados', 285.00, 220.00),
('ACA-002', 'Pegamento Cerámica 25kg', 'Adhesivo para cerámica', 'Acabados', 185.00, 145.00),
('ACA-003', 'Fragua Gris 5kg', 'Fragua para juntas', 'Acabados', 85.00, 65.00),
('ACA-004', 'Zócalo Cerámica 10x33', 'Zócalo por pieza', 'Acabados', 18.50, 14.00),

-- Seguridad
('SEG-001', 'Casco Seguridad', 'Casco construcción', 'Seguridad', 125.00, 95.00),
('SEG-002', 'Guantes Carnaza', 'Guantes soldador', 'Seguridad', 65.00, 50.00),
('SEG-003', 'Lentes Seguridad', 'Lentes protección clara', 'Seguridad', 45.00, 35.00),
('SEG-004', 'Chaleco Reflectivo', 'Chaleco alta visibilidad', 'Seguridad', 85.00, 65.00);

-- ============================================
-- PASO 5: GENERAR INVENTARIO PARA TODAS LAS SUCURSALES
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_product RECORD;
  v_quantity INTEGER;
BEGIN
  -- Para cada sucursal
  FOR v_branch IN SELECT id, code FROM branches LOOP
    -- Para cada producto
    FOR v_product IN SELECT id FROM products LOOP
      -- Generar cantidad aleatoria según tipo de sucursal
      IF v_branch.code = 'MGA-001' THEN
        -- Casa Matriz tiene más stock
        v_quantity := 100 + floor(random() * 200)::INTEGER;
      ELSE
        -- Sucursales tienen menos stock
        v_quantity := 30 + floor(random() * 70)::INTEGER;
      END IF;
      
      -- Insertar inventario
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        v_product.id,
        v_branch.id,
        v_quantity,
        20,
        200,
        NOW() - (random() * 30 || ' days')::INTERVAL
      );
    END LOOP;
    
    RAISE NOTICE 'Inventario creado para sucursal: %', v_branch.code;
  END LOOP;
END $$;

-- ============================================
-- PASO 6: GENERAR VENTAS DE EJEMPLO
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_user_id UUID;
  v_sale_id UUID;
  v_product RECORD;
  v_sale_date TIMESTAMP;
  v_subtotal NUMERIC := 0;
  v_tax NUMERIC := 0;
  v_total NUMERIC := 0;
  v_item_count INTEGER;
  v_quantity INTEGER;
  v_payment_methods TEXT[] := ARRAY['Efectivo', 'Tarjeta', 'Transferencia'];
  v_sale_counter INTEGER := 1;
BEGIN
  -- Para cada sucursal
  FOR v_branch IN SELECT id, code FROM branches LOOP
    -- Obtener un usuario de esta sucursal (o cualquiera si no hay)
    SELECT id INTO v_user_id 
    FROM profiles 
    WHERE branch_id = v_branch.id 
    LIMIT 1;
    
    -- Si no hay usuario en esta sucursal, usar cualquier usuario
    IF v_user_id IS NULL THEN
      SELECT id INTO v_user_id FROM profiles LIMIT 1;
    END IF;
    
    -- Si hay usuario, generar 20 ventas por sucursal
    IF v_user_id IS NOT NULL THEN
      FOR i IN 1..20 LOOP
        v_sale_id := gen_random_uuid();
        v_sale_date := NOW() - (random() * 60 || ' days')::INTERVAL;
        v_subtotal := 0;
        
        -- Insertar venta
        INSERT INTO sales (
          id, invoice_number, branch_id, cashier_id, 
          customer_name, customer_id, sale_date, 
          payment_method, subtotal, tax, discount, total, status
        ) VALUES (
          v_sale_id,
          'INV-' || v_branch.code || '-' || LPAD(v_sale_counter::TEXT, 6, '0'),
          v_branch.id,
          v_user_id,
          'Cliente ' || (i + floor(random() * 100)::INTEGER),
          'CLI-' || LPAD((i + floor(random() * 1000)::INTEGER)::TEXT, 6, '0'),
          v_sale_date,
          v_payment_methods[1 + floor(random() * 3)::INTEGER]::payment_method,
          0, 0, 0, 0,
          'completado'
        );
        
        -- Agregar 2-5 items a la venta
        v_item_count := 2 + floor(random() * 4)::INTEGER;
        
        FOR j IN 1..v_item_count LOOP
          -- Seleccionar producto aleatorio
          SELECT id, price INTO v_product 
          FROM products 
          ORDER BY random() 
          LIMIT 1;
          
          v_quantity := 1 + floor(random() * 5)::INTEGER;
          
          -- Insertar item de venta
          INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
          VALUES (
            v_sale_id,
            v_product.id,
            v_quantity,
            v_product.price,
            v_quantity * v_product.price
          );
          
          v_subtotal := v_subtotal + (v_quantity * v_product.price);
        END LOOP;
        
        -- Actualizar totales de la venta
        v_tax := v_subtotal * 0.15;
        v_total := v_subtotal + v_tax;
        
        UPDATE sales 
        SET subtotal = v_subtotal, tax = v_tax, total = v_total
        WHERE id = v_sale_id;
        
        v_sale_counter := v_sale_counter + 1;
      END LOOP;
      
      RAISE NOTICE 'Ventas creadas para sucursal: % (20 ventas)', v_branch.code;
    ELSE
      RAISE NOTICE 'No hay usuarios para crear ventas en sucursal: %', v_branch.code;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- PASO 7: GENERAR DEVOLUCIONES DE EJEMPLO
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_sale RECORD;
  v_return_id UUID;
  v_user_id UUID;
  v_item RECORD;
  v_refund_amount NUMERIC := 0;
  v_return_counter INTEGER := 1;
BEGIN
  -- Para cada sucursal
  FOR v_branch IN SELECT id, code FROM branches LOOP
    -- Obtener un usuario
    SELECT id INTO v_user_id 
    FROM profiles 
    WHERE branch_id = v_branch.id 
    LIMIT 1;
    
    IF v_user_id IS NULL THEN
      SELECT id INTO v_user_id FROM profiles LIMIT 1;
    END IF;
    
    -- Generar 3 devoluciones por sucursal
    IF v_user_id IS NOT NULL THEN
      FOR i IN 1..3 LOOP
        -- Seleccionar una venta aleatoria de esta sucursal
        SELECT id, total, customer_name INTO v_sale
        FROM sales
        WHERE branch_id = v_branch.id
        ORDER BY random()
        LIMIT 1;
        
        IF v_sale.id IS NOT NULL THEN
          v_return_id := gen_random_uuid();
          v_refund_amount := v_sale.total * (0.5 + random() * 0.5); -- 50-100% del total
          
          -- Insertar devolución
          INSERT INTO returns (
            id, return_number, sale_id, branch_id, processed_by,
            customer_name, reason, refund_amount, refund_method, return_date
          ) VALUES (
            v_return_id,
            'DEV-' || v_branch.code || '-' || LPAD(v_return_counter::TEXT, 6, '0'),
            v_sale.id,
            v_branch.id,
            v_user_id,
            v_sale.customer_name,
            CASE floor(random() * 3)::INTEGER
              WHEN 0 THEN 'Producto defectuoso'
              WHEN 1 THEN 'No cumple expectativas'
              ELSE 'Cambio de opinión'
            END,
            v_refund_amount,
            'Efectivo'::payment_method,
            NOW() - (random() * 30 || ' days')::INTERVAL
          );
          
          -- Agregar items de devolución
          FOR v_item IN 
            SELECT product_id, quantity, unit_price, subtotal
            FROM sale_items
            WHERE sale_id = v_sale.id
            LIMIT 2
          LOOP
            INSERT INTO return_items (return_id, product_id, quantity, unit_price, subtotal)
            VALUES (
              v_return_id,
              v_item.product_id,
              v_item.quantity,
              v_item.unit_price,
              v_item.subtotal
            );
          END LOOP;
          
          v_return_counter := v_return_counter + 1;
        END IF;
      END LOOP;
      
      RAISE NOTICE 'Devoluciones creadas para sucursal: % (3 devoluciones)', v_branch.code;
    END IF;
  END LOOP;
END $$;

-- ============================================
-- PASO 8: REGISTRAR EN AUDIT LOGS
-- ============================================

DO $$
DECLARE
  v_sale RECORD;
  v_branch RECORD;
  v_user RECORD;
BEGIN
  -- Registrar todas las ventas en audit logs
  FOR v_sale IN 
    SELECT s.id, s.invoice_number, s.total, s.sale_date, s.branch_id, s.cashier_id,
           b.name as branch_name, b.code as branch_code
    FROM sales s
    JOIN branches b ON s.branch_id = b.id
  LOOP
    -- Obtener info del usuario
    SELECT full_name, role INTO v_user
    FROM profiles
    WHERE id = v_sale.cashier_id;
    
    INSERT INTO audit_logs (
      user_id, user_name, user_role, branch_id, branch_name,
      module, action_type, entity_type, entity_id, entity_name,
      description, metadata
    ) VALUES (
      v_sale.cashier_id,
      COALESCE(v_user.full_name, 'Usuario'),
      COALESCE(v_user.role::TEXT, 'Cajero'),
      v_sale.branch_id,
      v_sale.branch_name,
      'Ventas',
      'create',
      'sale',
      v_sale.id,
      v_sale.invoice_number,
      'Venta realizada por C$ ' || v_sale.total::TEXT,
      jsonb_build_object(
        'invoice_number', v_sale.invoice_number,
        'total', v_sale.total,
        'branch_code', v_sale.branch_code,
        'sale_date', v_sale.sale_date
      )
    );
  END LOOP;
  
  RAISE NOTICE 'Audit logs creados para todas las ventas';
END $$;

-- ============================================
-- RESUMEN FINAL
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_product_count INTEGER;
  v_inventory_count INTEGER;
  v_sales_count INTEGER;
  v_returns_count INTEGER;
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'RESUMEN DE CONFIGURACIÓN SINSA';
  RAISE NOTICE '========================================';
  
  SELECT COUNT(*) INTO v_product_count FROM products;
  RAISE NOTICE 'Total de productos: %', v_product_count;
  
  RAISE NOTICE '';
  RAISE NOTICE 'SUCURSALES:';
  FOR v_branch IN SELECT code, name FROM branches ORDER BY is_headquarters DESC, code LOOP
    SELECT COUNT(*) INTO v_inventory_count 
    FROM inventory WHERE branch_id = (SELECT id FROM branches WHERE code = v_branch.code);
    
    SELECT COUNT(*) INTO v_sales_count 
    FROM sales WHERE branch_id = (SELECT id FROM branches WHERE code = v_branch.code);
    
    SELECT COUNT(*) INTO v_returns_count 
    FROM returns WHERE branch_id = (SELECT id FROM branches WHERE code = v_branch.code);
    
    RAISE NOTICE '  % - %', v_branch.code, v_branch.name;
    RAISE NOTICE '    Inventario: % productos', v_inventory_count;
    RAISE NOTICE '    Ventas: %', v_sales_count;
    RAISE NOTICE '    Devoluciones: %', v_returns_count;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'CONFIGURACIÓN COMPLETADA EXITOSAMENTE';
  RAISE NOTICE '========================================';
END $$;
