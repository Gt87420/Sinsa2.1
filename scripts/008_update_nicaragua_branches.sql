-- Update branches with Nicaragua locations
-- Clear existing branches and add proper Nicaragua locations

-- Updated all branch names from "La Colonia" to "Sinsa"
-- Update existing branches with Nicaragua locations
UPDATE public.branches 
SET 
  name = 'Sinsa Casa Matriz',
  address = 'Managua, Nicaragua - Centro Comercial Managua',
  phone = '+505 2222-3333'
WHERE code = 'CM';

UPDATE public.branches 
SET 
  name = 'Sinsa Metrocentro',
  address = 'Managua, Nicaragua - Centro Comercial Metrocentro',
  phone = '+505 2255-4444'
WHERE code = 'S1';

UPDATE public.branches 
SET 
  name = 'Sinsa Masaya',
  address = 'Masaya, Nicaragua - Centro de la Ciudad',
  phone = '+505 2522-5555'
WHERE code = 'S2';

UPDATE public.branches 
SET 
  name = 'Sinsa Granada',
  address = 'Granada, Nicaragua - Calle La Calzada',
  phone = '+505 2552-6666'
WHERE code = 'S3';

UPDATE public.branches 
SET 
  name = 'Sinsa León',
  address = 'León, Nicaragua - Centro Comercial Las Américas',
  phone = '+505 2311-7777'
WHERE code = 'S4';

-- Add additional Nicaragua branches if needed
INSERT INTO public.branches (code, name, address, phone, is_headquarters) VALUES
  ('S5', 'Sinsa Estelí', 'Estelí, Nicaragua - Avenida Central', '+505 2713-8888', false),
  ('S6', 'Sinsa Chinandega', 'Chinandega, Nicaragua - Centro Comercial', '+505 2341-9999', false)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;
