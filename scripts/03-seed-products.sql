-- Seed products data for SINSA Nicaragua
-- Construction materials, tools, and hardware products

INSERT INTO products (name, sku, description, category, unit, price, cost) VALUES
  -- Cemento y Concreto
  ('Cemento Portland Tipo I 50kg', 'CEM-001', 'Cemento Portland gris para uso general en construcción', 'Cemento', 'Bolsa', 285.00, 220.00),
  ('Cemento Blanco 50kg', 'CEM-002', 'Cemento blanco para acabados finos', 'Cemento', 'Bolsa', 450.00, 350.00),
  ('Arena de Río m³', 'AGR-001', 'Arena lavada de río para mezclas', 'Agregados', 'm³', 650.00, 500.00),
  ('Piedrín 3/4" m³', 'AGR-002', 'Piedrín triturado tamaño 3/4 pulgada', 'Agregados', 'm³', 750.00, 580.00),
  
  -- Blocks y Ladrillos
  ('Block de 6" (15x20x40cm)', 'BLK-001', 'Block de concreto estándar 6 pulgadas', 'Blocks', 'Unidad', 18.00, 12.00),
  ('Block de 8" (20x20x40cm)', 'BLK-002', 'Block de concreto estándar 8 pulgadas', 'Blocks', 'Unidad', 22.00, 15.00),
  ('Ladrillo de Barro Rojo', 'LAD-001', 'Ladrillo tradicional de barro cocido', 'Ladrillos', 'Unidad', 8.50, 5.50),
  ('Adoquín Gris 10x20cm', 'ADO-001', 'Adoquín de concreto para pavimento', 'Adoquines', 'Unidad', 12.00, 8.00),
  
  -- Hierro y Acero
  ('Varilla Corrugada 3/8" x 6m', 'HIE-001', 'Varilla de acero corrugada grado 40', 'Hierro', 'Unidad', 95.00, 75.00),
  ('Varilla Corrugada 1/2" x 6m', 'HIE-002', 'Varilla de acero corrugada grado 40', 'Hierro', 'Unidad', 165.00, 130.00),
  ('Alambre de Amarre #16', 'HIE-003', 'Alambre galvanizado para amarre', 'Hierro', 'Rollo', 85.00, 65.00),
  ('Malla Electrosoldada 6x6', 'HIE-004', 'Malla electrosoldada para losas', 'Hierro', 'm²', 125.00, 95.00),
  
  -- Madera
  ('Regla de Pino 2x4x8', 'MAD-001', 'Regla de pino tratado 2x4 pulgadas', 'Madera', 'Unidad', 145.00, 110.00),
  ('Regla de Pino 2x6x8', 'MAD-002', 'Regla de pino tratado 2x6 pulgadas', 'Madera', 'Unidad', 220.00, 170.00),
  ('Plywood 4x8 1/2"', 'MAD-003', 'Plywood marino 4x8 pies espesor 1/2"', 'Madera', 'Hoja', 850.00, 650.00),
  ('Tabla de Cedro 1x12x8', 'MAD-004', 'Tabla de cedro real para acabados', 'Madera', 'Unidad', 380.00, 290.00),
  
  -- Pintura
  ('Pintura Látex Blanco 5 Gal', 'PIN-001', 'Pintura látex acrílica blanca interior/exterior', 'Pintura', 'Cubeta', 1250.00, 950.00),
  ('Pintura Esmalte Blanco 1 Gal', 'PIN-002', 'Esmalte sintético brillante blanco', 'Pintura', 'Galón', 385.00, 290.00),
  ('Sellador Acrílico 5 Gal', 'PIN-003', 'Sellador acrílico para paredes', 'Pintura', 'Cubeta', 850.00, 650.00),
  ('Thinner Estándar 1 Gal', 'PIN-004', 'Thinner para limpieza y dilución', 'Pintura', 'Galón', 165.00, 125.00),
  
  -- Tubería y Plomería
  ('Tubo PVC 1/2" x 6m', 'PLO-001', 'Tubo PVC presión 250 PSI', 'Plomería', 'Unidad', 85.00, 65.00),
  ('Tubo PVC 3/4" x 6m', 'PLO-002', 'Tubo PVC presión 250 PSI', 'Plomería', 'Unidad', 125.00, 95.00),
  ('Codo PVC 1/2" 90°', 'PLO-003', 'Codo PVC presión 90 grados', 'Plomería', 'Unidad', 8.50, 6.00),
  ('Llave de Chorro Cromada', 'PLO-004', 'Llave de chorro cromada 1/2"', 'Plomería', 'Unidad', 185.00, 140.00),
  
  -- Electricidad
  ('Cable THHN #12 AWG', 'ELE-001', 'Cable eléctrico THHN calibre 12', 'Electricidad', 'Metro', 18.50, 14.00),
  ('Cable THHN #14 AWG', 'ELE-002', 'Cable eléctrico THHN calibre 14', 'Electricidad', 'Metro', 12.50, 9.50),
  ('Breaker 2x20A', 'ELE-003', 'Interruptor termomagnético 2 polos 20A', 'Electricidad', 'Unidad', 165.00, 125.00),
  ('Tomacorriente Doble', 'ELE-004', 'Tomacorriente doble polarizado', 'Electricidad', 'Unidad', 35.00, 25.00),
  
  -- Herramientas
  ('Pala Cuadrada Mango Madera', 'HER-001', 'Pala cuadrada con mango de madera', 'Herramientas', 'Unidad', 285.00, 220.00),
  ('Pico con Mango', 'HER-002', 'Pico de acero con mango de madera', 'Herramientas', 'Unidad', 325.00, 250.00),
  ('Carretilla de Construcción', 'HER-003', 'Carretilla metálica llanta neumática', 'Herramientas', 'Unidad', 1850.00, 1400.00),
  ('Nivel de Aluminio 24"', 'HER-004', 'Nivel de burbuja aluminio 24 pulgadas', 'Herramientas', 'Unidad', 285.00, 220.00),
  ('Martillo de Uña 16oz', 'HER-005', 'Martillo carpintero mango fibra de vidrio', 'Herramientas', 'Unidad', 185.00, 140.00),
  ('Taladro Eléctrico 1/2"', 'HER-006', 'Taladro percutor 1/2" 850W', 'Herramientas', 'Unidad', 2850.00, 2200.00),
  
  -- Acabados
  ('Cerámica Piso 45x45cm', 'ACA-001', 'Cerámica para piso antideslizante', 'Acabados', 'm²', 385.00, 290.00),
  ('Cerámica Pared 30x45cm', 'ACA-002', 'Cerámica para pared brillante', 'Acabados', 'm²', 325.00, 250.00),
  ('Pegamento para Cerámica', 'ACA-003', 'Pegamento cementicio para cerámica', 'Acabados', 'Bolsa', 185.00, 140.00),
  ('Fragüe Gris 1kg', 'ACA-004', 'Fragüe para juntas color gris', 'Acabados', 'Bolsa', 45.00, 35.00),
  
  -- Techos
  ('Zinc Liso Calibre 26', 'TEC-001', 'Lámina de zinc lisa galvanizada', 'Techos', 'Hoja', 385.00, 290.00),
  ('Zinc Ondulado Calibre 26', 'TEC-002', 'Lámina de zinc ondulada galvanizada', 'Techos', 'Hoja', 425.00, 320.00),
  ('Teja de Barro', 'TEC-003', 'Teja de barro tradicional', 'Techos', 'Unidad', 18.50, 14.00),
  ('Canal de Zinc 4"', 'TEC-004', 'Canal para agua lluvia galvanizada', 'Techos', 'Metro', 125.00, 95.00)
ON CONFLICT (sku) DO NOTHING;
