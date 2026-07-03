-- Permitir acceso público a la tabla de sucursales
-- Esto es necesario para que la página de inicio pueda mostrar las sucursales
-- antes de que el usuario inicie sesión

-- Eliminar la política existente que requiere autenticación
DROP POLICY IF EXISTS "branches_select_all" ON public.branches;

-- Crear nueva política que permite acceso público para SELECT
-- Solo lectura, sin autenticación requerida
CREATE POLICY "branches_select_public"
  ON public.branches FOR SELECT
  USING (true);

-- Las demás políticas permanecen igual (requieren autenticación y rol de admin)
-- branches_insert_admin
-- branches_update_admin  
-- branches_delete_admin

-- Verificación
DO $$
BEGIN
  RAISE NOTICE '✅ Política de acceso público a branches creada exitosamente';
  RAISE NOTICE 'ℹ️  Ahora los usuarios no autenticados pueden ver la lista de sucursales';
END $$;
