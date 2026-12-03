import { renderHistorico } from './view.js';
import { getHistoricoData } from './repository.js';
import { traducirError } from '../../shared/http/errores.js';
import Chart from 'chart.js/auto';

export const moduloHistorico = {
  id: 'historico',
  mount: async (container) => {
    container.innerHTML =
      '<div style="color: var(--text-muted);">Cargando datos históricos...</div>';

    try {
      const data = await getHistoricoData();
      renderHistorico(container, data);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {
    // Limpiar gráficas para evitar fugas de memoria
    const charts = document.querySelectorAll('canvas');
    charts.forEach((c) => {
      const chart = Chart.getChart(c);
      if (chart) chart.destroy();
    });
  },
};
