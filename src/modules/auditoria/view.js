import { esc, num } from '../../core/formatters.js';
import { toast } from '../../shared/ui/toast.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';
import { imprimirHTML } from '../../shared/ui/print.js';

export function renderAuditoria(container, data, handlers) {
  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Auditoría</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Registro de salidas y generación de informes de movimientos y existencias.</p>
      </div>
      <button id="btn-nueva-salida" class="btn-add" title="Registrar salida manual" style="background: var(--accent); color: var(--accent-ink); border: none; height: 34px; padding: 0 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
        ${icono('plus', 'sm')} Registrar salida
      </button>
    </div>

    <div class="panel-collapsible" id="panel-filtros-aud" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-filtros-aud" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Informe</h3>
        <button class="panel-toggle-btn" title="Expandir/Colapsar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </div>
      <div class="panel-body-wrapper">
        <div class="panel-body-inner">
          <div style="padding: 18px;">
            <div style="margin-bottom: 16px;">
              <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo de informe</label>
              <select id="rep-tipo" style="width: 100%; max-width: 400px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-size: 13.5px;">
                <option value="Movimientos">Movimientos de insumos</option>
                <option value="Existencias">Existencias (conteo físico)</option>
              </select>
            </div>

            <div id="wrap-movimientos" style="display: block;">
              <div class="divider-label" style="font-size: 11.5px; color: var(--text-muted); margin-bottom: 12px;">Filtros del informe</div>
              
              <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
                <select id="filtro-rapido" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-3); color: var(--text-primary); padding: 6px 12px; font-size: 12px; cursor: pointer;">
                  <option value="15d">Últimos 15 días</option>
                  <option value="mes" selected>Último mes</option>
                  <option value="trimestre">Último trimestre</option>
                  <option value="semestre">Último semestre</option>
                  <option value="anio">Último año</option>
                  <option value="personalizado">Rango personalizado</option>
                </select>
              </div>

              <div class="grid-cols-4" style="gap: 12px; margin-bottom: 16px;">
                <div>
                  <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Desde</label>
                  <input type="date" id="rep-desde" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                </div>
                <div>
                  <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Hasta</label>
                  <input type="date" id="rep-hasta" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                </div>
                <div>
                  <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo</label>
                  <select id="rep-mov-tipo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                    <option value="Todos">Todos</option>
                    <option value="entrada">Entradas</option>
                    <option value="salida">Salidas Manuales</option>
                    <option value="consumo">Consumos de OP</option>
                    <option value="devolucion_proveedor">Devoluciones a Prov.</option>
                    <option value="ajuste">Ajustes</option>
                  </select>
                </div>
                <div>
                  <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Insumo</label>
                  <select id="rep-mov-insumo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                    <option value="">Todos</option>
                    ${data.insumos.map((i) => `<option value="${i.id}">${esc(i.nombre)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div style="display: flex; gap: 8px;">
                <button id="btn-generar-informe" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Generar informe</button>
                <button id="btn-imprimir-movs" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: none; align-items: center; gap: 6px;">
                  ${icono('printer', 'sm')} Imprimir informe
                </button>
                <button id="btn-export-movs" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: none; align-items: center; gap: 6px;">
                  ${icono('download', 'sm')} Exportar CSV
                </button>
              </div>
            </div>

            <div id="wrap-existencias" style="display: none;">
              <div class="divider-label" style="font-size: 11.5px; color: var(--text-muted); margin-bottom: 12px;">Conteo físico</div>
              
              <div class="grid-cols-2" style="gap: 12px; margin-bottom: 16px;">
                <div>
                  <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Filtrar por tipo de ítem</label>
                  <select id="rep-exist-tipo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
                    <option value="todos">Todos (Insumos y Subproductos)</option>
                    <option value="insumos">Solo Insumos</option>
                    <option value="subproductos">Solo Subproductos</option>
                  </select>
                </div>
              </div>

              <div style="display: flex; gap: 8px;">
                <button id="btn-cargar-conteo" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Cargar existencias</button>
                <button id="btn-imprimir-conteo" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: none; align-items: center; gap: 6px;">
                  ${icono('printer', 'sm')} Imprimir formato
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <div id="aud-resultado"></div>
  `;

  // Lógica de UI
  const panel = container.querySelector('#panel-filtros-aud');
  const header = container.querySelector('#header-filtros-aud');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const selTipo = container.querySelector('#rep-tipo');
  const wrapMovs = container.querySelector('#wrap-movimientos');
  const wrapExist = container.querySelector('#wrap-existencias');

  selTipo.onchange = () => {
    const esMov = selTipo.value === 'Movimientos';
    wrapMovs.style.display = esMov ? 'block' : 'none';
    wrapExist.style.display = esMov ? 'none' : 'block';
    container.querySelector('#aud-resultado').innerHTML = '';
    container.querySelector('#btn-imprimir-movs').style.display = 'none';
    container.querySelector('#btn-export-movs').style.display = 'none';
    container.querySelector('#btn-imprimir-conteo').style.display = 'none';
  };

  // Filtro rápido (Lógica de fechas)
  const selRapido = container.querySelector('#filtro-rapido');
  const inpDesde = container.querySelector('#rep-desde');
  const inpHasta = container.querySelector('#rep-hasta');

  // Helper para corregir el desfase de zona horaria
  const toISO = (d) => {
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 10);
  };

  function setFechas(rango) {
    const hoy = new Date();
    const desde = new Date();

    if (rango === '15d') desde.setDate(hoy.getDate() - 15);
    else if (rango === 'mes') desde.setMonth(hoy.getMonth() - 1);
    else if (rango === 'trimestre') desde.setMonth(hoy.getMonth() - 3);
    else if (rango === 'semestre') desde.setMonth(hoy.getMonth() - 6);
    else if (rango === 'anio') desde.setFullYear(hoy.getFullYear() - 1);
    else return;

    inpDesde.value = toISO(desde);
    inpHasta.value = toISO(hoy);
  }

  selRapido.onchange = () => {
    if (selRapido.value === 'personalizado') {
      inpDesde.readOnly = false;
      inpHasta.readOnly = false;
    } else {
      inpDesde.readOnly = true;
      inpHasta.readOnly = true;
      setFechas(selRapido.value);
    }
  };

  // Iniciar en último mes (readonly por defecto)
  selRapido.value = 'mes';
  selRapido.onchange();

  // Botones de generación
  container.querySelector('#btn-generar-informe').onclick = () => {
    handlers.onGenerarMovimientos({
      desde: inpDesde.value,
      hasta: inpHasta.value,
      tipo: container.querySelector('#rep-mov-tipo').value,
      insumo_id: container.querySelector('#rep-mov-insumo').value,
    });
  };

  container.querySelector('#btn-cargar-conteo').onclick = () => {
    handlers.onCargarConteo(container.querySelector('#rep-exist-tipo').value);
  };

  // Salida manual
  container.querySelector('#btn-nueva-salida').onclick = () => {
    abrirModalSalida(data.insumos, data.subproductos, handlers.onRegistrarSalida);
  };
}

