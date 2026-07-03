-- Seed sales data for SINSA Nicaragua
-- Creating sample sales transactions across branches

DO $$
DECLARE
  hq_id UUID;
  mga_id UUID;
  leo_id UUID;
  sale_counter INT := 1;
  branch_ids UUID[];
  current_branch UUID;
  product_record RECORD;
  sale_id UUID;
  sale_total DECIMAL(10,2);
  item_count INT;
BEGIN
  -- Get branch IDs
  SELECT ARRAY_AGG(id) INTO branch_ids FROM branches;
  
  -- Create 50 sales across different branches over the last 30 days
  FOR i IN 1..50 LOOP
    -- Select random branch
    current_branch := branch_ids[1 + floor(random() * array_length(branch_ids, 1))::int];
    
    -- Create sale
    sale_id := uuid_generate_v4();
    sale_total := 0;
    
    INSERT INTO sales (
      id,
      sale_number,
      branch_id,
      customer_name,
      customer_phone,
      subtotal,
      tax,
      discount,
      total,
      payment_method,
      status,
      created_at
    ) VALUES (
      sale_id,
      'VTA-' || LPAD(sale_counter::TEXT, 6, '0'),
      current_branch,
      CASE floor(random() * 5)::int
        WHEN 0 THEN 'Juan Pérez'
        WHEN 1 THEN 'María González'
        WHEN 2 THEN 'Carlos Martínez'
        WHEN 3 THEN 'Ana López'
        ELSE 'Roberto Hernández'
      END,
      '+505 ' || (8000 + floor(random() * 2000))::TEXT || '-' || (1000 + floor(random() * 9000))::TEXT,
      0, -- Will update after items
      0,
      0,
      0,
      CASE floor(random() * 4)::int
        WHEN 0 THEN 'cash'
        WHEN 1 THEN 'card'
        WHEN 2 THEN 'transfer'
        ELSE 'credit'
      END,
      'completed',
      NOW() - (floor(random() * 30)::int || ' days')::interval - (floor(random() * 24)::int || ' hours')::interval
    );
    
    -- Add 1-5 items to the sale
    item_count := 1 + floor(random() * 5)::int;
    
    FOR j IN 1..item_count LOOP
      -- Get random product
      SELECT p.id, p.price INTO product_record
      FROM products p
      ORDER BY random()
      LIMIT 1;
      
      DECLARE
        item_quantity INT := 1 + floor(random() * 10)::int;
        item_price DECIMAL(10,2) := product_record.price;
        item_subtotal DECIMAL(10,2) := item_quantity * item_price;
        item_discount DECIMAL(10,2) := CASE WHEN random() < 0.3 THEN item_subtotal * 0.05 ELSE 0 END;
        item_total DECIMAL(10,2) := item_subtotal - item_discount;
      BEGIN
        INSERT INTO sale_items (
          sale_id,
          product_id,
          quantity,
          unit_price,
          subtotal,
          discount,
          total
        ) VALUES (
          sale_id,
          product_record.id,
          item_quantity,
          item_price,
          item_subtotal,
          item_discount,
          item_total
        );
        
        sale_total := sale_total + item_total;
      END;
    END LOOP;
    
    -- Update sale totals
    UPDATE sales 
    SET subtotal = sale_total,
        tax = sale_total * 0.15,
        total = sale_total * 1.15
    WHERE id = sale_id;
    
    sale_counter := sale_counter + 1;
  END LOOP;
  
END $$;
