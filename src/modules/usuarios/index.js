import { renderUsuarios } from './view.js';
import { getUsuarios, actualizarUsuario, crearUsuario, editarUsuario } from './repository.js';
import { getProfile } from '../../shared/auth/session.js';
import { toast } from '../../shared/ui/toast.js';
import { traducirError } from '../../shared/http/errores.js';

export const moduloUsuarios = {
  id: 'usuarios',
  mount: async (container) => {
    const profile = getProfile();
    if (profile.role !== 'admin') {
      container.innerHTML =
        '<div style="color: var(--danger); padding: 24px; text-align: center;">Solo el administrador puede acceder a este módulo.</div>';
      return;
    }

    container.innerHTML =
      '<div style="color: var(--text-muted); padding: 20px;">Cargando usuarios...</div>';

    try {
      const usuarios = await getUsuarios();

      const onChangeRole = async (userId, nuevoRol) => {
        try {
          await actualizarUsuario(userId, { role: nuevoRol });
          toast('Rol actualizado', 'success');
          moduloUsuarios.mount(container);
        } catch (err) {
          toast(err.message, 'error');
        }
      };

      const onToggleState = async (userId, nuevoEstado) => {
        try {
          await actualizarUsuario(userId, { activo: nuevoEstado });
          toast(nuevoEstado ? 'Usuario activado' : 'Usuario desactivado', 'success');
          moduloUsuarios.mount(container);
        } catch (err) {
          toast(err.message, 'error');
        }
      };

      const onCrearUsuario = async (email, password, nombre, rol) => {
        await crearUsuario(email, password, nombre, rol);
        moduloUsuarios.mount(container); // Recargar la lista
      };

      const onEditarUsuario = async (userId, nombre, email, password) => {
        await editarUsuario(userId, nombre, email, password);
        moduloUsuarios.mount(container); // Recargar la tabla
      };

      renderUsuarios(container, usuarios, profile.user_id, onChangeRole, onToggleState, onCrearUsuario, onEditarUsuario);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};
