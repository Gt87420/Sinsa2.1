-- Fix infinite recursion in RLS policies
-- This script creates a security definer function to check user roles
-- and updates all policies to use this function instead of querying profiles directly

-- Step 1: Create a security definer function to check user role
-- This function bypasses RLS, preventing infinite recursion
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role_result user_role;
BEGIN
  SELECT role INTO user_role_result
  FROM public.profiles
  WHERE id = user_id;
  
  RETURN user_role_result;
END;
$$;

-- Step 2: Create helper function to check if user has required role
CREATE OR REPLACE FUNCTION public.user_has_role(required_roles user_role[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_role user_role;
BEGIN
  current_role := public.get_user_role(auth.uid());
  RETURN current_role = ANY(required_roles);
END;
$$;

-- Step 3: Drop all existing problematic policies
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;

DROP POLICY IF EXISTS "products_insert_admin_supervisor" ON public.products;
DROP POLICY IF EXISTS "products_update_admin_supervisor" ON public.products;

DROP POLICY IF EXISTS "inventory_insert_admin_supervisor" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_admin_supervisor" ON public.inventory;

DROP POLICY IF EXISTS "sales_insert_cashier" ON public.sales;
DROP POLICY IF EXISTS "returns_insert_authenticated" ON public.returns;

DROP POLICY IF EXISTS "incidents_select_authenticated" ON public.incidents;
DROP POLICY IF EXISTS "incidents_update_admin_supervisor" ON public.incidents;

-- Step 4: Create new non-recursive policies for profiles
CREATE POLICY "profiles_select_all"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "profiles_insert_admin"
  ON public.profiles FOR INSERT
  WITH CHECK (public.user_has_role(ARRAY['Administrador']::user_role[]));

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (
    auth.uid() = id OR 
    public.user_has_role(ARRAY['Administrador']::user_role[])
  );

CREATE POLICY "profiles_delete_admin"
  ON public.profiles FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 5: Create new policies for products
CREATE POLICY "products_insert_authorized"
  ON public.products FOR INSERT
  WITH CHECK (public.user_has_role(ARRAY['Administrador', 'Supervisor', 'Inventario']::user_role[]));

CREATE POLICY "products_update_authorized"
  ON public.products FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador', 'Supervisor', 'Inventario']::user_role[]));

CREATE POLICY "products_delete_admin"
  ON public.products FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 6: Create new policies for inventory
CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (public.user_has_role(ARRAY['Administrador', 'Supervisor', 'Inventario']::user_role[]));

CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador', 'Supervisor', 'Inventario']::user_role[]));

CREATE POLICY "inventory_delete_admin"
  ON public.inventory FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 7: Create new policies for sales
CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    cashier_id = auth.uid() OR
    public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[])
  );

CREATE POLICY "sales_update_admin"
  ON public.sales FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[]));

CREATE POLICY "sales_delete_admin"
  ON public.sales FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 8: Create new policies for returns
CREATE POLICY "returns_insert_authorized"
  ON public.returns FOR INSERT
  WITH CHECK (
    processed_by = auth.uid() OR
    public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[])
  );

CREATE POLICY "returns_update_admin"
  ON public.returns FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[]));

CREATE POLICY "returns_delete_admin"
  ON public.returns FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 9: Create new policies for incidents
CREATE POLICY "incidents_select_authorized"
  ON public.incidents FOR SELECT
  USING (
    reported_by = auth.uid() OR
    assigned_to = auth.uid() OR
    public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[])
  );

CREATE POLICY "incidents_update_authorized"
  ON public.incidents FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador', 'Supervisor']::user_role[]));

CREATE POLICY "incidents_delete_admin"
  ON public.incidents FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

-- Step 10: Add branches policies for Nicaragua
CREATE POLICY "branches_insert_admin"
  ON public.branches FOR INSERT
  WITH CHECK (public.user_has_role(ARRAY['Administrador']::user_role[]));

CREATE POLICY "branches_update_admin"
  ON public.branches FOR UPDATE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));

CREATE POLICY "branches_delete_admin"
  ON public.branches FOR DELETE
  USING (public.user_has_role(ARRAY['Administrador']::user_role[]));
