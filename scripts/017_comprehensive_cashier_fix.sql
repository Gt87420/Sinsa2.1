-- ============================================
-- FIX COMPLETO: PERMISOS DE CAJERO
-- ============================================
-- Este script corrige todos los permisos RLS para que los Cajeros puedan:
-- 1. Crear y editar productos
-- 2. Crear y editar inventario en su sucursal
-- 3. Registrar ventas en su sucursal
-- 4. Procesar devoluciones en su sucursal

-- ============================================
-- PASO 1: ACTUALIZAR POLÍTICAS DE PRODUCTS
-- ============================================

-- Eliminar políticas antiguas
DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;
DROP POLICY IF EXISTS "products_update_authorized" ON public.products;

-- Permitir a Cajeros crear productos
CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- Permitir a Cajeros actualizar productos
CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- ============================================
-- PASO 2: ACTUALIZAR POLÍTICAS DE INVENTORY
-- ============================================

-- Eliminar política antigua
DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;

-- Permitir a Cajeros crear inventario en su sucursal
CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      -- Casa Matriz puede insertar en cualquier sucursal
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales (incluyendo Cajeros) solo pueden insertar en su propia sucursal
      branch_id = public.get_current_user_branch_id()
    )
  );

-- Permitir a Cajeros actualizar inventario en su sucursal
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

-- ============================================
-- PASO 3: ACTUALIZAR POLÍTICAS DE SALES
-- ============================================

-- Eliminar política antigua
DROP POLICY IF EXISTS "sales_insert_authorized" ON public.sales;

-- Permitir a Cajeros registrar ventas en su sucursal
CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    -- Cajeros pueden crear ventas donde ellos son el cajero
    -- Admins y Supervisores pueden crear cualquier venta
    (
      public.get_current_user_role() = 'Cajero' AND cashier_id = auth.uid()
      OR
      public.get_current_user_role() IN ('Administrador', 'Supervisor')
    )
    AND (
      -- Filtrado por sucursal
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 4: ACTUALIZAR POLÍTICAS DE RETURNS
-- ============================================

-- Eliminar política antigua
DROP POLICY IF EXISTS "returns_insert_authorized" ON public.returns;

-- Permitir a Cajeros procesar devoluciones en su sucursal
CREATE POLICY "returns_insert_authorized"
  ON public.returns FOR INSERT
  WITH CHECK (
    -- Cajeros pueden procesar devoluciones donde ellos son el procesador
    -- Admins y Supervisores pueden procesar cualquier devolución
    (
      public.get_current_user_role() = 'Cajero' AND processed_by = auth.uid()
      OR
      public.get_current_user_role() IN ('Administrador', 'Supervisor')
    )
    AND (
      -- Filtrado por sucursal
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 5: VERIFICACIÓN
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Políticas RLS actualizadas para incluir rol Cajero';
  RAISE NOTICE '✅ Cajeros ahora pueden:';
  RAISE NOTICE '   - Crear y editar productos';
  RAISE NOTICE '   - Crear y editar inventario en su sucursal';
  RAISE NOTICE '   - Registrar ventas en su sucursal';
  RAISE NOTICE '   - Procesar devoluciones en su sucursal';
  RAISE NOTICE '🔒 Seguridad: Cajeros solo pueden trabajar en su sucursal asignada';
END $$;
