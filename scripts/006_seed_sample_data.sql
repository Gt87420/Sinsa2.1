-- Insert sample products
INSERT INTO public.products (sku, name, description, category, price, cost) VALUES
  ('ALM-001', 'Arroz Premium 1kg', 'Arroz de primera calidad', 'Alimentos', 45.00, 30.00),
  ('ALM-002', 'Frijoles Rojos 1kg', 'Frijoles rojos seleccionados', 'Alimentos', 38.00, 25.00),
  ('ALM-003', 'Aceite Vegetal 1L', 'Aceite vegetal puro', 'Alimentos', 65.00, 45.00),
  ('BEB-001', 'Coca Cola 2L', 'Refresco Coca Cola', 'Bebidas', 35.00, 22.00),
  ('BEB-002', 'Agua Purificada 1L', 'Agua purificada embotellada', 'Bebidas', 15.00, 8.00),
  ('LIM-001', 'Detergente 1kg', 'Detergente en polvo', 'Limpieza', 55.00, 35.00),
  ('LIM-002', 'Cloro 1L', 'Cloro desinfectante', 'Limpieza', 28.00, 18.00),
  ('PER-001', 'Shampoo 400ml', 'Shampoo para todo tipo de cabello', 'Cuidado Personal', 75.00, 50.00),
  ('PER-002', 'Jabón de Baño', 'Jabón antibacterial', 'Cuidado Personal', 22.00, 12.00),
  ('HOG-001', 'Papel Higiénico 4 rollos', 'Papel higiénico suave', 'Hogar', 42.00, 28.00)
ON CONFLICT (sku) DO NOTHING;

-- Insert inventory for all branches
INSERT INTO public.inventory (product_id, branch_id, quantity, min_stock, max_stock)
SELECT 
  p.id,
  b.id,
  FLOOR(RANDOM() * 100 + 50)::INTEGER,
  20,
  200
FROM public.products p
CROSS JOIN public.branches b
ON CONFLICT (product_id, branch_id) DO NOTHING;
