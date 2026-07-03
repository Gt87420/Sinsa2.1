-- Fix RLS policies to prevent infinite recursion
-- This script removes problematic policies and creates simple, non-recursive ones

-- Drop all existing policies that might cause recursion
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON profiles;

DROP POLICY IF EXISTS "Users can view products in their branch" ON products;
DROP POLICY IF EXISTS "Users can manage products" ON products;

DROP POLICY IF EXISTS "Users can view sales in their branch" ON sales;
DROP POLICY IF EXISTS "Users can create sales" ON sales;

DROP POLICY IF EXISTS "Users can view sale details" ON sale_details;
DROP POLICY IF EXISTS "Users can create sale details" ON sale_details;

DROP POLICY IF EXISTS "Users can view inventory in their branch" ON inventory;
DROP POLICY IF EXISTS "Users can manage inventory" ON inventory;

-- Create simple, non-recursive policies for profiles
-- Allow all authenticated users to read all profiles (no recursion)
CREATE POLICY "Allow authenticated users to read profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

-- Allow users to update only their own profile
CREATE POLICY "Allow users to update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- Allow users to insert their own profile
CREATE POLICY "Allow users to insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Create simple policies for products
CREATE POLICY "Allow all authenticated users to read products"
ON products FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert products"
ON products FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update products"
ON products FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to delete products"
ON products FOR DELETE
TO authenticated
USING (true);

-- Create simple policies for sales
CREATE POLICY "Allow all authenticated users to read sales"
ON sales FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert sales"
ON sales FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update sales"
ON sales FOR UPDATE
TO authenticated
USING (true);

-- Create simple policies for sale_details
CREATE POLICY "Allow all authenticated users to read sale_details"
ON sale_details FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert sale_details"
ON sale_details FOR INSERT
TO authenticated
WITH CHECK (true);

-- Create simple policies for inventory
CREATE POLICY "Allow all authenticated users to read inventory"
ON inventory FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert inventory"
ON inventory FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update inventory"
ON inventory FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to delete inventory"
ON inventory FOR DELETE
TO authenticated
USING (true);

-- Create simple policies for branches
CREATE POLICY "Allow all authenticated users to read branches"
ON branches FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to insert branches"
ON branches FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update branches"
ON branches FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to delete branches"
ON branches FOR DELETE
TO authenticated
USING (true);
