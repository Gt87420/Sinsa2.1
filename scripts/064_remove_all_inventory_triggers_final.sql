-- =====================================================
-- ELIMINAR TODOS LOS TRIGGERS DE INVENTARIO EN BRANCH_REQUESTS
-- =====================================================
-- Este script elimina TODOS los triggers y funciones que actualizan
-- el inventario cuando se marca una solicitud como recibida.
-- El botón será SOLO ESTÉTICO y no afectará el inventario.

-- Paso 1: Eliminar todos los triggers relacionados con branch_requests e inventory
DROP TRIGGER IF EXISTS update_inventory_on_request_completed ON branch_requests CASCADE;
DROP TRIGGER IF EXISTS on_request_completed ON branch_requests CASCADE;
DROP TRIGGER IF EXISTS handle_request_completion ON branch_requests CASCADE;
DROP TRIGGER IF EXISTS update_inventory_on_completion ON branch_requests CASCADE;

-- Paso 2: Eliminar todas las funciones relacionadas con actualización de inventario en requests
DROP FUNCTION IF EXISTS handle_request_completed() CASCADE;
DROP FUNCTION IF EXISTS update_inventory_on_request_completion() CASCADE;
DROP FUNCTION IF EXISTS process_request_inventory() CASCADE;
DROP FUNCTION IF EXISTS handle_branch_request_completion() CASCADE;

-- Paso 3: Verificar que no existan otros triggers ocultos
DO $$
DECLARE
    trigger_record RECORD;
BEGIN
    FOR trigger_record IN 
        SELECT tgname, tgrelid::regclass as table_name
        FROM pg_trigger
        WHERE tgrelid = 'branch_requests'::regclass
        AND tgname LIKE '%inventory%'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON %s CASCADE', trigger_record.tgname, trigger_record.table_name);
        RAISE NOTICE 'Eliminado trigger: % en tabla %', trigger_record.tgname, trigger_record.table_name;
    END LOOP;
END $$;

-- Confirmación
SELECT 'Todos los triggers de inventario en branch_requests han sido eliminados.' as status;
SELECT 'El botón "Marcar como Recibida" ahora es SOLO ESTÉTICO.' as info;
SELECT 'Solo cambiará el estado a Completada y registrará en auditoría.' as info2;
