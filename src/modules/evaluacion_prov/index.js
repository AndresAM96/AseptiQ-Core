import { renderEvaluacion, abrirModalEvaluacion } from './view.js';
import { getEvaluacionData, guardarEvaluacion } from './repository.js';
import { toast } from '../../shared/ui/toast.js';
import { getProfile } from '../../shared/auth/session.js';
import { traducirError } from '../../shared/http/errores.js';

export const moduloEvaluacionProv = {
  id: 'evaluacion_prov',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Calculando métricas...</div>';

    try {
      const data = await getEvaluacionData();

      const handlers = {
        onEvaluar: (prov) => {
          abrirModalEvaluacion(prov, async (nuevaEval) => {
            const profile = getProfile();
            // Inyectar el evaluador
            nuevaEval.evaluador_email = profile ? profile.email : 'desconocido';

            await guardarEvaluacion(nuevaEval);
            toast('Evaluación guardada exitosamente', 'success');
            moduloEvaluacionProv.mount(container); // Recargar
          });
        },
        onRefrescar: () => {
          moduloEvaluacionProv.mount(container);
        },
      };

      renderEvaluacion(container, data, handlers);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};