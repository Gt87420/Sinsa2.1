-- Create branches table
CREATE TABLE IF NOT EXISTS public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT,
  is_headquarters BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Sinsa branches
INSERT INTO public.branches (code, name, address, is_headquarters) VALUES
  ('CM', 'Casa Matriz', 'Managua Centro', true),
  ('S1', 'Sucursal 1', 'Managua Norte', false),
  ('S2', 'Sucursal 2', 'Managua Sur', false),
  ('S3', 'Sucursal 3', 'Masaya', false),
  ('S4', 'Sucursal 4', 'Granada', false)
ON CONFLICT (code) DO NOTHING;

-- Enable RLS
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for branches (all authenticated users can read)
CREATE POLICY "branches_select_authenticated"
  ON public.branches FOR SELECT
  USING (auth.uid() IS NOT NULL);
