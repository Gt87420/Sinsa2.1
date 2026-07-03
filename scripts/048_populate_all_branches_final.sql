-- Script para poblar datos en todas las sucursales de SINSA
-- Incluye: inventario, ventas, devoluciones y registros de auditoría

DO $$
DECLARE
  v_managua_id UUID;
  v_jinotepe_id UUID;
  v_masaya_id UUID;
  v_matagalpa_id UUID;
  v_leon_id UUID;
  v_branch_ids UUID[];
  v_branch_id UUID;
  v_cashier_id UUID;
  v_product_id UUID;
  v_sale_id UUID;
  v_return_id UUID;
  v_invoice_num TEXT;
  v_return_num TEXT;
  v_quantity INTEGER;
  v_unit_price DECIMAL(10,2);
  v_subtotal DECIMAL(10,2);
  v_total DECIMAL(10,2);
  v_payment_methods TEXT[] := ARRAY['Efectivo', 'Tarjeta', 'Transferencia'];
  v_payment_method TEXT;
  v_customer_names TEXT[] := ARRAY['Juan Pérez', 'María García', 'Carlos López', 'Ana Martínez', 'Luis Rodríguez'];
  v_counter INTEGER;
BEGIN
  -- Obtener IDs de las sucursales
  SELECT id INTO v_managua_id FROM branches WHERE code = 'MGA-001';
  SELECT id INTO v_jinotepe_id FROM branches WHERE code = 'JIN-001';
  SELECT id INTO v_masaya_id FROM branches WHERE code = 'MSY-001';
  SELECT id INTO v_matagalpa_id FROM branches WHERE code = 'MTG-001';
  SELECT id INTO v_leon_id FROM branches WHERE code = 'LEO-001';

  v_branch_ids := ARRAY[v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id];

  RAISE NOTICE 'Iniciando población de datos para todas las sucursales...';

  -- 1. POBLAR INVENTARIO (50 productos por sucursal)
  RAISE NOTICE 'Poblando inventario...';
  
  FOR v_branch_id IN SELECT unnest(v_branch_ids) LOOP
    INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
    SELECT 
      id,
      v_branch_id,
      FLOOR(RANDOM() * 150 + 50)::INTEGER,
      20,
      200,
      NOW() - (RANDOM() * INTERVAL '30 days')
    FROM products
    ON CONFLICT (product_id, branch_id) 
    DO UPDATE SET 
      quantity = EXCLUDED.quantity,
      last_restock_date = EXCLUDED.last_restock_date;
  END LOOP;

  -- 2. POBLAR VENTAS (20 ventas por sucursal = 100 total)
  RAISE NOTICE 'Poblando ventas...';
  
  v_counter := 1;
  FOR v_branch_id IN SELECT unnest(v_branch_ids) LOOP
    -- Obtener un cajero de esta sucursal
    SELECT id INTO v_cashier_id 
    FROM profiles 
    WHERE branch_id = v_branch_id 
    AND role = 'Cajero' 
    LIMIT 1;

    -- Si no hay cajero, usar un administrador
    IF v_cashier_id IS NULL THEN
      SELECT id INTO v_cashier_id 
      FROM profiles 
      WHERE branch_id = v_branch_id 
      LIMIT 1;
    END IF;

    -- Crear 20 ventas para esta sucursal
    FOR i IN 1..20 LOOP
      v_invoice_num := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(v_counter::TEXT, 5, '0');
      v_payment_method := v_payment_methods[1 + FLOOR(RANDOM() * 3)::INTEGER];
      
      -- Calcular totales
      v_subtotal := ROUND((RANDOM() * 500 + 100)::NUMERIC, 2);
      v_total := ROUND(v_subtotal * 1.15, 2); -- 15% IVA

      -- Insertar venta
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
        v_customer_names[1 + FLOOR(RANDOM() * 5)::INTEGER],
        v_subtotal,
        ROUND(v_subtotal * 0.15, 2),
        0,
        v_total,
        v_payment_method::payment_method,
        NOW() - (RANDOM() * INTERVAL '30 days'),
        'completed'
      ) RETURNING id INTO v_sale_id;

      -- Insertar 2-4 items por venta
      FOR j IN 1..(2 + FLOOR(RANDOM() * 3)::INTEGER) LOOP
        SELECT id, price INTO v_product_id, v_unit_price
        FROM products
        ORDER BY RANDOM()
        LIMIT 1;

        v_quantity := 1 + FLOOR(RANDOM() * 5)::INTEGER;
        v_subtotal := v_unit_price * v_quantity;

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
          v_subtotal
        );
      END LOOP;

      -- Registrar en auditoría
      INSERT INTO audit_logs (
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
        metadata
      ) VALUES (
        v_cashier_id,
        (SELECT full_name FROM profiles WHERE id = v_cashier_id),
        'Cajero',
        v_branch_id,
        (SELECT name FROM branches WHERE id = v_branch_id),
        'Ventas',
        'create',
        'sale',
        v_sale_id,
        v_invoice_num,
        'Venta registrada: ' || v_invoice_num || ' - Total: C$' || v_total,
        jsonb_build_object(
          'invoice_number', v_invoice_num,
          'total', v_total,
          'payment_method', v_payment_method,
          'customer_name', v_customer_names[1 + FLOOR(RANDOM() * 5)::INTEGER]
        )
      );

      v_counter := v_counter + 1;
    END LOOP;
  END LOOP;

  -- 3. POBLAR DEVOLUCIONES (3 por sucursal = 15 total)
  RAISE NOTICE 'Poblando devoluciones...';
  
  v_counter := 1;
  FOR v_branch_id IN SELECT unnest(v_branch_ids) LOOP
    -- Obtener un cajero de esta sucursal
    SELECT id INTO v_cashier_id 
    FROM profiles 
    WHERE branch_id = v_branch_id 
    LIMIT 1;

    -- Crear 3 devoluciones para esta sucursal
    FOR i IN 1..3 LOOP
      -- Obtener una venta de esta sucursal
      SELECT id INTO v_sale_id
      FROM sales
      WHERE branch_id = v_branch_id
      ORDER BY RANDOM()
      LIMIT 1;

      v_return_num := 'RET-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(v_counter::TEXT, 5, '0');
      v_payment_method := v_payment_methods[1 + FLOOR(RANDOM() * 3)::INTEGER];
      v_total := ROUND((RANDOM() * 200 + 50)::NUMERIC, 2);

      -- Insertar devolución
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
        v_branch_id,
        v_cashier_id,
        v_customer_names[1 + FLOOR(RANDOM() * 5)::INTEGER],
        'Producto defectuoso',
        v_total,
        v_payment_method::payment_method,
        NOW() - (RANDOM() * INTERVAL '20 days')
      ) RETURNING id INTO v_return_id;

      -- Insertar 1-2 items de devolución
      FOR j IN 1..(1 + FLOOR(RANDOM() * 2)::INTEGER) LOOP
        SELECT id, price INTO v_product_id, v_unit_price
        FROM products
        ORDER BY RANDOM()
        LIMIT 1;

        v_quantity := 1 + FLOOR(RANDOM() * 3)::INTEGER;
        v_subtotal := v_unit_price * v_quantity;

        INSERT INTO return_items (
          return_id,
          product_id,
          quantity,
          unit_price,
          subtotal
        ) VALUES (
          v_return_id,
          v_product_id,
          v_quantity,
          v_unit_price,
          v_subtotal
        );
      END LOOP;

      -- Registrar en auditoría
      INSERT INTO audit_logs (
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
        metadata
      ) VALUES (
        v_cashier_id,
        (SELECT full_name FROM profiles WHERE id = v_cashier_id),
        (SELECT role::TEXT FROM profiles WHERE id = v_cashier_id),
        v_branch_id,
        (SELECT name FROM branches WHERE id = v_branch_id),
        'Devoluciones',
        'create',
        'return',
        v_return_id,
        v_return_num,
        'Devolución procesada: ' || v_return_num || ' - Monto: C$' || v_total,
        jsonb_build_object(
          'return_number', v_return_num,
          'refund_amount', v_total,
          'refund_method', v_payment_method,
          'reason', 'Producto defectuoso'
        )
      );

      v_counter := v_counter + 1;
    END LOOP;
  END LOOP;

  RAISE NOTICE 'Población de datos completada exitosamente!';
  
  -- Mostrar resumen
  RAISE NOTICE '=== RESUMEN DE DATOS ===';
  RAISE NOTICE 'Inventario: % registros', (SELECT COUNT(*) FROM inventory);
  RAISE NOTICE 'Ventas: % registros', (SELECT COUNT(*) FROM sales);
  RAISE NOTICE 'Items de venta: % registros', (SELECT COUNT(*) FROM sale_items);
  RAISE NOTICE 'Devoluciones: % registros', (SELECT COUNT(*) FROM returns);
  RAISE NOTICE 'Items de devolución: % registros', (SELECT COUNT(*) FROM return_items);
  RAISE NOTICE 'Registros de auditoría: % registros', (SELECT COUNT(*) FROM audit_logs);

END $$;
