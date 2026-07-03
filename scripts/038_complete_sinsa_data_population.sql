-- Script completo para poblar todos los datos de SINSA Nicaragua
-- Este script actualiza Metrocentro a Matagalpa y puebla todos los datos

-- ============================================
-- PARTE 1: ACTUALIZAR METROCENTRO A MATAGALPA
-- ============================================

UPDATE branches 
SET name = 'SINSA Matagalpa',
    address = 'Frente al Parque Morazán, Matagalpa',
    phone = '2772-5555',
    subdomain = 'matagalpa',
    updated_at = NOW()
WHERE code = 'SINSA-MC';

-- ============================================
-- PARTE 2: VERIFICAR SUCURSALES
-- ============================================

DO $$
DECLARE
    branch_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO branch_count FROM branches;
    RAISE NOTICE '=== SUCURSALES SINSA ===';
    RAISE NOTICE 'Total de sucursales: %', branch_count;
END $$;

SELECT code, name, is_headquarters FROM branches ORDER BY is_headquarters DESC, name;

-- ============================================
-- PARTE 3: LIMPIAR DATOS EXISTENTES
-- ============================================

DELETE FROM sale_items;
DELETE FROM return_items;
DELETE FROM branch_request_items;
DELETE FROM sales;
DELETE FROM returns;
DELETE FROM branch_requests;
DELETE FROM inventory;
DELETE FROM products;

-- ============================================
-- PARTE 4: ACTUALIZAR ENUM DE CATEGORÍAS
-- ============================================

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
    'Otros'
);

-- Agregar la columna category de vuelta
ALTER TABLE products ADD COLUMN IF NOT EXISTS category product_category NOT NULL DEFAULT 'Otros';

-- ============================================
-- PARTE 5: POBLAR PRODUCTOS DE SINSA
-- ============================================

INSERT INTO products (id, sku, name, description, category, cost, price, created_at, updated_at) VALUES
-- Cemento y Concreto
(gen_random_uuid(), 'CEM-001', 'Cemento Portland Tipo I 50kg', 'Cemento de uso general para construcción', 'Cemento y Concreto', 180.00, 220.00, NOW(), NOW()),
(gen_random_uuid(), 'CEM-002', 'Cemento Gris 42.5kg', 'Cemento gris para obras generales', 'Cemento y Concreto', 165.00, 200.00, NOW(), NOW()),
(gen_random_uuid(), 'CEM-003', 'Cemento Blanco 25kg', 'Cemento blanco para acabados', 'Cemento y Concreto', 280.00, 340.00, NOW(), NOW()),
(gen_random_uuid(), 'CON-001', 'Arena de Río m³', 'Arena lavada para construcción', 'Cemento y Concreto', 450.00, 550.00, NOW(), NOW()),
(gen_random_uuid(), 'CON-002', 'Piedrín 3/4" m³', 'Piedrín para concreto', 'Cemento y Concreto', 520.00, 630.00, NOW(), NOW()),

-- Hierro y Acero
(gen_random_uuid(), 'HIE-001', 'Varilla Corrugada 3/8" x 6m', 'Varilla de acero corrugada', 'Hierro y Acero', 85.00, 110.00, NOW(), NOW()),
(gen_random_uuid(), 'HIE-002', 'Varilla Corrugada 1/2" x 6m', 'Varilla de acero corrugada', 'Hierro y Acero', 145.00, 180.00, NOW(), NOW()),
(gen_random_uuid(), 'HIE-003', 'Varilla Lisa 1/4" x 6m', 'Varilla lisa para estribos', 'Hierro y Acero', 45.00, 60.00, NOW(), NOW()),
(gen_random_uuid(), 'HIE-004', 'Alambre de Amarre kg', 'Alambre galvanizado calibre 18', 'Hierro y Acero', 28.00, 38.00, NOW(), NOW()),
(gen_random_uuid(), 'HIE-005', 'Malla Electrosoldada 6x6', 'Malla para losas y pisos', 'Hierro y Acero', 320.00, 400.00, NOW(), NOW()),

-- Madera y Derivados
(gen_random_uuid(), 'MAD-001', 'Regla de Pino 2x4x8', 'Regla de pino tratado', 'Madera y Derivados', 95.00, 125.00, NOW(), NOW()),
(gen_random_uuid(), 'MAD-002', 'Regla de Pino 2x6x8', 'Regla de pino tratado', 'Madera y Derivados', 145.00, 185.00, NOW(), NOW()),
(gen_random_uuid(), 'MAD-003', 'Plywood 4x8 15mm', 'Plywood para construcción', 'Madera y Derivados', 580.00, 720.00, NOW(), NOW()),
(gen_random_uuid(), 'MAD-004', 'OSB 4x8 11mm', 'Tablero OSB para techos', 'Madera y Derivados', 420.00, 520.00, NOW(), NOW()),
(gen_random_uuid(), 'MAD-005', 'MDF 4x8 18mm', 'Tablero MDF para muebles', 'Madera y Derivados', 650.00, 800.00, NOW(), NOW()),

