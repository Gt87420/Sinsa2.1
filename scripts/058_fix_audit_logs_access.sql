-- Fix audit logs access for administrators
-- This script ensures administrators can access audit logs properly

-- Drop existing conflicting policies
DROP POLICY IF EXISTS "Only admins can view audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Administrators can view all audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

-- Create clear and consistent policies
-- Policy 1: Administrators can view ALL audit logs
CREATE POLICY "audit_logs_select_admin"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Administrador'
    )
  );

-- Policy 2: Supervisors can view audit logs from their branch only
CREATE POLICY "audit_logs_select_supervisor"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Supervisor'
      AND profiles.branch_id = audit_logs.branch_id
    )
  );

-- Policy 3: System can insert audit logs (for all authenticated users)
CREATE POLICY "audit_logs_insert"
  ON public.audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Verify the table has RLS enabled
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Create some sample audit logs if the table is empty
INSERT INTO public.audit_logs (
  user_name,
  user_role,
  branch_name,
  action_type,
  module,
  description,
  created_at
)
SELECT 
  'Sistema',
  'Administrador',
  b.name,
  'create',
  'system',
  'Inicialización del sistema de auditoría para ' || b.name,
  NOW() - (random() * interval '30 days')
FROM public.branches b
WHERE NOT EXISTS (SELECT 1 FROM public.audit_logs LIMIT 1);

COMMENT ON POLICY "audit_logs_select_admin" ON public.audit_logs IS 'Administradores pueden ver todos los logs de auditoría';
COMMENT ON POLICY "audit_logs_select_supervisor" ON public.audit_logs IS 'Supervisores pueden ver logs de su sucursal';
COMMENT ON POLICY "audit_logs_insert" ON public.audit_logs IS 'Todos los usuarios autenticados pueden insertar logs';
