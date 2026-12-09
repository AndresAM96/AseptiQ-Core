import { supabase } from '../../shared/http/client.js';
import { rpc } from '../../shared/http/rpc.js';
import { traducirError } from '../../shared/http/errores.js';

export async function getUsuarios() {
  const { data, error } = await supabase.from('profiles').select('*').order('email');
  if (error) throw new Error(traducirError(error.message));
  return data;
}

export async function actualizarUsuario(userId, campos) {
  const { error } = await supabase.from('profiles').update(campos).eq('user_id', userId);
  if (error) throw new Error(traducirError(error.message));
}

export async function crearUsuario(email, password, nombre, rol) {
  try {
    const result = await rpc('crear_usuario_app', {
      p_email: email,
      p_password: password,
      p_nombre: nombre,
      p_rol: rol,
    });
    return result;
  } catch (error) {
    throw new Error(traducirError(error.message));
  }
}

export async function editarUsuario(userId, nombre, email, password) {
  try {
    await rpc('editar_usuario_app', {
      p_user_id: userId,
      p_nombre: nombre,
      p_email: email,
      p_password: password || null, // Si está vacío, enviamos null
    });
  } catch (error) {
    throw new Error(traducirError(error.message));
  }
}