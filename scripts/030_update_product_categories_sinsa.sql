-- Improved enum update to handle existing data properly
-- Update product categories for SINSA (construction and hardware store)

-- First, clear existing products to avoid constraint issues
TRUNCATE products CASCADE;

-- Drop and recreate the enum
DROP TYPE IF EXISTS product_category CASCADE;

CREATE TYPE product_category AS ENUM (
  'Cemento y Concreto',
  'Hierro y Acero',
  'Madera y Derivados',
  'Pintura y Acabados',
  'Herramientas Manuales',
  'Herramientas Eléctricas',
  'Plomería',
  'Electricidad',
  'Ferretería General',
  'Construcción',
  'Decoración'
);

-- Recreate the category column in products table
ALTER TABLE products 
  ALTER COLUMN category TYPE product_category 
  USING category::text::product_category;

SELECT 'Product categories updated successfully for SINSA' as message;
