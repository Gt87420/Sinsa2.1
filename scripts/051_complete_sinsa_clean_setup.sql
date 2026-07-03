-- Script completo para limpiar y configurar SINSA desde cero
-- Elimina todos los datos antiguos y crea solo datos relevantes para ferretería/construcción

-- ============================================
-- PASO 1: LIMPIAR TODOS LOS DATOS EXISTENTES
-- ============================================

DO $$ 
BEGIN
  RAISE NOTICE 'Limpiando datos existentes...';
END $$;

-- Limpiar en orden correcto respetando foreign keys
TRUNCATE audit_logs CASCADE;
TRUNCATE sale_items CASCADE;
TRUNCATE returns CASCADE;
TRUNCATE sales CASCADE;
TRUNCATE inventory CASCADE;
TRUNCATE products CASCADE;
TRUNCATE incidents CASCADE;

-- ============================================
-- PASO 2: RECREAR ENUM CON CATEGORÍAS DE SINSA
-- ============================================

DO $$ 
BEGIN
  RAISE NOTICE 'Recreando categorías de productos para SINSA...';
END $$;

-- Eliminar y recrear el enum con categorías de ferretería/construcción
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

-- Recrear la columna category en products
ALTER TABLE products 
  ADD COLUMN IF NOT EXISTS category product_category;

-- ============================================
-- PASO 3: INSERTAR PRODUCTOS DE FERRETERÍA
-- ============================================

DO $$ 
BEGIN
  RAISE NOTICE 'Insertando productos de ferretería y construcción...';
END $$;

INSERT INTO products (name, description, price, category, barcode, sku) VALUES
-- Cemento y Concreto
('Cemento Portland 50kg', 'Cemento gris para construcción general', 285.00, 'Cemento y Concreto', '7501234567890', 'CEM-PORT-50'),
('Cemento Blanco 25kg', 'Cemento blanco para acabados', 320.00, 'Cemento y Concreto', '7501234567891', 'CEM-BLANC-25'),
('Bloque de Concreto 15x20x40', 'Bloque estándar para construcción', 18.50, 'Cemento y Concreto', '7501234567892', 'BLQ-1520-40'),
('Arena de Río m³', 'Arena lavada para construcción', 450.00, 'Cemento y Concreto', '7501234567893', 'ARE-RIO-M3'),

-- Hierro y Acero
('Varilla Corrugada 3/8" 6m', 'Varilla de acero corrugada', 95.00, 'Hierro y Acero', '7501234567894', 'VAR-38-6M'),
('Varilla Corrugada 1/2" 6m', 'Varilla de acero corrugada', 165.00, 'Hierro y Acero', '7501234567895', 'VAR-12-6M'),
('Alambre de Amarre kg', 'Alambre galvanizado para construcción', 28.00, 'Hierro y Acero', '7501234567896', 'ALA-AMA-KG'),
('Malla Electrosoldada 6x6', 'Malla de acero para losas', 185.00, 'Hierro y Acero', '7501234567897', 'MAL-ELE-66'),

-- Madera y Derivados
('Regla de Pino 2x4x8', 'Madera de pino tratada', 125.00, 'Madera y Derivados', '7501234567898', 'REG-PIN-248'),
('Plywood 4x8 15mm', 'Triplay para construcción', 485.00, 'Madera y Derivados', '7501234567899', 'PLY-48-15'),
('MDF 4x8 18mm', 'Tablero de fibra de densidad media', 395.00, 'Madera y Derivados', '7501234567900', 'MDF-48-18'),

-- Pintura y Acabados
('Pintura Látex Blanco 5gal', 'Pintura látex para interiores', 1250.00, 'Pintura y Acabados', '7501234567901', 'PIN-LAT-5G'),
('Pintura Esmalte Blanco 1gal', 'Esmalte sintético brillante', 385.00, 'Pintura y Acabados', '7501234567902', 'PIN-ESM-1G'),
('Thinner 1gal', 'Solvente para pintura', 165.00, 'Pintura y Acabados', '7501234567903', 'THI-1GAL'),
('Brocha 3 pulgadas', 'Brocha para pintura', 45.00, 'Pintura y Acabados', '7501234567904', 'BRO-3PUL'),
('Rodillo 9 pulgadas', 'Rodillo para pintura con mango', 85.00, 'Pintura y Acabados', '7501234567905', 'ROD-9PUL'),

