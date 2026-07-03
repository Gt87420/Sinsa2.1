-- ============================================
-- SCRIPT COMPLETO PARA SISTEMA DE GESTIÓN SINSA
-- ============================================
-- Este script configura TODO el sistema desde cero
-- Limpia datos antiguos y crea estructura completa para ferretería

BEGIN;

-- ============================================
-- PASO 1: LIMPIAR DATOS ANTIGUOS
-- ============================================

-- Eliminar datos en orden correcto (respetando foreign keys)
DELETE FROM public.audit_logs;
DELETE FROM public.return_items;
DELETE FROM public.returns;
DELETE FROM public.sale_items;
DELETE FROM public.sales;
DELETE FROM public.inventory;
DELETE FROM public.products;
DELETE FROM public.branch_request_items;
DELETE FROM public.branch_requests;
DELETE FROM public.incidents;

-- ============================================
-- PASO 2: ACTUALIZAR ENUM DE CATEGORÍAS PARA SINSA
-- ============================================

-- Eliminar el enum viejo y crear uno nuevo con categorías de ferretería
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
  'Acabados',
  'Seguridad',
  'Otros'
);

-- Recrear la columna category en products con el nuevo enum
ALTER TABLE public.products DROP COLUMN IF EXISTS category;
ALTER TABLE public.products ADD COLUMN category product_category NOT NULL DEFAULT 'Otros';

-- ============================================
-- PASO 3: CONFIGURAR SUCURSALES SINSA
-- ============================================

-- Limpiar sucursales antiguas
DELETE FROM public.profiles WHERE branch_id NOT IN (
  SELECT id FROM public.branches WHERE code IN ('MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001')
);
DELETE FROM public.branches WHERE code NOT IN ('MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001');

-- Insertar o actualizar las 5 sucursales correctas
INSERT INTO public.branches (code, name, address, phone, is_headquarters, subdomain)
VALUES 
  ('MGA-001', 'Casa Matriz Managua', 'Km 5.5 Carretera Norte, Managua', '2255-5555', true, 'managua'),
  ('JIN-001', 'Sucursal Jinotepe', 'Del Parque Central 2c al Sur, Jinotepe', '2532-2222', false, 'jinotepe'),
  ('MSY-001', 'Sucursal Masaya', 'Frente al Mercado Municipal, Masaya', '2522-3333', false, 'masaya'),
  ('MTG-001', 'Sucursal Matagalpa', 'Costado Norte Catedral, Matagalpa', '2772-4444', false, 'matagalpa'),
  ('LEO-001', 'Sucursal León', 'De la Catedral 1c al Oeste, León', '2311-6666', false, 'leon')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  is_headquarters = EXCLUDED.is_headquarters,
  subdomain = EXCLUDED.subdomain;

-- ============================================
-- PASO 4: INSERTAR PRODUCTOS DE FERRETERÍA
-- ============================================

INSERT INTO public.products (sku, name, description, category, price, cost) VALUES
-- Cemento y Concreto
('CEM-001', 'Cemento Gris 50kg', 'Cemento Portland tipo I', 'Cemento y Concreto', 285.00, 220.00),
('CEM-002', 'Cemento Blanco 50kg', 'Cemento blanco para acabados', 'Cemento y Concreto', 450.00, 350.00),
('CEM-003', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 650.00, 500.00),
('CEM-004', 'Piedrín m³', 'Piedrín 3/4 para concreto', 'Cemento y Concreto', 750.00, 600.00),