export function abrirModalSalida(insumos, subproductos, onSave) {
  let tipoItem = 'insumo';

  abrirModal({
    title: 'Registrar salida manual',
    subtitle: 'Registra una salida de inventario por merma, ajuste o uso interno.',
    icon: icono('undo', 'lg'),
    iconBg: 'var(--warning-bg)',
    iconColor: 'var(--warning)',
    size: 'md',
    body: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Tipo de Ítem</label>
          <select id="sal-tipo-item" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="insumo">Insumo (Materia Prima / Empaque)</option>
            <option value="subproducto">Subproducto (Producto en Proceso)</option>
          </select>
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Ítem</label>
          <select id="sal-item" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            ${insumos.map((i) => `<option value="${i.id}" data-stock="${i.existencia_actual}" data-unidad="${i.unidad_consumo}">${esc(i.nombre)} (${esc(i.codigo)}) - Stock: ${num(i.existencia_actual)}</option>`).join('')}
          </select>
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Cantidad a Retirar</label>
          <input type="number" id="sal-cant" step="0.0001" placeholder="0" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Motivo</label>
          <input type="text" id="sal-motivo" placeholder="Ej: Merma, ajuste, uso interno..." style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
      </div>
    `,
    footer: `
      <button id="btn-cancel" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save" style="background: var(--warning); color: #241a02; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Registrar salida</button>
    `,
    onOpen: (overlay) => {
      const selTipo = overlay.querySelector('#sal-tipo-item');
      const selItem = overlay.querySelector('#sal-item');

      const cargarItems = () => {
        const lista = tipoItem === 'insumo' ? insumos : subproductos;
        selItem.innerHTML = lista
          .map((i) => {
            const unidad = tipoItem === 'insumo' ? i.unidad_consumo : 'u';
            return `<option value="${i.id}" data-stock="${i.existencia_actual}" data-unidad="${unidad}">${esc(i.nombre)} (${esc(i.codigo)}) - Stock: ${num(i.existencia_actual)}</option>`;
          })
          .join('');
      };

      selTipo.onchange = (e) => {
        tipoItem = e.target.value;
        cargarItems();
      };

      overlay.querySelector('#btn-cancel').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save').onclick = async () => {
        const id = selItem.value;
        const cant = parseFloat(overlay.querySelector('#sal-cant').value);
        const motivo = overlay.querySelector('#sal-motivo').value.trim();

        if (!id || !cant || cant <= 0) return toast('Completa los campos obligatorios.', 'error');

        const opt = selItem.options[selItem.selectedIndex];
        const stockActual = parseFloat(opt.dataset.stock);

        if (cant > stockActual) return toast('La cantidad excede el stock actual.', 'error');

        const btn = overlay.querySelector('#btn-save');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave(tipoItem, id, cant, stockActual, motivo);
          cerrarModal();
        } catch (err) {
          toast(err.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Registrar salida';
        }
      };
    },
  });
}

export function renderTablaMovimientos(container, movimientos, filtros, onPrint, onExport) {
  const box = container.querySelector('#aud-resultado');

  // Diccionario de nombres amigables
  const nombresMov = {
    entrada: 'Entrada',
    salida: 'Salida Manual',
    consumo: 'Consumo de OP',
    ajuste: 'Ajuste',
    devolucion_proveedor: 'Devolución a Proveedor',
    produccion_pt: 'Producción PT',
    despacho: 'Despacho',
    recepcion_central: 'Recepción Central',
  };

  const filas = movimientos
    .map((m) => {
      const fecha = new Date(m.fecha).toLocaleString('es-CO', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
      const item = m.insumos?.nombre || '—';
      const unidad = m.insumos?.unidad_consumo || '';
      const esEntrada =
        m.tipo === 'entrada' || m.tipo === 'ajuste' || m.tipo === 'recepcion_central';
      const nombreTipo = nombresMov[m.tipo] || m.tipo;

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${fecha}</td>
        <td style="padding: 10px 12px;"><span class="badge info">${esc(nombreTipo)}</span></td>
        <td style="padding: 10px 12px; font-weight: 500;">${esc(item)}</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: ${esEntrada ? 'var(--success)' : 'var(--danger)'};">${esEntrada ? '+' : '-'}${num(m.cantidad)} ${esc(unidad)}</td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${esc(m.observaciones || '—')}</td>
      </tr>
    `;
    })
    .join('');

  box.innerHTML = `
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Resultados del Informe (${movimientos.length} movimientos)</h3>
      </div>
      <div style="overflow-x: auto;">
        <table class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Movimiento</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cant.</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Observaciones</th>
            </tr>
          </thead>
          <tbody>${movimientos.length === 0 ? '<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay movimientos para estos filtros.</td></tr>' : filas}</tbody>
        </table>
      </div>
    </div>
  `;

  const btnPrint = container.querySelector('#btn-imprimir-movs');
  const btnExport = container.querySelector('#btn-export-movs');

  btnPrint.style.display = 'inline-flex';
  btnExport.style.display = 'inline-flex';

  btnPrint.onclick = () => onPrint(movimientos, filtros);
  btnExport.onclick = () => onExport(movimientos);
}

