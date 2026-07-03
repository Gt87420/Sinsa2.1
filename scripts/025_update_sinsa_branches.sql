-- Update branches for SINSA Nicaragua (1 Casa Matriz + 4 Sucursales)

-- Update Casa Matriz (Headquarters)
UPDATE branches
SET 
  name = 'SINSA Casa Matriz',
  address = 'Managua, Nicaragua - Km 4.5 Carretera Norte',
  phone = '+505 2255-1000',
  subdomain = 'matriz'
WHERE code = 'HQ';

-- Update Sucursal 1 - Metrocentro
UPDATE branches
SET 
  name = 'SINSA Metrocentro',
  address = 'Managua, Nicaragua - Centro Comercial Metrocentro',
  phone = '+505 2255-2000',
  subdomain = 'metrocentro',
  is_headquarters = false
WHERE code = 'S1';

-- Update Sucursal 2 - León
UPDATE branches
SET 
  name = 'SINSA León',
  address = 'León, Nicaragua - Frente al Parque Central',
  phone = '+505 2311-3000',
  subdomain = 'leon',
  is_headquarters = false
WHERE code = 'S2';

-- Update Sucursal 3 - Granada
UPDATE branches
SET 
  name = 'SINSA Granada',
  address = 'Granada, Nicaragua - Calle La Calzada',
  phone = '+505 2552-4000',
  subdomain = 'granada',
  is_headquarters = false
WHERE code = 'S3';

-- Update Sucursal 4 - Masaya
UPDATE branches
SET 
  name = 'SINSA Masaya',
  address = 'Masaya, Nicaragua - Carretera a Catarina',
  phone = '+505 2522-5000',
  subdomain = 'masaya',
  is_headquarters = false
WHERE code = 'S4';

-- Delete any extra branches beyond the 5 needed (1 HQ + 4 branches)
DELETE FROM branches 
WHERE code NOT IN ('HQ', 'S1', 'S2', 'S3', 'S4');
