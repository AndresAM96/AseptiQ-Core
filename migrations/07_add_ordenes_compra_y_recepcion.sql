-- 1. Crear tablas para Órdenes de Compra
CREATE TABLE IF NOT EXISTS public.ordenes_compra (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_oc text NOT NULL UNIQUE,
  proveedor_id uuid REFERENCES public.sys_proveedores(id),
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  estado text NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Recibida Parcial', 'Cerrada')),
  observaciones text,
  creado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ordenes_compra_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  oc_id uuid NOT NULL REFERENCES public.ordenes_compra(id) ON DELETE CASCADE,
  insumo_id uuid NOT NULL REFERENCES public.insumos(id),
  cantidad_solicitada numeric NOT NULL CHECK (cantidad_solicitada > 0),
  cantidad_recibida numeric NOT NULL DEFAULT 0 CHECK (cantidad_recibida >= 0)
);

-- 2. Actualizar la función registrar_entrada para que actualice la OC
CREATE OR REPLACE FUNCTION public.registrar_entrada(
  p_insumo_id uuid, p_cantidad numeric,
  p_proveedor_id uuid DEFAULT NULL,
  p_costo_unitario numeric DEFAULT NULL,
  p_motivo text DEFAULT NULL,
  p_rendimiento_real numeric DEFAULT NULL,
  p_lote_insumo text DEFAULT NULL,
  p_fecha_vencimiento date DEFAULT NULL,
  p_estado_calidad text DEFAULT 'aprobado',
  p_numero_factura text DEFAULT NULL,
  p_numero_oc text DEFAULT NULL,
  p_numero_entrada_almacen text DEFAULT NULL,
  p_cantidad_pendiente_oc numeric DEFAULT NULL,
  p_observaciones_calidad text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE
  v_insumo record;
  v_cadena jsonb;
  v_factor numeric := 1;
  v_factor_usar numeric;
  v_cant_consumo numeric;
  v_costo_consumo numeric;
  v_nuevo_costo numeric;
  v_lote_final text;
  v_existencia_antes numeric;
  v_lote_id uuid;
  v_oc_id uuid;
BEGIN
  PERFORM public.validar_escritura();
  IF p_cantidad IS NULL OR p_cantidad <= 0 THEN RAISE EXCEPTION 'Cantidad > 0'; END IF;
  IF p_estado_calidad NOT IN ('aprobado','rechazado','cuarentena') THEN
    RAISE EXCEPTION 'Estado de calidad inválido: %', p_estado_calidad;
  END IF;

  SELECT * INTO v_insumo FROM public.insumos WHERE id = p_insumo_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Insumo no encontrado'; END IF;

  IF v_insumo.requiere_lote AND (p_lote_insumo IS NULL OR trim(p_lote_insumo) = '') THEN
    RAISE EXCEPTION 'El lote es obligatorio para este insumo';
  END IF;
  IF v_insumo.requiere_vencimiento AND p_fecha_vencimiento IS NULL THEN
    RAISE EXCEPTION 'La fecha de vencimiento es obligatoria para este insumo';
  END IF;

  v_cadena := COALESCE(v_insumo.conversiones, '[]'::jsonb);
  IF jsonb_array_length(v_cadena) > 1 THEN
    SELECT COALESCE(EXP(SUM(LN(GREATEST((elem->>'factor')::numeric, 0.0000001)))), 1)
      INTO v_factor
    FROM jsonb_array_elements(v_cadena) WITH ORDINALITY AS t(elem, ord)
    WHERE ord < jsonb_array_length(v_cadena);
  END IF;

  v_factor_usar := CASE WHEN p_rendimiento_real > 0 THEN p_rendimiento_real ELSE v_factor END;
  v_cant_consumo := p_cantidad * v_factor_usar;
  v_lote_final := COALESCE(NULLIF(trim(p_lote_insumo), ''), 'SIN_LOTE_' || extract(epoch from now())::bigint);
  v_existencia_antes := v_insumo.existencia_actual;

  IF p_costo_unitario IS NOT NULL AND p_costo_unitario > 0 THEN
    v_costo_consumo := p_costo_unitario / v_factor_usar;
    IF (v_existencia_antes + v_cant_consumo) > 0 THEN
      v_nuevo_costo := ((v_existencia_antes * v_insumo.costo_unitario) + (v_cant_consumo * v_costo_consumo)) / (v_existencia_antes + v_cant_consumo);
    ELSE
      v_nuevo_costo := v_costo_consumo;
    END IF;
  ELSE
    v_costo_consumo := v_insumo.costo_unitario;
    v_nuevo_costo := v_insumo.costo_unitario;
  END IF;

  IF p_estado_calidad = 'aprobado' THEN
    INSERT INTO public.insumo_lotes
      (insumo_id, lote, cantidad_inicial, cantidad_actual, costo_unitario, proveedor_id, fecha_vencimiento, estado_calidad, observaciones)
    VALUES
      (p_insumo_id, v_lote_final, v_cant_consumo, v_cant_consumo, v_costo_consumo, p_proveedor_id, p_fecha_vencimiento, p_estado_calidad, p_observaciones_calidad)
    ON CONFLICT (insumo_id, lote) DO UPDATE
      SET cantidad_inicial = public.insumo_lotes.cantidad_inicial + EXCLUDED.cantidad_inicial,
          cantidad_actual = public.insumo_lotes.cantidad_actual + EXCLUDED.cantidad_actual,
          costo_unitario = EXCLUDED.costo_unitario
    RETURNING id INTO v_lote_id;

    UPDATE public.insumos
      SET existencia_actual = existencia_actual + v_cant_consumo, costo_unitario = v_nuevo_costo
      WHERE id = p_insumo_id;
  END IF;

  INSERT INTO public.movimientos
    (tipo, cantidad, insumo_id, insumo_lote_id, costo_unitario_momento, documento_tipo, documento_numero, observaciones, usuario_email)
  VALUES
    ('entrada', v_cant_consumo, p_insumo_id, v_lote_id, v_costo_consumo, p_numero_factura, p_numero_oc,
     COALESCE(p_motivo, '') || CASE WHEN p_estado_calidad <> 'aprobado' THEN ' [CALIDAD: ' || p_estado_calidad || ']' ELSE '' END,
     public.current_user_email());

  -- ACTUALIZAR LA ORDEN DE COMPRA SI SE PROPORCIONÓ UN NÚMERO
  IF p_numero_oc IS NOT NULL AND p_estado_calidad = 'aprobado' THEN
    SELECT id INTO v_oc_id FROM public.ordenes_compra WHERE numero_oc = p_numero_oc;
    IF FOUND THEN
      -- Actualizar cantidad recibida en el ítem (usando unidad de compra)
      UPDATE public.ordenes_compra_items
      SET cantidad_recibida = cantidad_recibida + p_cantidad
      WHERE oc_id = v_oc_id AND insumo_id = p_insumo_id;

      -- Verificar si la OC está completa
      IF NOT EXISTS (
        SELECT 1 FROM public.ordenes_compra_items 
        WHERE oc_id = v_oc_id AND cantidad_recibida < cantidad_solicitada
      ) THEN
        UPDATE public.ordenes_compra SET estado = 'Cerrada' WHERE id = v_oc_id;
      ELSE
        UPDATE public.ordenes_compra SET estado = 'Recibida Parcial' WHERE id = v_oc_id;
      END IF;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'cantidad_consumo', v_cant_consumo,
    'existencia_nueva', CASE WHEN p_estado_calidad = 'aprobado' THEN v_existencia_antes + v_cant_consumo ELSE v_existencia_antes END,
    'costo_unitario', v_nuevo_costo,
    'estado_calidad', p_estado_calidad,
    'lote_id', v_lote_id
  );
END;
$$;