export function renderTablaConteo(container, items, onAplicar, onPrint) {
  const box = container.querySelector('#aud-resultado');
  let visibles = 40; // Paginación inicial

  const renderTabla = () => {
    const itemsVisibles = items.slice(0, visibles);

    const filas = itemsVisibles
      .map((it, idx) => {
        const esSub = it.tipo === 'subproducto';
        return `
        <tr style="border-bottom: 1px solid var(--border);" data-row-idx="${idx}">
          <td style="padding: 10px 12px;"><span class="badge ${esSub ? 'warning' : 'info'}">${esSub ? 'Subproducto' : 'Insumo'}</span></td>
          <td style="padding: 10px 12px; font-family: var(--font-mono); font-size: 11px;">${esc(it.codigo)}</td>
          <td style="padding: 10px 12px; font-weight: 500;">${esc(it.nombre)}</td>
          <td style="padding: 10px 12px; color: var(--text-secondary);">${esc(it.unidad)}</td>
          <td style="padding: 10px 12px; text-align: right;">${num(it.sistema)}</td>
          <td style="padding: 10px 12px;">
            <input type="number" step="0.0001" class="inp-conteo" data-idx="${idx}" data-tipo="${it.tipo}" data-id="${it.id}" data-sistema="${it.sistema}" placeholder="—" style="width: 100%; max-width: 100px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 6px; text-align: right;">
          </td>
          <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: var(--text-muted);" class="cell-dif">—</td>
        </tr>
      `;
      })
      .join('');

    box.innerHTML = `
      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-top: 16px;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Conteo físico · ${items.length} ítems</h3>
          <button id="btn-aplicar-ajustes" style="background: var(--danger-bg); color: var(--danger); border: 1px solid transparent; padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer;">Aplicar ajustes</button>
        </div>
        <div style="padding: 12px 18px; border-bottom: 1px solid var(--border);">
          <input type="text" id="buscar-conteo" placeholder="Buscar por código o nombre..." style="width: 100%; max-width: 400px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
        <div style="overflow-x: auto;">
          <table id="tablaConteo" class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Tipo</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Código</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Nombre</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Unidad</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Sistema</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Conteo físico</th>
                <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Diferencia</th>
              </tr>
            </thead>
            <tbody>${filas}</tbody>
          </table>
        </div>
        ${
          items.length > visibles
            ? `
          <div style="padding: 16px; text-align: center; border-top: 1px solid var(--border); font-size: 12px; color: var(--text-muted);">
            Mostrando ${visibles} de ${items.length} registros 
            <button id="btn-cargar-mas" style="margin-left: 10px; background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 10px; border-radius: 4px; cursor: pointer;">Cargar más (${items.length - visibles})</button>
          </div>
        `
            : ''
        }
      </div>
    `;

    // Binds de la tabla de conteo
    box.querySelectorAll('.inp-conteo').forEach((inp) => {
      inp.oninput = (e) => {
        const val = parseFloat(e.target.value);
        const sistema = parseFloat(e.target.dataset.sistema);
        const difCell = e.target.closest('tr').querySelector('.cell-dif');

        if (isNaN(val)) {
          difCell.textContent = '—';
          difCell.style.color = 'var(--text-muted)';
          return;
        }

        const dif = val - sistema;
        if (Math.abs(dif) < 0.00001) {
          difCell.textContent = '0';
          difCell.style.color = 'var(--text-muted)';
        } else if (dif > 0) {
          difCell.textContent = '+' + num(dif);
          difCell.style.color = 'var(--success)';
        } else {
          difCell.textContent = num(dif);
          difCell.style.color = 'var(--danger)';
        }
      };
    });

    // Buscador
    box.querySelector('#buscar-conteo').oninput = (e) => {
      const q = e.target.value.toLowerCase();
      box.querySelectorAll('#tablaConteo tbody tr').forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    };

    // Cargar más
    const btnMas = box.querySelector('#btn-cargar-mas');
    if (btnMas) {
      btnMas.onclick = () => {
        visibles += 40;
        renderTabla();
      };
    }

    // Botón Aplicar
    box.querySelector('#btn-aplicar-ajustes').onclick = () => {
      const ajustes = [];
      box.querySelectorAll('.inp-conteo').forEach((inp) => {
        const valStr = inp.value.trim();
        if (!valStr) return;
        const val = parseFloat(valStr);
        const sis = parseFloat(inp.dataset.sistema);
        if (Math.abs(val - sis) > 0.00001) {
          ajustes.push({ tipo: inp.dataset.tipo, id: inp.dataset.id, nuevaExistencia: val });
        }
      });
      if (ajustes.length === 0) return toast('No hay diferencias para aplicar.', 'info');
      onAplicar(ajustes);
    };
  };

  renderTabla();

  // Exponer para el botón de imprimir
  const btnPrint = container.querySelector('#btn-imprimir-conteo');
  btnPrint.style.display = 'inline-flex';
  btnPrint.onclick = () => onPrint(items);
}

