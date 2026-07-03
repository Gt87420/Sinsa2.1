-- Limpiar todas las sucursales y dejar solo las 5 correctas de SINSA Nicaragua
-- Casa Matriz: Managua
-- Sucursales: Jinotepe, Masaya, Matagalpa, León

-- Primero, eliminar todas las sucursales existentes
DELETE FROM branches;

-- Insertar las 5 sucursales correctas de SINSA
INSERT INTO branches (id, code, name, address, phone, is_headquarters, subdomain, created_at, updated_at) VALUES
  -- Casa Matriz en Managua
  (
    gen_random_uuid(),
    'MGA-001',
    'SINSA Casa Matriz Managua',
    'Km 5.5 Carretera Norte, Managua',
    '+505 2255-5555',
    true,
    'managua',
    NOW(),
    NOW()
  ),
  -- Sucursal Jinotepe
  (
    gen_random_uuid(),
    'JIN-001',
    'SINSA Jinotepe',
    'Frente al Parque Central, Jinotepe, Carazo',
    '+505 2532-2222',
    false,
    'jinotepe',
    NOW(),
    NOW()
  ),
  -- Sucursal Masaya
  (
    gen_random_uuid(),
    'MSY-001',
    'SINSA Masaya',
    'Del Mercado Municipal 2c al Norte, Masaya',
    '+505 2522-3333',
    false,
    'masaya',
    NOW(),
    NOW()
  ),
  -- Sucursal Matagalpa
  (
    gen_random_uuid(),
    'MTG-001',
    'SINSA Matagalpa',
    'Costado Norte del Parque Morazán, Matagalpa',
    '+505 2772-4444',
    false,
    'matagalpa',
    NOW(),
    NOW()
  ),
  -- Sucursal León
  (
    gen_random_uuid(),
    'LEO-001',
    'SINSA León',
    'De la Catedral 1c al Oeste, León',
    '+505 2311-6666',
    false,
    'leon',
    NOW(),
    NOW()
  );

-- Verificar las sucursales creadas
SELECT 
  code,
  name,
  address,
  phone,
  CASE WHEN is_headquarters THEN 'Casa Matriz' ELSE 'Sucursal' END as tipo,
  subdomain
FROM branches
ORDER BY is_headquarters DESC, name;
