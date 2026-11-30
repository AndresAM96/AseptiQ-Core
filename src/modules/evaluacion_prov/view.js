import { esc, num, money } from '../../core/formatters.js';
import { icono } from '../../shared/ui/icons.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { toast } from '../../shared/ui/toast.js';

export function renderEvaluacion(container, data, handlers) {
  const { proveedores, evaluaciones } = data;

  const totalCompradoGlobal = proveedores.reduce((acc, p) => acc + p.comprado, 0);

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Evaluación de Proveedores</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Gestión de calidad y análisis histórico.</p>
      </div>
      <button id="btn-refresh-prov" title="Actualizar datos" style="background: transparent; border: 1px solid var(--border); color: var(--text-secondary); width: 34px; height: 34px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
        ${icono('clock', 'sm')}
      </button>
    </div>

    <!-- Tabs -->
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
      <div style="display: flex; gap: 6px;">
        <button id="tab-analisis" style="background: var(--surface-3); color: var(--text-primary); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
          ${icono('chart-line', 'sm')} Análisis Automático
        </button>
        <button id="tab-formales" style="background: transparent; color: var(--text-secondary); border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px;">
          ${icono('clipboard', 'sm')} Evaluaciones Formales (SGC)
        </button>
      </div>
    </div>

    <!-- Contenido Tab 1: Análisis -->
    <div id="wrap-analisis">
      <div class="grid-cols-2" style="gap: 16px; margin-bottom: 24px;">
        <div style="background: var(--info-bg); border: 1px solid transparent; padding: 16px; border-radius: 12px;">
          <div style="font-size: 12px; color: var(--info); margin-bottom: 6px;">Proveedores Activos</div>
          <div style="font-size: 24px; font-weight: 600; color: var(--info);">${proveedores.length}</div>
        </div>
        <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Volumen Total Comprado</div>
          <div style="font-size: 24px; font-weight: 600;">${money(totalCompradoGlobal)}</div>
        </div>
      </div>

      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border);">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Desempeño por Proveedor</h3>
        </div>
        <div style="overflow-x: auto;">
          <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Proveedor</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Compras ($)</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Tasa Devolución</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Última Evaluación</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${
                proveedores.length === 0
                  ? '<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay compras registradas para analizar.</td></tr>'
                  : proveedores
                      .map((p) => {
                        let badgeEval =
                          '<span class="badge neutral" style="font-size:10px;">Sin eval.</span>';
                        if (p.ultimaEval) {
                          const color =
                            p.ultimaEval.resultado === 'Excelente'
                              ? 'success'
                              : p.ultimaEval.resultado === 'Bueno'
                                ? 'info'
                                : p.ultimaEval.resultado === 'Regular'
                                  ? 'warning'
                                  : 'danger';
                          badgeEval = `<span class="badge ${color}">${p.ultimaEval.resultado} (${num(p.ultimaEval.promedio, 1)})</span>`;
                        }
                        return `
                  <tr style="border-bottom: 1px solid var(--border);">
                    <td style="padding: 10px 12px; font-weight: 500;">${esc(p.razon_social)} <span class="mono" style="color:var(--text-muted);font-size:11px;">${esc(p.nit)}</span></td>
                    <td style="padding: 10px 12px; text-align: right;">${money(p.comprado)}</td>
                    <td style="padding: 10px 12px; text-align: right; color: ${p.tasaDev > 5 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">${num(p.tasaDev, 2)}%</td>
                    <td style="padding: 10px 12px; text-align: center;">${badgeEval}</td>
                    <td style="padding: 10px 12px; text-align: right;">
                      <button data-evaluar="${p.id}" class="secondary small" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Evaluar</button>
                    </td>
                  </tr>
                `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Contenido Tab 2: Formales -->
    <div id="wrap-formales" style="display: none;">
      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Historial de Evaluaciones Formales</h3>
        </div>
        <div style="overflow-x: auto;">
          <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Proveedor</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Promedio</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Resultado</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Evaluador</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${
                evaluaciones.length === 0
                  ? '<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay evaluaciones registradas.</td></tr>'
                  : evaluaciones
                      .map((ev) => {
                        const color =
                          ev.resultado === 'Excelente'
                            ? 'success'
                            : ev.resultado === 'Bueno'
                              ? 'info'
                              : ev.resultado === 'Regular'
                                ? 'warning'
                                : 'danger';
                        return `
                  <tr style="border-bottom: 1px solid var(--border);">
                    <td style="padding: 10px 12px; color: var(--text-secondary);">${new Date(ev.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</td>
                    <td style="padding: 10px 12px; font-weight: 500;">${esc(ev.proveedor_nombre)}</td>
                    <td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.promedio, 1)}</td>
                    <td style="padding: 10px 12px; text-align: center;"><span class="badge ${color}">${esc(ev.resultado)}</span></td>
                    <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${esc(ev.evaluador_email || '—')}</td>
                    <td style="padding: 10px 12px; text-align: right;">
                      <button data-ver-eval="${ev.id}" class="secondary small" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Ver</button>
                    </td>
                  </tr>
                `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Lógica de Tabs
  const btnAnalisis = container.querySelector('#tab-analisis');
  const btnFormales = container.querySelector('#tab-formales');
  const wrapAnalisis = container.querySelector('#wrap-analisis');
  const wrapFormales = container.querySelector('#wrap-formales');

  const setTab = (isAnalisis) => {
    if (isAnalisis) {
      btnAnalisis.style.cssText =
        'background: var(--surface-3); color: var(--text-primary); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;';
      btnFormales.style.cssText =
        'background: transparent; color: var(--text-secondary); border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px;';
      wrapAnalisis.style.display = 'block';
      wrapFormales.style.display = 'none';
    } else {
      btnFormales.style.cssText =
        'background: var(--surface-3); color: var(--text-primary); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;';
      btnAnalisis.style.cssText =
        'background: transparent; color: var(--text-secondary); border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px;';
      wrapAnalisis.style.display = 'none';
      wrapFormales.style.display = 'block';
    }
  };

  btnAnalisis.onclick = () => setTab(true);
  btnFormales.onclick = () => setTab(false);

  // Acciones
  container.querySelector('#btn-refresh-prov').onclick = () => handlers.onRefrescar();

    container.querySelectorAll('[data-evaluar]').forEach(btn => {
    btn.onclick = () => {
      const prov = proveedores.find(p => p.id === btn.dataset.evaluar);
      handlers.onEvaluar(prov);
    };
  });

  container.querySelectorAll('[data-ver-eval]').forEach(btn => {
    btn.onclick = () => {
      const ev = evaluaciones.find(e => e.id === btn.dataset.verEval);
      abrirModalDetalleEvaluacion(ev);
    };
  });
}

export function abrirModalEvaluacion(prov, onSave) {
  let sugerenciaCalidad = 5.0;
  if (prov.tasaDev > 10) sugerenciaCalidad = 2.0;
  else if (prov.tasaDev > 5) sugerenciaCalidad = 3.0;

  abrirModal({
    title: 'Nueva Evaluación de Proveedor',
    subtitle: `${prov.razon_social} · NIT: ${prov.nit}`,
    icon: icono('clipboard', 'lg'),
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info)',
    size: 'md',
    body: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div style="grid-column: 1/-1; font-size: 11.5px; color: var(--text-secondary); background: var(--surface-2); padding: 10px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 8px;">
          <b>Código: CYC-GEF-FR-06</b> · Califique de 0.0 a 5.0 según los criterios del SGC.
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Cumplimiento y Entrega</label>
          <input type="number" id="eval-entrega" value="5.0" step="0.1" min="0" max="5" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; text-align: center; font-weight: 600; font-size: 16px;">
        </div>
        
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Calidad y Especificaciones</label>
          <input type="number" id="eval-calidad" value="${sugerenciaCalidad}" step="0.1" min="0" max="5" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; text-align: center; font-weight: 600; font-size: 16px;">
          <div style="font-size: 10px; color: var(--text-muted); text-align: center; margin-top: 4px;">Sugerido por historial: ${sugerenciaCalidad}</div>
        </div>
        
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Servicio Postventa</label>
          <input type="number" id="eval-postventa" value="5.0" step="0.1" min="0" max="5" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; text-align: center; font-weight: 600; font-size: 16px;">
        </div>
        
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Certificado Fumigación</label>
          <select id="eval-fumi" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="5.0">Sí aplica (Envía) - 5.0</option>
            <option value="3.5">Sí aplica (No envía) - 3.5</option>
            <option value="5.0">No aplica - 5.0</option>
          </select>
        </div>
        
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Precio</label>
          <input type="number" id="eval-precio" value="5.0" step="0.1" min="0" max="5" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; text-align: center; font-weight: 600; font-size: 16px;">
        </div>
        
        <div style="grid-column: 1/-1; margin-top: 8px;">
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Observaciones</label>
          <textarea id="eval-obs" rows="3" placeholder="Plan de mejora o comentarios adicionales..." style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-family: inherit;"></textarea>
        </div>
      </div>
    `,
    footer: `
      <button id="btn-cancel" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Guardar y Calcular Nota</button>
    `,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cancel').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save').onclick = async () => {
        const getNota = (id) => {
          let val = parseFloat(overlay.querySelector(`#${id}`).value);
          if (isNaN(val)) val = 0;
          return Math.min(5, Math.max(0, val));
        };

        const entrega = getNota('eval-entrega');
        const calidad = getNota('eval-calidad');
        const postventa = getNota('eval-postventa');
        const fumigacion = parseFloat(overlay.querySelector('#eval-fumi').value);
        const precio = getNota('eval-precio');

        const promedio = (entrega + calidad + postventa + fumigacion + precio) / 5;
        let resultado = 'No Confiable';
        if (promedio >= 4.5) resultado = 'Excelente';
        else if (promedio >= 3.9) resultado = 'Bueno';
        else if (promedio >= 3.0) resultado = 'Regular';

        const btn = overlay.querySelector('#btn-save');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave({
            proveedor_id: prov.id,
            proveedor_nombre: prov.razon_social,
            proveedor_nit: prov.nit,
            nota_entrega: entrega,
            nota_calidad: calidad,
            nota_postventa: postventa,
            nota_fumigacion: fumigacion,
            nota_precio: precio,
            promedio,
            resultado,
            observaciones: overlay.querySelector('#eval-obs').value.trim(),
          });
          cerrarModal();
        } catch (err) {
          toast(err.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Guardar y Calcular Nota';
        }
      };
    },
  });
}

export function abrirModalDetalleEvaluacion(ev) {
  const colorRes = ev.resultado === 'Excelente' ? 'success' : (ev.resultado === 'Bueno' ? 'info' : (ev.resultado === 'Regular' ? 'warning' : 'danger'));

  abrirModal({
    title: 'Detalle de Evaluación',
    subtitle: `${ev.proveedor_nombre} · NIT: ${ev.proveedor_nit}`,
    icon: icono('clipboard','lg'),
    iconBg: 'var(--surface-3)',
    iconColor: 'var(--text-primary)',
    size: 'md',
    body: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Fecha</div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 4px;">${new Date(ev.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</div>
        </div>
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Evaluador</div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 4px;">${esc(ev.evaluador_email || '—')}</div>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 24px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Criterio</th>
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Nota (0-5)</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom: 1px solid var(--border);"><td style="padding: 10px 12px;">Cumplimiento y Entrega</td><td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.nota_entrega, 1)}</td></tr>
          <tr style="border-bottom: 1px solid var(--border);"><td style="padding: 10px 12px;">Calidad y Especificaciones</td><td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.nota_calidad, 1)}</td></tr>
          <tr style="border-bottom: 1px solid var(--border);"><td style="padding: 10px 12px;">Servicio Postventa</td><td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.nota_postventa, 1)}</td></tr>
          <tr style="border-bottom: 1px solid var(--border);"><td style="padding: 10px 12px;">Certificado de Fumigación</td><td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.nota_fumigacion, 1)}</td></tr>
          <tr style="border-bottom: 1px solid var(--border);"><td style="padding: 10px 12px;">Precio</td><td style="padding: 10px 12px; text-align: right; font-weight: 600;">${num(ev.nota_precio, 1)}</td></tr>
        </tbody>
      </table>

      <div style="display: flex; gap: 16px; margin-bottom: 24px;">
        <div style="flex: 1; background: var(--surface-2); border: 1px solid var(--border); padding: 16px; border-radius: 8px; text-align: center;">
          <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Promedio</div>
          <div style="font-size: 24px; font-weight: 700; color: var(--text-primary); margin-top: 4px;">${num(ev.promedio, 1)}</div>
        </div>
        <div style="flex: 2; background: var(--${colorRes}-bg); border: 1px solid var(--${colorRes}); padding: 16px; border-radius: 8px; text-align: center;">
          <div style="font-size: 11px; color: var(--${colorRes}); text-transform: uppercase;">Resultado</div>
          <div style="font-size: 20px; font-weight: 700; color: var(--${colorRes}); margin-top: 4px;">${esc(ev.resultado)}</div>
        </div>
      </div>

      <div>
        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 8px;">Observaciones</div>
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border); min-height: 60px; font-size: 13px; line-height: 1.5;">
          ${esc(ev.observaciones || 'Sin observaciones adicionales.')}
        </div>
      </div>
    `,
    footer: `<button id="btn-cerrar-det" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar</button>`,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar-det').onclick = () => cerrarModal();
    }
  });
}