-- Script para limpiar y dejar solo las 5 sucursales correctas de SINSA
-- Maneja correctamente todas las foreign keys y consolidación de inventario

BEGIN;

-- Paso 1: Crear o actualizar las 5 sucursales correctas
INSERT INTO branches (id, name, code, address, phone, is_headquarters, subdomain, created_at, updated_at)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Casa Matriz Managua', 'MGA-001', 'Managua, Nicaragua', '+505 2222-3333', true, 'managua', NOW(), NOW()),
  ('22222222-2222-2222-2222-222222222222', 'Sucursal Jinotepe', 'JIN-001', 'Jinotepe, Carazo', '+505 2532-1234', false, 'jinotepe', NOW(), NOW()),
  ('33333333-3333-3333-3333-333333333333', 'Sucursal Masaya', 'MSY-001', 'Masaya, Nicaragua', '+505 2522-5678', false, 'masaya', NOW(), NOW()),
  ('44444444-4444-4444-4444-444444444444', 'Sucursal Matagalpa', 'MTG-001', 'Matagalpa, Nicaragua', '+505 2772-9012', false, 'matagalpa', NOW(), NOW()),
  ('55555555-5555-5555-5555-555555555555', 'Sucursal León', 'LEO-001', 'León, Nicaragua', '+505 2311-3456', false, 'leon', NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  code = EXCLUDED.code,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  is_headquarters = EXCLUDED.is_headquarters,
  subdomain = EXCLUDED.subdomain,
  updated_at = NOW();

-- Paso 2: Consolidar inventario - sumar cantidades de productos duplicados
-- Primero, crear una tabla temporal con el inventario consolidado
CREATE TEMP TABLE consolidated_inventory AS
SELECT 
  product_id,
  '11111111-1111-1111-1111-111111111111'::uuid as branch_id,
  SUM(quantity) as total_quantity,
  MAX(min_stock) as min_stock,
  MAX(max_stock) as max_stock,
  MAX(last_restock_date) as last_restock_date
FROM inventory
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
)
GROUP BY product_id;

-- Paso 3: Actualizar o insertar el inventario consolidado en Casa Matriz
INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date, created_at, updated_at)
SELECT 
  product_id,
  branch_id,
  total_quantity,
  min_stock,
  max_stock,
  last_restock_date,
  NOW(),
  NOW()
FROM consolidated_inventory
ON CONFLICT (product_id, branch_id) DO UPDATE SET
  quantity = inventory.quantity + EXCLUDED.quantity,
  updated_at = NOW();

-- Paso 4: Eliminar inventario de sucursales antiguas
DELETE FROM inventory
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 5: Reasignar usuarios a Casa Matriz
UPDATE profiles
SET branch_id = '11111111-1111-1111-1111-111111111111',
    updated_at = NOW()
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 6: Reasignar ventas a Casa Matriz
UPDATE sales
SET branch_id = '11111111-1111-1111-1111-111111111111'
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 7: Reasignar devoluciones a Casa Matriz
UPDATE returns
SET branch_id = '11111111-1111-1111-1111-111111111111'
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 8: Reasignar incidentes a Casa Matriz
UPDATE incidents
SET branch_id = '11111111-1111-1111-1111-111111111111'
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 9: Reasignar solicitudes de sucursal
UPDATE branch_requests
SET requesting_branch_id = '11111111-1111-1111-1111-111111111111'
WHERE requesting_branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

UPDATE branch_requests
SET supplying_branch_id = '11111111-1111-1111-1111-111111111111'
WHERE supplying_branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 10: Reasignar audit logs
UPDATE audit_logs
SET branch_id = '11111111-1111-1111-1111-111111111111'
WHERE branch_id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Paso 11: Eliminar sucursales antiguas
DELETE FROM branches
WHERE id NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555'
);

-- Mostrar resumen final
SELECT 
  b.name as sucursal,
  b.code as codigo,
  COUNT(DISTINCT p.id) as empleados,
  COUNT(DISTINCT i.product_id) as productos_en_inventario,
  COALESCE(SUM(i.quantity), 0) as cantidad_total_inventario
FROM branches b
LEFT JOIN profiles p ON p.branch_id = b.id AND p.is_active = true
LEFT JOIN inventory i ON i.branch_id = b.id
GROUP BY b.id, b.name, b.code
ORDER BY b.is_headquarters DESC, b.name;

COMMIT;
