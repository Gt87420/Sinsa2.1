-- Script para poblar datos en todas las sucursales de SINSA
-- Este script usa EXACTAMENTE los valores correctos de enums y constraints

DO $$
DECLARE
  v_managua_id UUID;
  v_jinotepe_id UUID;
  v_masaya_id UUID;
  v_matagalpa_id UUID;
  v_leon_id UUID;
  v_branch_ids UUID[];
  v_branch_names TEXT[];
  v_branch_codes TEXT[];
  v_product_id UUID;
  v_sale_id UUID;
  v_return_id UUID;
  v_cashier_id UUID;
  v_admin_id UUID;
  v_invoice_num TEXT;
  v_return_num TEXT;
  i INTEGER;
  j INTEGER;
  v_random_branch UUID;
  v_random_branch_name TEXT;
  v_random_branch_code TEXT;
  v_product_ids UUID[];
  v_product_names TEXT[];
  v_product_prices DECIMAL[];
BEGIN
  RAISE NOTICE 'Iniciando población de datos para todas las sucursales...';

  -- Obtener IDs de las sucursales
  SELECT id INTO v_managua_id FROM branches WHERE code = 'MGA-001';
  SELECT id INTO v_jinotepe_id FROM branches WHERE code = 'JIN-001';
  SELECT id INTO v_masaya_id FROM branches WHERE code = 'MSY-001';
  SELECT id INTO v_matagalpa_id FROM branches WHERE code = 'MTG-001';
  SELECT id INTO v_leon_id FROM branches WHERE code = 'LEO-001';

  v_branch_ids := ARRAY[v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id];
  v_branch_names := ARRAY['Casa Matriz Managua', 'Sucursal Jinotepe', 'Sucursal Masaya', 'Sucursal Matagalpa', 'Sucursal León'];
  v_branch_codes := ARRAY['MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001'];

  RAISE NOTICE 'Sucursales encontradas: %', array_length(v_branch_ids, 1);

  -- ============================================
  -- 1. POBLAR PRODUCTOS (si no existen)
  -- ============================================
  RAISE NOTICE 'Verificando productos...';
  
  IF NOT EXISTS (SELECT 1 FROM products LIMIT 1) THEN
    RAISE NOTICE 'Insertando productos de ferretería y construcción...';
    
    -- Categoría: Alimentos (usaremos para materiales básicos)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-001', 'Cemento Gris 50kg', 'Cemento Portland tipo I', 'Alimentos', 8.50, 6.00),
    ('SINSA-002', 'Arena de Río m³', 'Arena lavada para construcción', 'Alimentos', 25.00, 18.00),
    ('SINSA-003', 'Piedrín m³', 'Piedrín triturado 3/4"', 'Alimentos', 30.00, 22.00),
    ('SINSA-004', 'Bloque 6" Liviano', 'Bloque de concreto liviano', 'Alimentos', 0.85, 0.60),
    ('SINSA-005', 'Bloque 4" Liviano', 'Bloque de concreto liviano', 'Alimentos', 0.65, 0.45);

    -- Categoría: Bebidas (usaremos para herramientas)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-006', 'Martillo Carpintero', 'Martillo con mango de madera', 'Bebidas', 12.50, 8.00),
    ('SINSA-007', 'Pala Cuadrada', 'Pala para construcción', 'Bebidas', 15.00, 10.00),
    ('SINSA-008', 'Pico Punta/Pala', 'Pico doble uso', 'Bebidas', 18.00, 12.00),
    ('SINSA-009', 'Carretilla Metálica', 'Carretilla para construcción', 'Bebidas', 45.00, 32.00),
    ('SINSA-010', 'Nivel de Burbuja 24"', 'Nivel profesional', 'Bebidas', 22.00, 15.00);

    -- Categoría: Limpieza (usaremos para pinturas)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-011', 'Pintura Látex Blanco Galón', 'Pintura para interiores', 'Limpieza', 28.00, 20.00),
    ('SINSA-012', 'Pintura Aceite Blanco Galón', 'Pintura para exteriores', 'Limpieza', 32.00, 23.00),
    ('SINSA-013', 'Brocha 3"', 'Brocha para pintura', 'Limpieza', 4.50, 3.00),
    ('SINSA-014', 'Rodillo 9" con Bandeja', 'Kit de rodillo', 'Limpieza', 8.50, 6.00),
    ('SINSA-015', 'Thinner Galón', 'Solvente para pintura', 'Limpieza', 12.00, 8.50);

    -- Categoría: Cuidado Personal (usaremos para eléctricos)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-016', 'Cable THHN #12 AWG', 'Cable eléctrico por metro', 'Cuidado Personal', 1.20, 0.85),
    ('SINSA-017', 'Cable THHN #14 AWG', 'Cable eléctrico por metro', 'Cuidado Personal', 0.95, 0.65),
    ('SINSA-018', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Cuidado Personal', 2.50, 1.75),
    ('SINSA-019', 'Interruptor Simple', 'Interruptor 110V', 'Cuidado Personal', 1.80, 1.25),
    ('SINSA-020', 'Caja Eléctrica Cuadrada', 'Caja para tomacorriente', 'Cuidado Personal', 0.75, 0.50);

    -- Categoría: Hogar (usaremos para plomería)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-021', 'Tubo PVC 1/2" x 6m', 'Tubo para agua potable', 'Hogar', 4.50, 3.20),
    ('SINSA-022', 'Tubo PVC 3/4" x 6m', 'Tubo para agua potable', 'Hogar', 6.50, 4.50),
    ('SINSA-023', 'Codo PVC 1/2" 90°', 'Codo para tubería', 'Hogar', 0.35, 0.25),
    ('SINSA-024', 'Tee PVC 1/2"', 'Tee para tubería', 'Hogar', 0.45, 0.30),
    ('SINSA-025', 'Llave de Paso 1/2"', 'Válvula de paso', 'Hogar', 3.50, 2.50);

    -- Categoría: Otros (productos varios)
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-026', 'Clavos 2" Libra', 'Clavos para madera', 'Otros', 1.50, 1.00),
    ('SINSA-027', 'Clavos 3" Libra', 'Clavos para construcción', 'Otros', 1.75, 1.20),
    ('SINSA-028', 'Tornillos 2" x100', 'Tornillos para madera', 'Otros', 3.50, 2.50),
    ('SINSA-029', 'Alambre de Amarre Libra', 'Alambre galvanizado', 'Otros', 1.25, 0.85),
    ('SINSA-030', 'Candado 40mm', 'Candado de seguridad', 'Otros', 5.50, 3.80),
    ('SINSA-031', 'Machete 18"', 'Machete con funda', 'Otros', 12.00, 8.50),
    ('SINSA-032', 'Lima Plana 10"', 'Lima para metal', 'Otros', 6.50, 4.50),
    ('SINSA-033', 'Sierra Arco con Segueta', 'Sierra para metal', 'Otros', 8.50, 6.00),
    ('SINSA-034', 'Cinta Métrica 5m', 'Flexómetro profesional', 'Otros', 7.50, 5.25),
    ('SINSA-035', 'Escuadra Metálica 12"', 'Escuadra de carpintero', 'Otros', 9.50, 6.75);

    RAISE NOTICE 'Productos insertados exitosamente';
  ELSE
    RAISE NOTICE 'Productos ya existen, omitiendo inserción';
  END IF;

  -- Obtener todos los productos para usar en ventas
  SELECT array_agg(id), array_agg(name), array_agg(price)
  INTO v_product_ids, v_product_names, v_product_prices
  FROM products;

  RAISE NOTICE 'Total de productos disponibles: %', array_length(v_product_ids, 1);

  -- ============================================
  -- 2. POBLAR INVENTARIO PARA CADA SUCURSAL
  -- ============================================
  RAISE NOTICE 'Poblando inventario para todas las sucursales...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    RAISE NOTICE 'Procesando inventario para: %', v_branch_names[i];
    
    FOR j IN 1..array_length(v_product_ids, 1) LOOP
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        v_product_ids[j],
        v_branch_ids[i],
        50 + floor(random() * 150)::INTEGER, -- Cantidad entre 50 y 200
        20,
        200,
        NOW() - (floor(random() * 30) || ' days')::INTERVAL
      )
      ON CONFLICT (product_id, branch_id) DO UPDATE
      SET quantity = EXCLUDED.quantity,
          last_restock_date = EXCLUDED.last_restock_date;
    END LOOP;
    
    RAISE NOTICE 'Inventario completado para: %', v_branch_names[i];
  END LOOP;

  -- ============================================
  -- 3. CREAR USUARIOS DE EJEMPLO (si no existen)
  -- ============================================
  RAISE NOTICE 'Verificando usuarios de ejemplo...';

  -- Crear un admin y un cajero para cada sucursal si no existen
  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    -- Verificar si ya existe un admin para esta sucursal
    IF NOT EXISTS (
      SELECT 1 FROM profiles 
      WHERE branch_id = v_branch_ids[i] 
      AND role = 'Administrador'
      LIMIT 1
    ) THEN
      -- Crear admin
      INSERT INTO profiles (id, email, full_name, role, branch_id, is_active)
      VALUES (
        gen_random_uuid(),
        'admin.' || lower(v_branch_codes[i]) || '@sinsa.com.ni',
        'Administrador ' || v_branch_names[i],
        'Administrador',
        v_branch_ids[i],
        true
      );
      RAISE NOTICE 'Admin creado para: %', v_branch_names[i];
    END IF;

    -- Verificar si ya existe un cajero para esta sucursal
    IF NOT EXISTS (
      SELECT 1 FROM profiles 
      WHERE branch_id = v_branch_ids[i] 
      AND role = 'Cajero'
      LIMIT 1
    ) THEN
      -- Crear cajero
      INSERT INTO profiles (id, email, full_name, role, branch_id, is_active)
      VALUES (
        gen_random_uuid(),
        'cajero.' || lower(v_branch_codes[i]) || '@sinsa.com.ni',
        'Cajero ' || v_branch_names[i],
        'Cajero',
        v_branch_ids[i],
        true
      );
      RAISE NOTICE 'Cajero creado para: %', v_branch_names[i];
    END IF;
  END LOOP;

  -- ============================================
  -- 4. GENERAR VENTAS PARA CADA SUCURSAL
  -- ============================================
  RAISE NOTICE 'Generando ventas para todas las sucursales...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    -- Obtener un cajero de esta sucursal
    SELECT id INTO v_cashier_id
    FROM profiles
    WHERE branch_id = v_branch_ids[i] AND role = 'Cajero'
    LIMIT 1;

    IF v_cashier_id IS NULL THEN
      RAISE NOTICE 'No se encontró cajero para %, omitiendo ventas', v_branch_names[i];
      CONTINUE;
    END IF;

    RAISE NOTICE 'Generando 20 ventas para: % (Cajero: %)', v_branch_names[i], v_cashier_id;

    -- Generar 20 ventas por sucursal
    FOR j IN 1..20 LOOP
      v_invoice_num := v_branch_codes[i] || '-' || to_char(NOW(), 'YYYYMMDD') || '-' || LPAD(j::TEXT, 4, '0');
      
      -- Insertar venta con status correcto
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
        status,
        sale_date
      ) VALUES (
        v_invoice_num,
        v_branch_ids[i],
        v_cashier_id,
        'Cliente ' || j,
        100.00,
        15.00,
        0.00,
        115.00,
        (ARRAY['Efectivo', 'Tarjeta', 'Transferencia']::payment_method[])[1 + floor(random() * 3)::INTEGER],
        'completado', -- Usando valor correcto del check constraint
        NOW() - (floor(random() * 30) || ' days')::INTERVAL
      )
      RETURNING id INTO v_sale_id;

      -- Insertar 2-4 items por venta
      FOR k IN 1..(2 + floor(random() * 3)::INTEGER) LOOP
        DECLARE
          v_random_product_idx INTEGER;
          v_qty INTEGER;
          v_unit_price DECIMAL;
          v_subtotal DECIMAL;
        BEGIN
          v_random_product_idx := 1 + floor(random() * array_length(v_product_ids, 1))::INTEGER;
          v_qty := 1 + floor(random() * 5)::INTEGER;
          v_unit_price := v_product_prices[v_random_product_idx];
          v_subtotal := v_qty * v_unit_price;

          INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
          VALUES (v_sale_id, v_product_ids[v_random_product_idx], v_qty, v_unit_price, v_subtotal);
        END;
      END LOOP;

      -- Actualizar totales reales de la venta
      UPDATE sales
      SET subtotal = (SELECT SUM(subtotal) FROM sale_items WHERE sale_id = v_sale_id),
          tax = (SELECT SUM(subtotal) * 0.15 FROM sale_items WHERE sale_id = v_sale_id),
          total = (SELECT SUM(subtotal) * 1.15 FROM sale_items WHERE sale_id = v_sale_id)
      WHERE id = v_sale_id;

      -- Registrar en audit_logs
      INSERT INTO audit_logs (
        user_id,
        branch_id,
        action,
        module,
        details,
        ip_address
      ) VALUES (
        v_cashier_id,
        v_branch_ids[i],
        'create',
        'sales',
        jsonb_build_object(
          'invoice_number', v_invoice_num,
          'total', (SELECT total FROM sales WHERE id = v_sale_id),
          'payment_method', (SELECT payment_method FROM sales WHERE id = v_sale_id),
          'branch_name', v_branch_names[i],
          'branch_code', v_branch_codes[i]
        ),
        '192.168.1.' || (1 + floor(random() * 254)::INTEGER)
      );
    END LOOP;

    RAISE NOTICE 'Ventas completadas para: %', v_branch_names[i];
  END LOOP;

  -- ============================================
  -- 5. GENERAR DEVOLUCIONES
  -- ============================================
  RAISE NOTICE 'Generando devoluciones...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    -- Obtener un cajero de esta sucursal
    SELECT id INTO v_cashier_id
    FROM profiles
    WHERE branch_id = v_branch_ids[i] AND role = 'Cajero'
    LIMIT 1;

    IF v_cashier_id IS NULL THEN
      CONTINUE;
    END IF;

    -- Generar 3 devoluciones por sucursal
    FOR j IN 1..3 LOOP
      -- Obtener una venta aleatoria de esta sucursal
      SELECT id INTO v_sale_id
      FROM sales
      WHERE branch_id = v_branch_ids[i]
      ORDER BY random()
      LIMIT 1;

      IF v_sale_id IS NOT NULL THEN
        v_return_num := 'DEV-' || v_branch_codes[i] || '-' || to_char(NOW(), 'YYYYMMDD') || '-' || LPAD(j::TEXT, 4, '0');

        INSERT INTO returns (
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
          v_return_num,
          v_sale_id,
          v_branch_ids[i],
          v_cashier_id,
          'Cliente Devolución ' || j,
          'Producto defectuoso',
          50.00,
          'Efectivo'::payment_method, -- Cast explícito a payment_method
          NOW() - (floor(random() * 15) || ' days')::INTERVAL
        )
        RETURNING id INTO v_return_id;

        -- Insertar items de devolución
        INSERT INTO return_items (return_id, product_id, quantity, unit_price, subtotal)
        SELECT 
          v_return_id,
          product_id,
          1,
          unit_price,
          unit_price
        FROM sale_items
        WHERE sale_id = v_sale_id
        LIMIT 1;

        -- Registrar en audit_logs
        INSERT INTO audit_logs (
          user_id,
          branch_id,
          action,
          module,
          details,
          ip_address
        ) VALUES (
          v_cashier_id,
          v_branch_ids[i],
          'create',
          'returns',
          jsonb_build_object(
            'return_number', v_return_num,
            'refund_amount', 50.00,
            'reason', 'Producto defectuoso',
            'branch_name', v_branch_names[i],
            'branch_code', v_branch_codes[i]
          ),
          '192.168.1.' || (1 + floor(random() * 254)::INTEGER)
        );
      END IF;
    END LOOP;

    RAISE NOTICE 'Devoluciones completadas para: %', v_branch_names[i];
  END LOOP;

  -- ============================================
  -- RESUMEN FINAL
  -- ============================================
  RAISE NOTICE '========================================';
  RAISE NOTICE 'POBLACIÓN DE DATOS COMPLETADA';
  RAISE NOTICE '========================================';
  
  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    RAISE NOTICE 'Sucursal: % (%)', v_branch_names[i], v_branch_codes[i];
    RAISE NOTICE '  - Productos en inventario: %', (SELECT COUNT(*) FROM inventory WHERE branch_id = v_branch_ids[i]);
    RAISE NOTICE '  - Ventas registradas: %', (SELECT COUNT(*) FROM sales WHERE branch_id = v_branch_ids[i]);
    RAISE NOTICE '  - Devoluciones: %', (SELECT COUNT(*) FROM returns WHERE branch_id = v_branch_ids[i]);
    RAISE NOTICE '  - Empleados: %', (SELECT COUNT(*) FROM profiles WHERE branch_id = v_branch_ids[i]);
  END LOOP;

  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total de registros de auditoría: %', (SELECT COUNT(*) FROM audit_logs);
  RAISE NOTICE '========================================';

END $$;
