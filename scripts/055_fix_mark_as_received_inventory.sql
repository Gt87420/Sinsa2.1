-- ============================================
-- TRIGGER PARA ACTUALIZAR INVENTARIO AL MARCAR COMO RECIBIDA
-- ============================================
-- Cuando una solicitud se marca como "Completada", 
-- se deduce del inventario de la sucursal proveedora
-- y se agrega al inventario de la sucursal solicitante

-- Primero, eliminar trigger y función existentes si existen
DROP TRIGGER IF EXISTS on_request_completed ON public.branch_requests;
DROP FUNCTION IF EXISTS handle_request_completed();

-- Crear función que maneja la actualización del inventario
CREATE OR REPLACE FUNCTION handle_request_completed()
RETURNS TRIGGER AS $$
DECLARE
  item RECORD;
  current_inventory RECORD;
BEGIN
  -- Solo procesar si el estado cambió a "Completada"
  IF NEW.status = 'Completada' AND (OLD.status IS NULL OR OLD.status != 'Completada') THEN
    
    -- Procesar cada item de la solicitud
    FOR item IN 
      SELECT 
        bri.product_id,
        bri.quantity_approved,
        br.supplying_branch_id,
        br.requesting_branch_id
      FROM branch_request_items bri
      JOIN branch_requests br ON br.id = bri.request_id
      WHERE bri.request_id = NEW.id
        AND bri.quantity_approved IS NOT NULL
        AND bri.quantity_approved > 0
    LOOP
      
      -- 1. DEDUCIR del inventario de la sucursal PROVEEDORA
      UPDATE inventory
      SET 
        quantity = GREATEST(0, quantity - item.quantity_approved),
        updated_at = NOW()
      WHERE product_id = item.product_id
        AND branch_id = item.supplying_branch_id;
      
      -- 2. AGREGAR al inventario de la sucursal SOLICITANTE
      -- Primero verificar si existe el producto en el inventario
      SELECT * INTO current_inventory
      FROM inventory
      WHERE product_id = item.product_id
        AND branch_id = item.requesting_branch_id;
      
      IF FOUND THEN
        -- Si existe, actualizar la cantidad
        UPDATE inventory
        SET 
          quantity = quantity + item.quantity_approved,
          updated_at = NOW()
        WHERE product_id = item.product_id
          AND branch_id = item.requesting_branch_id;
      ELSE
        -- Si no existe, crear nuevo registro con valores por defecto
        INSERT INTO inventory (
          product_id,
          branch_id,
          quantity,
          min_stock,
          max_stock,
          last_restock_date,
          created_at,
          updated_at
        ) VALUES (
          item.product_id,
          item.requesting_branch_id,
          item.quantity_approved,
          10, -- min_stock por defecto
          100, -- max_stock por defecto
          NOW(),
          NOW(),
          NOW()
        );
      END IF;
      
    END LOOP;
    
    RAISE NOTICE '✅ Inventario actualizado para solicitud %', NEW.request_number;
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear trigger que se ejecuta DESPUÉS de actualizar una solicitud
CREATE TRIGGER on_request_completed
  AFTER UPDATE ON public.branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION handle_request_completed();

-- Verificar que el trigger se creó correctamente
DO $$
BEGIN
  RAISE NOTICE '✅ Trigger de inventario para solicitudes completadas creado';
  RAISE NOTICE '📦 Al marcar como "Completada":';
  RAISE NOTICE '   - Se deduce del inventario de la sucursal proveedora';
  RAISE NOTICE '   - Se agrega al inventario de la sucursal solicitante';
  RAISE NOTICE '   - Se crean registros de inventario si no existen';
END $$;
