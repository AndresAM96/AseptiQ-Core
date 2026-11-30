import { esc, num } from '../../core/formatters.js';
import { icono } from '../../shared/ui/icons.js';
import { imprimirHTML } from '../../shared/ui/print.js';

export function renderKardex(container, insumos, onConsultar) {
  const opciones = insumos
    .map((i) => `<option value="${i.id}">${esc(i.nombre)} (${esc(i.codigo)})</option>`)
    .join('');

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Kardex</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Historial cronológico de movimientos por insumo, con saldo acumulado.</p>
      </div>
    </div>

    <!-- Panel Consultar -->
    <div class="panel-collapsible" id="panel-kardex-filtros" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-kardex-filtros" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Consultar</h3>
        <div style="display: flex; gap: 8px; align-items: center;">
          <button id="btn-refresh-kar" title="Limpiar datos" style="background: transparent; border: 1px solid var(--border); color: var(--text-secondary); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="event.stopPropagation();">
            ${icono('clock', 'sm')}
          </button>
          <button class="panel-toggle-btn" title="Expandir/Colapsar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
      </div>
      
      <div class="panel-body-wrapper">
        <div class="panel-body-inner">
          <div style="padding: 18px;">
            <div class="grid-cols-4" style="gap: 12px; margin-bottom: 16px;">
              <div style="grid-column: span 2;">
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Insumo</label>
                <select id="kar-insumo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                  <option value="">— Seleccionar insumo —</option>
                  ${opciones}
                </select>
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Desde</label>
                <input type="date" id="kar-desde" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Hasta</label>
                <input type="date" id="kar-hasta" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
            </div>

            <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 16px;">
              <button data-rango="7d" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Últimos 7 días</button>
              <button data-rango="30d" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Últimos 30 días</button>
              <button data-rango="mes" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Mes actual</button>
              <button data-rango="limpiar" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Limpiar</button>
            </div>

            <div style="display: flex; gap: 12px; align-items: flex-end;">
              <div style="width: 200px;">
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo</label>
                <select id="kar-tipo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                  <option value="Todos">Todos</option>
                  <option value="Entrada">Entradas</option>
                  <option value="Salida">Salidas</option>
                  <option value="Consumo">Consumos</option>
                </select>
              </div>
              <button id="btn-consultar-kar" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 10px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Consultar kardex</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="kar-resultado">
      <div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">
        Selecciona un insumo y presiona "Consultar kardex".
      </div>
    </div>
  `;

  // UI Binds
  const panel = container.querySelector('#panel-kardex-filtros');
  const header = container.querySelector('#header-kardex-filtros');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const inpDesde = container.querySelector('#kar-desde');
  const inpHasta = container.querySelector('#kar-hasta');
  const selInsumo = container.querySelector('#kar-insumo');

  // Helper de fechas
  const toISO = (d) => {
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 10);
  };

  container.querySelectorAll('[data-rango]').forEach((btn) => {
    btn.onclick = () => {
      const r = btn.dataset.rango;
      const hoy = new Date();
      const desde = new Date();

      if (r === 'limpiar') {
        inpDesde.value = '';
        inpHasta.value = '';
        return;
      }

      if (r === '7d') desde.setDate(hoy.getDate() - 7);
      else if (r === '30d') desde.setDate(hoy.getDate() - 30);
      else if (r === 'mes') desde.setDate(1);

      inpDesde.value = toISO(desde);
      inpHasta.value = toISO(hoy);
    };
  });

  container.querySelector('#btn-consultar-kar').onclick = () => {
    if (!selInsumo.value) return;
    onConsultar(
      selInsumo.value,
      inpDesde.value,
      inpHasta.value,
      container.querySelector('#kar-tipo').value
    );
  };

  container.querySelector('#btn-refresh-kar').onclick = () => {
    selInsumo.value = '';
    inpDesde.value = '';
    inpHasta.value = '';
    container.querySelector('#kar-tipo').value = 'Todos';
    container.querySelector('#kar-resultado').innerHTML =
      '<div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">Selecciona un insumo y presiona "Consultar kardex".</div>';
  };
}

export function renderResultadoKardex(container, insumo, filas, kpis, onPrint, onExport) {
  const box = container.querySelector('#kar-resultado');

  if (filas.length === 0) {
    box.innerHTML = `
      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border);">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Kardex · ${esc(insumo.nombre)}</h3>
        </div>
        <div style="padding: 40px; text-align: center; color: var(--text-muted); font-size: 13px;">No hay movimientos para estos filtros.</div>
      </div>
    `;
    return;
  }

  const tablaFilas = filas
    .map((f) => {
      const fecha = new Date(f.fecha).toLocaleDateString('es-CO');
      const entTxt = f.entrada > 0 ? `+${num(f.entrada)}` : '';
      const salTxt = f.salida > 0 ? `-${num(f.salida)}` : '';

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${fecha}</td>
        <td style="padding: 10px 12px;"><span class="badge ${f.tipo === 'Entrada' ? 'success' : f.tipo === 'Consumo' ? 'warning' : 'danger'}">${esc(f.tipo)}</span></td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12.5px;">${esc(f.referencia)}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--success); font-weight: 600;">${entTxt}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--danger); font-weight: 600;">${salTxt}</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: var(--accent);">${num(f.saldo)} ${esc(insumo.unidad_consumo)}</td>
      </tr>
    `;
    })
    .join('');

  box.innerHTML = `
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Kardex · ${esc(insumo.nombre)}</h3>
        <div style="display: flex; gap: 8px;">
          <button id="btn-export-kar" class="secondary small" title="Descargar CSV" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
            ${icono('download', 'sm')} Exportar CSV
          </button>
          <button id="btn-print-kar" class="secondary small" title="Imprimir PDF" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
            ${icono('printer', 'sm')} Imprimir PDF
          </button>
        </div>
      </div>
      
      <div class="grid-cols-4" style="gap: 16px; padding: 18px; border-bottom: 1px solid var(--border);">
        <div style="background: var(--surface-2); border: 1px solid var(--border); padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 4px;">Saldo antes del rango</div>
          <div style="font-size: 18px; font-weight: 600;">${num(kpis.saldoInicial)} <span style="font-size:12px; color:var(--text-muted);">${esc(insumo.unidad_consumo)}</span></div>
        </div>
        <div style="background: var(--success-bg); border: 1px solid var(--success); padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: var(--success); margin-bottom: 4px;">Entradas en rango</div>
          <div style="font-size: 18px; font-weight: 600; color: var(--success);">+${num(kpis.totEnt)}</div>
        </div>
        <div style="background: var(--danger-bg); border: 1px solid var(--danger); padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: var(--danger); margin-bottom: 4px;">Salidas en rango</div>
          <div style="font-size: 18px; font-weight: 600; color: var(--danger);">-${num(kpis.totSal)}</div>
        </div>
        <div style="background: var(--surface-1); border: 1px solid var(--accent); padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: var(--accent); margin-bottom: 4px;">Saldo actual</div>
          <div style="font-size: 18px; font-weight: 600; color: var(--accent);">${num(insumo.existencia_actual)} <span style="font-size:12px; opacity:0.7;">${esc(insumo.unidad_consumo)}</span></div>
        </div>
      </div>

      <div style="overflow-x: auto;">
        <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Tipo</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Referencia</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Entrada</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Salida</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Saldo</th>
            </tr>
          </thead>
          <tbody>${tablaFilas}</tbody>
        </table>
      </div>
    </div>
  `;

  box.querySelector('#btn-export-kar').onclick = () => onExport(filas, insumo);
  box.querySelector('#btn-print-kar').onclick = () => onPrint(filas, insumo, kpis);
}

