import { supabase } from '../../shared/http/client.js';
import { rpc } from '../../shared/http/rpc.js';
import { traducirError } from '../../shared/http/errores.js';

// --- MOVIMIENTOS ---
export async function getInsumos() {
  const { data, error } = await supabase
    .from('insumos')
    .select('id, nombre, codigo, unidad_consumo')
    .eq('estado_activo', true)
    .order('nombre');
  if (error) throw new Error(traducirError(error.message));
  return data || [];
}

export async function getMovimientos(filtros) {
    let query = supabase
      .from('movimientos')
      .select('*, insumos(nombre, unidad_consumo)')
      .not('insumo_id', 'is', null) // <-- Solo movimientos de insumos
      .order('fecha', { ascending: false });

  if (filtros.desde) query = query.gte('fecha', `${filtros.desde}T00:00:00`);
  if (filtros.hasta) query = query.lte('fecha', `${filtros.hasta}T23:59:59`);
  if (filtros.tipo && filtros.tipo !== 'Todos') query = query.eq('tipo', filtros.tipo);
  if (filtros.insumo_id) query = query.eq('insumo_id', filtros.insumo_id);

  const { data, error } = await query;
  if (error) throw new Error(traducirError(error.message));
  return data || [];
}

// --- SALIDAS MANUALES ---
export async function getSubproductos() {
  const { data, error } = await supabase
    .from('subproductos')
    .select('id, nombre, codigo, existencia_actual')
    .eq('estado_activo', true)
    .order('nombre');
  if (error) throw new Error(traducirError(error.message));
  return data || [];
}

export async function registrarSalidaInsumo(id, cantidad, motivo) {
  return await rpc('registrar_salida', { p_insumo_id: id, p_cantidad: cantidad, p_motivo: motivo });
}

export async function registrarSalidaSubproducto(id, cantidadActual, cantidadRestar, motivo) {
  const nuevaExistencia = Math.max(0, cantidadActual - cantidadRestar);
  return await rpc('ajustar_subproducto', {
    p_id: id,
    p_nueva_existencia: nuevaExistencia,
    p_motivo: motivo,
  });
}

// --- CONTEO FÍSICO ---
export async function getExistencias() {
  const [insRes, subRes] = await Promise.all([
    supabase
      .from('insumos')
      .select('id, codigo, nombre, existencia_actual, unidad_consumo')
      .eq('estado_activo', true),
    supabase
      .from('subproductos')
      .select('id, codigo, nombre, existencia_actual')
      .eq('estado_activo', true),
  ]);

  if (insRes.error) throw new Error(traducirError(insRes.error.message));
  if (subRes.error) throw new Error(traducirError(subRes.error.message));

  return { insumos: insRes.data || [], subproductos: subRes.data || [] };
}

export async function aplicarAjuste(tipo, id, nuevaExistencia) {
  if (tipo === 'insumo') {
    return await rpc('ajustar_inventario', {
      p_insumo_id: id,
      p_nueva_existencia: nuevaExistencia,
      p_motivo: 'Ajuste por inventario físico',
    });
  } else {
    return await rpc('ajustar_subproducto', {
      p_id: id,
      p_nueva_existencia: nuevaExistencia,
      p_motivo: 'Ajuste por inventario físico',
    });
  }
}