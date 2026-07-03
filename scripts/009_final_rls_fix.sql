-- SOLUCIÓN DEFINITIVA PARA RECURSIÓN INFINITA EN RLS
-- Este script elimina TODAS las políticas problemáticas y las recrea correctamente

-- ============================================
-- PASO 1: ELIMINAR TODAS LAS POLÍTICAS EXISTENTES
-- ============================================

-- Eliminar políticas de profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_admin" ON public.profiles;

-- Eliminar políticas de products
DROP POLICY IF EXISTS "products_select_authenticated" ON public.products;
DROP POLICY IF EXISTS "products_insert_admin_supervisor" ON public.products;
DROP POLICY IF EXISTS "products_insert_authorized" ON public.products;
DROP POLICY IF EXISTS "products_update_admin_supervisor" ON public.products;
DROP POLICY IF EXISTS "products_update_authorized" ON public.products;
DROP POLICY IF EXISTS "products_delete_admin" ON public.products;

-- Eliminar políticas de inventory
DROP POLICY IF EXISTS "inventory_select_authenticated" ON public.inventory;
DROP POLICY IF EXISTS "inventory_insert_admin_supervisor" ON public.inventory;
DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_admin_supervisor" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;
DROP POLICY IF EXISTS "inventory_delete_admin" ON public.inventory;

-- Eliminar políticas de sales
DROP POLICY IF EXISTS "sales_select_authenticated" ON public.sales;
DROP POLICY IF EXISTS "sales_insert_cashier" ON public.sales;
DROP POLICY IF EXISTS "sales_insert_authorized" ON public.sales;
DROP POLICY IF EXISTS "sales_update_admin" ON public.sales;
DROP POLICY IF EXISTS "sales_delete_admin" ON public.sales;

-- Eliminar políticas de sale_items
DROP POLICY IF EXISTS "sale_items_select_authenticated" ON public.sale_items;
DROP POLICY IF EXISTS "sale_items_insert_authenticated" ON public.sale_items;

-- Eliminar políticas de returns
DROP POLICY IF EXISTS "returns_select_authenticated" ON public.returns;
DROP POLICY IF EXISTS "returns_insert_authenticated" ON public.returns;
DROP POLICY IF EXISTS "returns_insert_authorized" ON public.returns;
DROP POLICY IF EXISTS "returns_update_admin" ON public.returns;
DROP POLICY IF EXISTS "returns_delete_admin" ON public.returns;

-- Eliminar políticas de return_items
DROP POLICY IF EXISTS "return_items_select_authenticated" ON public.return_items;
DROP POLICY IF EXISTS "return_items_insert_authenticated" ON public.return_items;

-- Eliminar políticas de incidents
DROP POLICY IF EXISTS "incidents_select_authenticated" ON public.incidents;
DROP POLICY IF EXISTS "incidents_select_authorized" ON public.incidents;
DROP POLICY IF EXISTS "incidents_insert_authenticated" ON public.incidents;
DROP POLICY IF EXISTS "incidents_update_admin_supervisor" ON public.incidents;
DROP POLICY IF EXISTS "incidents_update_authorized" ON public.incidents;
DROP POLICY IF EXISTS "incidents_delete_admin" ON public.incidents;

-- Eliminar políticas de branches
DROP POLICY IF EXISTS "branches_select_authenticated" ON public.branches;
DROP POLICY IF EXISTS "branches_insert_admin" ON public.branches;
DROP POLICY IF EXISTS "branches_update_admin" ON public.branches;
DROP POLICY IF EXISTS "branches_delete_admin" ON public.branches;

-- ============================================
-- PASO 2: ELIMINAR FUNCIONES ANTIGUAS
-- ============================================

DROP FUNCTION IF EXISTS public.get_user_role(UUID);
DROP FUNCTION IF EXISTS public.user_has_role(user_role[]);

-- ============================================
-- PASO 3: CREAR FUNCIÓN SECURITY DEFINER PARA OBTENER ROL
-- ============================================

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  user_role_result user_role;
BEGIN
  -- Esta función bypasea RLS para evitar recursión
  SELECT role INTO user_role_result
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
  
  RETURN user_role_result;
END;
$$;

-- ============================================
-- PASO 4: CREAR POLÍTICAS SIMPLES Y SEGURAS
-- ============================================

-- PROFILES: Todos pueden ver todos los perfiles (necesario para el sistema)
CREATE POLICY "profiles_select_all"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- PROFILES: Solo admins pueden insertar nuevos usuarios
CREATE POLICY "profiles_insert_admin"
  ON public.profiles FOR INSERT
  WITH CHECK (
    public.get_current_user_role() = 'Administrador'
  );

-- PROFILES: Usuarios pueden actualizar su propio perfil, admins pueden actualizar cualquiera
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (
    auth.uid() = id OR 
    public.get_current_user_role() = 'Administrador'
  );

-- PROFILES: Solo admins pueden eliminar usuarios
CREATE POLICY "profiles_delete_admin"
  ON public.profiles FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- PRODUCTS: Todos pueden ver productos
CREATE POLICY "products_select_all"
  ON public.products FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- PRODUCTS: Admin, Supervisor e Inventario pueden insertar
CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
  );

