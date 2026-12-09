import { renderConfiguracion } from './view.js';
import { getConfig, updateConfig } from './repository.js';
import { traducirError } from '../../shared/http/errores.js';

export const moduloConfiguracion = {
  id: 'configuracion',
  mount: async (container) => {
    container.innerHTML =
      '<div style="color: var(--text-muted); padding: 20px;">Cargando configuración...</div>';
    try {
      const config = await getConfig();

      const handleSave = async (nuevaConfig) => {
        await updateConfig(nuevaConfig);

        if (nuevaConfig.apariencia?.tema) {
          document.documentElement.setAttribute('data-theme', nuevaConfig.apariencia.tema);
        }
        if (nuevaConfig.apariencia?.sidebar) {
          document.documentElement.setAttribute(
            'data-sidebar-behavior',
            nuevaConfig.apariencia.sidebar
          );
          // Recargamos la página para que el layout aplique el nuevo comportamiento
          setTimeout(() => window.location.reload(), 300);
          return;
        }

        moduloConfiguracion.mount(container);
      };

      renderConfiguracion(container, config, handleSave);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger); padding: 20px;">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};
