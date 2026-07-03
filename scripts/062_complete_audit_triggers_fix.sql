-- Script definitivo para corregir los triggers de auditoría
-- Elimina todo con CASCADE y recrea correctamente

-- ============================================
-- PASO 1: Eliminar TODAS las funciones con CASCADE
-- ============================================

-- Esto eliminará automáticamente todos los triggers que dependen de estas funciones
DROP FUNCTION IF EXISTS audit_sale_creation() CASCADE;
DROP FUNCTION IF EXISTS audit_request_creation() CASCADE;
DROP FUNCTION IF EXISTS audit_request_status_change() CASCADE;

-- ============================================
-- PASO 2: Crear funciones de auditoría correctas
-- ============================================

-- Función para auditar creación de ventas
CREATE OR REPLACE FUNCTION audit_sale_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_branch_name TEXT;
  v_user_role TEXT;
BEGIN
  -- Obtener información del usuario y sucursal
  SELECT p.full_name, p.role, b.name
  INTO v_user_name, v_user_role, v_branch_name
  FROM profiles p
  LEFT JOIN branches b ON b.id = p.branch_id
  WHERE p.id = NEW.cashier_id;

  -- Insertar registro de auditoría
  INSERT INTO audit_logs (
    user_id,
    branch_id,
    user_name,
    user_role,
    branch_name,
    action_type,
    module,
    entity_type,
    entity_id,
    entity_name,
    description,
    metadata,
    created_at
  ) VALUES (
    NEW.cashier_id,
    NEW.branch_id,
    COALESCE(v_user_name, 'Usuario desconocido'),
    COALESCE(v_user_role, 'Desconocido'),
    COALESCE(v_branch_name, 'Sucursal desconocida'),
    'CREATE',
    'Ventas',
    'Venta',
    NEW.id,
    NEW.invoice_number,
    'Venta registrada - Cliente: ' || COALESCE(NEW.customer_name, 'N/A') || 
    ' - Total: C$' || COALESCE(NEW.total::TEXT, '0') || 
    ' - Método: ' || COALESCE(NEW.payment_method::TEXT, 'N/A'),
    jsonb_build_object(
      'invoice_number', NEW.invoice_number,
      'customer_name', NEW.customer_name,
      'customer_id', NEW.customer_id,
      'total', NEW.total,
      'subtotal', NEW.subtotal,
      'tax', NEW.tax,
      'discount', NEW.discount,
      'payment_method', NEW.payment_method,
      'status', NEW.status
    ),
    NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para auditar creación de solicitudes
CREATE OR REPLACE FUNCTION audit_request_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
  v_user_role TEXT;
BEGIN
  -- Obtener información del usuario y sucursales
  SELECT p.full_name, p.role, rb.name, sb.name
  INTO v_user_name, v_user_role, v_requesting_branch, v_supplying_branch
  FROM profiles p
  LEFT JOIN branches rb ON rb.id = NEW.requesting_branch_id
  LEFT JOIN branches sb ON sb.id = NEW.supplying_branch_id
  WHERE p.id = NEW.requested_by;

  -- Insertar registro de auditoría
  INSERT INTO audit_logs (
    user_id,
    branch_id,
    user_name,
    user_role,
    branch_name,
    action_type,
    module,
    entity_type,
    entity_id,
    entity_name,
    description,
    metadata,
    created_at
  ) VALUES (
    NEW.requested_by,
    NEW.requesting_branch_id,
    COALESCE(v_user_name, 'Usuario desconocido'),
    COALESCE(v_user_role, 'Desconocido'),
    COALESCE(v_requesting_branch, 'Sucursal desconocida'),
    'CREATE',
    'Solicitudes',
    'Solicitud',
    NEW.id,
    NEW.request_number,
    'Solicitud creada - De: ' || COALESCE(v_requesting_branch, 'N/A') || 
    ' - Para: ' || COALESCE(v_supplying_branch, 'N/A') || 
    ' - Estado: ' || COALESCE(NEW.status::TEXT, 'Pendiente'),
    jsonb_build_object(
      'request_number', NEW.request_number,
      'requesting_branch', v_requesting_branch,
      'supplying_branch', v_supplying_branch,
      'status', NEW.status,
      'notes', NEW.notes
    ),
    NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para auditar cambios de estado en solicitudes
CREATE OR REPLACE FUNCTION audit_request_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
  v_user_role TEXT;
  v_action_user_id UUID;
  v_action_description TEXT;
BEGIN
  -- Solo auditar si el estado cambió
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    
    -- Determinar quién realizó la acción según el nuevo estado
    IF NEW.status = 'Aprobada' OR NEW.status = 'Rechazada' THEN
      v_action_user_id := NEW.approved_by;
    ELSE
      v_action_user_id := NEW.requested_by;
    END IF;

    -- Obtener información del usuario y sucursales
    SELECT p.full_name, p.role, rb.name, sb.name
    INTO v_user_name, v_user_role, v_requesting_branch, v_supplying_branch
    FROM profiles p
    LEFT JOIN branches rb ON rb.id = NEW.requesting_branch_id
    LEFT JOIN branches sb ON sb.id = NEW.supplying_branch_id
    WHERE p.id = v_action_user_id;

    -- Crear descripción según el cambio de estado
    CASE NEW.status
      WHEN 'Aprobada' THEN
        v_action_description := 'Solicitud aprobada - ' || NEW.request_number;
      WHEN 'Rechazada' THEN
        v_action_description := 'Solicitud rechazada - ' || NEW.request_number;
      WHEN 'Completada' THEN
        v_action_description := 'Solicitud marcada como recibida - ' || NEW.request_number;
      WHEN 'Cancelada' THEN
        v_action_description := 'Solicitud cancelada - ' || NEW.request_number;
      ELSE
        v_action_description := 'Estado de solicitud cambiado a ' || NEW.status || ' - ' || NEW.request_number;
    END CASE;

    -- Insertar registro de auditoría
    INSERT INTO audit_logs (
      user_id,
      branch_id,
      user_name,
      user_role,
      branch_name,
      action_type,
      module,
      entity_type,
      entity_id,
      entity_name,
      description,
      metadata,
      created_at
    ) VALUES (
      v_action_user_id,
      NEW.requesting_branch_id,
      COALESCE(v_user_name, 'Usuario desconocido'),
      COALESCE(v_user_role, 'Desconocido'),
      COALESCE(v_requesting_branch, 'Sucursal desconocida'),
      'UPDATE',
      'Solicitudes',
      'Solicitud',
      NEW.id,
      NEW.request_number,
      v_action_description,
      jsonb_build_object(
        'request_number', NEW.request_number,
        'old_status', OLD.status,
        'new_status', NEW.status,
        'requesting_branch', v_requesting_branch,
        'supplying_branch', v_supplying_branch,
        'approved_by', NEW.approved_by,
        'approved_date', NEW.approved_date,
        'completed_date', NEW.completed_date
      ),
      NOW()
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- PASO 3: Crear triggers
-- ============================================

-- Trigger para auditar creación de ventas
CREATE TRIGGER trigger_audit_sale_creation
  AFTER INSERT ON sales
  FOR EACH ROW
  EXECUTE FUNCTION audit_sale_creation();

-- Trigger para auditar creación de solicitudes
CREATE TRIGGER trigger_audit_request_creation
  AFTER INSERT ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_creation();

-- Trigger para auditar cambios de estado en solicitudes
CREATE TRIGGER trigger_audit_request_status_change
  AFTER UPDATE ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_status_change();

-- ============================================
-- Verificación
-- ============================================

-- Mostrar mensaje de éxito
DO $$
BEGIN
  RAISE NOTICE 'Triggers de auditoría creados exitosamente:';
  RAISE NOTICE '- trigger_audit_sale_creation: Audita creación de ventas';
  RAISE NOTICE '- trigger_audit_request_creation: Audita creación de solicitudes';
  RAISE NOTICE '- trigger_audit_request_status_change: Audita cambios de estado en solicitudes';
END $$;