-- Hierro y Acero
('HIE-001', 'Varilla 3/8" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 95.00, 75.00),
('HIE-002', 'Varilla 1/2" x 6m', 'Varilla corrugada grado 40', 'Hierro y Acero', 165.00, 130.00),
('HIE-003', 'Alambre de Amarre kg', 'Alambre galvanizado calibre 18', 'Hierro y Acero', 35.00, 25.00),
('HIE-004', 'Malla Electrosoldada 6x2.4m', 'Malla 6x6-10/10', 'Hierro y Acero', 850.00, 680.00),

-- Madera
('MAD-001', 'Regla 2x4x8', 'Madera de pino tratada', 'Madera', 185.00, 145.00),
('MAD-002', 'Regla 2x6x8', 'Madera de pino tratada', 'Madera', 275.00, 215.00),
('MAD-003', 'Plywood 4x8 1/2"', 'Triplay para construcción', 'Madera', 650.00, 520.00),
('MAD-004', 'Tabla 1x12x8', 'Tabla de pino cepillada', 'Madera', 195.00, 155.00),

-- Pintura
('PIN-001', 'Pintura Látex Blanco Galón', 'Pintura interior/exterior', 'Pintura', 385.00, 295.00),
('PIN-002', 'Pintura Aceite Blanco Galón', 'Esmalte brillante', 'Pintura', 485.00, 375.00),
('PIN-003', 'Thinner Galón', 'Solvente para pintura', 'Pintura', 165.00, 125.00),
('PIN-004', 'Brocha 3"', 'Brocha cerda natural', 'Pintura', 85.00, 60.00),

-- Herramientas Manuales
('HER-001', 'Martillo Carpintero 16oz', 'Mango fibra de vidrio', 'Herramientas Manuales', 185.00, 135.00),
('HER-002', 'Destornillador Plano 1/4"', 'Mango ergonómico', 'Herramientas Manuales', 65.00, 45.00),
('HER-003', 'Alicate Universal 8"', 'Acero forjado', 'Herramientas Manuales', 145.00, 105.00),
('HER-004', 'Llave Inglesa 12"', 'Cromada', 'Herramientas Manuales', 195.00, 145.00),

-- Herramientas Eléctricas
('HEL-001', 'Taladro 1/2" 600W', 'Taladro percutor', 'Herramientas Eléctricas', 1850.00, 1400.00),
('HEL-002', 'Esmeril Angular 4.5"', '850W con disco', 'Herramientas Eléctricas', 1250.00, 950.00),
('HEL-003', 'Sierra Circular 7.25"', '1400W con guía', 'Herramientas Eléctricas', 2150.00, 1650.00),
('HEL-004', 'Pulidora Orbital', '300W con lijas', 'Herramientas Eléctricas', 950.00, 720.00),

-- Plomería
('PLO-001', 'Tubo PVC 1/2" x 6m', 'Presión 250 PSI', 'Plomería', 95.00, 70.00),
('PLO-002', 'Tubo PVC 3/4" x 6m', 'Presión 250 PSI', 'Plomería', 135.00, 100.00),
('PLO-003', 'Codo PVC 1/2" 90°', 'Presión 250 PSI', 'Plomería', 12.00, 8.00),
('PLO-004', 'Llave de Chorro 1/2"', 'Cromada con aireador', 'Plomería', 285.00, 215.00),

-- Electricidad
('ELE-001', 'Cable THHN #12 AWG', 'Cable sólido por metro', 'Electricidad', 18.00, 13.00),
('ELE-002', 'Cable THHN #14 AWG', 'Cable sólido por metro', 'Electricidad', 12.00, 9.00),
('ELE-003', 'Tomacorriente Doble', 'Polarizado 15A', 'Electricidad', 45.00, 32.00),
('ELE-004', 'Interruptor Simple', 'Blanco 15A', 'Electricidad', 35.00, 25.00),

-- Acabados
('ACA-001', 'Cerámica Piso 45x45cm', 'Antideslizante por m²', 'Acabados', 385.00, 295.00),
('ACA-002', 'Cerámica Pared 30x45cm', 'Brillante por m²', 'Acabados', 295.00, 225.00),
('ACA-003', 'Pegamento Cerámica 25kg', 'Para piso y pared', 'Acabados', 285.00, 215.00),
('ACA-004', 'Fragua Gris 5kg', 'Para juntas de cerámica', 'Acabados', 95.00, 70.00),

-- Seguridad
('SEG-001', 'Casco Protección', 'Ajustable color amarillo', 'Seguridad', 125.00, 90.00),
('SEG-002', 'Guantes Carnaza', 'Reforzados par', 'Seguridad', 85.00, 60.00),
('SEG-003', 'Lentes Protección', 'Transparentes anti-rayas', 'Seguridad', 65.00, 45.00),
('SEG-004', 'Mascarilla N95', 'Respirador desechable', 'Seguridad', 45.00, 30.00),

-- Otros
('OTR-001', 'Candado 40mm', 'Arco de acero', 'Otros', 125.00, 90.00),
('OTR-002', 'Cinta Métrica 5m', 'Carcasa ABS', 'Otros', 95.00, 70.00),
('OTR-003', 'Nivel Torpedo 9"', 'Aluminio 3 burbujas', 'Otros', 145.00, 105.00),
('OTR-004', 'Carretilla 5 pies³', 'Llanta neumática', 'Otros', 1250.00, 950.00)
ON CONFLICT (sku) DO NOTHING;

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
  FOR v_branch IN SELECT id, code, is_headquarters FROM public.branches LOOP
    -- Para cada producto
    FOR v_product IN SELECT id FROM public.products LOOP
      -- Casa Matriz tiene más stock
      IF v_branch.is_headquarters THEN
        v_quantity := 80 + floor(random() * 120)::INTEGER; -- 80-200 unidades
      ELSE
        v_quantity := 30 + floor(random() * 70)::INTEGER; -- 30-100 unidades
      END IF;
      
      -- Insertar inventario
      INSERT INTO public.inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        v_product.id,
        v_branch.id,
        v_quantity,
        20,
        200,
        NOW() - (random() * 30 || ' days')::INTERVAL
      )
      ON CONFLICT (product_id, branch_id) DO UPDATE SET
        quantity = EXCLUDED.quantity,
        last_restock_date = EXCLUDED.last_restock_date;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Inventario generado para todas las sucursales';
