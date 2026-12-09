import { esc, num } from '../../core/formatters.js';
import { icono } from '../../shared/ui/icons.js';

export function renderBackup(container, logs, onGenerar) {
  const filas = logs.map(l => `
    <tr style="border-bottom: 1px solid var(--border); transition: background 0.2s;" onmouseover="this.style.background='var(--surface-2)'" onmouseout="this.style.background='transparent'">
      <td style="padding: 14px 16px; color: var(--text-secondary); font-size: 12.5px;">
        <div style="display: flex; align-items: center; gap: 6px;">
          ${icono('clock', 'sm')} ${new Date(l.fecha).toLocaleString('es-CO')}
        </div>
      </td>
      <td style="padding: 14px 16px; font-size: 13px; font-weight: 500;">${esc(l.usuario_email || '—')}</td>
      <td style="padding: 14px 16px; font-size: 12.5px;">
        <span style="background: var(--surface-3); padding: 4px 8px; border-radius: 6px; text-transform: capitalize;">
          ${l.rango_movimientos === 'todo' ? 'Todo el histórico' : l.rango_movimientos}
        </span>
      </td>
      <td style="padding: 14px 16px; text-align: right; font-weight: 600; color: var(--accent);">${num(l.total_registros)}</td>
      <td style="padding: 14px 16px; text-align: right; font-size: 12.5px; font-weight: 500;">
        ${l.tamano_bytes ? (l.tamano_bytes / 1024).toFixed(1) + ' KB' : '—'}
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div style="max-width: 1200px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 28px;">
        <div>
          <h2 style="font-size: 24px; font-weight: 700; margin: 0 0 6px; color: var(--text-primary); display: flex; align-items: center; gap: 10px;">
            ${icono('database', 'lg')} Backup de Datos
          </h2>
          <p style="color: var(--text-secondary); font-size: 14px; margin: 0;">Protege la información de AseptiQ. Exporta todos los datos maestros y movimientos a un solo archivo.</p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 28px; align-items: start;">
        
        <!-- Panel de Generación Premium -->
        <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 16px; padding: 24px; box-shadow: 0 8px 24px rgba(0,0,0,0.12); position: relative; overflow: hidden;">
          <!-- Decoración sutil -->
          <div style="position: absolute; top: -20px; right: -20px; width: 100px; height: 100px; background: radial-gradient(circle, var(--accent-bg) 0%, transparent 70%); opacity: 0.4;"></div>
          
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
            <div style="background: var(--surface-3); padding: 10px; border-radius: 12px; color: var(--accent);">
              ${icono('download', 'lg')}
            </div>
            <h3 style="margin: 0; font-size: 16px; font-weight: 600;">Generar Backup</h3>
          </div>
          
          <div style="margin-bottom: 24px;">
            <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Rango de Movimientos</label>
            <div style="position: relative;">
              <select id="bk-rango" style="width: 100%; appearance: none; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-2); color: var(--text-primary); padding: 12px 16px; font-size: 14px; cursor: pointer; outline: none; transition: border-color 0.2s;">
                <option value="30d">Últimos 30 días</option>
                <option value="6m" selected>Últimos 6 meses</option>
                <option value="1a">Último año</option>
                <option value="todo">Todo el histórico</option>
              </select>
              <div style="position: absolute; right: 16px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--text-muted);">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
              </div>
            </div>
          </div>

          <button id="btn-generar" style="width: 100%; background: var(--accent); color: var(--accent-ink); border: none; padding: 14px; border-radius: 10px; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s; box-shadow: 0 4px 12px rgba(255, 176, 32, 0.2);">
            ${icono('download', 'md')} Descargar Backup (.zip)
          </button>
          
          <div style="margin-top: 20px; padding: 12px; background: var(--surface-2); border-radius: 10px; font-size: 12px; color: var(--text-muted); line-height: 1.5; display: flex; gap: 10px; align-items: flex-start;">
            <div style="margin-top: 2px; color: var(--info);">${icono('info', 'sm')}</div>
            <div>El archivo contendrá los datos en formato CSV listos para abrir en Excel, comprimidos en un archivo ZIP.</div>
          </div>
        </div>

        <!-- Panel de Historial Premium -->
        <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.12);">
          <div style="padding: 20px 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: var(--surface-2);">
            <h3 style="margin: 0; font-size: 16px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
              ${icono('clock', 'md')} Historial de Backups
            </h3>
            <span style="background: var(--info-bg); color: var(--info); padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700;">Últimos 10</span>
          </div>
          
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead>
                <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-1);">
                  <th style="padding: 12px 16px; color: var(--text-secondary); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">Fecha</th>
                  <th style="padding: 12px 16px; color: var(--text-secondary); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">Usuario</th>
                  <th style="padding: 12px 16px; color: var(--text-secondary); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">Rango</th>
                  <th style="padding: 12px 16px; color: var(--text-secondary); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Registros</th>
                  <th style="padding: 12px 16px; color: var(--text-secondary); font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Tamaño</th>
                </tr>
              </thead>
              <tbody>
                ${logs.length === 0 ? `
                  <tr>
                    <td colspan="5" style="padding: 40px; text-align: center;">
                      <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; color: var(--text-muted);">
                        <div style="width: 48px; height: 48px; background: var(--surface-2); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                          ${icono('archive', 'lg')}
                        </div>
                        <div>
                          <div style="font-weight: 600; color: var(--text-primary); font-size: 14px;">No hay backups generados</div>
                          <div style="font-size: 12px;">El historial aparecerá aquí una vez generes tu primer respaldo.</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ` : filas}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `;

  // Efecto hover en el botón
  const btn = container.querySelector('#btn-generar');
  btn.onmouseover = () => { btn.style.transform = 'translateY(-2px)'; btn.style.boxShadow = '0 6px 16px rgba(255, 176, 32, 0.3)'; };
  btn.onmouseout = () => { btn.style.transform = 'translateY(0)'; btn.style.boxShadow = '0 4px 12px rgba(255, 176, 32, 0.2)'; };

  btn.onclick = () => {
    const rango = container.querySelector('#bk-rango').value;
    onGenerar(rango);
  };
}