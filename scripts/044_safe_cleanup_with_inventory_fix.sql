-- Limpieza segura de sucursales SINSA Nicaragua
-- Este script maneja correctamente las referencias de foreign keys y consolida inventario
-- Deja solo 5 sucursales: Casa Matriz Managua + Jinotepe, Masaya, Matagalpa, León

-- Paso 1: Crear las nuevas sucursales si no existen
DO $$
DECLARE
  v_managua_id UUID;
  v_jinotepe_id UUID;
  v_masaya_id UUID;
  v_matagalpa_id UUID;
  v_leon_id UUID;
BEGIN
  -- Insertar Casa Matriz Managua
  INSERT INTO branches (code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
  VALUES ('MGA-001', 'SINSA Casa Matriz Managua', 'Km 5.5 Carretera Norte, Managua', '+505 2255-5555', true, 'managua', NOW(), NOW())
  ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    is_headquarters = EXCLUDED.is_headquarters,
    subdomain = EXCLUDED.subdomain,
    updated_at = NOW()
  RETURNING id INTO v_managua_id;

  IF v_managua_id IS NULL THEN
    SELECT id INTO v_managua_id FROM branches WHERE code = 'MGA-001';
  END IF;

  -- Insertar Jinotepe
  INSERT INTO branches (code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
  VALUES ('JIN-001', 'SINSA Jinotepe', 'Frente al Parque Central, Jinotepe, Carazo', '+505 2532-2222', false, 'jinotepe', NOW(), NOW())
  ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    subdomain = EXCLUDED.subdomain,
    updated_at = NOW()
  RETURNING id INTO v_jinotepe_id;

  IF v_jinotepe_id IS NULL THEN
    SELECT id INTO v_jinotepe_id FROM branches WHERE code = 'JIN-001';
  END IF;

  -- Insertar Masaya
  INSERT INTO branches (code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
  VALUES ('MSY-001', 'SINSA Masaya', 'Del Mercado Municipal 2c al Norte, Masaya', '+505 2522-3333', false, 'masaya', NOW(), NOW())
  ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    subdomain = EXCLUDED.subdomain,
    updated_at = NOW()
  RETURNING id INTO v_masaya_id;

  IF v_masaya_id IS NULL THEN
    SELECT id INTO v_masaya_id FROM branches WHERE code = 'MSY-001';
  END IF;

  -- Insertar Matagalpa
  INSERT INTO branches (code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
  VALUES ('MTG-001', 'SINSA Matagalpa', 'Costado Norte del Parque Morazán, Matagalpa', '+505 2772-4444', false, 'matagalpa', NOW(), NOW())
  ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    subdomain = EXCLUDED.subdomain,
    updated_at = NOW()
  RETURNING id INTO v_matagalpa_id;

  IF v_matagalpa_id IS NULL THEN
    SELECT id INTO v_matagalpa_id FROM branches WHERE code = 'MTG-001';
  END IF;

  -- Insertar León
  INSERT INTO branches (code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
  VALUES ('LEO-001', 'SINSA León', 'De la Catedral 1c al Oeste, León', '+505 2311-6666', false, 'leon', NOW(), NOW())
  ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    address = EXCLUDED.address,
    phone = EXCLUDED.phone,
    subdomain = EXCLUDED.subdomain,
    updated_at = NOW()
  RETURNING id INTO v_leon_id;

  IF v_leon_id IS NULL THEN
    SELECT id INTO v_leon_id FROM branches WHERE code = 'LEO-001';
  END IF;

  RAISE NOTICE 'Sucursales creadas/actualizadas correctamente';

  -- Paso 2: Consolidar inventario de sucursales antiguas a Casa Matriz
  -- Primero, sumar las cantidades de productos duplicados
  WITH old_inventory AS (
    SELECT product_id, SUM(quantity) as total_quantity, SUM(reserved_quantity) as total_reserved
    FROM inventory
    WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id)
    GROUP BY product_id
  )
  INSERT INTO inventory (product_id, branch_id, quantity, reserved_quantity, created_at, updated_at)
  SELECT 
    oi.product_id,
    v_managua_id,
    oi.total_quantity,
    oi.total_reserved,
    NOW(),
    NOW()
  FROM old_inventory oi
  ON CONFLICT (product_id, branch_id) 
  DO UPDATE SET 
    quantity = inventory.quantity + EXCLUDED.quantity,
    reserved_quantity = inventory.reserved_quantity + EXCLUDED.reserved_quantity,
    updated_at = NOW();

  RAISE NOTICE 'Inventario consolidado en Casa Matriz';

  -- Paso 3: Eliminar inventario de sucursales antiguas
  DELETE FROM inventory
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  RAISE NOTICE 'Inventario antiguo eliminado';

  -- Paso 4: Reasignar todos los usuarios a Casa Matriz Managua
  UPDATE profiles 
  SET branch_id = v_managua_id, updated_at = NOW()
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  RAISE NOTICE 'Usuarios reasignados';

  -- Paso 5: Reasignar ventas a Casa Matriz
  UPDATE sales
  SET branch_id = v_managua_id, updated_at = NOW()
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  RAISE NOTICE 'Ventas reasignadas';

  -- Paso 6: Eliminar sucursales que no son las 5 correctas
  DELETE FROM branches 
  WHERE id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  RAISE NOTICE 'Sucursales antiguas eliminadas';
  RAISE NOTICE '=== Limpieza completada exitosamente ===';
END $$;

-- Verificar las sucursales finales con estadísticas
SELECT 
  code as "Código",
  name as "Nombre",
  address as "Dirección",
  phone as "Teléfono",
  CASE WHEN is_headquarters THEN 'Casa Matriz' ELSE 'Sucursal' END as "Tipo",
  subdomain as "Subdominio",
  (SELECT COUNT(*) FROM profiles WHERE branch_id = branches.id) as "Empleados",
  (SELECT COUNT(DISTINCT product_id) FROM inventory WHERE branch_id = branches.id) as "Productos",
  (SELECT COALESCE(SUM(quantity), 0) FROM inventory WHERE branch_id = branches.id) as "Stock Total"
FROM branches
ORDER BY is_headquarters DESC, name;
