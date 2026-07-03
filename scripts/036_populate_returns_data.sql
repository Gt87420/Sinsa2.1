-- Populate sample returns data for SINSA
DO $$
DECLARE
  v_sale_id UUID;
  v_branch_id UUID;
  v_cashier_id UUID;
  v_return_id UUID;
  v_return_num TEXT;
  v_counter INTEGER := 1;
  v_refund_amount DECIMAL;
BEGIN
  -- Generate 5-10 returns from existing sales
  FOR v_sale_id IN 
    SELECT id FROM sales 
    ORDER BY RANDOM() 
    LIMIT FLOOR(RANDOM() * 5 + 5)::INTEGER 
  LOOP
    SELECT branch_id, cashier_id, total 
    INTO v_branch_id, v_cashier_id, v_refund_amount
    FROM sales 
    WHERE id = v_sale_id;
    
    v_return_num := 'DEV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(v_counter::TEXT, 6, '0');
    v_counter := v_counter + 1;
    
    -- Create return
    INSERT INTO returns (
      return_number,
      sale_id,
      branch_id,
      processed_by,
      customer_name,
      reason,
      refund_amount,
      refund_method,
      return_date
    ) VALUES (
      v_return_num,
      v_sale_id,
      v_branch_id,
      v_cashier_id,
      (SELECT customer_name FROM sales WHERE id = v_sale_id),
      CASE FLOOR(RANDOM() * 4)
        WHEN 0 THEN 'Producto defectuoso'
        WHEN 1 THEN 'No cumple expectativas'
        WHEN 2 THEN 'Compra equivocada'
        ELSE 'Cambio de opinión'
      END,
      v_refund_amount * (RANDOM() * 0.5 + 0.5), -- 50-100% refund
      CASE FLOOR(RANDOM() * 3)
        WHEN 0 THEN 'Efectivo'
        WHEN 1 THEN 'Tarjeta'
        ELSE 'Transferencia'
      END::payment_method,
      NOW() - (RANDOM() * INTERVAL '30 days')
    ) RETURNING id INTO v_return_id;
    
    -- Add return items (1-2 items from the sale)
    INSERT INTO return_items (return_id, product_id, quantity, unit_price, subtotal)
    SELECT 
      v_return_id,
      si.product_id,
      LEAST(si.quantity, FLOOR(RANDOM() * si.quantity + 1)::INTEGER),
      si.unit_price,
      LEAST(si.quantity, FLOOR(RANDOM() * si.quantity + 1)::INTEGER) * si.unit_price
    FROM sale_items si
    WHERE si.sale_id = v_sale_id
    ORDER BY RANDOM()
    LIMIT FLOOR(RANDOM() * 2 + 1)::INTEGER;
    
    -- Return items to inventory
    UPDATE inventory i
    SET quantity = quantity + ri.quantity,
        updated_at = NOW()
    FROM return_items ri
    WHERE ri.return_id = v_return_id
      AND i.product_id = ri.product_id
      AND i.branch_id = v_branch_id;
  END LOOP;
END $$;

-- Verify returns
SELECT 
  b.name as sucursal,
  COUNT(r.id) as total_devoluciones,
  SUM(r.refund_amount)::DECIMAL(10,2) as monto_total_devuelto
FROM returns r
JOIN branches b ON r.branch_id = b.id
GROUP BY b.name
ORDER BY total_devoluciones DESC;
