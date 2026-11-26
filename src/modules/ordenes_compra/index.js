import { renderOrdenesCompra, abrirModalNuevaOC, abrirModalDetalleOC } from './view.js';
import { getOrdenesCompraData, getDetalleOC, crearOC, eliminarOC, getSiguienteNumeroOC } from './repository.js';
import { toast } from '../../shared/ui/toast.js';
import { traducirError } from '../../shared/http/errores.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';

export const moduloOrdenesCompra = {
  id: 'ordenes_compra',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Cargando órdenes...</div>';

    try {
      const data = await getOrdenesCompraData();

      const handlers = {
        onNuevo: async (proveedores, insumos) => {
          try {
            const sugerido = await getSiguienteNumeroOC();
            abrirModalNuevaOC(proveedores, insumos, sugerido, async (nuevaOC) => {
              await crearOC(nuevaOC);
              toast('Orden de Compra creada exitosamente', 'success');
              moduloOrdenesCompra.mount(container);
            });
          } catch (err) {
            toast('Error al generar consecutivo: ' + err.message, 'error');
          }
        },
        onVerDetalle: async (ocId, oc) => {
          try {
            await abrirModalDetalleOC(oc, getDetalleOC);
          } catch (err) {
            toast(err.message, 'error');
          }
        },
        onEliminar: (id, nombre) => {
          abrirModal({
            title: `Eliminar OC "${nombre}"`,
            subtitle: 'Se borrará el seguimiento. Esta acción no se puede deshacer.',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 24px; height: 24px;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
            iconBg: 'var(--danger-bg)',
            iconColor: 'var(--danger)',
            size: 'sm',
            body: '',
            footer: `
              <button id="btn-cancel-del" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;">Cancelar</button>
              <button id="btn-confirm-del" style="background: var(--danger-bg); color: var(--danger); border: 1px solid transparent; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Eliminar</button>
            `,
            onOpen: (overlay) => {
              overlay.querySelector('#btn-cancel-del').onclick = () => cerrarModal();
              overlay.querySelector('#btn-confirm-del').onclick = async () => {
                try {
                  await eliminarOC(id);
                  cerrarModal();
                  toast('OC eliminada', 'success');
                  moduloOrdenesCompra.mount(container);
                } catch (e) {
                  toast('Error: ' + e.message, 'error');
                }
              };
            },
          });
        },
      };

      renderOrdenesCompra(container, data, handlers);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};