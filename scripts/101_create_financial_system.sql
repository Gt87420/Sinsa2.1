-- SINSA Financial Management System
-- Tables for expenses, payroll, and financial tracking

-- Recreate updated_at trigger function (in case it doesn't exist)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Expense Types (tipos de gastos operativos)
CREATE TABLE IF NOT EXISTS expense_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('utilities', 'maintenance', 'rent', 'supplies', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Monthly Expenses (gastos operativos mensuales)
CREATE TABLE IF NOT EXISTS monthly_expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  expense_type_id UUID NOT NULL REFERENCES expense_types(id) ON DELETE RESTRICT,
  month_year DATE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  receipt_number TEXT,
  status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'paid', 'pending')),
  paid_date TIMESTAMPTZ,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(branch_id, expense_type_id, month_year)
);

-- Worker Payroll (nómina de trabajadores)
CREATE TABLE IF NOT EXISTS worker_payroll (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  payment_month DATE NOT NULL,
  base_salary DECIMAL(10, 2) NOT NULL,
  bonus DECIMAL(10, 2) DEFAULT 0,
  deductions DECIMAL(10, 2) DEFAULT 0,
  net_payment DECIMAL(10, 2) NOT NULL,
  payment_method TEXT CHECK (payment_method IN ('cash', 'transfer', 'check')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  payment_date TIMESTAMPTZ,
  notes TEXT,
  recorded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, payment_month)
);

-- Monthly Financial Summary (resumen mensual de ganancias)
CREATE TABLE IF NOT EXISTS monthly_financial_summary (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  month_year DATE NOT NULL,
  total_sales DECIMAL(10, 2) DEFAULT 0,
  total_returns DECIMAL(10, 2) DEFAULT 0,
  gross_revenue DECIMAL(10, 2) DEFAULT 0,
  total_expenses DECIMAL(10, 2) DEFAULT 0,
  total_payroll DECIMAL(10, 2) DEFAULT 0,
  net_earnings DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(branch_id, month_year)
);

-- Insert default expense types
INSERT INTO expense_types (name, description, category) VALUES
  ('Electricidad', 'Consumo de energía eléctrica', 'utilities'),
  ('Agua', 'Consumo de agua potable', 'utilities'),
  ('Internet/Telefonía', 'Servicios de internet y telefonía', 'utilities'),
  ('Mantenimiento', 'Reparaciones y mantenimiento general', 'maintenance'),
  ('Limpieza', 'Servicios de limpieza', 'maintenance'),
  ('Alquiler', 'Renta del local comercial', 'rent'),
  ('Suministros', 'Suministros de oficina y otros', 'supplies'),
  ('Otros', 'Otros gastos operativos', 'other')
ON CONFLICT (name) DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_monthly_expenses_branch_id ON monthly_expenses(branch_id);
CREATE INDEX IF NOT EXISTS idx_monthly_expenses_month_year ON monthly_expenses(month_year);
CREATE INDEX IF NOT EXISTS idx_monthly_expenses_status ON monthly_expenses(status);
CREATE INDEX IF NOT EXISTS idx_worker_payroll_branch_id ON worker_payroll(branch_id);
CREATE INDEX IF NOT EXISTS idx_worker_payroll_profile_id ON worker_payroll(profile_id);
CREATE INDEX IF NOT EXISTS idx_worker_payroll_payment_month ON worker_payroll(payment_month);
CREATE INDEX IF NOT EXISTS idx_worker_payroll_status ON worker_payroll(status);
CREATE INDEX IF NOT EXISTS idx_monthly_financial_summary_branch_id ON monthly_financial_summary(branch_id);
CREATE INDEX IF NOT EXISTS idx_monthly_financial_summary_month_year ON monthly_financial_summary(month_year);

-- Create or replace triggers to handle update_updated_at_column
CREATE OR REPLACE TRIGGER update_monthly_expenses_updated_at BEFORE UPDATE ON monthly_expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_worker_payroll_updated_at BEFORE UPDATE ON worker_payroll
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_monthly_financial_summary_updated_at BEFORE UPDATE ON monthly_financial_summary
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
