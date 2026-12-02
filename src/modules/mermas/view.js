import { esc, num, money } from '../../core/formatters.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { toast } from '../../shared/ui/toast.js';
import { icono } from '../../shared/ui/icons.js';
import { imprimirHTML } from '../../shared/ui/print.js';

export function renderMermas(container, items, onGenerar, onRegistrarMerma) {
  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Mermas y Ajustes</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Pérdidas de inventario: salidas manuales y ajustes por conteo físico.</p>
      </div>
            <div style="display: flex; gap: 8px; align-items: center;">
        <button id="btn-refresh-mer" title="Limpiar filtros" style="background: transparent; border: 1px solid var(--border); color: var(--text-secondary); width: 34px; height: 34px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
          ${icono('clock', 'sm')}
        </button>
        <button id="btn-nueva-merma" class="btn-add" title="Registrar merma manual" style="background: var(--accent); color: var(--accent-ink); border: none; height: 34px; padding: 0 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
          ${icono('plus', 'sm')} Registrar merma
        </button>
      </div>
    </div>

    <div class="panel-collapsible" id="panel-filtros-mer" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-filtros-mer" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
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
                <input type="date" id="mer-desde" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Hasta</label>
                <input type="date" id="mer-hasta" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo de Ítem</label>
                <select id="mer-tipo-item" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                  <option value="todos">Todos</option>
                  <option value="insumo">Insumos</option>
                  <option value="subproducto">Subproductos</option>
                  <option value="pt">Productos Terminados</option>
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
              <button id="btn-generar-mer" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Generar reporte</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="mer-resultado">
      <div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">
        Elegí un rango y presioná "Generar reporte".
      </div>
    </div>
  `;

  // UI Binds
  const panel = container.querySelector('#panel-filtros-mer');
  const header = container.querySelector('#header-filtros-mer');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const inpDesde = container.querySelector('#mer-desde');
  const inpHasta = container.querySelector('#mer-hasta');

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
        container.querySelector('#mer-insumo').value = '';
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

  container.querySelector('#btn-generar-mer').onclick = () => {
    onGenerar(inpDesde.value, inpHasta.value, container.querySelector('#mer-tipo-item').value);
  };

  container.querySelector('#btn-refresh-mer').onclick = () => {
    inpDesde.value = '';
    inpHasta.value = '';
    container.querySelector('#mer-tipo-item').value = 'todos';
    container.querySelector('#mer-resultado').innerHTML =
      '<div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">Elegí un rango y presioná "Generar reporte".</div>';
  };

  container.querySelector('#btn-nueva-merma').onclick = () => {
    abrirModalRegistrarMerma(items, onRegistrarMerma);
  };
}

export function renderResultadoMermas(container, movs, onPrint) {
  const box = container.querySelector('#mer-resultado');

  if (movs.length === 0) {
    box.innerHTML =
      '<div style="text-align: center; color: var(--text-muted); padding: 40px; font-size: 13px;">No hay mermas registradas para estos filtros.</div>';
    return;
  }

  let totalValor = 0;
  let totalMovimientos = 0;
  const porInsumo = {};

  movs.forEach((m) => {
    const cant = Number(m.cantidad) || 0;
    const cu = Number(m.costo_unitario_momento) || 0;
    const valor = cu * cant;

    totalValor += valor;
    totalMovimientos++;

    let itemId, itemNombre, itemCodigo, itemUnidad;

    if (m.insumo_id) {
      itemId = m.insumo_id;
      itemNombre = m.insumos?.nombre || 'Insumo';
      itemCodigo = m.insumos?.codigo || '';
      itemUnidad = m.insumos?.unidad_consumo || '';
    } else if (m.subproducto_produccion_id) {
      itemId = m.subproducto_produccion_id;
      itemNombre = m.subproducto_producciones?.subproductos?.nombre || 'Subproducto';
      itemCodigo = m.subproducto_producciones?.subproductos?.codigo || '';
      itemUnidad = 'u';
    } else if (m.lote_pt_id) {
      itemId = m.lote_pt_id;
      itemNombre = m.lotes_pt?.productos_terminados?.nombre || 'Producto Terminado';
      itemCodigo = m.lotes_pt?.codigo_pt || '';
      itemUnidad = 'u';
    } else {
      return; // Ignorar si no tiene referencia
    }

    if (!porInsumo[itemId]) {
      porInsumo[itemId] = {
        id: itemId,
        nombre: itemNombre,
        codigo: itemCodigo,
        unidad: itemUnidad,
        cantidad: 0,
        valor: 0,
        movs: [],
      };
    }
    porInsumo[itemId].cantidad += cant;
    porInsumo[itemId].valor += valor;
    porInsumo[itemId].movs.push(m);
  });

  const insumosArr = Object.values(porInsumo).sort((a, b) => b.valor - a.valor);

  const motivos = {};
  movs.forEach((m) => {
    const mot = m.observaciones || 'Sin motivo';
    motivos[mot] = (motivos[mot] || 0) + 1;
  });
  const motivoPrincipal = Object.keys(motivos).reduce(
    (a, b) => (motivos[a] > motivos[b] ? a : b),
    '—'
  );

  const filas = insumosArr
    .map(
      (i) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 12px; font-weight: 500;">${esc(i.nombre)} <span class="mono" style="color:var(--text-muted); font-size:11px;">${esc(i.codigo)}</span></td>
      <td style="padding: 10px 12px; text-align: right; color: var(--danger); font-weight: 600;">${num(i.cantidad)} ${esc(i.unidad)}</td>
      <td style="padding: 10px 12px; text-align: right; font-weight: 600;">${money(i.valor)}</td>
      <td style="padding: 10px 12px; text-align: right;">
        <button data-ver="${i.id}" class="secondary small" title="Ver detalle" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Ver Detalle</button>
      </td>
    </tr>
  `
    )
    .join('');

  box.innerHTML = `
    <div class="grid-cols-4" style="gap: 16px; margin-bottom: 24px;">
      <div style="background: var(--danger-bg); border: 1px solid var(--danger); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--danger); margin-bottom: 6px;">Pérdida Total Valorizada</div>
        <div style="font-size: 24px; font-weight: 600; color: var(--danger);">${money(totalValor)}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Movimientos</div>
        <div style="font-size: 24px; font-weight: 600;">${totalMovimientos}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Insumos Afectados</div>
        <div style="font-size: 24px; font-weight: 600; color: var(--warning);">${insumosArr.length}</div>
      </div>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 16px; border-radius: 12px;">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Motivo Principal</div>
        <div style="font-size: 14px; font-weight: 600; line-height: 1.3; margin-top: 4px;">${esc(motivoPrincipal)}</div>
      </div>
    </div>

    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Pérdidas por Insumo · ${insumosArr.length}</h3>
        <button id="btn-print-mer" class="secondary small" title="Imprimir PDF" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
          ${icono('printer', 'sm')} Imprimir PDF
        </button>
      </div>
      <div style="overflow-x: auto;">
        <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cantidad Perdida</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Valor Perdido</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;

  box.querySelector('#btn-print-mer').onclick = () => onPrint(insumosArr);

  box.querySelectorAll('[data-ver]').forEach((btn) => {
    btn.onclick = () => {
      const ins = insumosArr.find((x) => x.id === btn.dataset.ver);
      abrirModalDetalleMerma(ins);
    };
  });
}

export function abrirModalRegistrarMerma(items, onSave) {
  let tipoActual = 'insumo';

  abrirModal({
    title: 'Registrar Merma',
    subtitle: 'Descuenta inventario por pérdida, daño o uso interno.',
    icon: icono('alert-triangle', 'lg'),
    iconBg: 'var(--danger-bg)',
    iconColor: 'var(--danger)',
    size: 'md',
    body: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo de Ítem</label>
          <select id="mer-new-tipo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="insumo">Insumo</option>
            <option value="subproducto">Subproducto</option>
            <option value="pt">Producto Terminado (PT)</option>
          </select>
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Ítem</label>
          <select id="mer-new-insumo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;"></select>
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Cantidad a descontar</label>
          <input type="number" id="mer-new-cant" step="0.0001" placeholder="0" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Motivo</label>
          <input type="text" id="mer-new-motivo" placeholder="Ej: Daño por humedad, merma por corte, uso interno..." style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
      </div>
    `,
    footer: `
      <button id="btn-cancel-mer" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save-mer" style="background: var(--danger); color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Registrar merma</button>
    `,
    onOpen: (overlay) => {
      const selTipo = overlay.querySelector('#mer-new-tipo');
      const selItem = overlay.querySelector('#mer-new-insumo');

      const cargarItems = () => {
        if (tipoActual === 'insumo') {
          selItem.innerHTML = items.insumos
            .map(
              (i) =>
                `<option value="${i.id}" data-stock="${i.existencia_actual}" data-unidad="${i.unidad_consumo}">${esc(i.nombre)} (${esc(i.codigo)}) - Stock: ${num(i.existencia_actual)}</option>`
            )
            .join('');
        } else if (tipoActual === 'subproducto') {
          selItem.innerHTML = items.subproductos
            .map(
              (s) =>
                `<option value="${s.id}" data-stock="${s.existencia_actual}" data-unidad="u">${esc(s.nombre)} (${esc(s.codigo)}) - Stock: ${num(s.existencia_actual)}</option>`
            )
            .join('');
        } else {
          selItem.innerHTML = items.productos
            .map(
              (p) =>
                `<option value="${p.codigo_pt}" data-stock="${p.existencia_actual}" data-unidad="u">${esc(p.nombre)} (${esc(p.codigo_pt)}) - Stock: ${num(p.existencia_actual)}</option>`
            )
            .join('');
        }
      };

      selTipo.onchange = (e) => {
        tipoActual = e.target.value;
        cargarItems();
      };

      cargarItems();

      overlay.querySelector('#btn-cancel-mer').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save-mer').onclick = async () => {
        const sel = overlay.querySelector('#mer-new-insumo');
        const id = sel.value;
        const cant = parseFloat(overlay.querySelector('#mer-new-cant').value);
        const motivo = overlay.querySelector('#mer-new-motivo').value.trim();

        if (!id || !cant || cant <= 0) return toast('Completa los campos obligatorios.', 'error');

        const opt = sel.options[sel.selectedIndex];
        const stock = parseFloat(opt.dataset.stock);

        if (cant > stock) return toast('La cantidad excede el stock actual.', 'error');

        const btn = overlay.querySelector('#btn-save-mer');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave(tipoActual, id, cant, motivo);
          cerrarModal();
        } catch (err) {
          toast(err.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Registrar merma';
        }
      };
    },
  });
}