END $$;

-- ============================================
-- PASO 6: GENERAR VENTAS PARA TODAS LAS SUCURSALES
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_user_id UUID;
  v_sale_id UUID;
  v_product RECORD;
  v_quantity INTEGER;
  v_unit_price NUMERIC;
  v_subtotal NUMERIC;
  v_sale_subtotal NUMERIC;
  v_sale_tax NUMERIC;
  v_sale_total NUMERIC;
  v_payment_methods payment_method[] := ARRAY['Efectivo', 'Tarjeta', 'Transferencia']::payment_method[];
  v_sale_counter INTEGER;
BEGIN
  -- Para cada sucursal generar 20 ventas
  FOR v_branch IN SELECT id, code FROM public.branches LOOP
    
    -- Obtener un usuario de esta sucursal (o cualquiera si no hay)
    SELECT p.id INTO v_user_id 
    FROM public.profiles p 
    WHERE p.branch_id = v_branch.id 
    LIMIT 1;
    
    -- Si no hay usuario en esta sucursal, usar cualquier usuario
    IF v_user_id IS NULL THEN
      SELECT p.id INTO v_user_id FROM public.profiles p LIMIT 1;
    END IF;
    
    -- Si aún no hay usuarios, saltar esta sucursal
    IF v_user_id IS NULL THEN
      RAISE NOTICE 'No hay usuarios disponibles para sucursal %', v_branch.code;
      CONTINUE;
    END IF;
    
    -- Generar 20 ventas para esta sucursal
    FOR v_sale_counter IN 1..20 LOOP
      v_sale_subtotal := 0;
      
      -- Crear la venta
      INSERT INTO public.sales (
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
        v_branch.code || '-' || LPAD(v_sale_counter::TEXT, 6, '0'),
        v_branch.id,
        v_user_id,
        'Cliente ' || v_sale_counter,
        0, -- Se actualizará después
        0,
        0,
        0,
        v_payment_methods[1 + floor(random() * 3)::INTEGER],
        NOW() - (random() * 60 || ' days')::INTERVAL,
        'completado'
      ) RETURNING id INTO v_sale_id;
      
      -- Agregar 2-5 productos a la venta
      FOR v_product IN 
        SELECT id, price 
        FROM public.products 
        ORDER BY random() 
        LIMIT (2 + floor(random() * 4)::INTEGER)
      LOOP
        v_quantity := 1 + floor(random() * 5)::INTEGER;
        v_unit_price := v_product.price;
        v_subtotal := v_quantity * v_unit_price;
        v_sale_subtotal := v_sale_subtotal + v_subtotal;
        
        -- Insertar item de venta
        INSERT INTO public.sale_items (sale_id, product_id, quantity, unit_price, subtotal)
        VALUES (v_sale_id, v_product.id, v_quantity, v_unit_price, v_subtotal);
      END LOOP;
      
      -- Actualizar totales de la venta
      v_sale_tax := v_sale_subtotal * 0.15;
      v_sale_total := v_sale_subtotal + v_sale_tax;
      
      UPDATE public.sales 
      SET subtotal = v_sale_subtotal,
          tax = v_sale_tax,
          total = v_sale_total
      WHERE id = v_sale_id;
      
    END LOOP;
    
    RAISE NOTICE 'Generadas 20 ventas para sucursal %', v_branch.code;
  END LOOP;
END $$;

-- ============================================
-- PASO 7: GENERAR DEVOLUCIONES
-- ============================================

DO $$
DECLARE
  v_branch RECORD;
  v_sale RECORD;
  v_user_id UUID;
  v_return_id UUID;
  v_item RECORD;
  v_return_counter INTEGER := 1;
