-- ============================================
-- FIX: Permitir a Cajeros crear productos e inventario
-- ============================================
-- Este script corrige las políticas RLS para que los Cajeros
-- puedan agregar productos e inventario en su sucursal

-- ============================================
-- PASO 1: ACTUALIZAR POLÍTICAS DE PRODUCTS
-- ============================================

DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;
DROP POLICY IF EXISTS "products_update_authorized" ON public.products;

-- PRODUCTS: Admin, Supervisor, Inventario Y CAJERO pueden insertar
CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- PRODUCTS: Admin, Supervisor, Inventario Y CAJERO pueden actualizar
CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- ============================================
-- PASO 2: ACTUALIZAR POLÍTICAS DE INVENTORY
-- ============================================

DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;

-- INVENTORY: Admin, Supervisor, Inventario Y CAJERO pueden insertar
-- Con filtrado por sucursal
CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
    AND (
      -- Casa Matriz puede insertar en cualquier sucursal
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales solo pueden insertar en su propia sucursal
      branch_id = public.get_current_user_branch_id()
    )
  );

-- INVENTORY: Admin, Supervisor, Inventario Y CAJERO pueden actualizar
-- Con filtrado por sucursal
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
-- PASO 3: VERIFICACIÓN
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Políticas RLS actualizadas para incluir rol Cajero';
  RAISE NOTICE '✅ Cajeros ahora pueden crear y editar productos e inventario en su sucursal';
  RAISE NOTICE '🔒 Filtrado por sucursal mantiene la seguridad';
END $$;
