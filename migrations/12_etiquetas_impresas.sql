-- 1. Asegurar que la tabla existe y tiene las columnas correctas
CREATE TABLE IF NOT EXISTS etiquetas_impresas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo_pt TEXT NOT NULL,
  lote_op TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  usuario_email TEXT,
  fecha TIMESTAMPTZ DEFAULT now()
);

-- Si la tabla ya existía, forzamos agregar las columnas que falten
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS codigo_pt TEXT;
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS lote_op TEXT;
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS cantidad INTEGER;
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS usuario_email TEXT;
ALTER TABLE etiquetas_impresas ADD COLUMN IF NOT EXISTS fecha TIMESTAMPTZ DEFAULT now();

-- 2. Actualizar la función RPC
CREATE OR REPLACE FUNCTION registrar_impresion_etiquetas(
  p_codigo_pt TEXT,
  p_lote_op TEXT,
  p_cantidad INTEGER,
  p_merma INTEGER
) RETURNS VOID AS $$
DECLARE
  v_lote_pt_id UUID;
  v_email TEXT;
BEGIN
  -- Obtener el email del usuario de forma segura
  v_email := (auth.jwt() ->> 'email');

  -- Buscar el ID del lote
  SELECT id INTO v_lote_pt_id 
  FROM lotes_pt 
  WHERE codigo_pt = p_codigo_pt AND lote_op = p_lote_op 
  LIMIT 1;

  -- 1. Registrar la impresión
  INSERT INTO etiquetas_impresas (codigo_pt, lote_op, cantidad, fecha, usuario_email)
  VALUES (p_codigo_pt, p_lote_op, p_cantidad, now(), v_email);

  -- 2. Si hay merma, registrar el movimiento
  IF p_merma > 0 AND v_lote_pt_id IS NOT NULL THEN
    INSERT INTO movimientos (tipo, cantidad, lote_pt_id, usuario_email, observaciones, fecha)
    VALUES ('salida', p_merma, v_lote_pt_id, v_email, 'Merma por exceso de etiquetas impresas', now());
  END IF;

EXCEPTION WHEN OTHERS THEN
  -- Esto hará que el frontend reciba el error exacto de Postgres
  RAISE EXCEPTION 'Error DB: %', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;