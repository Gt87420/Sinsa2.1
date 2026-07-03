-- Script para agregar triggers de auditoría automática para ventas y solicitudes
-- Esto registrará automáticamente en audit_logs todas las acciones importantes

-- ============================================
-- TRIGGER PARA VENTAS
-- ============================================

-- Función para registrar ventas en auditoría
CREATE OR REPLACE FUNCTION audit_sale_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_branch_name TEXT;
  v_action_details TEXT;
BEGIN
  -- Obtener nombre del usuario (cajero)
  SELECT full_name INTO v_user_name
  FROM profiles
  WHERE id = NEW.cashier_id;
  
  -- Obtener nombre de la sucursal
  SELECT name INTO v_branch_name
  FROM branches
  WHERE id = NEW.branch_id;
  
  -- Construir detalles de la acción
  v_action_details := format(
    'Venta registrada: %s | Cliente: %s | Total: C$ %s | Método: %s | Sucursal: %s',
    NEW.invoice_number,
    COALESCE(NEW.customer_name, 'Cliente General'),
    NEW.total::TEXT,
    NEW.payment_method,
    v_branch_name
  );
  
  -- Insertar en audit_logs
  INSERT INTO audit_logs (
    user_id,
    user_name,
    action,
    entity_type,
    entity_id,
    branch_id,
    details,
    ip_address,
    user_agent,
    created_at
  ) VALUES (
    NEW.cashier_id,
    COALESCE(v_user_name, 'Usuario desconocido'),
    'CREATE',
    'sale',
    NEW.id,
    NEW.branch_id,
    v_action_details,
    NULL, -- IP address no disponible en trigger
    NULL, -- User agent no disponible en trigger
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear trigger para ventas
DROP TRIGGER IF EXISTS trigger_audit_sale_creation ON sales;
CREATE TRIGGER trigger_audit_sale_creation
  AFTER INSERT ON sales
  FOR EACH ROW
  EXECUTE FUNCTION audit_sale_creation();

-- ============================================
-- TRIGGERS PARA SOLICITUDES
-- ============================================

-- Función para registrar creación de solicitudes
CREATE OR REPLACE FUNCTION audit_request_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
  v_action_details TEXT;
BEGIN
  -- Obtener nombre del usuario
  SELECT full_name INTO v_user_name
  FROM profiles
  WHERE id = NEW.requested_by;
  
  -- Obtener nombres de sucursales
  SELECT name INTO v_requesting_branch
  FROM branches
  WHERE id = NEW.requesting_branch_id;
  
  SELECT name INTO v_supplying_branch
  FROM branches
  WHERE id = NEW.supplying_branch_id;
  
  -- Construir detalles
  v_action_details := format(
    'Solicitud creada: %s | De: %s → A: %s | Estado: %s',
    NEW.request_number,
    v_requesting_branch,
    v_supplying_branch,
    NEW.status
  );
  
  -- Insertar en audit_logs
  INSERT INTO audit_logs (
    user_id,
    user_name,
    action,
    entity_type,
    entity_id,
    branch_id,
    details,
    created_at
  ) VALUES (
    NEW.requested_by,
    COALESCE(v_user_name, 'Usuario desconocido'),
    'CREATE',
    'branch_request',
    NEW.id,
    NEW.requesting_branch_id,
    v_action_details,
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para registrar cambios de estado en solicitudes
CREATE OR REPLACE FUNCTION audit_request_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_user_id UUID;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
  v_action_details TEXT;
  v_action_type TEXT;
BEGIN
  -- Solo auditar si el estado cambió
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;
  
  -- Determinar el usuario que hizo el cambio
  IF NEW.status = 'Aprobada' OR NEW.status = 'Rechazada' THEN
    v_user_id := NEW.approved_by;
  ELSE
    v_user_id := NEW.requested_by;
  END IF;
  
  -- Obtener nombre del usuario
  SELECT full_name INTO v_user_name
  FROM profiles
  WHERE id = v_user_id;
  
  -- Obtener nombres de sucursales
  SELECT name INTO v_requesting_branch
  FROM branches
  WHERE id = NEW.requesting_branch_id;
  
  SELECT name INTO v_supplying_branch
  FROM branches
  WHERE id = NEW.supplying_branch_id;
  
  -- Determinar tipo de acción
  CASE NEW.status
    WHEN 'Aprobada' THEN v_action_type := 'APPROVE';
    WHEN 'Rechazada' THEN v_action_type := 'REJECT';
    WHEN 'Completada' THEN v_action_type := 'COMPLETE';
    WHEN 'Cancelada' THEN v_action_type := 'CANCEL';
    ELSE v_action_type := 'UPDATE';
  END CASE;
  
  -- Construir detalles
  v_action_details := format(
    'Solicitud %s: %s | De: %s → A: %s | Estado anterior: %s | Nuevo estado: %s',
    v_action_type,
    NEW.request_number,
    v_requesting_branch,
    v_supplying_branch,
    OLD.status,
    NEW.status
  );
  
  -- Insertar en audit_logs
  INSERT INTO audit_logs (
    user_id,
    user_name,
    action,
    entity_type,
    entity_id,
    branch_id,
    details,
    created_at
  ) VALUES (
    v_user_id,
    COALESCE(v_user_name, 'Usuario desconocido'),
    v_action_type,
    'branch_request',
    NEW.id,
    NEW.requesting_branch_id,
    v_action_details,
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear triggers para solicitudes
DROP TRIGGER IF EXISTS trigger_audit_request_creation ON branch_requests;
CREATE TRIGGER trigger_audit_request_creation
  AFTER INSERT ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_creation();

DROP TRIGGER IF EXISTS trigger_audit_request_status_change ON branch_requests;
CREATE TRIGGER trigger_audit_request_status_change
  AFTER UPDATE ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION audit_request_status_change();

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Verificar que los triggers se crearon correctamente
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing
FROM information_schema.triggers
WHERE trigger_name IN (
  'trigger_audit_sale_creation',
  'trigger_audit_request_creation',
  'trigger_audit_request_status_change'
)
ORDER BY event_object_table, trigger_name;

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE 'Triggers de auditoría creados exitosamente:';
  RAISE NOTICE '- Ventas: Se registrarán automáticamente en auditoría';
  RAISE NOTICE '- Solicitudes: Creación y cambios de estado se registrarán automáticamente';
END $$;
