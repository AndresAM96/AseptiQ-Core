-- 1. Agregar la columna lote_op a etiquetas_impresas si no existe
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS lote_op TEXT;

-- 2. Actualizar la función RPC para que registre todo correctamente
CREATE OR REPLACE FUNCTION registrar_impresion_etiquetas(
  p_codigo_pt TEXT,
  p_lote_op TEXT,
  p_cantidad INTEGER,
  p_merma INTEGER
) RETURNS VOID AS $$
DECLARE
  v_lote_pt_id UUID;
BEGIN
  -- Buscar el ID del lote PT para registrar el movimiento de merma si aplica
  SELECT id INTO v_lote_pt_id 
  FROM lotes_pt 
  WHERE codigo_pt = p_codigo_pt AND lote_op = p_lote_op 
  LIMIT 1;

  -- 1. Registrar la impresión en el historial
  INSERT INTO etiquetas_impresas (codigo_pt, lote_op, cantidad, fecha, usuario_email)
  VALUES (p_codigo_pt, p_lote_op, p_cantidad, now(), auth.email());

  -- 2. Si hay merma, registrar el movimiento de salida
  IF p_merma > 0 AND v_lote_pt_id IS NOT NULL THEN
    INSERT INTO movimientos (tipo, cantidad, lote_pt_id, usuario_email, observaciones, fecha)
    VALUES ('salida', p_merma, v_lote_pt_id, auth.email(), 'Merma por exceso de etiquetas impresas', now());
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;