// --- FUNCIONES DE IMPRESIÓN ---
export function imprimirInformeMovs(movimientos, filtros) {
  const nombresMov = {
    entrada: 'Entrada',
    salida: 'Salida Manual',
    consumo: 'Consumo de OP',
    ajuste: 'Ajuste',
    devolucion_proveedor: 'Devolución a Proveedor',
  };

  let tabla =
    '<table class="print-table" style="width:100%; border-collapse:collapse; font-size:9.5pt; margin-top:15px;">';
  tabla += '<thead><tr>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Fecha</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Tipo</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Ítem</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:right;">Cantidad</th>';
  tabla +=
    '<th style="border:1px solid #000; padding:6px; background:#eee; text-align:left;">Ref / Obs</th>';
  tabla += '</tr></thead><tbody>';

  movimientos.forEach((m) => {
    const fecha = new Date(m.fecha).toLocaleDateString('es-CO');
    const item = m.insumos?.nombre || 'Insumo';
    const cant = num(m.cantidad) + ' ' + (m.insumos?.unidad_consumo || '');
    const nombreTipo = nombresMov[m.tipo] || m.tipo;

    tabla += `<tr>
      <td style="border:1px solid #000; padding:6px;">${fecha}</td>
      <td style="border:1px solid #000; padding:6px;">${nombreTipo}</td>
      <td style="border:1px solid #000; padding:6px;">${esc(item)}</td>
      <td style="border:1px solid #000; padding:6px; text-align:right;">${cant}</td>
      <td style="border:1px solid #000; padding:6px;">${esc(m.observaciones || '—')}</td>
    </tr>`;
  });
  tabla += '</tbody></table>';

  const html = `
    <div style="font-family: Arial; color:#000;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #1b75bb; padding-bottom:10px; margin-bottom:20px;">
        <div><h2 style="margin:0; color:#1b75bb;">AseptiQ</h2><div style="font-size:8pt;">Auditoría de Movimientos</div></div>
        <div style="text-align:right; font-size:10pt;"><b>Desde:</b> ${filtros.desde || 'Inicio'} <b>Hasta:</b> ${filtros.hasta || 'Fin'}</div>
      </div>
      ${tabla}
    </div>
  `;
  const cssPrint = `@page { size: letter portrait; margin: 15mm; } body { padding: 0; } .print-table td { font-size: 9.5pt; }`;
  imprimirHTML(html, 'Informe Movimientos', cssPrint);
}