-- Pintura y Acabados
(gen_random_uuid(), 'PIN-001', 'Pintura Látex Blanco Galón', 'Pintura látex interior/exterior', 'Pintura y Acabados', 280.00, 350.00, NOW(), NOW()),
(gen_random_uuid(), 'PIN-002', 'Pintura Aceite Blanco Galón', 'Pintura de aceite para madera', 'Pintura y Acabados', 320.00, 400.00, NOW(), NOW()),
(gen_random_uuid(), 'PIN-003', 'Sellador Acrílico Galón', 'Sellador para paredes', 'Pintura y Acabados', 180.00, 230.00, NOW(), NOW()),
(gen_random_uuid(), 'PIN-004', 'Thinner Galón', 'Diluyente para pintura', 'Pintura y Acabados', 95.00, 125.00, NOW(), NOW()),
(gen_random_uuid(), 'PIN-005', 'Brocha 3 pulgadas', 'Brocha profesional', 'Pintura y Acabados', 45.00, 65.00, NOW(), NOW()),
(gen_random_uuid(), 'PIN-006', 'Rodillo 9 pulgadas', 'Rodillo con mango', 'Pintura y Acabados', 85.00, 115.00, NOW(), NOW()),

-- Herramientas Manuales
(gen_random_uuid(), 'HER-001', 'Martillo Uña 16oz', 'Martillo con mango de fibra', 'Herramientas Manuales', 120.00, 165.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-002', 'Destornillador Plano 6"', 'Destornillador punta plana', 'Herramientas Manuales', 35.00, 50.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-003', 'Destornillador Phillips 6"', 'Destornillador punta cruz', 'Herramientas Manuales', 35.00, 50.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-004', 'Alicate Universal 8"', 'Alicate multiuso', 'Herramientas Manuales', 95.00, 130.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-005', 'Llave Inglesa 12"', 'Llave ajustable', 'Herramientas Manuales', 145.00, 190.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-006', 'Serrucho 20"', 'Serrucho para madera', 'Herramientas Manuales', 180.00, 240.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-007', 'Cinta Métrica 5m', 'Flexómetro profesional', 'Herramientas Manuales', 65.00, 90.00, NOW(), NOW()),
(gen_random_uuid(), 'HER-008', 'Nivel de Burbuja 24"', 'Nivel de aluminio', 'Herramientas Manuales', 220.00, 290.00, NOW(), NOW()),

-- Herramientas Eléctricas
(gen_random_uuid(), 'HEL-001', 'Taladro Percutor 1/2"', 'Taladro 650W con percusión', 'Herramientas Eléctricas', 1850.00, 2400.00, NOW(), NOW()),
(gen_random_uuid(), 'HEL-002', 'Esmeril Angular 4.5"', 'Esmeril 850W', 'Herramientas Eléctricas', 1450.00, 1900.00, NOW(), NOW()),
(gen_random_uuid(), 'HEL-003', 'Sierra Circular 7.25"', 'Sierra circular 1400W', 'Herramientas Eléctricas', 2200.00, 2850.00, NOW(), NOW()),
(gen_random_uuid(), 'HEL-004', 'Rotomartillo SDS 800W', 'Rotomartillo para concreto', 'Herramientas Eléctricas', 3200.00, 4100.00, NOW(), NOW()),

-- Plomería
(gen_random_uuid(), 'PLO-001', 'Tubo PVC 1/2" x 6m', 'Tubo PVC presión 250PSI', 'Plomería', 85.00, 115.00, NOW(), NOW()),
(gen_random_uuid(), 'PLO-002', 'Tubo PVC 3/4" x 6m', 'Tubo PVC presión 250PSI', 'Plomería', 125.00, 165.00, NOW(), NOW()),
(gen_random_uuid(), 'PLO-003', 'Codo PVC 1/2" 90°', 'Codo PVC presión', 'Plomería', 8.00, 12.00, NOW(), NOW()),
(gen_random_uuid(), 'PLO-004', 'Tee PVC 1/2"', 'Tee PVC presión', 'Plomería', 12.00, 18.00, NOW(), NOW()),
(gen_random_uuid(), 'PLO-005', 'Llave de Chorro 1/2"', 'Llave cromada para lavamanos', 'Plomería', 180.00, 250.00, NOW(), NOW()),
(gen_random_uuid(), 'PLO-006', 'Inodoro Completo', 'Inodoro de una pieza', 'Plomería', 2800.00, 3600.00, NOW(), NOW()),

