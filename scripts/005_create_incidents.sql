-- Create incident severity enum
CREATE TYPE incident_severity AS ENUM ('Baja', 'Media', 'Alta', 'Crítica');

-- Create incident status enum
CREATE TYPE incident_status AS ENUM ('Pendiente', 'En Revisión', 'Resuelta', 'Cerrada');

-- Create incidents table
CREATE TABLE IF NOT EXISTS public.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_number TEXT UNIQUE NOT NULL,
  reported_by UUID NOT NULL REFERENCES public.profiles(id),
  branch_id UUID NOT NULL REFERENCES public.branches(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  severity incident_severity NOT NULL,
  status incident_status DEFAULT 'Pendiente',
  assigned_to UUID REFERENCES public.profiles(id),
  resolution_notes TEXT,
  reported_date TIMESTAMPTZ DEFAULT NOW(),
  resolved_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for incidents
CREATE POLICY "incidents_select_authenticated"
  ON public.incidents FOR SELECT
  USING (
    reported_by = auth.uid() OR
    assigned_to = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

CREATE POLICY "incidents_insert_authenticated"
  ON public.incidents FOR INSERT
  WITH CHECK (reported_by = auth.uid());

CREATE POLICY "incidents_update_admin_supervisor"
  ON public.incidents FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor')
  ));
