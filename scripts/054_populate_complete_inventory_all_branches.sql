-- ============================================
-- POBLAR INVENTARIOS INDEPENDIENTES PARA TODAS LAS SUCURSALES
-- ============================================
-- Este script llena inventarios con cantidades realistas
-- Casa Matriz tiene más stock que las sucursales

DO $$
DECLARE
  v_branch RECORD;
  v_product RECORD;
  v_quantity INTEGER;
  v_min_stock INTEGER;
  v_max_stock INTEGER;
  v_total_products INTEGER;
  v_inventory_count INTEGER := 0;
BEGIN
  -- Contar productos totales
  SELECT COUNT(*) INTO v_total_products FROM public.products;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'POBLANDO INVENTARIOS PARA TODAS LAS SUCURSALES';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total de productos a distribuir: %', v_total_products;
  RAISE NOTICE '';
  
  -- Para cada sucursal
  FOR v_branch IN 
    SELECT id, code, name, is_headquarters 
    FROM public.branches 
    ORDER BY is_headquarters DESC, name 
  LOOP
    RAISE NOTICE 'Procesando: % (%)', v_branch.name, v_branch.code;
    
    -- Para cada producto
    FOR v_product IN SELECT id, sku, name FROM public.products ORDER BY sku LOOP
      
      -- Determinar cantidades según tipo de sucursal
      IF v_branch.is_headquarters THEN
        -- Casa Matriz: Mayor stock
        v_quantity := 100 + floor(random() * 150)::INTEGER;  -- 100-250 unidades
        v_min_stock := 30;
        v_max_stock := 300;
      ELSE
        -- Sucursales: Stock moderado
        v_quantity := 40 + floor(random() * 80)::INTEGER;    -- 40-120 unidades
        v_min_stock := 15;
        v_max_stock := 150;
      END IF;
      
      -- Insertar o actualizar inventario
      INSERT INTO public.inventory (
        product_id, 
        branch_id, 
        quantity, 
        min_stock, 
        max_stock, 
        last_restock_date,
        created_at,
        updated_at
      )
      VALUES (
        v_product.id,
        v_branch.id,
        v_quantity,
        v_min_stock,
        v_max_stock,
        NOW() - (random() * 30 || ' days')::INTERVAL,
        NOW(),
        NOW()
      )
      ON CONFLICT (product_id, branch_id) 
      DO UPDATE SET
        quantity = EXCLUDED.quantity,
        min_stock = EXCLUDED.min_stock,
        max_stock = EXCLUDED.max_stock,
        last_restock_date = EXCLUDED.last_restock_date,
        updated_at = NOW();
      
      v_inventory_count := v_inventory_count + 1;
    END LOOP;
    
    RAISE NOTICE '  ✓ % productos agregados', v_total_products;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'RESUMEN DE INVENTARIOS';
  RAISE NOTICE '========================================';
  
  -- Mostrar resumen por sucursal
  FOR v_branch IN 
    SELECT 
      b.name,
      b.code,
      b.is_headquarters,
      COUNT(i.id) as productos,
      SUM(i.quantity) as total_unidades,
      ROUND(AVG(i.quantity))::INTEGER as promedio_por_producto,
      MIN(i.quantity) as stock_minimo,
      MAX(i.quantity) as stock_maximo
    FROM public.branches b
    LEFT JOIN public.inventory i ON b.id = i.branch_id
    GROUP BY b.id, b.name, b.code, b.is_headquarters
    ORDER BY b.is_headquarters DESC, b.name
  LOOP
    RAISE NOTICE '% (%)', v_branch.name, v_branch.code;
    RAISE NOTICE '  Productos: %', v_branch.productos;
    RAISE NOTICE '  Total unidades: %', v_branch.total_unidades;
    RAISE NOTICE '  Promedio por producto: %', v_branch.promedio_por_producto;
    RAISE NOTICE '  Rango: % - % unidades', v_branch.stock_minimo, v_branch.stock_maximo;
    RAISE NOTICE '';
  END LOOP;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ INVENTARIOS POBLADOS EXITOSAMENTE';
  RAISE NOTICE 'Total de registros: %', v_inventory_count;
  RAISE NOTICE '========================================';
END $$;