export function imprimirConteoFisico(items) {
  const tabla = `
    <table class="print-table" style="width:100%; border-collapse:collapse; font-size:8.5pt; margin-top:10px;">
      <thead>
        <tr>
          <th style="border:1px solid #000; padding:4px; background:#eee;">Tipo</th>
          <th style="border:1px solid #000; padding:4px; background:#eee;">Código</th>
          <th style="border:1px solid #000; padding:4px; background:#eee;">Nombre</th>
          <th style="border:1px solid #000; padding:4px; background:#eee;">Unidad</th>
          <th style="border:1px solid #000; padding:4px; background:#eee; text-align:right;">Sistema</th>
          <th style="border:1px solid #000; padding:4px; background:#eee; width:70px;">Conteo</th>
          <th style="border:1px solid #000; padding:4px; background:#eee; width:70px;">Diferencia</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map(
            (it) => `
          <tr>
            <td style="border:1px solid #000; padding:4px;">${it.tipo === 'insumo' ? 'Insumo' : 'Subprod.'}</td>
            <td style="border:1px solid #000; padding:4px; font-family:monospace;">${esc(it.codigo)}</td>
            <td style="border:1px solid #000; padding:4px;">${esc(it.nombre)}</td>
            <td style="border:1px solid #000; padding:4px;">${esc(it.unidad)}</td>
            <td style="border:1px solid #000; padding:4px; text-align:right;">${num(it.sistema)}</td>
            <td style="border:1px solid #000; padding:4px;"></td>
            <td style="border:1px solid #000; padding:4px;"></td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;

  const html = `
    <div style="font-family: Arial; color:#000;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #1b75bb; padding-bottom:10px; margin-bottom:20px;">
        <div><h2 style="margin:0; color:#1b75bb;">AseptiQ</h2><div style="font-size:8pt;">Formato de Conteo Físico</div></div>
        <div style="text-align:right; font-size:10pt;"><b>Fecha:</b> ${new Date().toLocaleDateString('es-CO')}</div>
      </div>
      ${tabla}
      <div style="margin-top:20px; font-size:9pt;">
        <b>Observaciones:</b><br>
        <div style="border-bottom:1px solid #000; padding:10px 0; min-height:50px;"></div>
      </div>
    </div>
  `;
  const cssPrint = `@page { size: letter portrait; margin: 10mm; } body { padding: 0; }`;
  imprimirHTML(html, 'Conteo Físico', cssPrint);
}