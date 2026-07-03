-- Script para corregir los triggers de auditoría con el orden correcto de eliminación
-- Primero eliminamos los triggers, luego las funciones, y finalmente creamos las nuevas versiones

-- =====================================================
-- PASO 1: Eliminar triggers existentes
-- =====================================================

DROP TRIGGER IF EXISTS audit_sale_trigger ON sales;
DROP TRIGGER IF EXISTS audit_request_creation_trigger ON branch_requests;
DROP TRIGGER IF EXISTS audit_request_status_trigger ON branch_requests;

-- =====================================================
-- PASO 2: Eliminar funciones existentes
-- =====================================================

DROP FUNCTION IF EXISTS audit_sale_creation();
DROP FUNCTION IF EXISTS audit_request_creation();
DROP FUNCTION IF EXISTS audit_request_status_change();

-- =====================================================
-- PASO 3: Crear función para auditar ventas
-- =====================================================

CREATE OR REPLACE FUNCTION audit_sale_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_branch_name TEXT;
BEGIN
  -- Obtener nombre del usuario
  SELECT full_name INTO v_user_name
  FROM profiles
  WHERE user_id = NEW.user_id;

  -- Obtener nombre de la sucursal
  SELECT name INTO v_branch_name
  FROM branches
  WHERE id = NEW.branch_id;

  -- Insertar registro de auditoría
  INSERT INTO audit_logs (
    user_id,
    branch_id,
    action_type,
    table_name,
    record_id,
    details
  ) VALUES (
    NEW.user_id,
    NEW.branch_id,
    'CREATE',
    'sales',
    NEW.id,
    jsonb_build_object(
      'sale_id', NEW.id,
      'customer_name', NEW.customer_name,
      'total_amount', NEW.total_amount,
      'payment_method', NEW.payment_method,
      'user_name', COALESCE(v_user_name, 'Usuario desconocido'),
      'branch_name', COALESCE(v_branch_name, 'Sucursal desconocida'),
      'description', 'Venta registrada por ' || COALESCE(v_user_name, 'Usuario desconocido') || 
                     ' en ' || COALESCE(v_branch_name, 'Sucursal desconocida') ||
                     ' - Cliente: ' || COALESCE(NEW.customer_name, 'Sin nombre') ||
                     ' - Total: C$' || NEW.total_amount::TEXT
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PASO 4: Crear función para auditar creación de solicitudes
-- =====================================================

CREATE OR REPLACE FUNCTION audit_request_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
BEGIN
  -- Obtener nombre del usuario
  SELECT full_name INTO v_user_name
  FROM profiles
  WHERE user_id = NEW.requested_by;

  -- Obtener nombre de la sucursal solicitante
  SELECT name INTO v_requesting_branch
  FROM branches
  WHERE id = NEW.requesting_branch_id;

  -- Obtener nombre de la sucursal proveedora
  SELECT name INTO v_supplying_branch
  FROM branches
  WHERE id = NEW.supplying_branch_id;

  -- Insertar registro de auditoría
  INSERT INTO audit_logs (
    user_id,
    branch_id,
    action_type,
    table_name,
    record_id,
    details
  ) VALUES (
    NEW.requested_by,
    NEW.requesting_branch_id,
    'CREATE',
    'branch_requests',
    NEW.id,
    jsonb_build_object(
      'request_id', NEW.id,
      'requesting_branch', COALESCE(v_requesting_branch, 'Sucursal desconocida'),
      'supplying_branch', COALESCE(v_supplying_branch, 'Sucursal desconocida'),
      'status', NEW.status,
      'user_name', COALESCE(v_user_name, 'Usuario desconocido'),
      'description', 'Solicitud creada por ' || COALESCE(v_user_name, 'Usuario desconocido') ||
                     ' - De: ' || COALESCE(v_requesting_branch, 'Sucursal desconocida') ||
                     ' - Para: ' || COALESCE(v_supplying_branch, 'Sucursal desconocida')
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PASO 5: Crear función para auditar cambios de estado en solicitudes
-- =====================================================

CREATE OR REPLACE FUNCTION audit_request_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
  v_action_description TEXT;
BEGIN
  -- Solo auditar si el estado cambió
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    
    -- Obtener nombre del usuario que hizo el cambio
    SELECT full_name INTO v_user_name
    FROM profiles
    WHERE user_id = COALESCE(NEW.approved_by, NEW.requested_by);

    -- Obtener nombre de la sucursal solicitante
    SELECT name INTO v_requesting_branch
    FROM branches
    WHERE id = NEW.requesting_branch_id;

    -- Obtener nombre de la sucursal proveedora
    SELECT name INTO v_supplying_branch
    FROM branches
    WHERE id = NEW.supplying_branch_id;

    -- Determinar la descripción de la acción
    CASE NEW.status
      WHEN 'Aprobada' THEN
        v_action_description := 'Solicitud aprobada';
      WHEN 'Rechazada' THEN
        v_action_description := 'Solicitud rechazada';
      WHEN 'Completada' THEN
        v_action_description := 'Solicitud marcada como recibida';
      WHEN 'Cancelada' THEN
        v_action_description := 'Solicitud cancelada';
      ELSE
        v_action_description := 'Estado de solicitud actualizado a ' || NEW.status;
    END CASE;

    -- Insertar registro de auditoría
    INSERT INTO audit_logs (
      user_id,
      branch_id,
      action_type,
      table_name,
      record_id,
      details
    ) VALUES (
      COALESCE(NEW.approved_by, NEW.requested_by),
      NEW.requesting_branch_id,
      'UPDATE',
      'branch_requests',
      NEW.id,
      jsonb_build_object(
        'request_id', NEW.id,
        'old_status', OLD.status,
        'new_status', NEW.status,
        'requesting_branch', COALESCE(v_requesting_branch, 'Sucursal desconocida'),
        'supplying_branch', COALESCE(v_supplying_branch, 'Sucursal desconocida'),
        'user_name', COALESCE(v_user_name, 'Usuario desconocido'),
        'description', v_action_description || ' por ' || COALESCE(v_user_name, 'Usuario desconocido') ||
                       ' - De: ' || COALESCE(v_requesting_branch, 'Sucursal desconocida') ||
                       ' - Para: ' || COALESCE(v_supplying_branch, 'Sucursal desconocida')
      )
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- PASO 6: Crear triggers
-- =====================================================

-- Trigger para auditar ventas
CREATE TRIGGER audit_sale_trigger
  AFTER INSERT ON sales
  FOR EACH ROW
  EXECUTE FUNCTION audit_sale_creation();

-- Trigger para auditar creación de solicitudes
CREATE TRIGGER audit_request_creation_trigger
  AFTER INSERT ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_creation();

-- Trigger para auditar cambios de estado en solicitudes
CREATE TRIGGER audit_request_status_trigger
  AFTER UPDATE ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_status_change();

-- =====================================================
-- Verificación
-- =====================================================

-- Verificar que los triggers se crearon correctamente
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing
FROM information_schema.triggers
WHERE trigger_name IN (
  'audit_sale_trigger',
  'audit_request_creation_trigger',
  'audit_request_status_trigger'
)
ORDER BY event_object_table, trigger_name;
