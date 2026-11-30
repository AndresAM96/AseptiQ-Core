import { esc, num, money } from '../../core/formatters.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';
import { imprimirHTML } from '../../shared/ui/print.js';

export function renderCompras(container, proveedores, onGenerar) {
  const opcionesProv = proveedores
    .map((p) => `<option value="${p.id}">${esc(p.razon_social)}</option>`)
    .join('');

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Compras por Proveedor</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Análisis de todas las entradas de mercancía agrupadas por proveedor.</p>
      </div>
      <button id="btn-refresh-comp" title="Limpiar filtros" style="background: transparent; border: 1px solid var(--border); color: var(--text-secondary); width: 34px; height: 34px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
        ${icono('clock', 'sm')}
      </button>
    </div>

    <div class="panel-collapsible" id="panel-filtros-comp" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-filtros-comp" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Filtros</h3>
        <button class="panel-toggle-btn" title="Expandir/Colapsar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </div>
      <div class="panel-body-wrapper">
        <div class="panel-body-inner">
          <div style="padding: 18px;">
            <div class="grid-cols-3" style="gap: 12px; margin-bottom: 16px;">
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Desde</label>
                <input type="date" id="comp-desde" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Hasta</label>
                <input type="date" id="comp-hasta" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Proveedor</label>
                <select id="comp-prov" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                  <option value="">— Todos —</option>
                  ${opcionesProv}
                </select>
              </div>
            </div>

            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
              <button data-rango="mes" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Mes actual</button>
              <button data-rango="mes_ant" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Mes anterior</button>
              <button data-rango="90d" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Últimos 90 días</button>
              <button data-rango="anio" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Año actual</button>
              <button data-rango="limpiar" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Limpiar</button>
            </div>

            <div style="display: flex; gap: 8px;">
              <button id="btn-generar-comp" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Generar reporte</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="comp-resultado">
      <div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">
        Elegí un rango y presioná "Generar reporte".
      </div>
    </div>
  `;

  // UI Binds
  const panel = container.querySelector('#panel-filtros-comp');
  const header = container.querySelector('#header-filtros-comp');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const inpDesde = container.querySelector('#comp-desde');
  const inpHasta = container.querySelector('#comp-hasta');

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
        container.querySelector('#comp-prov').value = '';
        return;
      }

      if (r === 'mes') desde.setDate(1);
      else if (r === 'mes_ant') {
        desde.setMonth(hoy.getMonth() - 1);
        desde.setDate(1);
        hoy.setDate(0);
      } else if (r === '90d') desde.setDate(hoy.getDate() - 90);
      else if (r === 'anio') desde.setMonth(0, 1);

      inpDesde.value = toISO(desde);
      inpHasta.value = toISO(hoy);
    };
  });

  container.querySelector('#btn-generar-comp').onclick = () => {
    onGenerar(inpDesde.value, inpHasta.value, container.querySelector('#comp-prov').value);
  };

  container.querySelector('#btn-refresh-comp').onclick = () => {
    inpDesde.value = '';
    inpHasta.value = '';
    container.querySelector('#comp-prov').value = '';
    container.querySelector('#comp-resultado').innerHTML =
      '<div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">Elegí un rango y presioná "Generar reporte".</div>';
  };
}

export function renderResultadoCompras(container, movs, onVerDetalle, onPrint) {
  const box = container.querySelector('#comp-resultado');

  if (movs.length === 0) {
    box.innerHTML =
      '<div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">No hay compras para estos filtros.</div>';
    return;
  }

  // Agrupar por proveedor
  const porProv = {};
  let totalGlobal = 0;
  let totalEntradas = 0;

  movs.forEach((m) => {
    const provId = m.insumo_lotes.proveedor_id;
    const provNombre = m.insumo_lotes.sys_proveedores?.razon_social || '—';
    const costo = Number(m.costo_unitario_momento) || 0;
    const cant = Number(m.cantidad) || 0;
    const subtotal = costo * cant;

    totalGlobal += subtotal;
    totalEntradas++;

    if (!porProv[provId]) {
      porProv[provId] = {
        id: provId,
        nombre: provNombre,
        total: 0,
        entradas: 0,
        insumos: new Set(),
        movs: [],
      };
    }
    porProv[provId].total += subtotal;
    porProv[provId].entradas++;
    if (m.insumo_id) porProv[provId].insumos.add(m.insumo_id);
    porProv[provId].movs.push(m);
  });

  const proveedoresArr = Object.values(porProv).sort((a, b) => b.total - a.total);
  const nProv = proveedoresArr.length;
  const promedio = totalGlobal / totalEntradas;

  const filas = proveedoresArr
    .map(
      (p) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 12px; font-weight: 500;">${esc(p.nombre)}</td>
      <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: var(--accent);">${money(p.total)}</td>
      <td style="padding: 10px 12px; text-align: right;">${p.entradas}</td>
      <td style="padding: 10px 12px; text-align: right;">${p.insumos.size}</td>
      <td style="padding: 10px 12px; text-align: right;">${money(p.total / p.entradas)}</td>
      <td style="padding: 10px 12px; text-align: right;">
        <button data-ver="${p.id}" class="secondary small" title="Ver detalle" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Ver Detalle</button>
      </td>
    </tr>
  `
    )
    .join('');

  box.innerHTML = `
    <div class="grid-cols-4" style="gap: 16px; margin-bottom: 24px;">
      <div style="background: var(--info-bg); border: 1px solid transparent; padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--info); margin-bottom: 6px;">Total Comprado</div>
        <div style="font-size: 24px; font-weight: 600; color: var(--info);">${money(totalGlobal)}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Entradas Registradas</div>
        <div style="font-size: 24px; font-weight: 600;">${totalEntradas}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Proveedores Activos</div>
        <div style="font-size: 24px; font-weight: 600;">${nProv}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Promedio por Entrada</div>
        <div style="font-size: 24px; font-weight: 600;">${money(promedio)}</div>
      </div>
    </div>

    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Resumen por Proveedor · ${nProv}</h3>
        <button id="btn-print-comp" class="secondary small" title="Imprimir PDF" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
          ${icono('printer', 'sm')} Imprimir PDF
        </button>
      </div>
      
      <div style="overflow-x: auto;">
        <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Proveedor</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Total Comprado</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Entradas</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Insumos</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Promedio</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;

  // Binds
  box.querySelector('#btn-print-comp').onclick = () => onPrint(proveedoresArr);

  box.querySelectorAll('[data-ver]').forEach((btn) => {
    btn.onclick = () => {
      const p = proveedoresArr.find((x) => x.id === btn.dataset.ver);
      abrirModalDetalleCompras(p);
    };
  });
}

// --- MODAL DE DETALLE CORREGIDO ---
export function abrirModalDetalleCompras(prov) {
  const movs = prov.movs.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  const filas = movs
    .map((m) => {
      const ins = m.insumos || {};
      const u = ins.unidad_consumo || '';
      const cu = Number(m.costo_unitario_momento) || 0;
      const cant = Number(m.cantidad) || 0;
      const total = cu * cant;

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${new Date(m.fecha).toLocaleDateString('es-CO')}</td>
        <td style="padding: 10px 12px;">${esc(ins.nombre || '—')} <span class="mono" style="color:var(--text-muted);font-size:11px;">${esc(ins.codigo || '')}</span></td>
        <td style="padding: 10px 12px; text-align: right;">${num(cant)} ${esc(u)}</td>
        <td style="padding: 10px 12px; text-align: right;">${money(cu)}</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600;">${money(total)}</td>
      </tr>
    `;
    })
    .join('');

  abrirModal({
    title: `Detalle de Compras: ${prov.nombre}`,
    icon: icono('truck', 'lg'),
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info)',
    size: 'md',
    body: `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cantidad</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Costo U.</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    `,
    footer: `
      <button id="btn-cerrar-comp" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;">Cerrar</button>
    `,
    onOpen: (overlay) => {
      // CORRECCIÓN: El botón ahora sí cierra el modal
      overlay.querySelector('#btn-cerrar-comp').onclick = () => cerrarModal();
    },
  });
}

