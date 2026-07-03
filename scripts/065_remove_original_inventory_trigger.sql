-- =====================================================
-- ELIMINAR TRIGGER ORIGINAL DE INVENTARIO
-- =====================================================
-- Este script elimina el trigger original que actualiza
-- el inventario cuando se marca una solicitud como completada.
-- El trigger fue creado en el script 032_create_branch_requests.sql

-- Eliminar el trigger original
DROP TRIGGER IF EXISTS trigger_complete_branch_request ON public.branch_requests CASCADE;

-- Eliminar la función original
DROP FUNCTION IF EXISTS complete_branch_request() CASCADE;

-- Verificar que se eliminaron correctamente
DO $$
BEGIN
  -- Verificar que no existan triggers relacionados con inventario en branch_requests
  IF EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_class c ON t.tgrelid = c.oid
    WHERE c.relname = 'branch_requests'
    AND t.tgname LIKE '%complete%'
  ) THEN
    RAISE NOTICE 'ADVERTENCIA: Aún existen triggers de completado en branch_requests';
  ELSE
    RAISE NOTICE 'SUCCESS: Todos los triggers de inventario han sido eliminados';
  END IF;
END $$;
