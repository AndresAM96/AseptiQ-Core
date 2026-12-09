ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS cantidad_cajas INTEGER DEFAULT 0;

CREATE OR REPLACE FUNCTION registrar_impresion_etiquetas(
  p_codigo_pt TEXT,
  p_lote_op TEXT,
  p_cantidad INTEGER,
  p_merma INTEGER,
  p_cantidad_cajas INTEGER DEFAULT 0
) RETURNS VOID AS $$
DECLARE
  v_lote_pt_id UUID;
  v_email TEXT;
BEGIN
  v_email := (auth.jwt() ->> 'email');

  SELECT id INTO v_lote_pt_id FROM lotes_pt WHERE codigo_pt = p_codigo_pt AND lote_op = p_lote_op LIMIT 1;

  INSERT INTO etiquetas_impresas (codigo_pt, lote_op, cantidad, cantidad_cajas, fecha, usuario_email)
  VALUES (p_codigo_pt, p_lote_op, p_cantidad, p_cantidad_cajas, now(), v_email);

  IF p_merma > 0 AND v_lote_pt_id IS NOT NULL THEN
    INSERT INTO movimientos (tipo, cantidad, lote_pt_id, usuario_email, observaciones, fecha)
    VALUES ('salida', p_merma, v_lote_pt_id, v_email, 'Merma por exceso de etiquetas impresas', now());
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;