import { supabase } from '../../shared/http/client.js';
import { apiAll } from '../../shared/http/apiAll.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getHistoricoData() {
  try {
    const [movs, insumosRes, ordenes] = await Promise.all([
      apiAll('movimientos', '*', {}, 'fecha'),
      supabase.from('insumos').select('id, nombre, existencia_actual, costo_unitario'),
      apiAll(
        'ordenes_semanales',
        'id, estado_op, cantidad_proyectada, fecha_creacion',
        {},
        'fecha_creacion'
      ),
    ]);

    if (insumosRes.error) throw new Error(traducirError(insumosRes.error.message));

    return {
      movimientos: movs,
      insumos: insumosRes.data || [],
      ordenes: ordenes || [],
    };
  } catch (error) {
    throw new Error(traducirError(error.message));
  }
}