-- Electricidad
(gen_random_uuid(), 'ELE-001', 'Cable THHN #12 AWG', 'Cable eléctrico por metro', 'Electricidad', 18.00, 25.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-002', 'Cable THHN #14 AWG', 'Cable eléctrico por metro', 'Electricidad', 12.00, 18.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-003', 'Breaker 20A 1Polo', 'Interruptor termomagnético', 'Electricidad', 85.00, 120.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-004', 'Breaker 30A 2Polos', 'Interruptor termomagnético', 'Electricidad', 165.00, 220.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-005', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Electricidad', 25.00, 38.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-006', 'Interruptor Simple', 'Interruptor de luz', 'Electricidad', 18.00, 28.00, NOW(), NOW()),
(gen_random_uuid(), 'ELE-007', 'Caja Eléctrica Cuadrada', 'Caja metálica 4x4', 'Electricidad', 22.00, 32.00, NOW(), NOW()),

-- Ferretería General
(gen_random_uuid(), 'FER-001', 'Clavos 2" kg', 'Clavos de acero', 'Ferretería General', 28.00, 40.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-002', 'Clavos 3" kg', 'Clavos de acero', 'Ferretería General', 28.00, 40.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-003', 'Tornillos Madera 2" caja', 'Caja x100 unidades', 'Ferretería General', 65.00, 90.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-004', 'Tornillos Drywall caja', 'Caja x100 unidades', 'Ferretería General', 55.00, 75.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-005', 'Candado 40mm', 'Candado de seguridad', 'Ferretería General', 95.00, 135.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-006', 'Cerradura Pomo', 'Cerradura para puerta', 'Ferretería General', 280.00, 380.00, NOW(), NOW()),
(gen_random_uuid(), 'FER-007', 'Bisagra 3" par', 'Bisagras de acero', 'Ferretería General', 35.00, 50.00, NOW(), NOW());

-- ============================================
-- PARTE 6: POBLAR INVENTARIO
-- ============================================

DO $$
DECLARE
    v_branch RECORD;
    v_product RECORD;
    v_quantity INTEGER;
BEGIN
    -- Usar los códigos correctos de sucursales que existen en la base de datos
    FOR v_branch IN SELECT id, code, name FROM branches ORDER BY is_headquarters DESC LOOP
        RAISE NOTICE 'Poblando inventario para: % (%)', v_branch.name, v_branch.code;
        
        FOR v_product IN SELECT id, sku FROM products LOOP
            -- Cantidad varía según si es Casa Matriz o sucursal
            IF v_branch.code = 'SINSA-CM' THEN
                v_quantity := FLOOR(RANDOM() * 200 + 100)::INTEGER; -- Casa Matriz: 100-300
            ELSE
                v_quantity := FLOOR(RANDOM() * 80 + 30)::INTEGER; -- Sucursales: 30-110
            END IF;
            
            INSERT INTO inventory (id, product_id, branch_id, quantity, min_stock, max_stock, last_restock_date, created_at, updated_at)
            VALUES (
                gen_random_uuid(), 
                v_product.id, 
                v_branch.id, 
                v_quantity,
                20, -- min_stock
                200, -- max_stock
                NOW() - (RANDOM() * INTERVAL '10 days'),
                NOW(), 
                NOW()
            );
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Inventario poblado exitosamente';
END $$;

-- ============================================
-- PARTE 7: GENERAR VENTAS
-- ============================================

DO $$
DECLARE
    v_branch RECORD;
    v_product RECORD;
    v_sale_id UUID;
    v_cashier_id UUID;
    v_sale_date TIMESTAMP;
    v_subtotal NUMERIC;
    v_quantity INTEGER;
    i INTEGER;
BEGIN
    FOR v_branch IN SELECT id, code FROM branches LOOP
        -- Obtener un cajero de la sucursal
        SELECT id INTO v_cashier_id FROM profiles 
        WHERE branch_id = v_branch.id AND role = 'Cajero' 
        LIMIT 1;
        
        -- Si no hay cajero, usar el primer usuario de la sucursal
        IF v_cashier_id IS NULL THEN
            SELECT id INTO v_cashier_id FROM profiles 
            WHERE branch_id = v_branch.id 
            LIMIT 1;
        END IF;
        
        -- Si aún no hay usuario, saltar esta sucursal
        IF v_cashier_id IS NULL THEN
            RAISE NOTICE 'No hay usuarios para la sucursal %, saltando ventas', v_branch.code;
            CONTINUE;
        END IF;

        -- Generar 25 ventas por sucursal
        FOR i IN 1..25 LOOP
            v_sale_id := gen_random_uuid();
            v_sale_date := NOW() - (RANDOM() * INTERVAL '30 days');
            v_subtotal := 0;

            INSERT INTO sales (id, invoice_number, branch_id, cashier_id, customer_name, customer_id, 
                             sale_date, subtotal, tax, discount, total, payment_method, status, created_at)
            VALUES (v_sale_id, 
                    v_branch.code || '-' || LPAD(i::TEXT, 6, '0'),
                    v_branch.id,
                    v_cashier_id,
                    'Cliente ' || i,
                    'C' || LPAD(i::TEXT, 6, '0'),
                    v_sale_date,
                    0, 0, 0, 0,
                    (ARRAY['Efectivo', 'Tarjeta', 'Transferencia'])[FLOOR(RANDOM() * 3 + 1)],
                    'completado',
                    v_sale_date);

            -- Agregar 2-5 productos a la venta
            FOR v_product IN 
                SELECT p.id, p.price 
                FROM products p 
                ORDER BY RANDOM() 
                LIMIT FLOOR(RANDOM() * 4 + 2)::INTEGER
            LOOP
                v_quantity := FLOOR(RANDOM() * 5 + 1)::INTEGER;
                
                INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price, subtotal, created_at)
                VALUES (gen_random_uuid(), v_sale_id, v_product.id, v_quantity, v_product.price, 
                        v_quantity * v_product.price, v_sale_date);
                
                v_subtotal := v_subtotal + (v_quantity * v_product.price);
            END LOOP;

            -- Actualizar totales
            UPDATE sales 
            SET subtotal = v_subtotal,
                tax = v_subtotal * 0.15,
                total = v_subtotal * 1.15
            WHERE id = v_sale_id;
        END LOOP;
        
        RAISE NOTICE 'Generadas 25 ventas para %', v_branch.code;
    END LOOP;
