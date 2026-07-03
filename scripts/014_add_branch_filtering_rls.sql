-- ============================================
-- FILTRADO POR SUCURSAL - ROW LEVEL SECURITY
-- ============================================
-- Este script implementa el filtrado automático donde:
-- - Usuarios de sucursales solo ven datos de su sucursal
-- - Usuarios de Casa Matriz ven todos los datos

-- ============================================
-- PASO 1: CREAR FUNCIÓN PARA OBTENER BRANCH_ID DEL USUARIO
-- ============================================

CREATE OR REPLACE FUNCTION public.get_current_user_branch_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  user_branch_id UUID;
BEGIN
  SELECT branch_id INTO user_branch_id
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
  
  RETURN user_branch_id;
END;
$$;

-- ============================================
-- PASO 2: CREAR FUNCIÓN PARA VERIFICAR SI ES CASA MATRIZ
-- ============================================

CREATE OR REPLACE FUNCTION public.is_user_at_headquarters()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  is_hq BOOLEAN;
BEGIN
  SELECT b.is_headquarters INTO is_hq
  FROM public.profiles p
  JOIN public.branches b ON p.branch_id = b.id
  WHERE p.id = auth.uid()
  LIMIT 1;
  
  RETURN COALESCE(is_hq, false);
END;
$$;

-- ============================================
-- PASO 3: ACTUALIZAR POLÍTICAS DE INVENTORY
-- ============================================

-- Eliminar política antigua
DROP POLICY IF EXISTS "inventory_select_all" ON public.inventory;

-- Nueva política con filtrado por sucursal
CREATE POLICY "inventory_select_branch_filtered"
  ON public.inventory FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      -- Casa Matriz ve todo
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales solo ven su inventario
      branch_id = public.get_current_user_branch_id()
    )
  );

-- Actualizar política de INSERT para asignar branch_id automáticamente
DROP POLICY IF EXISTS "inventory_insert_authorized" ON public.inventory;

CREATE POLICY "inventory_insert_authorized"
  ON public.inventory FOR INSERT
  WITH CHECK (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
    AND (
      -- Casa Matriz puede insertar en cualquier sucursal
      public.is_user_at_headquarters() = true
      OR
      -- Sucursales solo pueden insertar en su propia sucursal
      branch_id = public.get_current_user_branch_id()
    )
  );

-- Actualizar política de UPDATE
DROP POLICY IF EXISTS "inventory_update_authorized" ON public.inventory;

CREATE POLICY "inventory_update_authorized"
  ON public.inventory FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor', 'Inventario')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 4: ACTUALIZAR POLÍTICAS DE SALES
-- ============================================

DROP POLICY IF EXISTS "sales_select_all" ON public.sales;

CREATE POLICY "sales_select_branch_filtered"
  ON public.sales FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

DROP POLICY IF EXISTS "sales_insert_authorized" ON public.sales;

CREATE POLICY "sales_insert_authorized"
  ON public.sales FOR INSERT
  WITH CHECK (
    (cashier_id = auth.uid() OR public.get_current_user_role() IN ('Administrador', 'Supervisor'))
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

DROP POLICY IF EXISTS "sales_update_admin_supervisor" ON public.sales;

CREATE POLICY "sales_update_admin_supervisor"
  ON public.sales FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 5: ACTUALIZAR POLÍTICAS DE RETURNS
-- ============================================

DROP POLICY IF EXISTS "returns_select_all" ON public.returns;

CREATE POLICY "returns_select_branch_filtered"
  ON public.returns FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

DROP POLICY IF EXISTS "returns_insert_authorized" ON public.returns;

CREATE POLICY "returns_insert_authorized"
  ON public.returns FOR INSERT
  WITH CHECK (
    (processed_by = auth.uid() OR public.get_current_user_role() IN ('Administrador', 'Supervisor'))
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

DROP POLICY IF EXISTS "returns_update_admin_supervisor" ON public.returns;

CREATE POLICY "returns_update_admin_supervisor"
  ON public.returns FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 6: ACTUALIZAR POLÍTICAS DE INCIDENTS
-- ============================================

DROP POLICY IF EXISTS "incidents_select_authorized" ON public.incidents;

CREATE POLICY "incidents_select_branch_filtered"
  ON public.incidents FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      reported_by = auth.uid() OR
      assigned_to = auth.uid() OR
      public.get_current_user_role() IN ('Administrador', 'Supervisor') AND (
        public.is_user_at_headquarters() = true
        OR
        branch_id = public.get_current_user_branch_id()
      )
    )
  );

DROP POLICY IF EXISTS "incidents_insert_all" ON public.incidents;

CREATE POLICY "incidents_insert_branch_filtered"
  ON public.incidents FOR INSERT
  WITH CHECK (
    reported_by = auth.uid()
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

DROP POLICY IF EXISTS "incidents_update_admin_supervisor" ON public.incidents;

CREATE POLICY "incidents_update_admin_supervisor"
  ON public.incidents FOR UPDATE
  USING (
    public.get_current_user_role() IN ('Administrador', 'Supervisor')
    AND (
      public.is_user_at_headquarters() = true
      OR
      branch_id = public.get_current_user_branch_id()
    )
  );

-- ============================================
-- PASO 7: VERIFICACIÓN
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Políticas de filtrado por sucursal implementadas';
  RAISE NOTICE '📋 Tablas con filtrado: inventory, sales, returns, incidents';
  RAISE NOTICE '🏢 Casa Matriz: Ve todos los datos';
  RAISE NOTICE '🏪 Sucursales: Solo ven sus propios datos';
END $$;
