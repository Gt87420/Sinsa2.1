-- Enable Row Level Security (RLS) for SINSA Nicaragua
-- Security policies to protect data access

-- Enable RLS on all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE branch_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE branch_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Branches policies
CREATE POLICY "Anyone can view branches" ON branches FOR SELECT USING (true);
CREATE POLICY "Only admins can insert branches" ON branches FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Only admins can update branches" ON branches FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Only admins can delete branches" ON branches FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (
  auth.uid() = id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Only admins can insert profiles" ON profiles FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins and users can update their own profile" ON profiles FOR UPDATE USING (
  auth.uid() = id OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Only admins can delete profiles" ON profiles FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Products policies
CREATE POLICY "Anyone authenticated can view products" ON products FOR SELECT USING (
  auth.uid() IS NOT NULL
);
CREATE POLICY "Managers and admins can insert products" ON products FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Managers and admins can update products" ON products FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Only admins can delete products" ON products FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Inventory policies
CREATE POLICY "Users can view inventory from their branch or all if admin/manager" ON inventory FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (role IN ('admin', 'manager') OR branch_id = inventory.branch_id)
  )
);
CREATE POLICY "Managers and admins can insert inventory" ON inventory FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Managers and admins can update inventory" ON inventory FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Only admins can delete inventory" ON inventory FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Sales policies
CREATE POLICY "Users can view sales from their branch or all if admin/manager" ON sales FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (role IN ('admin', 'manager') OR branch_id = sales.branch_id)
  )
);
CREATE POLICY "Employees and above can insert sales" ON sales FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'employee'))
);
CREATE POLICY "Managers and admins can update sales" ON sales FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "Only admins can delete sales" ON sales FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Sale items policies
CREATE POLICY "Users can view sale items if they can view the sale" ON sale_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM sales s
    JOIN profiles p ON p.id = auth.uid()
    WHERE s.id = sale_items.sale_id
    AND (p.role IN ('admin', 'manager') OR p.branch_id = s.branch_id)
  )
);
CREATE POLICY "Employees and above can insert sale items" ON sale_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'employee'))
);

-- Returns policies
CREATE POLICY "Users can view returns from their branch or all if admin/manager" ON returns FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (role IN ('admin', 'manager') OR branch_id = returns.branch_id)
  )
);
CREATE POLICY "Employees and above can insert returns" ON returns FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'employee'))
);
CREATE POLICY "Managers and admins can update returns" ON returns FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);

-- Branch requests policies
CREATE POLICY "Users can view requests involving their branch or all if admin/manager" ON branch_requests FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (
      role IN ('admin', 'manager') OR 
      branch_id = branch_requests.from_branch_id OR 
      branch_id = branch_requests.to_branch_id
    )
  )
);
CREATE POLICY "Employees and above can insert requests" ON branch_requests FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'employee'))
);
CREATE POLICY "Managers and admins can update requests" ON branch_requests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);

-- Branch request items policies
CREATE POLICY "Users can view request items if they can view the request" ON branch_request_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM branch_requests br
    JOIN profiles p ON p.id = auth.uid()
    WHERE br.id = branch_request_items.request_id
    AND (
      p.role IN ('admin', 'manager') OR 
      p.branch_id = br.from_branch_id OR 
      p.branch_id = br.to_branch_id
    )
  )
);
CREATE POLICY "Employees and above can insert request items" ON branch_request_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager', 'employee'))
);

-- Audit logs policies
CREATE POLICY "Only admins can view audit logs" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "System can insert audit logs" ON audit_logs FOR INSERT WITH CHECK (true);