// --- IMPRESIÓN ---
export function imprimirKardex(filas, insumo, kpis) {
  const uCons = esc(insumo.unidad_consumo);

  const tabla = `
    <table class="print-table" style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-top:15px;">
      <thead>
        <tr>
          <th style="border:1px solid #000; padding:6px; background:#eee;">Fecha</th>
          <th style="border:1px solid #000; padding:6px; background:#eee;">Tipo</th>
          <th style="border:1px solid #000; padding:6px; background:#eee;">Referencia</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Entrada</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Salida</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Saldo</th>
        </tr>
      </thead>
      <tbody>
        ${filas
          .map(
            (f) => `
          <tr>
            <td style="border:1px solid #000; padding:6px;">${new Date(f.fecha).toLocaleDateString('es-CO')}</td>
            <td style="border:1px solid #000; padding:6px;">${esc(f.tipo)}</td>
            <td style="border:1px solid #000; padding:6px;">${esc(f.referencia)}</td>
            <td style="border:1px solid #000; padding:6px; text-align:right;">${f.entrada > 0 ? '+' + num(f.entrada) : ''}</td>
            <td style="border:1px solid #000; padding:6px; text-align:right;">${f.salida > 0 ? '-' + num(f.salida) : ''}</td>
            <td style="border:1px solid #000; padding:6px; text-align:right; font-weight:bold;">${num(f.saldo)} ${uCons}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;

  const kpiRow = `
    <table class="print-table" style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-bottom:15px;">
      <thead>
        <tr>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Saldo inicial</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Entradas</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Salidas</th>
          <th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Saldo Actual</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="border:1px solid #000; padding:6px; text-align:right;">${num(kpis.saldoInicial)} ${uCons}</td>
          <td style="border:1px solid #000; padding:6px; text-align:right;">+${num(kpis.totEnt)}</td>
          <td style="border:1px solid #000; padding:6px; text-align:right;">-${num(kpis.totSal)}</td>
          <td style="border:1px solid #000; padding:6px; text-align:right; font-weight:bold;">${num(insumo.existencia_actual)} ${uCons}</td>
        </tr>
      </tbody>
    </table>
  `;

  const html = `
    <div style="font-family: Arial; color:#000;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #1b75bb; padding-bottom:10px; margin-bottom:20px;">
        <div><h2 style="margin:0; color:#1b75bb;">AseptiQ</h2><div style="font-size:8pt;">Kardex de Insumo</div></div>
        <div style="text-align:right; font-size:10pt;">
          <b>${esc(insumo.nombre)}</b><br>
          <span style="font-family:monospace;">${esc(insumo.codigo)}</span>
        </div>
      </div>
      ${kpiRow}
      ${tabla}
    </div>
  `;

  const cssPrint = `@page { size: letter portrait; margin: 15mm; } body { padding: 0; }`;
  imprimirHTML(html, 'Kardex', cssPrint);
}