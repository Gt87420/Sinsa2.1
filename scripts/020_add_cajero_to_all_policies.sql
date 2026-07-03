-- ============================================
-- AGREGAR CAJERO A TODAS LAS POLÍTICAS RLS
-- ============================================
-- Este script agrega el rol "Cajero" a todas las políticas necesarias
-- para que puedan crear productos, inventario y ventas

-- ============================================
-- PASO 1: ACTUALIZAR POLÍTICA DE INSERT EN INVENTORY
-- ============================================

DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;

CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    -- Agregado 'Cajero' a los roles permitidos
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      -- Casa Matriz puede insertar en cualquier sucursal
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales solo pueden insertar en su propia sucursal
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 2: ACTUALIZAR POLÍTICA DE UPDATE EN INVENTORY
-- ============================================

DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;

CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (
    -- Agregado 'Cajero' a los roles permitidos
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 3: ACTUALIZAR POLÍTICA DE SELECT EN INVENTORY
-- ============================================

DROP POLICY IF EXISTS "inventory_select_branch_filtered" ON public.inventory;

CREATE POLICY "inventory_select_branch_filtered"
  ON public.inventory FOR SELECT
  USING (
    -- Todos los usuarios autenticados pueden ver inventario de su sucursal
    auth.uid() IS NOT NULL AND (
      -- Casa Matriz ve todo
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales solo ven su inventario
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 4: ACTUALIZAR POLÍTICA DE INSERT EN PRODUCTS
-- ============================================

DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;

CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (
    -- Agregado 'Cajero' a los roles permitidos
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- ============================================
-- PASO 5: ACTUALIZAR POLÍTICA DE UPDATE EN PRODUCTS
-- ============================================

DROP POLICY IF EXISTS "products_update_authorized" ON public.products;

CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (
    -- Agregado 'Cajero' a los roles permitidos
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- ============================================
-- PASO 6: ACTUALIZAR POLÍTICA DE SELECT EN PRODUCTS
-- ============================================

DROP POLICY IF EXISTS "products_select_all" ON public.products;

CREATE POLICY "products_select_all"
  ON public.products FOR SELECT
  USING (
    -- Todos los usuarios autenticados pueden ver productos
    auth.uid() IS NOT NULL
  );

-- ============================================
-- PASO 7: ACTUALIZAR POLÍTICA DE INSERT EN SALES
-- ============================================

DROP POLICY IF EXISTS "sales_insert_authorized" ON public.sales;

CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    -- Cajeros pueden crear ventas donde ellos son el cashier
    (
      cashier_id = auth.uid() 
      OR 
      public.get_current_user_role() IN ('Administrador', 'Supervisor')
    )
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 8: ACTUALIZAR POLÍTICA DE SELECT EN SALE_ITEMS
-- ============================================

DROP POLICY IF EXISTS "sale_items_select_all" ON public.sale_items;

CREATE POLICY "sale_items_select_all"
  ON public.sale_items FOR SELECT
  USING (
    -- Todos los usuarios autenticados pueden ver items de venta
    auth.uid() IS NOT NULL
  );

-- ============================================
-- PASO 9: ACTUALIZAR POLÍTICA DE INSERT EN SALE_ITEMS
-- ============================================

DROP POLICY IF EXISTS "sale_items_insert_authorized" ON public.sale_items;

CREATE POLICY "sale_items_insert_authorized"
  ON public.sale_items FOR INSERT
  WITH CHECK (
    -- Todos los usuarios autenticados pueden insertar items de venta
    auth.uid() IS NOT NULL
  );

-- ============================================
-- PASO 10: VERIFICACIÓN
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Políticas RLS actualizadas para incluir rol Cajero';
  RAISE NOTICE '📋 Tablas actualizadas: products, inventory, sales, sale_items';
  RAISE NOTICE '👤 Cajeros ahora pueden:';
  RAISE NOTICE '   - Crear y editar productos';
  RAISE NOTICE '   - Crear y editar inventario en su sucursal';
  RAISE NOTICE '   - Crear ventas en su sucursal';
  RAISE NOTICE '   - Ver productos e inventario de su sucursal';
END $$;
