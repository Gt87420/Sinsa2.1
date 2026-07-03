-- Script para poblar datos en todas las sucursales de SINSA
-- Corregido para usar SOLO las columnas que existen en la base de datos

DO $$
DECLARE
  managua_id UUID;
  jinotepe_id UUID;
  masaya_id UUID;
  matagalpa_id UUID;
  leon_id UUID;
  
  product_ids UUID[];
  current_product_id UUID;
  
  admin_managua_id UUID;
  cajero_managua_id UUID;
  cajero_jinotepe_id UUID;
  cajero_masaya_id UUID;
  cajero_matagalpa_id UUID;
  cajero_leon_id UUID;
  
  sale_id UUID;
  return_id UUID;
  i INTEGER;
  j INTEGER;
  random_quantity INTEGER;
  random_price DECIMAL;
  branch_ids UUID[];
  branch_names TEXT[];
  current_branch_id UUID;
  current_branch_name TEXT;
  current_user_id UUID;
  current_user_name TEXT;
  sale_total DECIMAL;
  invoice_num TEXT;
  
BEGIN
  -- Obtener IDs de sucursales
  SELECT id INTO managua_id FROM branches WHERE code = 'MGA-001';
  SELECT id INTO jinotepe_id FROM branches WHERE code = 'JIN-001';
  SELECT id INTO masaya_id FROM branches WHERE code = 'MSY-001';
  SELECT id INTO matagalpa_id FROM branches WHERE code = 'MTG-001';
  SELECT id INTO leon_id FROM branches WHERE code = 'LEO-001';
  
  RAISE NOTICE 'Sucursales encontradas';
  
  branch_ids := ARRAY[managua_id, jinotepe_id, masaya_id, matagalpa_id, leon_id];
  branch_names := ARRAY['Casa Matriz Managua', 'Sucursal Jinotepe', 'Sucursal Masaya', 'Sucursal Matagalpa', 'Sucursal León'];
  
  -- Obtener productos existentes
  SELECT ARRAY_AGG(id) INTO product_ids FROM products LIMIT 50;
  
  RAISE NOTICE 'Productos encontrados: %', COALESCE(array_length(product_ids, 1), 0);
  
  -- ============================================
  -- 1. POBLAR INVENTARIO
  -- ============================================
  RAISE NOTICE 'Poblando inventario...';
  
  IF product_ids IS NOT NULL THEN
    FOREACH current_product_id IN ARRAY product_ids
    LOOP
      FOR i IN 1..5 LOOP
        INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
        VALUES (
          current_product_id,
          branch_ids[i],
          (RANDOM() * 100 + 20)::INTEGER,
          10,
          200,
          NOW() - (RANDOM() * 30 || ' days')::INTERVAL
        )
        ON CONFLICT (product_id, branch_id) 
        DO UPDATE SET 
          quantity = EXCLUDED.quantity,
          last_restock_date = EXCLUDED.last_restock_date;
      END LOOP;
    END LOOP;
  END IF;
  
  RAISE NOTICE 'Inventario poblado';
  
  -- ============================================
  -- 2. IDENTIFICAR USUARIOS
  -- ============================================
  SELECT id INTO admin_managua_id FROM profiles WHERE branch_id = managua_id LIMIT 1;
  SELECT id INTO cajero_jinotepe_id FROM profiles WHERE branch_id = jinotepe_id LIMIT 1;
  SELECT id INTO cajero_masaya_id FROM profiles WHERE branch_id = masaya_id LIMIT 1;
  SELECT id INTO cajero_matagalpa_id FROM profiles WHERE branch_id = matagalpa_id LIMIT 1;
  SELECT id INTO cajero_leon_id FROM profiles WHERE branch_id = leon_id LIMIT 1;
  
  IF admin_managua_id IS NULL THEN
    SELECT id INTO admin_managua_id FROM profiles LIMIT 1;
  END IF;
  
  -- ============================================
  -- 3. GENERAR VENTAS
  -- ============================================
  RAISE NOTICE 'Generando ventas...';
  
  FOR i IN 1..5 LOOP
    current_branch_id := branch_ids[i];
    current_branch_name := branch_names[i];
    
    SELECT id, full_name INTO current_user_id, current_user_name 
    FROM profiles 
    WHERE branch_id = current_branch_id 
    LIMIT 1;
    
    IF current_user_id IS NULL THEN
      current_user_id := admin_managua_id;
      current_user_name := 'Administrador';
    END IF;
    
    -- 20 ventas por sucursal
    FOR j IN 1..20 LOOP
      sale_id := gen_random_uuid();
      sale_total := (RANDOM() * 5000 + 500)::DECIMAL(10,2);
      invoice_num := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(j::TEXT, 4, '0');
      
      -- Insertar venta (usando SOLO columnas que existen)
      INSERT INTO sales (
        id,
        branch_id,
        cashier_id,
        invoice_number,
        customer_name,
        customer_id,
        subtotal,
        tax,
        discount,
        total,
        payment_method,
        status,
        sale_date,
        created_at
      ) VALUES (
        sale_id,
        current_branch_id,
        current_user_id,
        invoice_num,
        'Cliente ' || j,
        'CLI-' || LPAD(j::TEXT, 5, '0'),
        sale_total * 0.85,
        sale_total * 0.15,
        0,
        sale_total,
        CASE (RANDOM() * 2)::INTEGER
          WHEN 0 THEN 'cash'
          WHEN 1 THEN 'card'
          ELSE 'transfer'
        END::payment_method,
        'completed',
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL,
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL
      );
      
      -- Insertar items de venta
      IF product_ids IS NOT NULL THEN
        FOR random_quantity IN 1..(2 + (RANDOM() * 3)::INTEGER) LOOP
          random_price := (RANDOM() * 500 + 50)::DECIMAL(10,2);
          INSERT INTO sale_items (
            sale_id,
            product_id,
            quantity,
            unit_price,
            subtotal
          ) VALUES (
            sale_id,
            product_ids[(RANDOM() * (array_length(product_ids, 1) - 1) + 1)::INTEGER],
            (RANDOM() * 5 + 1)::INTEGER,
            random_price,
            random_price * (RANDOM() * 5 + 1)::INTEGER
          );
        END LOOP;
      END IF;
      
      -- Registrar en auditoría
      INSERT INTO audit_logs (
        user_id,
        user_name,
        user_role,
        branch_id,
        branch_name,
        action_type,
        module,
        entity_type,
        entity_id,
        entity_name,
        description,
        created_at
      ) VALUES (
        current_user_id,
        current_user_name,
        'cajero',
        current_branch_id,
        current_branch_name,
        'create',
        'sales',
        'sale',
        sale_id,
        invoice_num,
        'Venta realizada en ' || current_branch_name || ' - Total: C$' || sale_total::TEXT,
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL
      );
    END LOOP;
    
    RAISE NOTICE 'Ventas generadas para %', current_branch_name;
  END LOOP;
  
  -- ============================================
  -- 4. GENERAR DEVOLUCIONES
  -- ============================================
  RAISE NOTICE 'Generando devoluciones...';
  
  FOR i IN 1..5 LOOP
    current_branch_id := branch_ids[i];
    current_branch_name := branch_names[i];
    
    SELECT id, full_name INTO current_user_id, current_user_name 
    FROM profiles 
    WHERE branch_id = current_branch_id 
    LIMIT 1;
    
    IF current_user_id IS NULL THEN
      current_user_id := admin_managua_id;
      current_user_name := 'Administrador';
    END IF;
    
    -- 3 devoluciones por sucursal
    FOR j IN 1..3 LOOP
      SELECT id INTO sale_id FROM sales WHERE branch_id = current_branch_id ORDER BY RANDOM() LIMIT 1;
      
      IF sale_id IS NOT NULL THEN
        return_id := gen_random_uuid();
        
        INSERT INTO returns (
          id,
          sale_id,
          branch_id,
          processed_by,
          return_number,
          customer_name,
          reason,
          refund_amount,
          refund_method,
          return_date,
          created_at
        ) VALUES (
          return_id,
          sale_id,
          current_branch_id,
          current_user_id,
          'RET-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(j::TEXT, 4, '0'),
          'Cliente ' || j,
          CASE (RANDOM() * 3)::INTEGER
            WHEN 0 THEN 'Producto defectuoso'
            WHEN 1 THEN 'No cumple expectativas'
            ELSE 'Cambio de opinión'
          END,
          (RANDOM() * 1000 + 100)::DECIMAL(10,2),
          'cash'::refund_method,
          NOW() - (RANDOM() * 30 || ' days')::INTERVAL,
          NOW() - (RANDOM() * 30 || ' days')::INTERVAL
        );
        
        -- Registrar en auditoría
        INSERT INTO audit_logs (
          user_id,
          user_name,
          user_role,
          branch_id,
          branch_name,
          action_type,
          module,
          entity_type,
          entity_id,
          description,
          created_at
        ) VALUES (
          current_user_id,
          current_user_name,
          'cajero',
          current_branch_id,
          current_branch_name,
          'create',
          'returns',
          'return',
          return_id,
          'Devolución procesada en ' || current_branch_name,
          NOW() - (RANDOM() * 30 || ' days')::INTERVAL
        );
      END IF;
    END LOOP;
  END LOOP;
  
  -- ============================================
  -- 5. AUDITORÍA ADICIONAL
  -- ============================================
  RAISE NOTICE 'Generando registros de auditoría...';
  
  FOR i IN 1..5 LOOP
    current_branch_id := branch_ids[i];
    current_branch_name := branch_names[i];
    
    SELECT id, full_name INTO current_user_id, current_user_name 
    FROM profiles 
    WHERE branch_id = current_branch_id 
    LIMIT 1;
    
    IF current_user_id IS NOT NULL THEN
      -- Logins
      FOR j IN 1..10 LOOP
        INSERT INTO audit_logs (
          user_id,
          user_name,
          user_role,
          branch_id,
          branch_name,
          action_type,
          module,
          description,
          created_at
        ) VALUES (
          current_user_id,
          current_user_name,
          'cajero',
          current_branch_id,
          current_branch_name,
          'login',
          'auth',
          'Usuario inició sesión en ' || current_branch_name,
          NOW() - (RANDOM() * 60 || ' days')::INTERVAL
        );
      END LOOP;
      
      -- Actualizaciones de inventario
      FOR j IN 1..5 LOOP
        INSERT INTO audit_logs (
          user_id,
          user_name,
          user_role,
          branch_id,
          branch_name,
          action_type,
          module,
          entity_type,
          description,
          created_at
        ) VALUES (
          current_user_id,
          current_user_name,
          'cajero',
          current_branch_id,
          current_branch_name,
          'update',
          'inventory',
          'product',
          'Actualización de inventario en ' || current_branch_name,
          NOW() - (RANDOM() * 45 || ' days')::INTERVAL
        );
      END LOOP;
    END IF;
  END LOOP;
  
  RAISE NOTICE '=== COMPLETADO ===';
  
END $$;

-- Verificar resultados
SELECT 
  b.name as sucursal,
  COUNT(DISTINCT i.product_id) as productos,
  COUNT(DISTINCT s.id) as ventas,
  COUNT(DISTINCT r.id) as devoluciones
FROM branches b
LEFT JOIN inventory i ON i.branch_id = b.id
LEFT JOIN sales s ON s.branch_id = b.id
LEFT JOIN returns r ON r.branch_id = b.id
WHERE b.code IN ('MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001')
GROUP BY b.name
ORDER BY b.name;
