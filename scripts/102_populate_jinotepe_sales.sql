-- ============================================
-- SCRIPT: INSERTAR VENTAS DETALLADAS PARA SUCURSAL JINOTEPE
-- ============================================
-- Inserta 35 ventas de productos de ferretería para Jinotepe
-- Con nombres de clientes ficticios pero auténticos
-- Y usando los cajeros de la sucursal de Jinotepe

BEGIN;

DO $$
DECLARE
  v_jinotepe_id UUID;
  v_user_id UUID;
  v_user_ids UUID[] := ARRAY[]::UUID[];
  v_sale_id UUID;
  v_product_id UUID;
  v_quantity INTEGER;
  v_unit_price NUMERIC;
  v_subtotal NUMERIC;
  v_sale_subtotal NUMERIC;
  v_sale_tax NUMERIC;
  v_sale_total NUMERIC;
  v_discount NUMERIC;
  v_payment_methods payment_method[] := ARRAY['Efectivo', 'Tarjeta', 'Transferencia']::payment_method[];
  v_customer_names TEXT[] := ARRAY[
    'Marco Antonio Rodríguez',
    'Carmen Sánchez García',
    'Roberto Díaz López',
    'Sandra Morales Fernández',
    'Carlos Mendoza Aguilar',
    'Verónica Castillo Ramírez',
    'Juan Pablo Reyes Soto',
    'María José Ortega Pineda',
    'Fernando Gómez Velásquez',
    'Silvia Romero Brenes',
    'Andrés Vargas Mejía',
    'Patricia López Hidalgo',
    'Luis Alberto Ruiz Campos',
    'Gabriela Flores Picado',
    'Miguel Ángel Torres Esquivel',
    'Raquel Salinas Vindas',
    'Rafael Conejo Blanco',
    'Beatriz Solís Chacón',
    'Oscar Núñez Oviedo',
    'Irene Alfaro Méndez',
    'Manuel Durán Araya',
    'Lorena Arévalo Mora',
    'Francisco Valverde Acosta',
    'Elvira Navarro García',
    'Diego Martínez Suárez',
    'Constanza Fuentes Ríos',
    'Jorge Ramírez Calvo',
    'Elena González Monge',
    'Héctor Soto Pacheco',
    'Adriana Chaves López',
    'Wilfredo Badilla Segura',
    'Cecilia Moreno Fonseca',
    'Julio Montoya Barbosa',
    'Francisca Vega Romero',
    'Antonio Bravo Campos'
  ];
  v_product_ids UUID[] := ARRAY[]::UUID[];
  v_random_product UUID;
  v_payment_method payment_method;
  v_sale_date TIMESTAMP;
  i INTEGER;
  j INTEGER;
  v_items_count INTEGER;

