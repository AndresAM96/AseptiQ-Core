import { supabase } from '../../shared/http/client.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getConfig() {
  const { data, error } = await supabase.from('sys_config').select('config').eq('id', 1).single();
  if (error) throw new Error(traducirError(error.message));
  return data.config || {};
}

export async function updateConfig(nuevaConfig) {
  const { error } = await supabase.from('sys_config').update({ config: nuevaConfig }).eq('id', 1);

  if (error) throw new Error(traducirError(error.message));
}

export async function subirLogoStorage(logoId, file) {
  if (!supabase) throw new Error('Cliente de Supabase no inicializado');

  const m = file.name.match(/\.([a-z0-9]+)$/i);
  const ext = m ? m[1].toLowerCase() : 'png';
  const path = logoId + '.' + ext;

  // Subir a Supabase Storage
  const { error } = await supabase.storage
    .from('logos')
    .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' });

  if (error) throw new Error('Storage upload: ' + (error.message || 'error'));

  const { data } = supabase.storage.from('logos').getPublicUrl(path);
  if (!data || !data.publicUrl) throw new Error('No se pudo obtener la URL pública');

  // Retornar la URL con un cache-buster para forzar recarga
  return data.publicUrl + '?t=' + Date.now();
}