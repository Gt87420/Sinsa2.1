-- Change branch name from Metrocentro to Matagalpa
UPDATE branches 
SET 
  name = 'Sucursal Matagalpa',
  code = 'SINSA-MAT',
  subdomain = 'matagalpa',
  address = 'Frente al Parque Morazán, Matagalpa',
  phone = '+505 2772-3456'
WHERE name LIKE '%Metrocentro%' OR code LIKE '%MET%';

-- Verify the change
SELECT id, code, name, address, phone, subdomain FROM branches ORDER BY is_headquarters DESC, name;
