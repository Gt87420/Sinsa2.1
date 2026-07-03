-- Fix audit triggers to use correct column names
-- The column is 'action_type' not 'action'

-- Drop existing triggers first
DROP TRIGGER IF EXISTS audit_sales_insert ON public.sales;
DROP TRIGGER IF EXISTS audit_branch_requests_insert ON public.branch_requests;
DROP TRIGGER IF EXISTS audit_branch_requests_update ON public.branch_requests;

DROP FUNCTION IF EXISTS public.audit_sale_creation();
DROP FUNCTION IF EXISTS public.audit_request_creation();
DROP FUNCTION IF EXISTS public.audit_request_status_change();

-- Function to audit sale creation
CREATE OR REPLACE FUNCTION public.audit_sale_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_user_role TEXT;
  v_branch_name TEXT;
BEGIN
  -- Get user and branch information
  SELECT p.full_name, p.role::TEXT, b.name
  INTO v_user_name, v_user_role, v_branch_name
  FROM public.profiles p
  LEFT JOIN public.branches b ON b.id = p.branch_id
  WHERE p.id = NEW.cashier_id;

  -- Insert audit log
  INSERT INTO public.audit_logs (
    user_id,
    user_name,
    user_role,
    branch_id,
    branch_name,
    action_type,
    module,
    entity_type,
    entity_id,
    entity_name,
    description,
    metadata
  ) VALUES (
    NEW.cashier_id,
    COALESCE(v_user_name, 'Usuario desconocido'),
    COALESCE(v_user_role, 'Desconocido'),
    NEW.branch_id,
    COALESCE(v_branch_name, 'Sucursal desconocida'),
    'sale',
    'sales',
    'sale',
    NEW.id,
    NEW.invoice_number,
    'Venta registrada: ' || NEW.invoice_number || ' - Cliente: ' || COALESCE(NEW.customer_name, 'Sin nombre') || ' - Total: C$' || NEW.total::TEXT,
    jsonb_build_object(
      'invoice_number', NEW.invoice_number,
      'customer_name', NEW.customer_name,
      'total', NEW.total,
      'payment_method', NEW.payment_method,
      'sale_date', NEW.sale_date
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to audit request creation
CREATE OR REPLACE FUNCTION public.audit_request_creation()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_user_role TEXT;
  v_requesting_branch TEXT;
  v_supplying_branch TEXT;
BEGIN
  -- Get user and branch information
  SELECT p.full_name, p.role::TEXT, rb.name, sb.name
  INTO v_user_name, v_user_role, v_requesting_branch, v_supplying_branch
  FROM public.profiles p
  LEFT JOIN public.branches rb ON rb.id = NEW.requesting_branch_id
  LEFT JOIN public.branches sb ON sb.id = NEW.supplying_branch_id
  WHERE p.id = NEW.requested_by;

  -- Insert audit log
  INSERT INTO public.audit_logs (
    user_id,
    user_name,
    user_role,
    branch_id,
    branch_name,
    action_type,
    module,
    entity_type,
    entity_id,
    entity_name,
    description,
    metadata
  ) VALUES (
    NEW.requested_by,
    COALESCE(v_user_name, 'Usuario desconocido'),
    COALESCE(v_user_role, 'Desconocido'),
    NEW.requesting_branch_id,
    COALESCE(v_requesting_branch, 'Sucursal desconocida'),
    'create',
    'requests',
    'branch_request',
    NEW.id,
    NEW.request_number,
    'Solicitud creada: ' || NEW.request_number || ' - De: ' || COALESCE(v_requesting_branch, 'Desconocida') || ' - Para: ' || COALESCE(v_supplying_branch, 'Desconocida'),
    jsonb_build_object(
      'request_number', NEW.request_number,
      'requesting_branch', v_requesting_branch,
      'supplying_branch', v_supplying_branch,
      'status', NEW.status,
      'notes', NEW.notes
    )
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to audit request status changes
CREATE OR REPLACE FUNCTION public.audit_request_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_user_name TEXT;
  v_user_role TEXT;
  v_branch_name TEXT;
  v_action_user_id UUID;
  v_action_description TEXT;
BEGIN
  -- Only log if status changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    
    -- Determine which user made the change
    v_action_user_id := COALESCE(NEW.approved_by, NEW.requested_by);
    
    -- Get user and branch information
    SELECT p.full_name, p.role::TEXT, b.name
    INTO v_user_name, v_user_role, v_branch_name
    FROM public.profiles p
    LEFT JOIN public.branches b ON b.id = NEW.requesting_branch_id
    WHERE p.id = v_action_user_id;

    -- Build description based on status
    CASE NEW.status
      WHEN 'Aprobada' THEN
        v_action_description := 'Solicitud aprobada: ' || NEW.request_number;
      WHEN 'Rechazada' THEN
        v_action_description := 'Solicitud rechazada: ' || NEW.request_number;
      WHEN 'Completada' THEN
        v_action_description := 'Solicitud completada (recibida): ' || NEW.request_number;
      WHEN 'Cancelada' THEN
        v_action_description := 'Solicitud cancelada: ' || NEW.request_number;
      ELSE
        v_action_description := 'Estado de solicitud cambiado: ' || NEW.request_number || ' - Nuevo estado: ' || NEW.status;
    END CASE;

    -- Insert audit log
    INSERT INTO public.audit_logs (
      user_id,
      user_name,
      user_role,
      branch_id,
      branch_name,
      action_type,
      module,
      entity_type,
      entity_id,
      entity_name,
      description,
      metadata
    ) VALUES (
      v_action_user_id,
      COALESCE(v_user_name, 'Usuario desconocido'),
      COALESCE(v_user_role, 'Desconocido'),
      NEW.requesting_branch_id,
      COALESCE(v_branch_name, 'Sucursal desconocida'),
      'update',
      'requests',
      'branch_request',
      NEW.id,
      NEW.request_number,
      v_action_description,
      jsonb_build_object(
        'request_number', NEW.request_number,
        'old_status', OLD.status,
        'new_status', NEW.status,
        'approved_by', NEW.approved_by,
        'approved_date', NEW.approved_date,
        'completed_date', NEW.completed_date
      )
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
CREATE TRIGGER audit_sales_insert
  AFTER INSERT ON public.sales
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_sale_creation();

CREATE TRIGGER audit_branch_requests_insert
  AFTER INSERT ON public.branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_request_creation();

CREATE TRIGGER audit_branch_requests_update
  AFTER UPDATE ON public.branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_request_status_change();

COMMENT ON FUNCTION public.audit_sale_creation() IS 'Registra automáticamente en audit_logs cuando se crea una venta';
COMMENT ON FUNCTION public.audit_request_creation() IS 'Registra automáticamente en audit_logs cuando se crea una solicitud';
COMMENT ON FUNCTION public.audit_request_status_change() IS 'Registra automáticamente en audit_logs cuando cambia el estado de una solicitud';
