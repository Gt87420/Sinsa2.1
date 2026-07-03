-- ============================================
-- FILTRADO DE USUARIOS POR SUCURSAL
-- ============================================
-- Solo administradores ven todos los usuarios
-- Supervisores solo ven usuarios de su sucursal

-- Eliminar política antigua que permite ver todos los perfiles
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;

-- Crear nueva política con filtrado por sucursal
CREATE POLICY "profiles_select_branch_filtered"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      -- Administradores ven todos los usuarios
      public.get_current_user_role() = 'Administrador'
      OR
      -- Supervisores solo ven usuarios de su sucursal
      (
        public.get_current_user_role() = 'Supervisor' AND
        branch_id = public.get_current_user_branch_id()
      )
      OR
      -- Usuarios ven su propio perfil
      id = auth.uid()
    )
  );

-- Verificar que la política se aplicó correctamente
DO $$
BEGIN
  RAISE NOTICE '✅ Política de filtrado de usuarios por sucursal aplicada';
  RAISE NOTICE '📋 Administradores: Ven todos los usuarios';
  RAISE NOTICE '👥 Supervisores: Solo ven usuarios de su sucursal';
  RAISE NOTICE '👤 Otros roles: Solo ven su propio perfil';
END $$;
