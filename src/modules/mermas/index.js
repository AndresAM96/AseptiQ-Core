import { renderMermas, renderResultadoMermas, imprimirReporteMermas } from './view.js';
import { getItems, getMermasData, registrarMerma } from './repository.js';
import { traducirError } from '../../shared/http/errores.js';
import { toast } from '../../shared/ui/toast.js';

export const moduloMermas = {
  id: 'mermas',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Cargando datos...</div>';

    try {
      const items = await getItems();

      const onGenerar = async (desde, hasta, tipo_item) => {
        const box = container.querySelector('#mer-resultado');
        box.innerHTML =
          '<div style="text-align:center; color:var(--text-muted); padding:40px;">Generando reporte...</div>';

        try {
          const movs = await getMermasData(desde, hasta, tipo_item);
          renderResultadoMermas(container, movs, imprimirReporteMermas);
        } catch (err) {
          box.innerHTML = `<div style="color:var(--danger); text-align:center; padding:20px;">Error: ${traducirError(err.message)}</div>`;
        }
      };

      const onRegistrarMerma = async (tipo, id, cant, motivo) => {
        await registrarMerma(tipo, id, cant, motivo);
        toast('Merma registrada exitosamente', 'success');
        moduloMermas.mount(container); // Recargar el módulo
      };

      renderMermas(container, items, onGenerar, onRegistrarMerma);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};