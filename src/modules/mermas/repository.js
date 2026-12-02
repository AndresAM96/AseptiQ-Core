import { supabase } from '../../shared/http/client.js';
import { rpc } from '../../shared/http/rpc.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getItems() {
  const [ins, subs, pts] = await Promise.all([
    supabase
      .from('insumos')
      .select('id, codigo, nombre, existencia_actual, unidad_consumo')
      .eq('estado_activo', true)
      .order('nombre'),
    supabase
      .from('subproductos')
      .select('id, codigo, nombre, existencia_actual')
      .eq('estado_activo', true)
      .order('nombre'),
    supabase
      .from('productos_terminados')
      .select('codigo_pt, nombre, existencia_actual')
      .eq('estado_activo', true)
      .order('nombre'),
  ]);
  return { insumos: ins.data || [], subproductos: subs.data || [], productos: pts.data || [] };
}

export async function getMermasData(desde, hasta, tipo_item) {
  let query = supabase
    .from('movimientos')
    .select(
      '*, insumos(nombre, codigo, unidad_consumo), subproducto_producciones!subproducto_produccion_id(subproductos(nombre, codigo)), lotes_pt(codigo_pt, productos_terminados(nombre))'
    )
    .in('tipo', ['salida', 'ajuste']) // Salidas manuales y ajustes
    .order('fecha', { ascending: false });

  if (desde) query = query.gte('fecha', `${desde}T00:00:00`);
  if (hasta) query = query.lte('fecha', `${hasta}T23:59:59`);

  const { data, error } = await query;
  if (error) throw new Error(traducirError(error.message));

  let movs = data || [];

  // Filtro adicional para excluir devoluciones
  movs = movs.filter((m) => {
    const obs = (m.observaciones || '').toLowerCase();
    return !obs.includes('devolución');
  });

  // Filtrar por tipo de ítem si se especificó
  if (tipo_item && tipo_item !== 'todos') {
    if (tipo_item === 'insumo') movs = movs.filter((m) => m.insumo_id !== null);
    else if (tipo_item === 'subproducto')
      movs = movs.filter((m) => m.subproducto_produccion_id !== null);
    else if (tipo_item === 'pt') movs = movs.filter((m) => m.lote_pt_id !== null);
  }

  return movs;
}

export async function registrarMerma(tipo, id, cantidad, motivo) {
  if (tipo === 'insumo') {
    return await rpc('registrar_salida', {
      p_insumo_id: id,
      p_cantidad: cantidad,
      p_motivo: motivo,
    });
  } else if (tipo === 'subproducto') {
    // Obtener existencia actual para restar
    const { data } = await supabase
      .from('subproductos')
      .select('existencia_actual')
      .eq('id', id)
      .single();
    const nuevaEx = Math.max(0, data.existencia_actual - cantidad);
    return await rpc('ajustar_subproducto', {
      p_id: id,
      p_nueva_existencia: nuevaEx,
      p_motivo: motivo,
    });
  } else if (tipo === 'pt') {
    const { data } = await supabase
      .from('productos_terminados')
      .select('existencia_actual')
      .eq('codigo_pt', id)
      .single();
    const nuevaEx = Math.max(0, data.existencia_actual - cantidad);
    return await rpc('ajustar_pt', {
      p_codigo_pt: id,
      p_nueva_existencia: nuevaEx,
      p_motivo: motivo,
    });
  }
}