-- Script para poblar datos en todas las sucursales de SINSA
-- Incluye: inventario, ventas, devoluciones y registros de auditoría

-- Primero, obtener los IDs de las sucursales
DO $$
DECLARE
  managua_id UUID;
  jinotepe_id UUID;
  masaya_id UUID;
  matagalpa_id UUID;
  leon_id UUID;
  
  -- Variables para productos
  product_ids UUID[];
  current_product_id UUID;
  
  -- Variables para usuarios
  admin_managua_id UUID;
  cajero_managua_id UUID;
  cajero_jinotepe_id UUID;
  cajero_masaya_id UUID;
  cajero_matagalpa_id UUID;
  cajero_leon_id UUID;
  
  -- Variables para ventas
  sale_id UUID;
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
  
BEGIN
  -- Obtener IDs de sucursales
  SELECT id INTO managua_id FROM branches WHERE code = 'MGA-001';
  SELECT id INTO jinotepe_id FROM branches WHERE code = 'JIN-001';
  SELECT id INTO masaya_id FROM branches WHERE code = 'MSY-001';
  SELECT id INTO matagalpa_id FROM branches WHERE code = 'MTG-001';
  SELECT id INTO leon_id FROM branches WHERE code = 'LEO-001';
  
  RAISE NOTICE 'Sucursales encontradas: Managua=%, Jinotepe=%, Masaya=%, Matagalpa=%, León=%', 
    managua_id, jinotepe_id, masaya_id, matagalpa_id, leon_id;
  
  -- Crear arrays de sucursales
  branch_ids := ARRAY[managua_id, jinotepe_id, masaya_id, matagalpa_id, leon_id];
  branch_names := ARRAY['Casa Matriz Managua', 'Sucursal Jinotepe', 'Sucursal Masaya', 'Sucursal Matagalpa', 'Sucursal León'];
  
  -- Obtener IDs de productos existentes
  SELECT ARRAY_AGG(id) INTO product_ids FROM products LIMIT 50;
  
  RAISE NOTICE 'Productos encontrados: %', array_length(product_ids, 1);
  
  -- ============================================
  -- 1. POBLAR INVENTARIO EN TODAS LAS SUCURSALES
  -- ============================================
  RAISE NOTICE 'Poblando inventario...';
  
  FOREACH current_product_id IN ARRAY product_ids
  LOOP
    -- Insertar inventario en cada sucursal
    FOR i IN 1..5 LOOP
      INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
      VALUES (
        current_product_id,
        branch_ids[i],
        (RANDOM() * 100 + 20)::INTEGER, -- Cantidad entre 20 y 120
        10, -- Stock mínimo
        200, -- Stock máximo
        NOW() - (RANDOM() * 30 || ' days')::INTERVAL
      )
      ON CONFLICT (product_id, branch_id) 
      DO UPDATE SET 
        quantity = EXCLUDED.quantity,
        last_restock_date = EXCLUDED.last_restock_date;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Inventario poblado exitosamente';
  
  -- ============================================
  -- 2. CREAR USUARIOS PARA CADA SUCURSAL
  -- ============================================
  RAISE NOTICE 'Creando usuarios...';
  
  -- Buscar o crear usuarios existentes
  SELECT id INTO admin_managua_id FROM profiles WHERE email = 'admin@sinsa.com.ni' LIMIT 1;
  SELECT id INTO cajero_managua_id FROM profiles WHERE email = 'cajero.managua@sinsa.com.ni' LIMIT 1;
  SELECT id INTO cajero_jinotepe_id FROM profiles WHERE email = 'cajero.jinotepe@sinsa.com.ni' LIMIT 1;
  SELECT id INTO cajero_masaya_id FROM profiles WHERE email = 'cajero.masaya@sinsa.com.ni' LIMIT 1;
  SELECT id INTO cajero_matagalpa_id FROM profiles WHERE email = 'cajero.matagalpa@sinsa.com.ni' LIMIT 1;
  SELECT id INTO cajero_leon_id FROM profiles WHERE email = 'cajero.leon@sinsa.com.ni' LIMIT 1;
  
  -- Si no existen, usar IDs aleatorios de usuarios existentes
  IF admin_managua_id IS NULL THEN
    SELECT id INTO admin_managua_id FROM profiles WHERE role = 'Administrador' LIMIT 1;
  END IF;
  
  IF cajero_managua_id IS NULL THEN
    SELECT id INTO cajero_managua_id FROM profiles WHERE branch_id = managua_id LIMIT 1;
  END IF;
  
  RAISE NOTICE 'Usuarios identificados';
  
  -- ============================================
  -- 3. GENERAR VENTAS PARA TODAS LAS SUCURSALES
  -- ============================================
  RAISE NOTICE 'Generando ventas...';
  
  -- Generar 20 ventas por sucursal (100 ventas totales)
  FOR i IN 1..5 LOOP
    current_branch_id := branch_ids[i];
    current_branch_name := branch_names[i];
    
    -- Obtener un cajero de esta sucursal
    SELECT id, full_name INTO current_user_id, current_user_name 
    FROM profiles 
    WHERE branch_id = current_branch_id 
    LIMIT 1;
    
    -- Si no hay cajero, usar el admin
    IF current_user_id IS NULL THEN
      current_user_id := admin_managua_id;
      current_user_name := 'Administrador';
    END IF;
    
    -- Crear 20 ventas para esta sucursal
    FOR j IN 1..20 LOOP
      sale_id := gen_random_uuid();
      
      -- Insertar venta
      INSERT INTO sales (
        id,
        branch_id,
        user_id,
        total_amount,
        payment_method,
        customer_name,
        customer_phone,
        status,
        created_at
      ) VALUES (
        sale_id,
        current_branch_id,
        current_user_id,
        (RANDOM() * 5000 + 500)::DECIMAL(10,2), -- Total entre 500 y 5500
        CASE (RANDOM() * 3)::INTEGER
          WHEN 0 THEN 'Efectivo'
          WHEN 1 THEN 'Tarjeta'
          ELSE 'Transferencia'
        END,
        'Cliente ' || j,
        '8' || LPAD((RANDOM() * 9999999)::INTEGER::TEXT, 7, '0'),
        'Completada',
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL
      );
      
      -- Insertar 2-5 items por venta
      FOR random_quantity IN 1..(2 + (RANDOM() * 3)::INTEGER) LOOP
        INSERT INTO sale_items (
          sale_id,
          product_id,
          quantity,
          unit_price,
          subtotal
        )
        SELECT
          sale_id,
          product_ids[(RANDOM() * (array_length(product_ids, 1) - 1) + 1)::INTEGER],
          (RANDOM() * 5 + 1)::INTEGER,
          (RANDOM() * 500 + 50)::DECIMAL(10,2),
          (RANDOM() * 2500 + 50)::DECIMAL(10,2);
      END LOOP;
      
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
        'Cajero',
        current_branch_id,
        current_branch_name,
        'sale',
        'sales',
        'sale',
        sale_id,
        'Venta realizada en ' || current_branch_name || ' por un total de C$' || (RANDOM() * 5000 + 500)::DECIMAL(10,2),
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL
      );
    END LOOP;
    
    RAISE NOTICE 'Ventas generadas para %', current_branch_name;
  END LOOP;
  
  -- ============================================
  -- 4. GENERAR DEVOLUCIONES
  -- ============================================
  RAISE NOTICE 'Generando devoluciones...';
  
  -- Generar 3 devoluciones por sucursal (15 devoluciones totales)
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
    
    FOR j IN 1..3 LOOP
      -- Obtener una venta aleatoria de esta sucursal
      SELECT id INTO sale_id FROM sales WHERE branch_id = current_branch_id ORDER BY RANDOM() LIMIT 1;
      
      IF sale_id IS NOT NULL THEN
        INSERT INTO returns (
          sale_id,
          branch_id,
          user_id,
          reason,
          total_amount,
          status,
          created_at
        ) VALUES (
          sale_id,
          current_branch_id,
          current_user_id,
          CASE (RANDOM() * 3)::INTEGER
            WHEN 0 THEN 'Producto defectuoso'
            WHEN 1 THEN 'No cumple expectativas'
            ELSE 'Cambio de opinión'
          END,
          (RANDOM() * 1000 + 100)::DECIMAL(10,2),
          'Aprobada',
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
          description,
          created_at
        ) VALUES (
          current_user_id,
          current_user_name,
          'Cajero',
          current_branch_id,
          current_branch_name,
          'return',
          'returns',
          'return',
          'Devolución procesada en ' || current_branch_name,
          NOW() - (RANDOM() * 30 || ' days')::INTERVAL
        );
      END IF;
    END LOOP;
    
    RAISE NOTICE 'Devoluciones generadas para %', current_branch_name;
  END LOOP;
  
  -- ============================================
  -- 5. REGISTROS DE AUDITORÍA ADICIONALES
  -- ============================================
  RAISE NOTICE 'Generando registros de auditoría adicionales...';
  
  -- Generar logins y otras acciones
  FOR i IN 1..5 LOOP
    current_branch_id := branch_ids[i];
    current_branch_name := branch_names[i];
    
    SELECT id, full_name INTO current_user_id, current_user_name 
    FROM profiles 
    WHERE branch_id = current_branch_id 
    LIMIT 1;
    
    IF current_user_id IS NULL THEN
      CONTINUE;
    END IF;
    
    -- Generar 10 logins por sucursal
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
        'Cajero',
        current_branch_id,
        current_branch_name,
        'login',
        'auth',
        'Usuario inició sesión en ' || current_branch_name,
        NOW() - (RANDOM() * 60 || ' days')::INTERVAL
      );
    END LOOP;
    
    -- Generar algunas actualizaciones de inventario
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
        'Cajero',
        current_branch_id,
        current_branch_name,
        'update',
        'inventory',
        'product',
        'Actualización de inventario en ' || current_branch_name,
        NOW() - (RANDOM() * 45 || ' days')::INTERVAL
      );
    END LOOP;
  END LOOP;
  
  RAISE NOTICE '=== RESUMEN DE DATOS GENERADOS ===';
  RAISE NOTICE 'Inventario: % productos en % sucursales', array_length(product_ids, 1), 5;
  RAISE NOTICE 'Ventas: 100 ventas distribuidas en todas las sucursales';
  RAISE NOTICE 'Devoluciones: 15 devoluciones distribuidas en todas las sucursales';
  RAISE NOTICE 'Auditoría: Registros de ventas, devoluciones, logins y actualizaciones';
  RAISE NOTICE '===================================';
  
END $$;

-- Verificar datos generados
SELECT 
  b.name as sucursal,
  COUNT(DISTINCT i.product_id) as productos_en_inventario,
  COUNT(DISTINCT s.id) as ventas,
  COUNT(DISTINCT r.id) as devoluciones,
  COUNT(DISTINCT a.id) as registros_auditoria
FROM branches b
LEFT JOIN inventory i ON i.branch_id = b.id
LEFT JOIN sales s ON s.branch_id = b.id
LEFT JOIN returns r ON r.branch_id = b.id
LEFT JOIN audit_logs a ON a.branch_id = b.id
WHERE b.code IN ('MGA-001', 'JIN-001', 'MSY-001', 'MTG-001', 'LEO-001')
GROUP BY b.name
ORDER BY b.name;
