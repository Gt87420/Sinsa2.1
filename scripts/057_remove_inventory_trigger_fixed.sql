-- Eliminar el trigger y la función que actualiza el inventario automáticamente
-- Ahora marcar como recibida será solo estético

-- Primero eliminar el trigger (si existe)
DROP TRIGGER IF EXISTS on_request_completed ON branch_requests;

-- Luego eliminar la función (ahora que no hay dependencias)
DROP FUNCTION IF EXISTS handle_request_completed();

-- Verificar que se eliminaron correctamente
DO $$
BEGIN
  RAISE NOTICE 'Trigger y función eliminados correctamente. Ahora marcar como recibida es solo estético.';
END $$;
