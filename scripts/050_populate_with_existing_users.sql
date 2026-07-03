-- Script para poblar datos usando SOLO usuarios existentes
-- NO intenta crear nuevos usuarios, solo usa los que ya existen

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
  v_sale_id UUID;
  v_return_id UUID;
  v_cashier_id UUID;
  v_invoice_num TEXT;
  v_return_num TEXT;
  i INTEGER;
  j INTEGER;
  v_product_ids UUID[];
  v_product_names TEXT[];
  v_product_prices DECIMAL[];
  v_existing_users_count INTEGER;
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

  -- Verificar cuántos usuarios existen
  SELECT COUNT(*) INTO v_existing_users_count FROM profiles;
  RAISE NOTICE 'Usuarios existentes en el sistema: %', v_existing_users_count;

  IF v_existing_users_count = 0 THEN
    RAISE EXCEPTION 'No hay usuarios en el sistema. Por favor, crea usuarios primero desde la interfaz de Supabase Auth.';
  END IF;

  -- ============================================
  -- 1. POBLAR PRODUCTOS (si no existen)
  -- ============================================
  RAISE NOTICE 'Verificando productos...';
  
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku LIKE 'SINSA-%' LIMIT 1) THEN
    RAISE NOTICE 'Insertando productos de ferretería y construcción...';
    
    INSERT INTO products (sku, name, description, category, price, cost) VALUES
    ('SINSA-001', 'Cemento Gris 50kg', 'Cemento Portland tipo I', 'Alimentos', 8.50, 6.00),
    ('SINSA-002', 'Arena de Río m³', 'Arena lavada para construcción', 'Alimentos', 25.00, 18.00),
    ('SINSA-003', 'Piedrín m³', 'Piedrín triturado 3/4"', 'Alimentos', 30.00, 22.00),
    ('SINSA-004', 'Bloque 6" Liviano', 'Bloque de concreto liviano', 'Alimentos', 0.85, 0.60),
    ('SINSA-005', 'Bloque 4" Liviano', 'Bloque de concreto liviano', 'Alimentos', 0.65, 0.45),
    ('SINSA-006', 'Martillo Carpintero', 'Martillo con mango de madera', 'Bebidas', 12.50, 8.00),
    ('SINSA-007', 'Pala Cuadrada', 'Pala para construcción', 'Bebidas', 15.00, 10.00),
    ('SINSA-008', 'Pico Punta/Pala', 'Pico doble uso', 'Bebidas', 18.00, 12.00),
    ('SINSA-009', 'Carretilla Metálica', 'Carretilla para construcción', 'Bebidas', 45.00, 32.00),
    ('SINSA-010', 'Nivel de Burbuja 24"', 'Nivel profesional', 'Bebidas', 22.00, 15.00),
    ('SINSA-011', 'Pintura Látex Blanco Galón', 'Pintura para interiores', 'Limpieza', 28.00, 20.00),
    ('SINSA-012', 'Pintura Aceite Blanco Galón', 'Pintura para exteriores', 'Limpieza', 32.00, 23.00),
    ('SINSA-013', 'Brocha 3"', 'Brocha para pintura', 'Limpieza', 4.50, 3.00),
    ('SINSA-014', 'Rodillo 9" con Bandeja', 'Kit de rodillo', 'Limpieza', 8.50, 6.00),
    ('SINSA-015', 'Thinner Galón', 'Solvente para pintura', 'Limpieza', 12.00, 8.50),
    ('SINSA-016', 'Cable THHN #12 AWG', 'Cable eléctrico por metro', 'Cuidado Personal', 1.20, 0.85),
    ('SINSA-017', 'Cable THHN #14 AWG', 'Cable eléctrico por metro', 'Cuidado Personal', 0.95, 0.65),
    ('SINSA-018', 'Tomacorriente Doble', 'Tomacorriente 110V', 'Cuidado Personal', 2.50, 1.75),
    ('SINSA-019', 'Interruptor Simple', 'Interruptor 110V', 'Cuidado Personal', 1.80, 1.25),
    ('SINSA-020', 'Caja Eléctrica Cuadrada', 'Caja para tomacorriente', 'Cuidado Personal', 0.75, 0.50),
    ('SINSA-021', 'Tubo PVC 1/2" x 6m', 'Tubo para agua potable', 'Hogar', 4.50, 3.20),
    ('SINSA-022', 'Tubo PVC 3/4" x 6m', 'Tubo para agua potable', 'Hogar', 6.50, 4.50),
    ('SINSA-023', 'Codo PVC 1/2" 90°', 'Codo para tubería', 'Hogar', 0.35, 0.25),
    ('SINSA-024', 'Tee PVC 1/2"', 'Tee para tubería', 'Hogar', 0.45, 0.30),
    ('SINSA-025', 'Llave de Paso 1/2"', 'Válvula de paso', 'Hogar', 3.50, 2.50),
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

    RAISE NOTICE 'Productos insertados: 35 productos de ferretería';
  ELSE
    RAISE NOTICE 'Productos SINSA ya existen';
  END IF;

  -- Obtener productos
  SELECT array_agg(id), array_agg(name), array_agg(price)
  INTO v_product_ids, v_product_names, v_product_prices
  FROM products
  WHERE sku LIKE 'SINSA-%';

  RAISE NOTICE 'Productos SINSA disponibles: %', array_length(v_product_ids, 1);

  -- ============================================
  -- 2. POBLAR INVENTARIO PARA CADA SUCURSAL
  -- ============================================
  RAISE NOTICE 'Poblando inventario...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    FOR j IN 1..array_length(v_product_ids, 1) LOOP
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        v_product_ids[j],
        v_branch_ids[i],
        50 + floor(random() * 150)::INTEGER,
        20,
        200,
        NOW() - (floor(random() * 30) || ' days')::INTERVAL
      )
      ON CONFLICT (product_id, branch_id) DO UPDATE
      SET quantity = EXCLUDED.quantity;
    END LOOP;
    RAISE NOTICE 'Inventario completado: %', v_branch_names[i];
  END LOOP;

  -- ============================================
  -- 3. GENERAR VENTAS USANDO USUARIOS EXISTENTES
  -- ============================================
  RAISE NOTICE 'Generando ventas...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    -- Buscar cualquier usuario de esta sucursal
    SELECT id INTO v_cashier_id
    FROM profiles
    WHERE branch_id = v_branch_ids[i]
    LIMIT 1;

    -- Si no hay usuario en esta sucursal, usar cualquier usuario
    IF v_cashier_id IS NULL THEN
      SELECT id INTO v_cashier_id FROM profiles LIMIT 1;
    END IF;

    IF v_cashier_id IS NULL THEN
      RAISE NOTICE 'No hay usuarios disponibles, omitiendo ventas';
      CONTINUE;
    END IF;

    RAISE NOTICE 'Generando 20 ventas para: %', v_branch_names[i];

    FOR j IN 1..20 LOOP
      v_invoice_num := v_branch_codes[i] || '-' || to_char(NOW(), 'YYYYMMDD') || '-' || LPAD(j::TEXT, 4, '0');
      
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
        'completado',
        NOW() - (floor(random() * 30) || ' days')::INTERVAL
      )
      RETURNING id INTO v_sale_id;

      -- Insertar items
      FOR k IN 1..3 LOOP
        DECLARE
          v_idx INTEGER := 1 + floor(random() * array_length(v_product_ids, 1))::INTEGER;
          v_qty INTEGER := 1 + floor(random() * 5)::INTEGER;
        BEGIN
          INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
          VALUES (v_sale_id, v_product_ids[v_idx], v_qty, v_product_prices[v_idx], v_qty * v_product_prices[v_idx]);
        END;
      END LOOP;

      -- Actualizar totales
      UPDATE sales
      SET subtotal = (SELECT SUM(subtotal) FROM sale_items WHERE sale_id = v_sale_id),
          tax = (SELECT SUM(subtotal) * 0.15 FROM sale_items WHERE sale_id = v_sale_id),
          total = (SELECT SUM(subtotal) * 1.15 FROM sale_items WHERE sale_id = v_sale_id)
      WHERE id = v_sale_id;

      -- Audit log
      INSERT INTO audit_logs (user_id, branch_id, action, module, details, ip_address)
      VALUES (
        v_cashier_id,
        v_branch_ids[i],
        'create',
        'sales',
        jsonb_build_object(
          'invoice_number', v_invoice_num,
          'total', (SELECT total FROM sales WHERE id = v_sale_id),
          'branch_name', v_branch_names[i],
          'branch_code', v_branch_codes[i]
        ),
        '192.168.1.100'
      );
    END LOOP;
  END LOOP;

  -- ============================================
  -- 4. GENERAR DEVOLUCIONES
  -- ============================================
  RAISE NOTICE 'Generando devoluciones...';

  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    SELECT id INTO v_cashier_id FROM profiles WHERE branch_id = v_branch_ids[i] LIMIT 1;
    IF v_cashier_id IS NULL THEN
      SELECT id INTO v_cashier_id FROM profiles LIMIT 1;
    END IF;

    FOR j IN 1..3 LOOP
      SELECT id INTO v_sale_id FROM sales WHERE branch_id = v_branch_ids[i] ORDER BY random() LIMIT 1;
      
      IF v_sale_id IS NOT NULL THEN
        v_return_num := 'DEV-' || v_branch_codes[i] || '-' || LPAD(j::TEXT, 4, '0');

        INSERT INTO returns (
          return_number, sale_id, branch_id, processed_by,
          customer_name, reason, refund_amount, refund_method, return_date
        ) VALUES (
          v_return_num, v_sale_id, v_branch_ids[i], v_cashier_id,
          'Cliente Dev ' || j, 'Producto defectuoso', 50.00,
          'Efectivo'::payment_method,
          NOW() - (floor(random() * 15) || ' days')::INTERVAL
        )
        RETURNING id INTO v_return_id;

        -- Items de devolución
        INSERT INTO return_items (return_id, product_id, quantity, unit_price, subtotal)
        SELECT v_return_id, product_id, 1, unit_price, unit_price
        FROM sale_items WHERE sale_id = v_sale_id LIMIT 1;

        -- Audit log
        INSERT INTO audit_logs (user_id, branch_id, action, module, details, ip_address)
        VALUES (
          v_cashier_id, v_branch_ids[i], 'create', 'returns',
          jsonb_build_object(
            'return_number', v_return_num,
            'refund_amount', 50.00,
            'branch_name', v_branch_names[i]
          ),
          '192.168.1.100'
        );
      END IF;
    END LOOP;
  END LOOP;

  -- RESUMEN
  RAISE NOTICE '========================================';
  RAISE NOTICE 'DATOS POBLADOS EXITOSAMENTE';
  RAISE NOTICE '========================================';
  FOR i IN 1..array_length(v_branch_ids, 1) LOOP
    RAISE NOTICE '% (%)', v_branch_names[i], v_branch_codes[i];
    RAISE NOTICE '  Inventario: % productos', (SELECT COUNT(*) FROM inventory WHERE branch_id = v_branch_ids[i]);
    RAISE NOTICE '  Ventas: %', (SELECT COUNT(*) FROM sales WHERE branch_id = v_branch_ids[i]);
    RAISE NOTICE '  Devoluciones: %', (SELECT COUNT(*) FROM returns WHERE branch_id = v_branch_ids[i]);
  END LOOP;
  RAISE NOTICE 'Audit logs: %', (SELECT COUNT(*) FROM audit_logs);
  RAISE NOTICE '========================================';

END $$;