-- Herramientas Manuales
('Martillo Carpintero 16oz', 'Martillo con mango de madera', 125.00, 'Herramientas Manuales', '7501234567906', 'MAR-CAR-16'),
('Destornillador Plano 6"', 'Destornillador punta plana', 35.00, 'Herramientas Manuales', '7501234567907', 'DES-PLA-6'),
('Destornillador Phillips 6"', 'Destornillador punta cruz', 35.00, 'Herramientas Manuales', '7501234567908', 'DES-PHI-6'),
('Alicate Universal 8"', 'Alicate multiuso', 95.00, 'Herramientas Manuales', '7501234567909', 'ALI-UNI-8'),
('Llave Inglesa 12"', 'Llave ajustable', 145.00, 'Herramientas Manuales', '7501234567910', 'LLA-ING-12'),
('Serrucho 20"', 'Serrucho para madera', 165.00, 'Herramientas Manuales', '7501234567911', 'SER-MAD-20'),
('Nivel de Burbuja 24"', 'Nivel de aluminio', 185.00, 'Herramientas Manuales', '7501234567912', 'NIV-BUR-24'),
('Cinta Métrica 5m', 'Flexómetro metálico', 65.00, 'Herramientas Manuales', '7501234567913', 'CIN-MET-5M'),

-- Herramientas Eléctricas
('Taladro Eléctrico 1/2"', 'Taladro percutor 600W', 1850.00, 'Herramientas Eléctricas', '7501234567914', 'TAL-ELE-12'),
('Esmeril Angular 4.5"', 'Amoladora 750W', 1250.00, 'Herramientas Eléctricas', '7501234567915', 'ESM-ANG-45'),
('Sierra Circular 7.25"', 'Sierra circular 1400W', 2150.00, 'Herramientas Eléctricas', '7501234567916', 'SIE-CIR-72'),

-- Plomería
('Tubo PVC 1/2" 6m', 'Tubo PVC presión', 85.00, 'Plomería', '7501234567917', 'TUB-PVC-12'),
('Tubo PVC 3/4" 6m', 'Tubo PVC presión', 125.00, 'Plomería', '7501234567918', 'TUB-PVC-34'),
('Codo PVC 1/2"', 'Codo 90 grados', 8.50, 'Plomería', '7501234567919', 'COD-PVC-12'),
('Tee PVC 1/2"', 'Tee de PVC', 12.00, 'Plomería', '7501234567920', 'TEE-PVC-12'),
('Llave de Chorro 1/2"', 'Grifo cromado', 185.00, 'Plomería', '7501234567921', 'LLA-CHO-12'),
('Inodoro Completo', 'Inodoro de porcelana con tanque', 1850.00, 'Plomería', '7501234567922', 'INO-COM-BL'),

-- Electricidad
('Cable THHN 12 AWG', 'Cable eléctrico por metro', 18.50, 'Electricidad', '7501234567923', 'CAB-THH-12'),
('Cable THHN 14 AWG', 'Cable eléctrico por metro', 12.50, 'Electricidad', '7501234567924', 'CAB-THH-14'),
('Interruptor Simple', 'Interruptor de luz', 25.00, 'Electricidad', '7501234567925', 'INT-SIM-BL'),
('Tomacorriente Doble', 'Tomacorriente polarizado', 35.00, 'Electricidad', '7501234567926', 'TOM-DOB-BL'),
('Breaker 20A', 'Interruptor termomagnético', 125.00, 'Electricidad', '7501234567927', 'BRE-20A'),
('Foco LED 9W', 'Bombilla LED luz blanca', 45.00, 'Electricidad', '7501234567928', 'FOC-LED-9W'),

-- Ferretería General
('Tornillo Galvanizado 3"', 'Tornillo para madera (caja 100)', 85.00, 'Ferretería General', '7501234567929', 'TOR-GAL-3'),
('Clavo 3" kg', 'Clavos de acero', 32.00, 'Ferretería General', '7501234567930', 'CLA-3-KG'),
('Candado 40mm', 'Candado de seguridad', 125.00, 'Ferretería General', '7501234567931', 'CAN-40MM'),
('Bisagra 3"', 'Bisagra de acero (par)', 45.00, 'Ferretería General', '7501234567932', 'BIS-3PUL'),
('Cerradura Pomo', 'Cerradura para puerta', 385.00, 'Ferretería General', '7501234567933', 'CER-POM-CR'),