BEGIN
  -- Para cada sucursal generar 3 devoluciones
  FOR v_branch IN SELECT id, code FROM public.branches LOOP
    
    -- Obtener un usuario de esta sucursal
    SELECT p.id INTO v_user_id 
    FROM public.profiles p 
    WHERE p.branch_id = v_branch.id 
    LIMIT 1;
    
    IF v_user_id IS NULL THEN
      SELECT p.id INTO v_user_id FROM public.profiles p LIMIT 1;
    END IF;
    
    IF v_user_id IS NULL THEN
      CONTINUE;
    END IF;
    
    -- Seleccionar 3 ventas aleatorias de esta sucursal
    FOR v_sale IN 
      SELECT id, invoice_number, total, payment_method, customer_name
      FROM public.sales 
      WHERE branch_id = v_branch.id 
      ORDER BY random() 
      LIMIT 3
    LOOP
      -- Crear devolución
      INSERT INTO public.returns (
        return_number,
        sale_id,
        branch_id,
        processed_by,
        customer_name,
        reason,
        refund_amount,
        refund_method,
        return_date
      ) VALUES (
        'DEV-' || v_branch.code || '-' || LPAD(v_return_counter::TEXT, 4, '0'),
        v_sale.id,
        v_branch.id,
        v_user_id,
        v_sale.customer_name,
        'Producto defectuoso',
        v_sale.total,
        v_sale.payment_method,
        NOW() - (random() * 30 || ' days')::INTERVAL
      ) RETURNING id INTO v_return_id;
      
      -- Copiar items de la venta a la devolución
      FOR v_item IN 
        SELECT product_id, quantity, unit_price, subtotal 
        FROM public.sale_items 
        WHERE sale_id = v_sale.id
      LOOP
        INSERT INTO public.return_items (return_id, product_id, quantity, unit_price, subtotal)
        VALUES (v_return_id, v_item.product_id, v_item.quantity, v_item.unit_price, v_item.subtotal);
      END LOOP;
      
      v_return_counter := v_return_counter + 1;
    END LOOP;
    
    RAISE NOTICE 'Generadas 3 devoluciones para sucursal %', v_branch.code;
  END LOOP;
END $$;

-- ============================================
-- PASO 8: GENERAR REGISTROS DE AUDITORÍA
-- ============================================

DO $$
DECLARE
  v_sale RECORD;
  v_return RECORD;
  v_branch_name TEXT;
  v_user_name TEXT;
BEGIN
  -- Registrar todas las ventas en auditoría
  FOR v_sale IN 
    SELECT s.id, s.invoice_number, s.total, s.branch_id, s.cashier_id, s.sale_date
    FROM public.sales s
  LOOP
    SELECT name INTO v_branch_name FROM public.branches WHERE id = v_sale.branch_id;
    SELECT full_name INTO v_user_name FROM public.profiles WHERE id = v_sale.cashier_id;
    
    INSERT INTO public.audit_logs (
      user_id,
      user_name,
      user_role,
      branch_id,
      branch_name,
      module,
      action_type,
      entity_type,
      entity_id,
      entity_name,
      description,
      created_at
    ) VALUES (
      v_sale.cashier_id,
      v_user_name,
      'Cajero',
      v_sale.branch_id,
      v_branch_name,
      'Ventas',
      'create',
      'sale',
      v_sale.id,
      v_sale.invoice_number,
      'Venta registrada por $' || v_sale.total || ' en sucursal ' || v_branch_name,
      v_sale.sale_date
    );
  END LOOP;
  
  -- Registrar todas las devoluciones en auditoría
  FOR v_return IN 
    SELECT r.id, r.return_number, r.refund_amount, r.branch_id, r.processed_by, r.return_date
    FROM public.returns r
  LOOP
    SELECT name INTO v_branch_name FROM public.branches WHERE id = v_return.branch_id;
    SELECT full_name INTO v_user_name FROM public.profiles WHERE id = v_return.processed_by;
    
    INSERT INTO public.audit_logs (
      user_id,
      user_name,
      user_role,
      branch_id,
      branch_name,
      module,
      action_type,
      entity_type,
      entity_id,
      entity_name,
      description,
      created_at
    ) VALUES (
      v_return.processed_by,
      v_user_name,
      'Cajero',
      v_return.branch_id,
      v_branch_name,
      'Devoluciones',
      'create',
      'return',
      v_return.id,
      v_return.return_number,
      'Devolución procesada por $' || v_return.refund_amount || ' en sucursal ' || v_branch_name,
      v_return.return_date
    );
  END LOOP;
  
  RAISE NOTICE 'Registros de auditoría generados';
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
  SELECT COUNT(*) INTO v_product_count FROM public.products;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'SISTEMA SINSA CONFIGURADO EXITOSAMENTE';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total de productos: %', v_product_count;
  RAISE NOTICE '';
  RAISE NOTICE 'Resumen por sucursal:';
  
  FOR v_branch IN SELECT id, code, name FROM public.branches ORDER BY is_headquarters DESC, code LOOP
    SELECT COUNT(*) INTO v_inventory_count FROM public.inventory WHERE branch_id = v_branch.id;
    SELECT COUNT(*) INTO v_sales_count FROM public.sales WHERE branch_id = v_branch.id;
    SELECT COUNT(*) INTO v_returns_count FROM public.returns WHERE branch_id = v_branch.id;
    
    RAISE NOTICE '  % (%): % productos, % ventas, % devoluciones', 
      v_branch.name, v_branch.code, v_inventory_count, v_sales_count, v_returns_count;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE 'Sistema listo para usar!';
END $$;

COMMIT;