-- PRODUCTS: Admin, Supervisor e Inventario pueden actualizar
CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
  );

-- PRODUCTS: Solo admins pueden eliminar
CREATE POLICY "products_delete_admin"
  ON public.products FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- INVENTORY: Todos pueden ver inventario
CREATE POLICY "inventory_select_all"
  ON public.inventory FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- INVENTORY: Admin, Supervisor e Inventario pueden insertar
CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
  );

-- INVENTORY: Admin, Supervisor e Inventario pueden actualizar
CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
  );

-- INVENTORY: Solo admins pueden eliminar
CREATE POLICY "inventory_delete_admin"
  ON public.inventory FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- SALES: Todos pueden ver ventas
CREATE POLICY "sales_select_all"
  ON public.sales FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- SALES: Cajeros pueden crear ventas donde ellos son el cajero, admins/supervisores pueden crear cualquier venta
CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    cashier_id = auth.uid() OR
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
  );

-- SALES: Solo admins y supervisores pueden actualizar
CREATE POLICY "sales_update_admin_supervisor"
  ON public.sales FOR UPDATE
  USING (public.get_current_user_role() IN ('Administrador', 'Supervisor'));

-- SALES: Solo admins pueden eliminar
CREATE POLICY "sales_delete_admin"
  ON public.sales FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- SALE_ITEMS: Todos pueden ver items de venta
CREATE POLICY "sale_items_select_all"
  ON public.sale_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- SALE_ITEMS: Todos los autenticados pueden insertar (se valida en la venta)
CREATE POLICY "sale_items_insert_all"
  ON public.sale_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- RETURNS: Todos pueden ver devoluciones
CREATE POLICY "returns_select_all"
  ON public.returns FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- RETURNS: Usuario que procesa debe ser el autenticado, o admin/supervisor
CREATE POLICY "returns_insert_authorized"
  ON public.returns FOR INSERT
  WITH CHECK (
    processed_by = auth.uid() OR
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
  );

-- RETURNS: Solo admins y supervisores pueden actualizar
CREATE POLICY "returns_update_admin_supervisor"
  ON public.returns FOR UPDATE
  USING (public.get_current_user_role() IN ('Administrador', 'Supervisor'));

-- RETURNS: Solo admins pueden eliminar
CREATE POLICY "returns_delete_admin"
  ON public.returns FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- RETURN_ITEMS: Todos pueden ver items de devolución
CREATE POLICY "return_items_select_all"
  ON public.return_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- RETURN_ITEMS: Todos los autenticados pueden insertar (se valida en la devolución)
CREATE POLICY "return_items_insert_all"
  ON public.return_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- INCIDENTS: Usuarios ven sus propios incidentes o los asignados a ellos, admins/supervisores ven todos
CREATE POLICY "incidents_select_authorized"
  ON public.incidents FOR SELECT
  USING (
    reported_by = auth.uid() OR
    assigned_to = auth.uid() OR
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
  );

-- INCIDENTS: Todos pueden reportar incidentes
CREATE POLICY "incidents_insert_all"
  ON public.incidents FOR INSERT
  WITH CHECK (reported_by = auth.uid());

-- INCIDENTS: Solo admins y supervisores pueden actualizar
CREATE POLICY "incidents_update_admin_supervisor"
  ON public.incidents FOR UPDATE
  USING (public.get_current_user_role() IN ('Administrador', 'Supervisor'));

-- INCIDENTS: Solo admins pueden eliminar
CREATE POLICY "incidents_delete_admin"
  ON public.incidents FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- BRANCHES: Todos pueden ver sucursales
CREATE POLICY "branches_select_all"
  ON public.branches FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- BRANCHES: Solo admins pueden insertar
CREATE POLICY "branches_insert_admin"
  ON public.branches FOR INSERT
  WITH CHECK (public.get_current_user_role() = 'Administrador');

-- BRANCHES: Solo admins pueden actualizar
CREATE POLICY "branches_update_admin"
  ON public.branches FOR UPDATE
  USING (public.get_current_user_role() = 'Administrador');

-- BRANCHES: Solo admins pueden eliminar
CREATE POLICY "branches_delete_admin"
  ON public.branches FOR DELETE
  USING (public.get_current_user_role() = 'Administrador');

-- ============================================
-- PASO 5: VERIFICACIÓN
-- ============================================

-- Verificar que todas las tablas tienen RLS habilitado
DO $$
BEGIN
  RAISE NOTICE 'RLS habilitado en profiles: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'profiles');
  RAISE NOTICE 'RLS habilitado en products: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'products');
  RAISE NOTICE 'RLS habilitado en inventory: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'inventory');
  RAISE NOTICE 'RLS habilitado en sales: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'sales');
  RAISE NOTICE 'RLS habilitado en sale_items: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'sale_items');
  RAISE NOTICE 'RLS habilitado en returns: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'returns');
  RAISE NOTICE 'RLS habilitado en return_items: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'return_items');
  RAISE NOTICE 'RLS habilitado en incidents: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'incidents');
  RAISE NOTICE 'RLS habilitado en branches: %', (SELECT relrowsecurity FROM pg_class WHERE relname = 'branches');
  RAISE NOTICE '✅ Script completado exitosamente';
END $$;
