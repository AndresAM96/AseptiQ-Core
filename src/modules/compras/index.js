import {
  renderCompras,
  renderResultadoCompras,
  abrirModalDetalleCompras,
  imprimirReporteCompras,
} from './view.js';
import { getProveedores, getComprasData } from './repository.js';
import { traducirError } from '../../shared/http/errores.js';

export const moduloCompras = {
  id: 'compras',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Cargando datos...</div>';

    try {
      const proveedores = await getProveedores();

      const onGenerar = async (desde, hasta, provId) => {
        const box = container.querySelector('#comp-resultado');
        box.innerHTML =
          '<div style="text-align:center; color:var(--text-muted); padding:40px;">Generando reporte...</div>';

        try {
          const movs = await getComprasData(desde, hasta, provId);
          renderResultadoCompras(container, movs, abrirModalDetalleCompras, imprimirReporteCompras);
        } catch (err) {
          box.innerHTML = `<div style="color:var(--danger); text-align:center; padding:20px;">Error: ${traducirError(err.message)}</div>`;
        }
      };

      renderCompras(container, proveedores, onGenerar);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};