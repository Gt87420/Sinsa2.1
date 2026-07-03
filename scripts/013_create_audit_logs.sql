-- Create audit logs table to track all user actions
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name TEXT,
  user_role TEXT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  branch_name TEXT,
  action_type TEXT NOT NULL, -- 'login', 'create', 'update', 'delete', 'transfer', 'sale', 'return'
  module TEXT NOT NULL, -- 'users', 'inventory', 'sales', 'returns', 'branches', 'auth'
  entity_type TEXT, -- 'product', 'user', 'sale', 'return', 'branch'
  entity_id UUID,
  entity_name TEXT,
  description TEXT NOT NULL,
  metadata JSONB, -- Additional data about the action
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_branch_id ON public.audit_logs(branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_type ON public.audit_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_module ON public.audit_logs(module);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Administrators can view all logs
CREATE POLICY "Administrators can view all audit logs"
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

-- Policy: Users can view their own logs
CREATE POLICY "Users can view their own audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: System can insert logs (service role)
CREATE POLICY "System can insert audit logs"
  ON public.audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Function to automatically log authentication events
CREATE OR REPLACE FUNCTION public.log_auth_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.audit_logs (
    user_id,
    user_name,
    user_role,
    branch_id,
    branch_name,
    action_type,
    module,
    description
  )
  SELECT
    NEW.id,
    p.full_name,
    p.role::TEXT,
    p.branch_id,
    b.name,
    'login',
    'auth',
    'Usuario inició sesión en el sistema'
  FROM public.profiles p
  LEFT JOIN public.branches b ON b.id = p.branch_id
  WHERE p.id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON TABLE public.audit_logs IS 'Registro de auditoría de todas las acciones del sistema';