function abrirModalDetalleMerma(ins) {
  const movs = ins.movs.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  const filas = movs
    .map((m) => {
      const cant = Number(m.cantidad) || 0;
      const cu = Number(m.costo_unitario_momento) || 0;
      const valor = cu * cant;
      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${new Date(m.fecha).toLocaleDateString('es-CO')}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--danger); font-weight: 600;">${num(cant)} ${esc(ins.unidad)}</td>
        <td style="padding: 10px 12px; text-align: right;">${money(cu)}</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600;">${money(valor)}</td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12.5px;">${esc(m.observaciones || '—')}</td>
      </tr>
    `;
    })
    .join('');

  abrirModal({
    title: `Detalle de Mermas: ${ins.nombre}`,
    icon: icono('alert-triangle', 'lg'),
    iconBg: 'var(--danger-bg)',
    iconColor: 'var(--danger)',
    size: 'md',
    body: `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cantidad</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Costo U.</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Valor Perdido</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Motivo</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    `,
    footer: `
      <button id="btn-cerrar-mer" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;">Cerrar</button>
    `,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar-mer').onclick = () => cerrarModal();
    },
  });
}

export function imprimirReporteMermas(insumosArr) {
  let tabla =
    '<table class="print-table" style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-top:15px;">';
  tabla += '<thead><tr>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Insumo</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Cantidad Perdida</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Valor Perdido</th>';
  tabla += '</tr></thead><tbody>';

  insumosArr.forEach((ins) => {
    tabla += `<tr>
      <td style="border:1px solid #000; padding:6px;">${esc(ins.nombre)} <span style="font-family:monospace;color:#666;">${esc(ins.codigo)}</span></td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${num(ins.cantidad)} ${esc(ins.unidad)}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${money(ins.valor)}</td>
    </tr>`;
  });
  tabla += '</tbody></table>';

  const html = `
    <div style="font-family: Arial; color:#000;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #1b75bb; padding-bottom:10px; margin-bottom:20px;">
        <div><h2 style="margin:0; color:#1b75bb;">AseptiQ</h2><div style="font-size:8pt;">Reporte de Mermas y Ajustes</div></div>
        <div style="text-align:right; font-size:10pt;"><b>Fecha:</b> ${new Date().toLocaleDateString('es-CO')}</div>
      </div>
      ${tabla}
    </div>
  `;
  const cssPrint = `@page { size: letter portrait; margin: 15mm; } body { padding: 0; }`;
  imprimirHTML(html, 'Reporte de Mermas', cssPrint);
}