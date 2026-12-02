CREATE OR REPLACE FUNCTION public.ajustar_pt(
  p_codigo_pt text, p_nueva_existencia numeric, p_motivo text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_pt record; v_diff numeric;
BEGIN
  PERFORM public.validar_escritura();
  IF p_nueva_existencia IS NULL OR p_nueva_existencia < 0 THEN
    RAISE EXCEPTION 'Existencia no puede ser negativa';
  END IF;
  
  SELECT * INTO v_pt FROM public.productos_terminados WHERE codigo_pt = p_codigo_pt FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'PT no encontrado'; END IF;
  
  v_diff := v_pt.existencia_actual - p_nueva_existencia;
  IF v_diff = 0 THEN RETURN jsonb_build_object('existencia_nueva', p_nueva_existencia); END IF;

  IF v_diff > 0 THEN
    -- Merma (salida)
    INSERT INTO public.movimientos (tipo, cantidad, lote_pt_id, observaciones, usuario_email)
    SELECT 'ajuste', v_diff, id, COALESCE(p_motivo, 'Merma/Ajuste PT'), public.current_user_email()
    FROM public.lotes_pt WHERE codigo_pt = p_codigo_pt AND estado = 'en_bodega' AND cantidad_actual > 0
    LIMIT 1;
  END IF;
  
  UPDATE public.productos_terminados SET existencia_actual = p_nueva_existencia WHERE codigo_pt = p_codigo_pt;
  RETURN jsonb_build_object('existencia_nueva', p_nueva_existencia);
END;
$$;