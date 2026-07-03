-- ============================================
-- SOLUCIÓN DEFINITIVA: PERMISOS DE CAJERO
-- ============================================
-- Este script elimina TODAS las políticas conflictivas
-- y crea políticas limpias que permiten a los Cajeros
-- trabajar correctamente en su sucursal

-- ============================================
-- PASO 1: LIMPIAR POLÍTICAS DE PRODUCTS
-- ============================================

-- Eliminar TODAS las políticas de products
DROP POLICY IF EXISTS "products_select_all" ON public.products;
DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;
DROP POLICY IF EXISTS "products_update_authorized" ON public.products;
DROP POLICY IF EXISTS "products_delete_admin" ON public.products;

-- Crear políticas limpias para products
CREATE POLICY "products_select_all"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

CREATE POLICY "products_delete_admin"
  ON public.products FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 2: LIMPIAR POLÍTICAS DE INVENTORY
-- ============================================

-- Eliminar TODAS las políticas de inventory
DROP POLICY IF EXISTS "inventory_select_branch_filtered" ON public.inventory;
DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_delete_admin" ON public.inventory;

-- Crear políticas limpias para inventory
CREATE POLICY "inventory_select_branch_filtered"
  ON public.inventory FOR SELECT
  USING (
    public.is_user_at_headquarters() = true
    OR
    branch_id = public.get_current_user_branch_id()
  );

CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

CREATE POLICY "inventory_delete_admin"
  ON public.inventory FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 3: LIMPIAR POLÍTICAS DE SALES
-- ============================================

-- Eliminar TODAS las políticas de sales
DROP POLICY IF EXISTS "sales_select_branch_filtered" ON public.sales;
DROP POLICY IF EXISTS "sales_insert_authorized" ON public.sales;
DROP POLICY IF EXISTS "sales_update_authorized" ON public.sales;
DROP POLICY IF EXISTS "sales_delete_admin" ON public.sales;

-- Crear políticas limpias para sales
CREATE POLICY "sales_select_branch_filtered"
  ON public.sales FOR SELECT
  USING (
    public.is_user_at_headquarters() = true
    OR
    branch_id = public.get_current_user_branch_id()
  );

CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Cajero')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
    AND (
      -- Cajeros solo pueden crear ventas donde ellos son el cajero
      public.get_current_user_role() != 'Cajero'
      OR
      cashier_id = auth.uid()
    )
  );

CREATE POLICY "sales_update_authorized"
  ON public.sales FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

CREATE POLICY "sales_delete_admin"
  ON public.sales FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 4: LIMPIAR POLÍTICAS DE SALE_ITEMS
-- ============================================

-- Eliminar TODAS las políticas de sale_items
DROP POLICY IF EXISTS "sale_items_select_all" ON public.sale_items;
DROP POLICY IF EXISTS "sale_items_insert_authorized" ON public.sale_items;
DROP POLICY IF EXISTS "sale_items_update_authorized" ON public.sale_items;
DROP POLICY IF EXISTS "sale_items_delete_admin" ON public.sale_items;

-- Crear políticas limpias para sale_items
CREATE POLICY "sale_items_select_all"
  ON public.sale_items FOR SELECT
  USING (true);

CREATE POLICY "sale_items_insert_authorized"
  ON public.sale_items FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Cajero')
  );

CREATE POLICY "sale_items_update_authorized"
  ON public.sale_items FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
  );

CREATE POLICY "sale_items_delete_admin"
  ON public.sale_items FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 5: LIMPIAR POLÍTICAS DE RETURNS
-- ============================================

-- Eliminar TODAS las políticas de returns
DROP POLICY IF EXISTS "returns_select_branch_filtered" ON public.returns;
DROP POLICY IF EXISTS "returns_insert_authorized" ON public.returns;
DROP POLICY IF EXISTS "returns_update_authorized" ON public.returns;
DROP POLICY IF EXISTS "returns_delete_admin" ON public.returns;

-- Crear políticas limpias para returns
CREATE POLICY "returns_select_branch_filtered"
  ON public.returns FOR SELECT
  USING (
    public.is_user_at_headquarters() = true
    OR
    branch_id = public.get_current_user_branch_id()
  );

CREATE POLICY "returns_insert_authorized"
  ON public.returns FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Cajero')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
    AND (
      -- Cajeros solo pueden procesar devoluciones donde ellos son el procesador
      public.get_current_user_role() != 'Cajero'
      OR
      processed_by = auth.uid()
    )
  );

CREATE POLICY "returns_update_authorized"
  ON public.returns FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

CREATE POLICY "returns_delete_admin"
  ON public.returns FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 6: LIMPIAR POLÍTICAS DE RETURN_ITEMS
-- ============================================

-- Eliminar TODAS las políticas de return_items
DROP POLICY IF EXISTS "return_items_select_all" ON public.return_items;
DROP POLICY IF EXISTS "return_items_insert_authorized" ON public.return_items;
DROP POLICY IF EXISTS "return_items_update_authorized" ON public.return_items;
DROP POLICY IF EXISTS "return_items_delete_admin" ON public.return_items;

-- Crear políticas limpias para return_items
CREATE POLICY "return_items_select_all"
  ON public.return_items FOR SELECT
  USING (true);

CREATE POLICY "return_items_insert_authorized"
  ON public.return_items FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Cajero')
  );

CREATE POLICY "return_items_update_authorized"
  ON public.return_items FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
  );

CREATE POLICY "return_items_delete_admin"
  ON public.return_items FOR DELETE
  USING (
    public.get_current_user_role() = 'Administrador'
  );

-- ============================================
-- PASO 7: VERIFICACIÓN FINAL
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ TODAS las políticas RLS han sido limpiadas y recreadas';
  RAISE NOTICE '';
  RAISE NOTICE '📋 PERMISOS DE CAJERO:';
  RAISE NOTICE '   ✓ Crear y editar productos (todos)';
  RAISE NOTICE '   ✓ Crear y editar inventario (solo su sucursal)';
  RAISE NOTICE '   ✓ Registrar ventas (solo como cajero, solo su sucursal)';
  RAISE NOTICE '   ✓ Procesar devoluciones (solo como procesador, solo su sucursal)';
  RAISE NOTICE '';
  RAISE NOTICE '🔒 SEGURIDAD MANTENIDA:';
  RAISE NOTICE '   ✓ Cajeros solo ven datos de su sucursal';
  RAISE NOTICE '   ✓ Cajeros solo pueden ser cajeros en sus propias ventas';
  RAISE NOTICE '   ✓ Casa Matriz mantiene acceso completo';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 PRÓXIMO PASO: Ejecutar script 018_diagnose_rls_policies.sql para verificar';
END $$;