END $$;

-- ============================================
-- PARTE 8: GENERAR DEVOLUCIONES
-- ============================================

DO $$
DECLARE
    v_sale RECORD;
    v_return_id UUID;
    v_sale_item RECORD;
    v_refund_amount NUMERIC;
    i INTEGER := 0;
BEGIN
    FOR v_sale IN 
        SELECT s.*, b.code as branch_code
        FROM sales s
        JOIN branches b ON s.branch_id = b.id
        WHERE RANDOM() < 0.1
        LIMIT 15
    LOOP
        v_return_id := gen_random_uuid();
        v_refund_amount := 0;
        i := i + 1;

        INSERT INTO returns (id, return_number, sale_id, branch_id, processed_by, customer_name,
                           reason, return_date, refund_amount, refund_method, created_at)
        VALUES (v_return_id,
                'DEV-' || v_sale.branch_code || '-' || LPAD(i::TEXT, 6, '0'),
                v_sale.id,
                v_sale.branch_id,
                v_sale.cashier_id,
                v_sale.customer_name,
                (ARRAY['Producto defectuoso', 'No cumple expectativas', 'Compra incorrecta'])[FLOOR(RANDOM() * 3 + 1)],
                v_sale.sale_date + INTERVAL '2 days',
                0,
                v_sale.payment_method,
                v_sale.sale_date + INTERVAL '2 days');

        FOR v_sale_item IN 
            SELECT * FROM sale_items WHERE sale_id = v_sale.id AND RANDOM() < 0.5
        LOOP
            INSERT INTO return_items (id, return_id, product_id, quantity, unit_price, subtotal, created_at)
            VALUES (gen_random_uuid(), v_return_id, v_sale_item.product_id, 
                    v_sale_item.quantity, v_sale_item.unit_price, v_sale_item.subtotal,
                    v_sale.sale_date + INTERVAL '2 days');
            
            v_refund_amount := v_refund_amount + v_sale_item.subtotal;
        END LOOP;

        UPDATE returns SET refund_amount = v_refund_amount WHERE id = v_return_id;
        UPDATE sales SET status = 'devuelto' WHERE id = v_sale.id;
    END LOOP;
    
    RAISE NOTICE 'Generadas % devoluciones', i;
END $$;

-- ============================================
-- PARTE 9: GENERAR SOLICITUDES ENTRE SUCURSALES
-- ============================================

