import { supabase } from '../../shared/http/client.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getProveedores() {
  const { data, error } = await supabase
    .from('sys_proveedores')
    .select('id, razon_social')
    .order('razon_social');
  if (error) throw new Error(traducirError(error.message));
  return data || [];
}

export async function getComprasData(desde, hasta, proveedor_id) {
  let query = supabase
    .from('movimientos')
    .select(
      '*, insumos(nombre, codigo, unidad_consumo), insumo_lotes(lote, proveedor_id, sys_proveedores(id, razon_social))'
    )
    .eq('tipo', 'entrada')
    .not('insumo_lote_id', 'is', null); // Solo compras con lote/proveedor

  if (desde) query = query.gte('fecha', `${desde}T00:00:00`);
  if (hasta) query = query.lte('fecha', `${hasta}T23:59:59`);

  const { data, error } = await query.order('fecha', { ascending: false });
  if (error) throw new Error(traducirError(error.message));

  // Filtrar por proveedor si se seleccionó uno
  let resultados = data || [];
  if (proveedor_id) {
    resultados = resultados.filter(
      (m) => m.insumo_lotes && m.insumo_lotes.proveedor_id === proveedor_id
    );
  }

  return resultados;
}