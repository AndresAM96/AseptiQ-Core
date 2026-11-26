import { supabase } from '../../shared/http/client.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getOrdenesCompraData() {
  const [ocsRes, provsRes, insumosRes] = await Promise.all([
    supabase
      .from('ordenes_compra')
      .select(
        '*, sys_proveedores(razon_social), ordenes_compra_items(cantidad_solicitada, precio_unitario, impuesto_porcentaje)'
      )
      .order('fecha', { ascending: false }),
    supabase.from('sys_proveedores').select('id, razon_social').order('razon_social'),
    supabase.from('insumos').select('id, nombre, unidad_medida, costo_unitario, conversiones').order('nombre'),
  ]);

  if (ocsRes.error) throw new Error(traducirError(ocsRes.error.message));
  return {
    ocs: ocsRes.data || [],
    proveedores: provsRes.data || [],
    insumos: insumosRes.data || [],
  };
}

export async function getDetalleOC(ocId) {
  const { data, error } = await supabase
    .from('ordenes_compra_items')
    .select('*, insumos(nombre, codigo, unidad_medida)')
    .eq('oc_id', ocId);

  if (error) throw new Error(traducirError(error.message));
  return data || [];
}

export async function crearOC(data) {
  const { data: oc, error: ocError } = await supabase
    .from('ordenes_compra')
    .insert([
      {
        numero_oc: data.numero_oc,
        proveedor_id: data.proveedor_id,
        fecha: data.fecha,
        observaciones: data.observaciones,
        impuestos: data.impuestos || [],
        estado: 'Pendiente',
      },
    ])
    .select()
    .single();

  if (ocError) throw new Error(traducirError(ocError.message));

  const items = data.items.map((i) => ({
    oc_id: oc.id,
    insumo_id: i.insumo_id,
    cantidad_solicitada: i.cantidad,
    precio_unitario: i.precio_unitario,
    impuesto_porcentaje: i.impuesto_porcentaje || 0,
  }));

  const { error: itemsError } = await supabase.from('ordenes_compra_items').insert(items);
  if (itemsError) throw new Error(traducirError(itemsError.message));

  return oc;
}

export async function eliminarOC(ocId) {
  const { error } = await supabase.from('ordenes_compra').delete().eq('id', ocId);
  if (error) throw new Error(traducirError(error.message));
}

export async function getSiguienteNumeroOC() {
  const { data, error } = await supabase.from('ordenes_compra').select('numero_oc');
  if (error) throw new Error(traducirError(error.message));

  let max = 0;
  (data || []).forEach(oc => {
    // Extrae todos los números del string (ej: de "OC-2026-014" saca "2026014")
    const numStr = oc.numero_oc.replace(/\D/g, '');
    if (numStr) {
      const num = parseInt(numStr, 10);
      if (num > max) max = num;
    }
  });

  const sugerido = max + 1;
  // Rellena con ceros a la izquierda hasta 4 dígitos (ej: 0001, 0012, 0105)
  return `OC-${String(sugerido).padStart(4, '0')}`;
}