// --- IMPRESIÓN ---
export function imprimirReporteCompras(proveedoresArr) {
  let tabla =
    '<table class="print-table" style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-top:15px;">';
  tabla += '<thead><tr>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Proveedor</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Total Comprado</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Entradas</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Insumos</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Promedio</th>';
  tabla += '</tr></thead><tbody>';

  proveedoresArr.forEach((p) => {
    tabla += `<tr>
      <td style="border:1px solid #000; padding:6px;">${esc(p.nombre)}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${money(p.total)}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${p.entradas}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${p.insumos.size}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${money(p.total / p.entradas)}</td>
    </tr>`;
  });
  tabla += '</tbody></table>';

  const html = `
    <div style="font-family: Arial; color:#000;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #1b75bb; padding-bottom:10px; margin-bottom:20px;">
        <div><h2 style="margin:0; color:#1b75bb;">AseptiQ</h2><div style="font-size:8pt;">Reporte de Compras por Proveedor</div></div>
        <div style="text-align:right; font-size:10pt;"><b>Fecha:</b> ${new Date().toLocaleDateString('es-CO')}</div>
      </div>
      ${tabla}
    </div>
  `;
  const cssPrint = `@page { size: letter portrait; margin: 15mm; } body { padding: 0; }`;
  imprimirHTML(html, 'Compras por Proveedor', cssPrint);
}