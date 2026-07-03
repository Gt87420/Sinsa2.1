-- Limpieza segura de sucursales SINSA Nicaragua
-- Este script maneja correctamente las referencias de foreign keys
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

  -- Si no se insertó (ya existía), obtener el ID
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

  -- Paso 2: Reasignar todos los usuarios a Casa Matriz Managua temporalmente
  UPDATE profiles 
  SET branch_id = v_managua_id
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  -- Paso 3: Reasignar inventario a Casa Matriz
  UPDATE inventory
  SET branch_id = v_managua_id
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  -- Paso 4: Reasignar ventas a Casa Matriz
  UPDATE sales
  SET branch_id = v_managua_id
  WHERE branch_id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  -- Paso 5: Eliminar sucursales que no son las 5 correctas
  DELETE FROM branches 
  WHERE id NOT IN (v_managua_id, v_jinotepe_id, v_masaya_id, v_matagalpa_id, v_leon_id);

  RAISE NOTICE 'Limpieza completada. Sucursales configuradas correctamente.';
END $$;

-- Verificar las sucursales finales
SELECT 
  code,
  name,
  address,
  phone,
  CASE WHEN is_headquarters THEN 'Casa Matriz' ELSE 'Sucursal' END as tipo,
  subdomain,
  (SELECT COUNT(*) FROM profiles WHERE branch_id = branches.id) as empleados,
  (SELECT COUNT(*) FROM inventory WHERE branch_id = branches.id) as productos_inventario
FROM branches
ORDER BY is_headquarters DESC, name;
