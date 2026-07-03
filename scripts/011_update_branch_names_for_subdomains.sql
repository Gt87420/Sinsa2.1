-- Updated comments from lacolonia.com.ni to sinsa.com.ni
-- Update branch names and codes to match subdomain structure
-- Casa Matriz: sinsa.com.ni (main domain)
-- Branches: matriz.sinsa.com.ni, metrocentro.sinsa.com.ni, leon.sinsa.com.ni, matagalpa.sinsa.com.ni

UPDATE public.branches 
SET 
  code = 'MATRIZ',
  name = 'Casa Matriz',
  address = 'Managua Centro',
  is_headquarters = true
WHERE code = 'CM';

UPDATE public.branches 
SET 
  code = 'METROCENTRO',
  name = 'Metrocentro',
  address = 'Managua, Metrocentro'
WHERE code = 'S1';

UPDATE public.branches 
SET 
  code = 'LEON',
  name = 'León',
  address = 'León, Nicaragua'
WHERE code = 'S2';

UPDATE public.branches 
SET 
  code = 'MATAGALPA',
  name = 'Matagalpa',
  address = 'Matagalpa, Nicaragua'
WHERE code = 'S3';

-- Delete the 4th branch (Granada) as it's not needed
DELETE FROM public.branches WHERE code = 'S4';

-- Add subdomain column to branches table
ALTER TABLE public.branches ADD COLUMN IF NOT EXISTS subdomain TEXT;

-- Update subdomains
UPDATE public.branches SET subdomain = 'matriz' WHERE code = 'MATRIZ' AND is_headquarters = false;
UPDATE public.branches SET subdomain = NULL WHERE code = 'MATRIZ' AND is_headquarters = true;
UPDATE public.branches SET subdomain = 'metrocentro' WHERE code = 'METROCENTRO';
UPDATE public.branches SET subdomain = 'leon' WHERE code = 'LEON';
UPDATE public.branches SET subdomain = 'matagalpa' WHERE code = 'MATAGALPA';