BEGIN
  -- Obtener ID de sucursal Jinotepe
  SELECT id INTO v_jinotepe_id FROM public.branches WHERE code = 'JIN-001' LIMIT 1;
  
  IF v_jinotepe_id IS NULL THEN
    RAISE EXCEPTION 'Sucursal Jinotepe (JIN-001) no encontrada';
  END IF;
  
  RAISE NOTICE 'Sucursal Jinotepe encontrada: %', v_jinotepe_id;
  
  -- Obtener todos los usuarios (cajeros y supervisores) de Jinotepe
  SELECT ARRAY_AGG(id) INTO v_user_ids 
  FROM public.profiles 
  WHERE branch_id = v_jinotepe_id 
    AND is_active = true
    AND role IN ('Cajero', 'Supervisor');
  
  IF v_user_ids IS NULL OR ARRAY_LENGTH(v_user_ids, 1) = 0 THEN
    RAISE NOTICE 'No hay usuarios activos en Jinotepe. Usando usuarios de otra sucursal...';
    SELECT ARRAY_AGG(id) INTO v_user_ids 
    FROM public.profiles 
    WHERE is_active = true 
    AND role IN ('Cajero', 'Supervisor')
    LIMIT 2;
  END IF;
  
  IF v_user_ids IS NULL OR ARRAY_LENGTH(v_user_ids, 1) = 0 THEN
    RAISE EXCEPTION 'No hay usuarios disponibles en el sistema';
  END IF;
  
  RAISE NOTICE 'Usuarios disponibles: %', ARRAY_LENGTH(v_user_ids, 1);
  
  -- Obtener todos los IDs de productos
  SELECT ARRAY_AGG(id) INTO v_product_ids FROM public.products;
  
  IF v_product_ids IS NULL OR ARRAY_LENGTH(v_product_ids, 1) = 0 THEN
    RAISE EXCEPTION 'No hay productos disponibles en el sistema';
  END IF;
  
  RAISE NOTICE 'Productos disponibles: %', ARRAY_LENGTH(v_product_ids, 1);
  
  -- ============================================
  -- GENERAR 35 VENTAS PARA JINOTEPE
  -- ============================================
  
  FOR i IN 1..35 LOOP
    v_sale_subtotal := 0;
    v_sale_date := NOW() - (random() * 90 || ' days')::INTERVAL;
    
    -- Seleccionar un cajero aleatorio
    v_user_id := v_user_ids[1 + floor(random() * ARRAY_LENGTH(v_user_ids, 1))::INTEGER];
    
    -- Seleccionar método de pago aleatorio
    v_payment_method := v_payment_methods[1 + floor(random() * 3)::INTEGER];
    
    -- Obtener descuento antes de crear la venta
    v_discount := CASE WHEN random() > 0.7 THEN 50 + random() * 200 ELSE 0 END;
    
    -- Crear la venta
    INSERT INTO public.sales (
      invoice_number,
      branch_id,
      cashier_id,
      customer_name,
      customer_id,
      subtotal,
      tax,
      discount,
      total,
      payment_method,
      sale_date,
      status,
      created_at
    ) VALUES (
      'JIN-' || LPAD(i::TEXT, 6, '0'),
      v_jinotepe_id,
      v_user_id,
      v_customer_names[1 + floor(random() * ARRAY_LENGTH(v_customer_names, 1))::INTEGER],
      'CLIENTE-' || LPAD((1000 + i)::TEXT, 6, '0'),
      0,
      0,
      v_discount,
      0,
      v_payment_method,
      v_sale_date,
      'completado',
      v_sale_date
    ) RETURNING id INTO v_sale_id;
    
    -- Agregar 2-6 productos a la venta
    v_items_count := 2 + floor(random() * 5)::INTEGER;
    
    FOR j IN 1..v_items_count LOOP
      -- Seleccionar producto aleatorio
      v_random_product := v_product_ids[1 + floor(random() * ARRAY_LENGTH(v_product_ids, 1))::INTEGER];
      
      -- Obtener precio del producto
      SELECT price INTO v_unit_price 
      FROM public.products 
      WHERE id = v_random_product;
      
      -- Cantidad aleatoria según tipo de producto
      v_quantity := CASE 
        WHEN v_unit_price > 1000 THEN 1 + floor(random() * 2)::INTEGER
        WHEN v_unit_price > 500 THEN 1 + floor(random() * 3)::INTEGER
        ELSE 1 + floor(random() * 10)::INTEGER
      END;
      
      v_subtotal := v_quantity * v_unit_price;
      v_sale_subtotal := v_sale_subtotal + v_subtotal;
      
      -- Insertar item de venta
      INSERT INTO public.sale_items (
        sale_id,
        product_id,
        quantity,
        unit_price,
        subtotal,
        created_at
      ) VALUES (
        v_sale_id,
        v_random_product,
        v_quantity,
        v_unit_price,
        v_subtotal,
        v_sale_date
      );
    END LOOP;
    
    -- Calcular impuesto (15%)
    v_sale_tax := ROUND(v_sale_subtotal * 0.15, 2);
    
    -- Calcular total con descuento
    v_sale_total := v_sale_subtotal + v_sale_tax - v_discount;
    
    -- Actualizar totales de la venta
    UPDATE public.sales 
    SET 
      subtotal = v_sale_subtotal,
      tax = v_sale_tax,
      total = v_sale_total
    WHERE id = v_sale_id;
    
    -- Registrar cada 5 ventas
    IF i % 5 = 0 THEN
      RAISE NOTICE 'Generadas % ventas para Jinotepe...', i;
    END IF;
  END LOOP;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'VENTAS PARA JINOTEPE GENERADAS';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total de ventas: 35';
  RAISE NOTICE 'Sucursal: Jinotepe (JIN-001)';
  RAISE NOTICE 'Cajeros utilizados: %', ARRAY_LENGTH(v_user_ids, 1);
  RAISE NOTICE 'Productos utilizados: %', ARRAY_LENGTH(v_product_ids, 1);
  
END;
END $$;

-- ============================================
-- GENERAR DEVOLUCIONES DE EJEMPLO PARA JINOTEPE
-- ============================================

DO $$
DECLARE
  v_jinotepe_id UUID;
  v_user_id UUID;
  v_sale RECORD;
  v_return_id UUID;
  v_item RECORD;
  v_return_date TIMESTAMP;
  v_return_reasons TEXT[] := ARRAY[
    'Producto defectuoso',
    'Dimensiones incorrectas',
    'Mal funcionamiento',
    'No coincide con lo solicitado',
    'Empaque dañado',
    'Error en el pedido',
    'Cambio de decisión'
  ];
