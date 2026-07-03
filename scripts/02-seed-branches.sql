-- Seed branches data for SINSA Nicaragua
-- Creating sample branches across Nicaragua

INSERT INTO branches (name, code, address, phone, subdomain, is_headquarters) VALUES
  ('SINSA Casa Matriz', 'HQ', 'Km 5.5 Carretera Norte, Managua', '+505 2233-4455', 'hq', true),
  ('SINSA Managua Centro', 'MGA-01', 'Centro Comercial Managua, Managua', '+505 2244-5566', 'managua', false),
  ('SINSA León', 'LEO-01', 'Barrio Sutiaba, León', '+505 2311-2233', 'leon', false),
  ('SINSA Granada', 'GRA-01', 'Calle La Calzada, Granada', '+505 2552-3344', 'granada', false),
  ('SINSA Masaya', 'MAS-01', 'Mercado Viejo, Masaya', '+505 2522-4455', 'masaya', false),
  ('SINSA Estelí', 'EST-01', 'Carretera Panamericana, Estelí', '+505 2713-5566', 'esteli', false),
  ('SINSA Matagalpa', 'MAT-01', 'Barrio El Progreso, Matagalpa', '+505 2772-6677', 'matagalpa', false),
  ('SINSA Chinandega', 'CHI-01', 'Barrio El Calvario, Chinandega', '+505 2341-7788', 'chinandega', false)
ON CONFLICT (code) DO NOTHING;
