import { esc } from '../../core/formatters.js';
import { toast } from '../../shared/ui/toast.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';

export function renderUsuarios(container, usuarios, currentUserId, onChangeRole, onToggleState, onCrearUsuario, onEditarUsuario) {
  const filas = usuarios
    .map((u) => {
      const esYo = u.user_id === currentUserId;
      const badgeRole =
        {
          admin:
            '<span style="background:var(--accent); color:var(--accent-ink); padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">ADMIN</span>',
          operador:
            '<span style="background:var(--info); color:#fff; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">OPERADOR</span>',
          consulta:
            '<span style="background:var(--surface-3); color:var(--text-primary); padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">CONSULTA</span>',
        }[u.role] ||
        '<span style="background:var(--surface-3); color:var(--text-primary); padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">SIN ROL</span>';

      const badgeActivo = u.activo
        ? '<span style="color:var(--success); font-weight:600;">Activo</span>'
        : '<span style="color:var(--danger); font-weight:600;">Inactivo</span>';

      return `
      <tr style="border-bottom: 1px solid var(--border); ${esYo ? 'background: var(--surface-2);' : ''}">
        <td style="padding: 12px;">${esc(u.email || '—')} ${esYo ? '<span style="color:var(--accent); font-size:10px;">(Tú)</span>' : ''}</td>
        <td style="padding: 12px;">${esc(u.nombre || '—')}</td>
        <td style="padding: 12px;">${badgeRole}</td>
        <td style="padding: 12px;">${badgeActivo}</td>
        <td style="padding: 12px; text-align: right; white-space: nowrap;">
          <button data-edit="${u.user_id}" title="Editar datos" style="background: transparent; border: 1px solid var(--border); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer; margin-right: 4px;">Editar</button>
          <button data-role="${u.user_id}" ${esYo ? 'disabled title="No puedes cambiar tu propio rol"' : ''} style="background: transparent; border: 1px solid var(--border); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: ${esYo ? 'not-allowed' : 'pointer'}; margin-right: 4px; opacity: ${esYo ? '0.5' : '1'};">Cambiar Rol</button>
          <button data-state="${u.user_id}" data-activo="${u.activo}" ${esYo ? 'disabled title="No puedes desactivarte a ti mismo"' : ''} style="background: transparent; border: 1px solid ${u.activo ? 'var(--danger)' : 'var(--success)'}; color: ${u.activo ? 'var(--danger)' : 'var(--success)'}; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: ${esYo ? 'not-allowed' : 'pointer'}; opacity: ${esYo ? '0.5' : '1'};">
            ${u.activo ? 'Desactivar' : 'Activar'}
          </button>
        </td>
      </tr>
    `;
    })
    .join('');

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Gestión de Usuarios</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Administra los roles, accesos y crea nuevas cuentas.</p>
      </div>
      <button id="btn-nuevo-usuario" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 10px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
        ${icono('plus', 'sm')} Nuevo Usuario
      </button>
    </div>

    <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
            <th style="padding: 12px; color: var(--text-secondary);">Correo</th>
            <th style="padding: 12px; color: var(--text-secondary);">Nombre</th>
            <th style="padding: 12px; color: var(--text-secondary);">Rol</th>
            <th style="padding: 12px; color: var(--text-secondary);">Estado</th>
            <th style="padding: 12px; color: var(--text-secondary); text-align: right;">Acciones</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>
  `;

  // Botón para abrir el modal de nuevo usuario
  container.querySelector('#btn-nuevo-usuario').onclick = () => {
    abrirModal({
      title: 'Crear Nuevo Usuario',
      subtitle: 'Crea una cuenta para que un empleado acceda al sistema.',
      icon: icono('users', 'lg'),
      size: 'md',
      body: `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Nombre Completo</label>
            <input type="text" id="u-nombre" placeholder="Ej: Juan Pérez" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
          </div>
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Correo Electrónico</label>
            <input type="email" id="u-email" placeholder="ejemplo@proclides.co" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
          </div>
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Contraseña</label>
            <input type="password" id="u-password" placeholder="Mínimo 6 caracteres" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
          </div>
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Rol</label>
            <select id="u-rol" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              <option value="operador">Operador (Producción y Bodega)</option>
              <option value="consulta">Consulta (Solo lectura)</option>
              <option value="admin">Administrador (Acceso total)</option>
            </select>
          </div>
        </div>
      `,
      footer: `
        <button onclick="cerrarModal()" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
        <button id="btn-save-user" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Crear Usuario</button>
      `,
      onOpen: (overlay) => {
        overlay.querySelector('#btn-save-user').onclick = async () => {
          const nombre = overlay.querySelector('#u-nombre').value.trim();
          const email = overlay.querySelector('#u-email').value.trim();
          const password = overlay.querySelector('#u-password').value;
          const rol = overlay.querySelector('#u-rol').value;

          if (!nombre || !email || !password)
            return toast('Todos los campos son obligatorios', 'error');
          if (password.length < 6)
            return toast('La contraseña debe tener al menos 6 caracteres', 'error');

          const btn = overlay.querySelector('#btn-save-user');
          btn.disabled = true;
          btn.textContent = 'Creando...';

          try {
            await onCrearUsuario(email, password, nombre, rol);
            cerrarModal();
            toast('Usuario creado exitosamente', 'success');
          } catch (err) {
            toast(err.message, 'error');
            btn.disabled = false;
            btn.textContent = 'Crear Usuario';
          }
        };
      },
    });
  };

  // Botones de cambiar rol (con modal)
  container.querySelectorAll('[data-role]').forEach((btn) => {
    btn.onclick = () => {
      const userId = btn.dataset.role;
      const u = usuarios.find((x) => x.user_id === userId);

      abrirModal({
        title: 'Cambiar Rol',
        subtitle: `Usuario: ${u.email}`,
        icon: icono('users', 'lg'),
        size: 'sm',
        body: `
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Nuevo Rol</label>
          <select id="m-role" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="operador" ${u.role === 'operador' ? 'selected' : ''}>Operador</option>
            <option value="consulta" ${u.role === 'consulta' ? 'selected' : ''}>Consulta</option>
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Administrador</option>
          </select>
        `,
        footer: `
          <button onclick="cerrarModal()" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
          <button id="btn-save-role" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Guardar</button>
        `,
        onOpen: (overlay) => {
          overlay.querySelector('#btn-save-role').onclick = () => {
            const nuevoRol = overlay.querySelector('#m-role').value;
            cerrarModal();
            onChangeRole(userId, nuevoRol);
          };
        },
      });
    };
  });

  container.querySelectorAll('[data-state]').forEach((btn) => {
    btn.onclick = () => {
      const userId = btn.dataset.state;
      const activo = btn.dataset.activo === 'true';
      const accion = activo ? 'desactivar' : 'activar';
      const colorAccion = activo ? 'var(--danger)' : 'var(--success)';
      const bgAccion = activo ? 'var(--danger-bg)' : 'var(--success-bg)';

      abrirModal({
        title: `${activo ? 'Desactivar' : 'Activar'} Usuario`,
        subtitle: 'Esta acción modificará el acceso al sistema.',
        icon: icono(activo ? 'eye-off' : 'check', 'lg'),
        iconBg: bgAccion,
        iconColor: colorAccion,
        size: 'sm',
        body: `
          <p style="font-size:14px; color:var(--text-secondary); line-height:1.5;">
            ¿Estás seguro de que deseas <b>${accion}</b> a este usuario?
            <br><br>
            ${
              activo
                ? 'El usuario perderá acceso inmediato a la plataforma y no podrá iniciar sesión.'
                : 'El usuario recuperará el acceso a la plataforma según su rol asignado.'
            }
          </p>
        `,
        footer: `
          <button onclick="cerrarModal()" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
          <button id="btn-confirm-state" style="background: ${bgAccion}; color: ${colorAccion}; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">
            ${activo ? 'Sí, desactivar' : 'Sí, activar'}
          </button>
        `,
        onOpen: (overlay) => {
          overlay.querySelector('#btn-confirm-state').onclick = () => {
            cerrarModal();
            onToggleState(userId, !activo);
          };
        },
      });
    };
  });
    // Lógica para editar usuario
  container.querySelectorAll('[data-edit]').forEach(btn => {
    btn.onclick = () => {
      const userId = btn.dataset.edit;
      const u = usuarios.find(x => x.user_id === userId);
      if (!u) return;

      abrirModal({
        title: 'Editar Usuario',
        subtitle: u.email,
        icon: icono('pencil', 'lg'),
        size: 'md',
        body: `
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <div>
              <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Nombre Completo</label>
              <input type="text" id="edit-nombre" value="${esc(u.nombre || '')}" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            </div>
            <div>
              <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Correo Electrónico</label>
              <input type="email" id="edit-email" value="${esc(u.email || '')}" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            </div>
            <div>
              <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Nueva Contraseña (Opcional)</label>
              <input type="password" id="edit-password" placeholder="Dejar en blanco para no cambiar" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Solo escribe aquí si deseas restablecer la contraseña del usuario.</p>
            </div>
          </div>
        `,
        footer: `
          <button onclick="cerrarModal()" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
          <button id="btn-save-edit-user" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Guardar Cambios</button>
        `,
        onOpen: (overlay) => {
          overlay.querySelector('#btn-save-edit-user').onclick = async () => {
            const nombre = overlay.querySelector('#edit-nombre').value.trim();
            const email = overlay.querySelector('#edit-email').value.trim();
            const pass = overlay.querySelector('#edit-password').value;

            if (!nombre || !email) return toast('Nombre y correo son obligatorios', 'error');
            if (pass && pass.length < 6) return toast('La contraseña debe tener al menos 6 caracteres', 'error');

            const btnSave = overlay.querySelector('#btn-save-edit-user');
            btnSave.disabled = true;
            btnSave.textContent = 'Guardando...';

            try {
              await onEditarUsuario(userId, nombre, email, pass);
              cerrarModal();
              toast('Usuario actualizado correctamente', 'success');
            } catch (err) {
              toast(err.message, 'error');
              btnSave.disabled = false;
              btnSave.textContent = 'Guardar Cambios';
            }
          };
        }
      });
    };
  });
}