BEGIN
  -- Obtener ID de sucursal Jinotepe
  SELECT id INTO v_jinotepe_id FROM public.branches WHERE code = 'JIN-001' LIMIT 1;
  
  -- Obtener un usuario de Jinotepe
  SELECT id INTO v_user_id 
  FROM public.profiles 
  WHERE branch_id = v_jinotepe_id 
  AND is_active = true 
  LIMIT 1;
  
  IF v_user_id IS NULL THEN
    SELECT id INTO v_user_id FROM public.profiles WHERE is_active = true LIMIT 1;
  END IF;
  
  -- Generar 8 devoluciones de ventas de Jinotepe
  FOR v_sale IN 
    SELECT id, total, payment_method, customer_name, sale_date
    FROM public.sales 
    WHERE branch_id = v_jinotepe_id 
    ORDER BY random() 
    LIMIT 8
  LOOP
    v_return_date := v_sale.sale_date + (random() * 15 || ' days')::INTERVAL;
    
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
      return_date,
      created_at
    ) VALUES (
      'RET-JIN-' || LPAD((1000 + floor(random() * 10000)::INTEGER)::TEXT, 6, '0'),
      v_sale.id,
      v_jinotepe_id,
      v_user_id,
      v_sale.customer_name,
      v_return_reasons[1 + floor(random() * ARRAY_LENGTH(v_return_reasons, 1))::INTEGER],
      v_sale.total * (0.3 + random() * 0.7), -- 30-100% del total
      v_sale.payment_method,
      v_return_date,
      v_return_date
    ) RETURNING id INTO v_return_id;
    
    -- Copiar items de la venta a la devolución
    FOR v_item IN 
      SELECT product_id, quantity, unit_price, subtotal 
      FROM public.sale_items 
      WHERE sale_id = v_sale.id
      LIMIT 2 -- Limitar a 2 items por devolución
    LOOP
      INSERT INTO public.return_items (
        return_id,
        product_id,
        quantity,
        unit_price,
        subtotal,
        created_at
      ) VALUES (
        v_return_id,
        v_item.product_id,
        v_item.quantity,
        v_item.unit_price,
        v_item.subtotal,
        v_return_date
      );
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Devoluciones generadas para Jinotepe';
END $$;

-- ============================================
-- REGISTRAR VENTAS EN AUDIT LOGS
-- ============================================

DO $$
DECLARE
  v_jinotepe_id UUID;
  v_sale RECORD;
  v_branch_name TEXT;
  v_user_name TEXT;
BEGIN
  SELECT id INTO v_jinotepe_id FROM public.branches WHERE code = 'JIN-001' LIMIT 1;
  
  -- Registrar todas las nuevas ventas de Jinotepe en auditoría
  FOR v_sale IN 
    SELECT s.id, s.invoice_number, s.total, s.branch_id, s.cashier_id, s.sale_date
    FROM public.sales s
    WHERE s.branch_id = v_jinotepe_id
    AND s.created_at > NOW() - INTERVAL '1 hour'
  LOOP
    SELECT name INTO v_branch_name FROM public.branches WHERE id = v_jinotepe_id;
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
      COALESCE(v_user_name, 'Usuario'),
      'Cajero',
      v_sale.branch_id,
      v_branch_name,
      'Ventas',
      'create',
      'sale',
      v_sale.id,
      v_sale.invoice_number,
      'Venta registrada por C$ ' || ROUND(v_sale.total, 2) || ' en Sucursal Jinotepe',
      v_sale.sale_date
    );
  END LOOP;
  
  RAISE NOTICE 'Registros de auditoría generados para ventas de Jinotepe';
END $$;

COMMIT;

-- ============================================
-- VERIFICACIÓN FINAL
-- ============================================

-- Mostrar resumen de ventas por Jinotepe
SELECT 
  'RESUMEN DE VENTAS - SUCURSAL JINOTEPE' as "INFORMACIÓN",
  COUNT(*) as "Total Ventas",
  ROUND(SUM(total), 2) as "Ingresos Totales",
  ROUND(AVG(total), 2) as "Venta Promedio",
  MAX(total) as "Venta Mayor",
  MIN(total) as "Venta Menor"
FROM public.sales s
JOIN public.branches b ON s.branch_id = b.id
WHERE b.code = 'JIN-001';

-- Mostrar productos más vendidos en Jinotepe
SELECT 
  'PRODUCTOS MÁS VENDIDOS - JINOTEPE' as "INFORMACIÓN",
  p.name as "Producto",
  SUM(si.quantity) as "Cantidad",
  ROUND(SUM(si.subtotal), 2) as "Ingresos"
FROM public.sale_items si
JOIN public.products p ON si.product_id = p.id
JOIN public.sales s ON si.sale_id = s.id
JOIN public.branches b ON s.branch_id = b.id
WHERE b.code = 'JIN-001'
GROUP BY p.id, p.name
ORDER BY SUM(si.quantity) DESC
LIMIT 10;