-- Construcción
('Pala Cuadrada', 'Pala de acero con mango', 285.00, 'Construcción', '7501234567934', 'PAL-CUA-AC'),
('Pico', 'Pico de acero con mango', 325.00, 'Construcción', '7501234567935', 'PIC-ACE-MG'),
('Carretilla', 'Carretilla metálica', 1250.00, 'Construcción', '7501234567936', 'CAR-MET-60'),
('Balde Albañil 5gal', 'Cubeta plástica', 65.00, 'Construcción', '7501234567937', 'BAL-ALB-5G'),

-- Decoración
('Cerámica Piso 45x45', 'Cerámica para piso (m²)', 285.00, 'Decoración', '7501234567938', 'CER-PIS-45'),
('Cerámica Pared 30x45', 'Cerámica para pared (m²)', 325.00, 'Decoración', '7501234567939', 'CER-PAR-30'),
('Pegamento Cerámica 25kg', 'Adhesivo para cerámica', 185.00, 'Decoración', '7501234567940', 'PEG-CER-25');

-- ============================================
-- PASO 4: POBLAR INVENTARIO PARA TODAS LAS SUCURSALES
-- ============================================

DO $$ 
DECLARE
  branch_rec RECORD;
  product_rec RECORD;
  random_qty INTEGER;
BEGIN
  RAISE NOTICE 'Poblando inventario para todas las sucursales...';
  
  -- Para cada sucursal
  FOR branch_rec IN SELECT id, name FROM branches ORDER BY name LOOP
    RAISE NOTICE 'Agregando inventario a sucursal: %', branch_rec.name;
    
    -- Para cada producto
    FOR product_rec IN SELECT id FROM products LOOP
      -- Generar cantidad aleatoria entre 20 y 200
      random_qty := 20 + floor(random() * 180)::INTEGER;
      
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock)
      VALUES (
        product_rec.id,
        branch_rec.id,
        random_qty,
        10,
        200
      );
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Inventario poblado exitosamente';
END $$;

-- ============================================
-- PASO 5: CREAR VENTAS CON USUARIOS EXISTENTES
-- ============================================

DO $$ 
DECLARE
  branch_rec RECORD;
  user_rec RECORD;
  product_rec RECORD;
  sale_id UUID;
  sale_total DECIMAL(10,2);
  item_count INTEGER;
  i INTEGER;
  random_product_id UUID;
  random_quantity INTEGER;
  random_price DECIMAL(10,2);
  item_total DECIMAL(10,2);
  payment_methods payment_method[] := ARRAY['Efectivo'::payment_method, 'Tarjeta'::payment_method, 'Transferencia'::payment_method];
  random_payment payment_method;
BEGIN
  RAISE NOTICE 'Creando ventas para todas las sucursales...';
  
  -- Para cada sucursal
  FOR branch_rec IN SELECT id, name FROM branches ORDER BY name LOOP
    RAISE NOTICE 'Creando ventas para sucursal: %', branch_rec.name;
    
    -- Buscar un usuario (cajero o admin) de esta sucursal
    SELECT id INTO user_rec FROM profiles 
    WHERE branch_id = branch_rec.id 
    AND role IN ('cajero', 'administrador')
    LIMIT 1;
    
    -- Si no hay usuario en esta sucursal, usar cualquier usuario
    IF user_rec IS NULL THEN
      SELECT id INTO user_rec FROM profiles 
      WHERE role IN ('cajero', 'administrador')
      LIMIT 1;
    END IF;
    
    -- Si hay usuario disponible, crear ventas
    IF user_rec IS NOT NULL THEN
      -- Crear 20 ventas por sucursal
      FOR i IN 1..20 LOOP
        sale_total := 0;
        random_payment := payment_methods[1 + floor(random() * 3)::INTEGER];
        
        -- Crear la venta
        INSERT INTO sales (branch_id, cashier_id, total, payment_method, status)
        VALUES (
          branch_rec.id,
          user_rec,
          0, -- Se actualizará después
          random_payment,
          'completado'
        )
        RETURNING id INTO sale_id;
        
        -- Agregar entre 1 y 5 items a la venta
        item_count := 1 + floor(random() * 5)::INTEGER;
        
        FOR j IN 1..item_count LOOP
          -- Seleccionar producto aleatorio
          SELECT id, price INTO random_product_id, random_price
          FROM products
          ORDER BY random()
          LIMIT 1;
          
          random_quantity := 1 + floor(random() * 5)::INTEGER;
          item_total := random_price * random_quantity;
          sale_total := sale_total + item_total;
          
          -- Insertar item de venta
          INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
          VALUES (sale_id, random_product_id, random_quantity, random_price, item_total);
          
          -- Reducir inventario
          UPDATE inventory
          SET quantity = GREATEST(0, quantity - random_quantity)
          WHERE product_id = random_product_id AND branch_id = branch_rec.id;
        END LOOP;
        
        -- Actualizar total de la venta
        UPDATE sales SET total = sale_total WHERE id = sale_id;
        
        -- Registrar en auditoría
        INSERT INTO audit_logs (user_id, action, module, details, branch_id)
        VALUES (
          user_rec,
          'create',
          'sales',
          jsonb_build_object(
            'sale_id', sale_id,
            'total', sale_total,
            'payment_method', random_payment,
            'items_count', item_count
          ),
          branch_rec.id
        );
      END LOOP;
    ELSE
      RAISE NOTICE 'No hay usuarios disponibles para crear ventas en %', branch_rec.name;
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Ventas creadas exitosamente';
END $$;

