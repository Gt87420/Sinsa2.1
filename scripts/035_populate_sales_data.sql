-- Populate sample sales data for SINSA branches
DO $$
DECLARE
  v_branch_id UUID;
  v_cashier_id UUID;
  v_sale_id UUID;
  v_product_id UUID;
  v_quantity INTEGER;
  v_unit_price DECIMAL;
  v_subtotal DECIMAL;
  v_total DECIMAL;
  v_invoice_num TEXT;
  v_counter INTEGER := 1;
BEGIN
  -- Generate sales for each branch
  FOR v_branch_id IN SELECT id FROM branches LOOP
    -- Get a cashier from this branch
    SELECT id INTO v_cashier_id 
    FROM profiles 
    WHERE branch_id = v_branch_id AND role IN ('Cajero', 'Supervisor')
    LIMIT 1;
    
    IF v_cashier_id IS NULL THEN
      CONTINUE;
    END IF;
    
    -- Generate 20-30 sales per branch
    FOR i IN 1..FLOOR(RANDOM() * 10 + 20)::INTEGER LOOP
      v_invoice_num := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(v_counter::TEXT, 6, '0');
      v_counter := v_counter + 1;
      
      -- Create sale
      INSERT INTO sales (
        invoice_number,
        branch_id,
        cashier_id,
        customer_name,
        subtotal,
        tax,
        discount,
        total,
        payment_method,
        sale_date,
        status
      ) VALUES (
        v_invoice_num,
        v_branch_id,
        v_cashier_id,
        CASE FLOOR(RANDOM() * 5)
          WHEN 0 THEN 'Carlos Martínez'
          WHEN 1 THEN 'María González'
          WHEN 2 THEN 'José Hernández'
          WHEN 3 THEN 'Ana López'
          ELSE 'Cliente General'
        END,
        0, -- Will be calculated
        0,
        FLOOR(RANDOM() * 100)::DECIMAL,
        0, -- Will be calculated
        CASE FLOOR(RANDOM() * 3)
          WHEN 0 THEN 'Efectivo'
          WHEN 1 THEN 'Tarjeta'
          ELSE 'Transferencia'
        END::payment_method,
        NOW() - (RANDOM() * INTERVAL '60 days'),
        'completado' -- Changed from 'Completada' to 'completado' to match check constraint
      ) RETURNING id INTO v_sale_id;
      
      -- Add 1-5 items to the sale
      v_subtotal := 0;
      FOR j IN 1..FLOOR(RANDOM() * 4 + 1)::INTEGER LOOP
        SELECT id, price INTO v_product_id, v_unit_price
        FROM products
        ORDER BY RANDOM()
        LIMIT 1;
        
        v_quantity := FLOOR(RANDOM() * 5 + 1)::INTEGER;
        
        INSERT INTO sale_items (
          sale_id,
          product_id,
          quantity,
          unit_price,
          subtotal
        ) VALUES (
          v_sale_id,
          v_product_id,
          v_quantity,
          v_unit_price,
          v_quantity * v_unit_price
        );
        
        v_subtotal := v_subtotal + (v_quantity * v_unit_price);
      END LOOP;
      
      -- Update sale totals
      v_total := v_subtotal - (SELECT discount FROM sales WHERE id = v_sale_id);
      UPDATE sales 
      SET subtotal = v_subtotal, total = v_total
      WHERE id = v_sale_id;
      
      -- Update inventory (deduct sold items)
      UPDATE inventory i
      SET quantity = GREATEST(0, quantity - si.quantity),
          updated_at = NOW()
      FROM sale_items si
      WHERE si.sale_id = v_sale_id
        AND i.product_id = si.product_id
        AND i.branch_id = v_branch_id;
    END LOOP;
  END LOOP;
END $$;

-- Verify sales
SELECT 
  b.name as sucursal,
  COUNT(s.id) as total_ventas,
  SUM(s.total)::DECIMAL(10,2) as monto_total,
  AVG(s.total)::DECIMAL(10,2) as promedio_venta
FROM sales s
JOIN branches b ON s.branch_id = b.id
GROUP BY b.name
ORDER BY total_ventas DESC;
