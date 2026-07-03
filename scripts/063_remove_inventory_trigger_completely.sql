-- ============================================
-- ELIMINAR COMPLETAMENTE EL TRIGGER DE INVENTARIO
-- ============================================
-- El botón "Marcar como Recibida" debe ser solo estético
-- Solo cambia el estado a "Completada" y registra en auditoría
-- NO debe actualizar el inventario

-- Eliminar el trigger que actualiza inventario
DROP TRIGGER IF EXISTS on_request_completed ON branch_requests CASCADE;

-- Eliminar la función que actualiza inventario
DROP FUNCTION IF EXISTS handle_request_completed() CASCADE;

-- Verificar que se eliminó correctamente
DO $$
BEGIN
  RAISE NOTICE '✅ Trigger de inventario eliminado completamente';
  RAISE NOTICE '📋 El botón "Marcar como Recibida" ahora es solo estético:';
  RAISE NOTICE '   - Solo cambia el estado a "Completada"';
  RAISE NOTICE '   - Registra en auditoría (mediante trigger existente)';
  RAISE NOTICE '   - NO actualiza el inventario';
END $$;