-- ============================================
-- PASO 6: CREAR DEVOLUCIONES
-- ============================================

DO $$ 
DECLARE
  sale_rec RECORD;
  sale_item_rec RECORD;
  return_total DECIMAL(10,2);
  refund_methods payment_method[] := ARRAY['Efectivo'::payment_method, 'Tarjeta'::payment_method];
  random_refund payment_method;
BEGIN
  RAISE NOTICE 'Creando devoluciones...';
  
  -- Crear 3 devoluciones por sucursal (15 total)
  FOR sale_rec IN 
    SELECT s.id, s.branch_id, s.cashier_id, s.total
    FROM sales s
    ORDER BY random()
    LIMIT 15
  LOOP
    return_total := 0;
    random_refund := refund_methods[1 + floor(random() * 2)::INTEGER];
    
    -- Seleccionar un item de esta venta para devolver
    SELECT si.product_id, si.quantity, si.unit_price, si.subtotal
    INTO sale_item_rec
    FROM sale_items si
    WHERE si.sale_id = sale_rec.id
    ORDER BY random()
    LIMIT 1;
    
    IF FOUND THEN
      return_total := sale_item_rec.subtotal;
      
      -- Crear la devolución
      INSERT INTO returns (
        sale_id,
        product_id,
        quantity,
        reason,
        refund_amount,
        refund_method,
        branch_id
      )
      VALUES (
        sale_rec.id,
        sale_item_rec.product_id,
        sale_item_rec.quantity,
        'Producto defectuoso',
        return_total,
        random_refund,
        sale_rec.branch_id
      );
      
      -- Devolver al inventario
      UPDATE inventory
      SET quantity = quantity + sale_item_rec.quantity
      WHERE product_id = sale_item_rec.product_id 
      AND branch_id = sale_rec.branch_id;
      
      -- Actualizar estado de venta
      UPDATE sales SET status = 'devuelto' WHERE id = sale_rec.id;
      
      -- Registrar en auditoría
      INSERT INTO audit_logs (user_id, action, module, details, branch_id)
      VALUES (
        sale_rec.cashier_id,
        'create',
        'returns',
        jsonb_build_object(
          'sale_id', sale_rec.id,
          'product_id', sale_item_rec.product_id,
          'quantity', sale_item_rec.quantity,
          'refund_amount', return_total,
          'refund_method', random_refund
        ),
        sale_rec.branch_id
      );
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Devoluciones creadas exitosamente';
END $$;

-- ============================================
-- RESUMEN FINAL
-- ============================================

DO $$ 
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'CONFIGURACIÓN COMPLETADA EXITOSAMENTE';
  RAISE NOTICE '========================================';
END $$;

-- Mostrar resumen por sucursal
SELECT 
  b.name as sucursal,
  b.code as codigo,
  COUNT(DISTINCT p.id) as empleados,
  COUNT(DISTINCT i.product_id) as productos_inventario,
  COALESCE(SUM(i.quantity), 0) as cantidad_total_inventario,
  COUNT(DISTINCT s.id) as ventas_realizadas,
  COALESCE(SUM(s.total), 0) as total_ventas,
  COUNT(DISTINCT r.id) as devoluciones
FROM branches b
LEFT JOIN profiles p ON p.branch_id = b.id
LEFT JOIN inventory i ON i.branch_id = b.id
LEFT JOIN sales s ON s.branch_id = b.id
LEFT JOIN returns r ON r.branch_id = b.id
GROUP BY b.id, b.name, b.code
ORDER BY b.name;

-- Mostrar total de productos por categoría
SELECT 
  category,
  COUNT(*) as total_productos
FROM products
GROUP BY category
ORDER BY category;
