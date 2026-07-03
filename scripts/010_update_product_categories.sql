-- Drop the old enum and recreate with all necessary categories
ALTER TABLE public.products ALTER COLUMN category TYPE TEXT;
ALTER TABLE public.inventory DROP CONSTRAINT IF EXISTS inventory_product_id_fkey;

DROP TYPE IF EXISTS product_category CASCADE;

-- Create new enum with all categories including Granos, Lacteos, Carnes
CREATE TYPE product_category AS ENUM (
  'Alimentos',
  'Granos',
  'Lacteos',
  'Carnes',
  'Bebidas',
  'Limpieza',
  'Cuidado Personal',
  'Hogar',
  'Otros'
);

-- Update the column to use the new enum
ALTER TABLE public.products ALTER COLUMN category TYPE product_category USING category::product_category;

-- Restore foreign key constraint
ALTER TABLE public.inventory 
  ADD CONSTRAINT inventory_product_id_fkey 
  FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
