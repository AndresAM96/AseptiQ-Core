import { supabase } from '../../shared/http/client.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getCostosOPData() {
  const [opsRes, insumosRes, subsRes, recSubRes, hijosRes, bomRes, paqSubRes] = await Promise.all([
    supabase
      .from('ordenes_semanales')
      .select('*, productos_terminados(nombre)')
      .eq('estado_op', 'Terminada')
      .order('fecha_completado', { ascending: false })
      .limit(200),
    supabase
      .from('insumos')
      .select('id, codigo, nombre, costo_unitario, unidad_consumo, conversiones'),
    supabase.from('subproductos').select('id, codigo, nombre'),
    supabase.from('subproducto_recetas').select('*'),
    supabase.from('subproducto_subproductos').select('*'),
    supabase.from('bom_recetas').select('*'),
    supabase.from('paquete_subproductos').select('*'),
  ]);

  if (opsRes.error) throw new Error(traducirError(opsRes.error.message));
  if (insumosRes.error) throw new Error(traducirError(insumosRes.error.message));

  return {
    ordenes: opsRes.data || [],
    insumos: insumosRes.data || [],
    subproductos: subsRes.data || [],
    recetasSub: recSubRes.data || [],
    hijosSub: hijosRes.data || [],
    bom: bomRes.data || [],
    paqueteSubs: paqSubRes.data || [],
  };
}

export async function getConsumosRealesOP(ordenId) {
  const { data, error } = await supabase
    .from('movimientos')
    .select('*, insumos(nombre, codigo, unidad_consumo)')
    .eq('orden_id', ordenId)
    .eq('tipo', 'consumo');

  if (error) throw new Error(traducirError(error.message));
  return data || [];
}