DO $$
DECLARE
    v_request_id UUID;
    v_requesting_branch UUID;
    v_supplying_branch UUID;
    v_supervisor_id UUID;
    v_product RECORD;
    v_request_date TIMESTAMP;
    v_branches UUID[];
    i INTEGER;
BEGIN
    -- Obtener un supervisor o administrador
    SELECT id INTO v_supervisor_id FROM profiles 
    WHERE role IN ('Supervisor', 'Administrador') 
    LIMIT 1;
    
    IF v_supervisor_id IS NULL THEN
        RAISE NOTICE 'No hay supervisores/administradores, saltando solicitudes';
        RETURN;
    END IF;

    -- Obtener array de IDs de sucursales
    SELECT ARRAY_AGG(id) INTO v_branches FROM branches;

    -- Crear 10 solicitudes
    FOR i IN 1..10 LOOP
        v_request_id := gen_random_uuid();
        v_request_date := NOW() - (RANDOM() * INTERVAL '15 days');
        
        -- Seleccionar sucursales diferentes
        v_requesting_branch := v_branches[FLOOR(RANDOM() * ARRAY_LENGTH(v_branches, 1) + 1)];
        v_supplying_branch := v_branches[FLOOR(RANDOM() * ARRAY_LENGTH(v_branches, 1) + 1)];
        
        -- Asegurar que sean diferentes
        WHILE v_requesting_branch = v_supplying_branch LOOP
            v_supplying_branch := v_branches[FLOOR(RANDOM() * ARRAY_LENGTH(v_branches, 1) + 1)];
        END LOOP;

        INSERT INTO branch_requests (id, request_number, requesting_branch_id, supplying_branch_id,
                                    requested_by, requested_date, status, notes, created_at, updated_at)
        VALUES (v_request_id,
                'SOL-' || TO_CHAR(v_request_date, 'YYYYMMDD') || '-' || LPAD(i::TEXT, 4, '0'),
                v_requesting_branch,
                v_supplying_branch,
                v_supervisor_id,
                v_request_date,
                (ARRAY['Pendiente', 'Aprobada', 'En Tránsito', 'Completada'])[FLOOR(RANDOM() * 4 + 1)],
                'Solicitud de productos para reabastecimiento',
                v_request_date,
                v_request_date);

        -- Agregar productos
        FOR v_product IN 
            SELECT id FROM products ORDER BY RANDOM() LIMIT FLOOR(RANDOM() * 3 + 2)::INTEGER
        LOOP
            INSERT INTO branch_request_items (id, request_id, product_id, quantity_requested, quantity_approved, created_at)
            VALUES (gen_random_uuid(), v_request_id, v_product.id, 
                    FLOOR(RANDOM() * 20 + 5)::INTEGER,
                    FLOOR(RANDOM() * 20 + 5)::INTEGER,
                    v_request_date);
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Generadas 10 solicitudes entre sucursales';
END $$;

-- ============================================
-- RESUMEN FINAL
-- ============================================

DO $$
DECLARE
    product_count INTEGER;
    inventory_count INTEGER;
    sales_count INTEGER;
    returns_count INTEGER;
    requests_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO product_count FROM products;
    SELECT COUNT(*) INTO inventory_count FROM inventory;
    SELECT COUNT(*) INTO sales_count FROM sales;
    SELECT COUNT(*) INTO returns_count FROM returns;
    SELECT COUNT(*) INTO requests_count FROM branch_requests;
    
    RAISE NOTICE '';
    RAISE NOTICE '=== SISTEMA SINSA POBLADO EXITOSAMENTE ===';
    RAISE NOTICE 'Productos: %', product_count;
    RAISE NOTICE 'Registros de inventario: %', inventory_count;
    RAISE NOTICE 'Ventas: %', sales_count;
    RAISE NOTICE 'Devoluciones: %', returns_count;
    RAISE NOTICE 'Solicitudes entre sucursales: %', requests_count;
    RAISE NOTICE '';
END $$;

-- Mostrar resumen por categoría
SELECT 
    category as "Categoría", 
    COUNT(*) as "Cantidad",
    TO_CHAR(SUM(price), 'C999,999.99') as "Valor Total"
FROM products 
GROUP BY category 
ORDER BY category;

-- Mostrar sucursales actualizadas
SELECT 
    code as "Código",
    name as "Nombre",
    CASE WHEN is_headquarters THEN 'Casa Matriz' ELSE 'Sucursal' END as "Tipo"
FROM branches 
ORDER BY is_headquarters DESC, name;
