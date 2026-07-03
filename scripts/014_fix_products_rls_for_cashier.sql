-- Corregir políticas RLS para permitir que Cajeros creen productos
-- Este script actualiza las políticas de products e inventory

-- ============================================
-- ELIMINAR POLÍTICAS EXISTENTES DE PRODUCTS
-- ============================================

DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;
DROP POLICY IF EXISTS "products_update_authorized" ON public.products;

-- ============================================
-- RECREAR POLÍTICAS INCLUYENDO CAJERO
-- ============================================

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
-- ACTUALIZAR POLÍTICAS DE INVENTORY
-- ============================================

DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;

-- INVENTORY: Admin, Supervisor, Inventario Y CAJERO pueden insertar
CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- INVENTORY: Admin, Supervisor, Inventario Y CAJERO pueden actualizar
CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario', 'Cajero')
  );

-- ============================================
-- VERIFICACIÓN
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Políticas RLS actualizadas para incluir rol Cajero';
  RAISE NOTICE '✅ Cajeros ahora pueden crear y editar productos e inventario';
END $$;
