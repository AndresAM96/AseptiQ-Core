import { esc, num, money } from '../../core/formatters.js';
import { toast } from '../../shared/ui/toast.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';
import { imprimirHTML } from '../../shared/ui/print.js';

export function renderProductos(container, data) {
  const { productos, bom, paqueteSubs } = data;

  const filas = productos
    .map((p) => {
      const pc = p.unidades_por_caja || 1;
      const recetaCount =
        bom.filter((b) => b.codigo_pt === p.codigo_pt).length +
        paqueteSubs.filter((ps) => ps.codigo_pt === p.codigo_pt).length;

      const isInactivo = p.estado_activo === false;
      const rowStyle = isInactivo ? 'opacity: 0.5; background: var(--surface-2);' : '';
      const badgeInactivo = isInactivo
        ? ' <span class="badge neutral" style="font-size:10px;">Inactivo</span>'
        : '';

      return `
      <tr style="border-bottom: 1px solid var(--border); ${rowStyle}">
        <td style="padding: 10px 12px; font-family: var(--font-mono); font-size: 12px;">${esc(p.codigo_pt)}</td>
        <td style="padding: 10px 12px; font-weight: 500;">${esc(p.nombre)}${badgeInactivo}</td>
        <td style="padding: 10px 12px; text-align: center;"><span class="badge info">caja ×${pc}</span></td>
        <td style="padding: 10px 12px; text-align: right;">${p.precio_venta ? money(p.precio_venta) : '—'}</td>
        <td style="padding: 10px 12px; text-align: center;">
          <span style="background: var(--surface-3); padding: 2px 6px; border-radius: 4px; font-size: 11px;">${recetaCount} ítems</span>
        </td>
        <td style="padding: 10px 12px; text-align: right; white-space: nowrap;">
          <button data-print="${p.codigo_pt}" title="Imprimir etiquetas PT" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin-right: 4px;">
            ${icono('tag', 'sm')}
          </button>
          <button data-detail="${p.codigo_pt}" title="Ver detalles" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin-right: 4px;">
            ${icono('eye', 'sm')}
          </button>
          <button data-toggle="${p.codigo_pt}" data-estado="${p.estado_activo}" title="${isInactivo ? 'Activar' : 'Desactivar'}" style="background: transparent; border: 1px solid var(--border); color: ${isInactivo ? 'var(--success)' : 'var(--text-secondary)'}; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin-right: 4px;">
            ${isInactivo ? icono('check', 'sm') : icono('eye-off', 'sm')}
          </button>
          <button data-del="${p.codigo_pt}" data-nombre="${esc(p.nombre)}" title="Eliminar paquete" style="background: transparent; border: 1px solid var(--border); color: var(--danger); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
            ${icono('trash', 'sm')}
          </button>
        </td>
      </tr>
    `;
    })
    .join('');

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Productos & BOM</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Catálogo de paquetes terminados y su composición.</p>
      </div>
    </div>

    <div class="panel-collapsible" id="panel-paquetes" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" id="header-paquetes" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Paquetes existentes</h3>
          <span class="badge" style="font-size: 11px; background: var(--info); color: #fff; padding: 3px 8px; border-radius: 4px; font-weight: 600;">${productos.length} paquetes</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <button id="btn-export-paquetes" class="secondary small" title="Descargar CSV" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;" onclick="event.stopPropagation();">
            ${icono('download', 'sm')} Exportar CSV
          </button>
          <button id="btn-nuevo-paquete" class="btn-add" title="Crear nuevo paquete" style="background: var(--accent); color: var(--accent-ink); border: none; width: 30px; height: 30px; border-radius: 8px; font-size: 18px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="event.stopPropagation();">+</button>
          <button class="panel-toggle-btn" title="Expandir/Colapsar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
      </div>
      
      <div class="panel-body-wrapper">
        <div class="panel-body-inner">
          <div style="padding: 12px 18px; border-bottom: 1px solid var(--border); display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
            <input type="text" id="buscar_paquetes" placeholder="Buscar paquete..." style="flex: 1 1 220px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px 12px; font-size: 13.5px;">
          </div>
          
          <div style="overflow-x: auto;">
            <table id="tablaPaquetes" class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead>
                <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Código PT</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Nombre</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Und/Caja</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Precio Venta</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Receta</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
                </tr>
              </thead>
              <tbody>${productos.length === 0 ? '<tr><td colspan="6" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay paquetes registrados.</td></tr>' : filas}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  // Lógica de UI
  const panel = container.querySelector('#panel-paquetes');
  const header = container.querySelector('#header-paquetes');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const inputBuscar = container.querySelector('#buscar_paquetes');
  inputBuscar.oninput = () => {
    const q = inputBuscar.value.toLowerCase();
    container.querySelectorAll('#tablaPaquetes tbody tr').forEach((tr) => {
      tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  };
}

export function abrirModalPaquete(paquete, data, config, sugerido, onSave) {
  const isEdit = !!paquete;
  const prefix = config?.prefijoProducto || 'PT-';
  const codeNum = isEdit ? paquete.codigo_pt.replace(prefix, '') : sugerido;

  const filasSubs = isEdit
    ? data.paqueteSubs
        .filter((ps) => ps.codigo_pt === paquete.codigo_pt)
        .map((ps) => ({ id: ps.subproducto_id, cantidad: ps.cantidad }))
    : [];
  const filasIns = isEdit
    ? data.bom
        .filter((b) => b.codigo_pt === paquete.codigo_pt)
        .map((b) => ({ id: b.insumo_id, cantidad: b.cantidad_por_unidad }))
    : [];

  const opcionesSubs = data.subproductos
    .map((s) => `<option value="${s.id}">${esc(s.nombre)} (${esc(s.codigo)})</option>`)
    .join('');
  const opcionesIns = data.insumos
    .map((i) => `<option value="${i.id}">${esc(i.nombre)} (${esc(i.unidad_consumo)})</option>`)
    .join('');

  abrirModal({
    title: isEdit ? 'Editar Paquete (PT)' : 'Nuevo Paquete (PT)',
    subtitle: 'Composición del paquete: subproductos + insumos directos.',
    icon: icono(isEdit ? 'pencil' : 'plus', 'lg'),
    size: 'lg',
    body: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Código PT</label>
          <div style="display: flex;">
            <span style="background: var(--surface-3); border: 1px solid var(--border); border-right: none; border-radius: 8px 0 0 8px; padding: 10px; font-size: 13.5px; color: var(--text-secondary); font-family: var(--font-mono);">${prefix}</span>
            <input type="text" id="pt-codigo" value="${codeNum}" ${isEdit ? 'disabled' : ''} style="flex: 1; border-radius: 0 8px 8px 0; border: 1px solid var(--border); background: var(--surface-2); color: var(--text-primary); padding: 10px; font-family: var(--font-mono); font-size: 13.5px; opacity: ${isEdit ? '0.6' : '1'};">
          </div>
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Nombre</label>
          <input type="text" id="pt-nombre" value="${isEdit ? esc(paquete.nombre) : ''}" placeholder="Ej: Kit Cirugía General" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Unidades por caja</label>
          <input type="number" id="pt-caja" value="${isEdit ? paquete.unidades_por_caja : 1}" min="1" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Precio de Venta</label>
          <input type="number" id="pt-precio" value="${isEdit ? paquete.precio_venta : ''}" placeholder="0" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
      </div>

      <!-- BOM Subproductos -->
      <div style="padding-top: 16px; border-top: 1px dashed var(--border); margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
          <h4 style="margin: 0; font-size: 13px; color: var(--accent); text-transform: uppercase;">Subproductos (por unidad)</h4>
          <button id="btn-add-sub" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">+ Agregar</button>
        </div>
        <div id="subs-container" style="display: flex; flex-direction: column; gap: 8px;"></div>
      </div>

      <!-- BOM Insumos -->
      <div style="padding-top: 16px; border-top: 1px dashed var(--border);">
        <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
          <h4 style="margin: 0; font-size: 13px; color: var(--accent); text-transform: uppercase;">Insumos Directos (por unidad)</h4>
          <button id="btn-add-ins" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">+ Agregar</button>
        </div>
        <div id="ins-container" style="display: flex; flex-direction: column; gap: 8px;"></div>
      </div>
    `,
    footer: `
      <button id="btn-cancel" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">${isEdit ? 'Guardar cambios' : 'Crear paquete'}</button>
    `,
    onOpen: (overlay) => {
      const contSubs = overlay.querySelector('#subs-container');
      const contIns = overlay.querySelector('#ins-container');

      const renderSubs = () => {
        contSubs.innerHTML = filasSubs
          .map(
            (r, i) => `
          <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 8px; align-items: center;">
            <select data-idx="${i}" class="sub-select" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
              <option value="">— Seleccionar —</option>${opcionesSubs}
            </select>
            <input type="number" data-idx="${i}" class="sub-cant" value="${r.cantidad || ''}" step="0.0001" placeholder="Cant." style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
            <button data-remove-sub="${i}" style="background: var(--danger-bg); border: none; color: var(--danger); padding: 8px; border-radius: 6px; cursor: pointer;">✕</button>
          </div>
        `
          )
          .join('');
        contSubs.querySelectorAll('.sub-select').forEach((el) => {
          el.value = filasSubs[parseInt(el.dataset.idx)].id || '';
          el.onchange = (e) => (filasSubs[parseInt(e.target.dataset.idx)].id = e.target.value);
        });
        contSubs.querySelectorAll('.sub-cant').forEach((el) => {
          el.onchange = (e) =>
            (filasSubs[parseInt(e.target.dataset.idx)].cantidad = parseFloat(e.target.value));
        });
        contSubs.querySelectorAll('[data-remove-sub]').forEach((b) => {
          b.onclick = (e) => {
            filasSubs.splice(parseInt(e.target.dataset.removeSub), 1);
            renderSubs();
          };
        });
      };

      const renderIns = () => {
        contIns.innerHTML = filasIns
          .map(
            (r, i) => `
          <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 8px; align-items: center;">
            <select data-idx="${i}" class="ins-select" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
              <option value="">— Seleccionar —</option>${opcionesIns}
            </select>
            <input type="number" data-idx="${i}" class="ins-cant" value="${r.cantidad || ''}" step="0.0001" placeholder="Cant." style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
            <button data-remove-ins="${i}" style="background: var(--danger-bg); border: none; color: var(--danger); padding: 8px; border-radius: 6px; cursor: pointer;">✕</button>
          </div>
        `
          )
          .join('');
        contIns.querySelectorAll('.ins-select').forEach((el) => {
          el.value = filasIns[parseInt(el.dataset.idx)].id || '';
          el.onchange = (e) => (filasIns[parseInt(e.target.dataset.idx)].id = e.target.value);
        });
        contIns.querySelectorAll('.ins-cant').forEach((el) => {
          el.onchange = (e) =>
            (filasIns[parseInt(e.target.dataset.idx)].cantidad = parseFloat(e.target.value));
        });
        contIns.querySelectorAll('[data-remove-ins]').forEach((b) => {
          b.onclick = (e) => {
            filasIns.splice(parseInt(e.target.dataset.removeIns), 1);
            renderIns();
          };
        });
      };

      overlay.querySelector('#btn-add-sub').onclick = () => {
        filasSubs.push({ id: '', cantidad: '' });
        renderSubs();
      };
      overlay.querySelector('#btn-add-ins').onclick = () => {
        filasIns.push({ id: '', cantidad: '' });
        renderIns();
      };

      renderSubs();
      renderIns();

      overlay.querySelector('#btn-cancel').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save').onclick = async () => {
        const nombre = overlay.querySelector('#pt-nombre').value.trim();
        if (!nombre) return toast('El nombre es obligatorio', 'error');

        const btn = overlay.querySelector('#btn-save');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave({
            codigo_pt: isEdit
              ? paquete.codigo_pt
              : 'PT-' + overlay.querySelector('#pt-codigo').value.trim(),
            es_nuevo: !isEdit,
            nombre,
            unidades_por_caja: parseInt(overlay.querySelector('#pt-caja').value) || 1,
            precio_venta: parseFloat(overlay.querySelector('#pt-precio').value) || null,
            subproductos: filasSubs
              .filter((f) => f.id && f.cantidad > 0)
              .map((f) => ({ subproducto_id: f.id, cantidad: f.cantidad })),
            insumos: filasIns
              .filter((f) => f.id && f.cantidad > 0)
              .map((f) => ({ insumo_id: f.id, cantidad: f.cantidad })),
          });
          cerrarModal();
        } catch (err) {
          toast(err.message, 'error');
          btn.disabled = false;
          btn.textContent = isEdit ? 'Guardar cambios' : 'Crear paquete';
        }
      };
    },
  });
}

export function abrirModalDetallePaquete(paquete, data, onEdit) {
  const subs = data.paqueteSubs.filter((ps) => ps.codigo_pt === paquete.codigo_pt);
  const insumosDirectos = data.bom.filter((b) => b.codigo_pt === paquete.codigo_pt);

  const filasSubs = subs
    .map(
      (s) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 8px;">${esc(s.subproductos?.nombre || '—')}</td>
      <td style="padding: 8px; text-align: right;">${num(s.cantidad, 4)}</td>
      <td style="padding: 8px;">u</td>
    </tr>
  `
    )
    .join('');

  const filasIns = insumosDirectos
    .map(
      (b) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 8px;">${esc(b.insumos?.nombre || '—')}</td>
      <td style="padding: 8px; text-align: right;">${num(b.cantidad_por_unidad, 4)}</td>
      <td style="padding: 8px;">${esc(b.insumos?.unidad_consumo || '')}</td>
    </tr>
  `
    )
    .join('');

  abrirModal({
    title: esc(paquete.nombre),
    subtitle: paquete.codigo_pt,
    icon: icono('package', 'lg'),
    size: 'md',
    body: `
      <div style="margin-bottom: 16px;">
        <div style="font-size: 10.5px; text-transform: uppercase; color: var(--text-muted); font-weight: 600; margin-bottom: 8px;">Identificación</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div><div style="font-size: 11px; color: var(--text-secondary);">Código PT</div><div style="font-weight: 500; font-family: var(--font-mono);">${esc(paquete.codigo_pt)}</div></div>
          <div><div style="font-size: 11px; color: var(--text-secondary);">Unidades por caja</div><div style="font-weight: 500;">${paquete.unidades_por_caja}</div></div>
          <div><div style="font-size: 11px; color: var(--text-secondary);">Existencia</div><div style="font-weight: 500;">${num(paquete.existencia_actual)} u</div></div>
          <div><div style="font-size: 11px; color: var(--text-secondary);">Precio de venta</div><div style="font-weight: 500;">${paquete.precio_venta ? money(paquete.precio_venta) : '—'}</div></div>
        </div>
      </div>

      <div style="margin-bottom: 16px;">
        <div style="font-size: 10.5px; text-transform: uppercase; color: var(--text-muted); font-weight: 600; margin-bottom: 8px;">Composición · Subproductos</div>
        ${
          subs.length === 0
            ? '<div style="font-size:12px; color:var(--text-muted);">Sin subproductos.</div>'
            : `
          <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
            <thead><tr style="border-bottom: 1px solid var(--border); text-align: left;">
              <th style="padding: 8px; color: var(--text-secondary);">Subproducto</th>
              <th style="padding: 8px; color: var(--text-secondary); text-align: right;">Cant.</th>
              <th style="padding: 8px; color: var(--text-secondary);">Unidad</th>
            </tr></thead>
            <tbody>${filasSubs}</tbody>
          </table>
        `
        }
      </div>

      ${
        filasIns
          ? `
      <div>
        <div style="font-size: 10.5px; text-transform: uppercase; color: var(--text-muted); font-weight: 600; margin-bottom: 8px;">Composición · Insumos Directos</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
          <thead><tr style="border-bottom: 1px solid var(--border); text-align: left;">
            <th style="padding: 8px; color: var(--text-secondary);">Insumo</th>
            <th style="padding: 8px; color: var(--text-secondary); text-align: right;">Cant.</th>
            <th style="padding: 8px; color: var(--text-secondary);">Unidad</th>
          </tr></thead>
          <tbody>${filasIns}</tbody>
        </table>
      </div>`
          : ''
      }
    `,
    footer: `
      <button id="btn-cerrar-det" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar</button>
      <button id="btn-editar-det" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
        ${icono('pencil', 'sm')} Editar
      </button>
    `,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar-det').onclick = () => cerrarModal();
      overlay.querySelector('#btn-editar-det').onclick = () => {
        cerrarModal();
        setTimeout(() => onEdit(), 250);
      };
    },
  });
}

// Función auxiliar para el modal de confirmación de merma

export function abrirModalEtiquetasPT(paquete, data, config, lotes, impresiones, onSave) {
  if (!lotes || lotes.length === 0) {
    return toast('Este producto aún no tiene lotes registrados.', 'error');
  }

  const opcionesLotes = lotes
    .map(
      (l) =>
        `<option value="${esc(l.lote_op)}">Lote: ${esc(l.lote_op)} (${l.cantidad_inicial} u)</option>`
    )
    .join('');

  abrirModal({
    title: 'Imprimir etiquetas PT',
    subtitle: `${paquete.codigo_pt} · ${paquete.nombre}`,
    icon: icono('tag', 'lg'),
    size: 'md',
    body: `
      <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 16px;">
        
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Lote de Producción</label>
          <select id="etq-lote" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            ${opcionesLotes}
          </select>
        </div>
        
        <div style="background: var(--surface-3); padding: 12px; border-radius: 8px; border: 1px solid var(--border); font-size: 13px;" id="info-lote"></div>

        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">¿Qué deseas imprimir?</label>
          <select id="etq-tipo" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="ambos">Producto y Caja</option>
            <option value="producto">Solo Etiquetas de Producto</option>
            <option value="caja">Solo Etiquetas de Caja</option>
          </select>
        </div>

        <div id="div-prod">
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Cantidad de etiquetas de Producto</label>
          <input type="number" id="etq-cant" value="0" min="0" max="5000" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-size: 14px;">
        </div>

        <div id="div-cajas" style="display: none;">
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Cantidad de etiquetas de Caja (Calculado: <span id="lbl-cajas-calc" style="color: var(--accent); font-weight: bold;">0</span>)</label>
          <input type="number" id="etq-cant-cajas" value="0" min="0" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-size: 14px;">
        </div>
        
      </div>
      <div id="alerta-merma" style="display: none; background: var(--danger-bg); color: var(--danger); padding: 12px; border-radius: 8px; font-size: 13px; border: 1px solid var(--danger); margin-top: 12px;"></div>
    `,
    footer: `
      <button onclick="cerrarModal()" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-print" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
        ${icono('printer', 'sm')} Imprimir y Registrar
      </button>
    `,
    onOpen: (overlay) => {
      const selLote = overlay.querySelector('#etq-lote');
      const selTipo = overlay.querySelector('#etq-tipo');
      const inpCant = overlay.querySelector('#etq-cant');
      const inpCantCajas = overlay.querySelector('#etq-cant-cajas');
      const lblCajasCalc = overlay.querySelector('#lbl-cajas-calc');
      const infoBox = overlay.querySelector('#info-lote');
      const alertaMerma = overlay.querySelector('#alerta-merma');
      const divProd = overlay.querySelector('#div-prod');
      const divCajas = overlay.querySelector('#div-cajas');

      let touchedProd = false;
      let touchedCajas = false;

      const updateCalculos = () => {
        const loteOp = selLote.value;
        const loteData = lotes.find((l) => l.lote_op === loteOp);
        if (!loteData) return;

        // Forzar números
        const cantInicial = Number(loteData.cantidad_inicial) || 0;
        const uxCaja = Number(paquete.unidades_por_caja) || 1;

        // Cálculos Producto
        const totalImpreso = impresiones
          .filter((i) => i.lote_op === loteOp)
          .reduce((sum, i) => sum + Number(i.cantidad || 0), 0);
        const pendientes = Math.max(0, cantInicial - totalImpreso);

        // Cálculos Caja
        const cajasTeoricas = Math.ceil(cantInicial / uxCaja);
        const cajasImpresas = impresiones
          .filter((i) => i.lote_op === loteOp)
          .reduce((sum, i) => sum + Number(i.cantidad_cajas || 0), 0);
        const cajasPendientes = Math.max(0, cajasTeoricas - cajasImpresas);

        // Actualizar textos
        lblCajasCalc.textContent = cajasTeoricas;
        infoBox.innerHTML = `
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Unidades totales del lote:</span> <b>${cantInicial}</b>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Etiquetas Producto (Impresas / Pendientes):</span> <b><span style="color:var(--warning);">${totalImpreso}</span> / <span style="color:var(--success);">${pendientes}</span></b>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Etiquetas Caja (Impresas / Pendientes):</span> <b><span style="color:var(--warning);">${cajasImpresas}</span> / <span style="color:var(--success);">${cajasPendientes}</span></b>
          </div>
        `;

        // Autocompletar
        if (!touchedProd) inpCant.value = pendientes;
        if (!touchedCajas) inpCantCajas.value = cajasPendientes;

        // Alertas de Merma
        const cant = parseInt(inpCant.value) || 0;
        const cantCajas = parseInt(inpCantCajas.value) || 0;
        const msgs = [];
        if (cant > pendientes)
          msgs.push(`${cant - pendientes} etiquetas de producto de más (merma).`);
        if (cantCajas > cajasPendientes)
          msgs.push(`${cantCajas - cajasPendientes} etiquetas de caja de más (merma).`);

        if (msgs.length > 0) {
          alertaMerma.style.display = 'block';
          alertaMerma.innerHTML = `<b>Atención:</b> Estás imprimiendo ${msgs.join(' y ')}`;
        } else {
          alertaMerma.style.display = 'none';
        }
      };

      // Control de UI
      selTipo.onchange = () => {
        const tipo = selTipo.value;

        divProd.style.display = tipo === 'ambos' || tipo === 'producto' ? 'block' : 'none';
        divCajas.style.display = tipo === 'ambos' || tipo === 'caja' ? 'block' : 'none';

        if (tipo === 'producto') {
          inpCantCajas.value = 0;
          touchedCajas = false;
        } else if (tipo === 'caja') {
          inpCant.value = 0;
          touchedProd = false;
        }

        updateCalculos();
      };

      inpCant.oninput = () => {
        touchedProd = true;
        updateCalculos();
      };
      inpCantCajas.oninput = () => {
        touchedCajas = true;
        updateCalculos();
      };
      selLote.onchange = () => {
        touchedProd = false;
        touchedCajas = false;
        updateCalculos();
      };

      // Inicializar
      selTipo.onchange();

      overlay.querySelector('#btn-print').onclick = async () => {
        const tipo = selTipo.value;
        const loteOp = selLote.value;
        const cantProd = tipo === 'caja' ? 0 : parseInt(inpCant.value) || 0;
        const cantCajas = tipo === 'producto' ? 0 : parseInt(inpCantCajas.value) || 0;

        if (cantProd === 0 && cantCajas === 0)
          return toast('Selecciona al menos una cantidad a imprimir.', 'error');

        const loteData = lotes.find((l) => l.lote_op === loteOp);
        const cantInicial = Number(loteData.cantidad_inicial) || 0;
        const uxCaja = Number(paquete.unidades_por_caja) || 1;

        const totalImpreso = impresiones
          .filter((i) => i.lote_op === loteOp)
          .reduce((sum, i) => sum + Number(i.cantidad || 0), 0);
        const pendientes = Math.max(0, cantInicial - totalImpreso);

        const cajasTeoricas = Math.ceil(cantInicial / uxCaja);
        const cajasImpresas = impresiones
          .filter((i) => i.lote_op === loteOp)
          .reduce((sum, i) => sum + Number(i.cantidad_cajas || 0), 0);
        const cajasPendientes = Math.max(0, cajasTeoricas - cajasImpresas);

        const ejecutarImpresion = async (mermaProd) => {
          const btn = overlay.querySelector('#btn-print');
          btn.disabled = true;
          btn.textContent = 'Procesando...';

          try {
            generarEtiquetasPT(paquete, data, config, loteOp, cantProd, cantCajas);
            await onSave(loteOp, cantProd, mermaProd, cantCajas);
            cerrarModal();
          } catch (err) {
            toast(err.message || 'Error al guardar el registro.', 'error');
            btn.disabled = false;
            btn.textContent = 'Imprimir y Registrar';
          }
        };

        const mermaProd = cantProd > pendientes ? cantProd - pendientes : 0;
        const mermaCajas = cantCajas > cajasPendientes ? cantCajas - cajasPendientes : 0;

        if (mermaProd > 0 || mermaCajas > 0) {
          mostrarAlertaExcedentes(mermaProd, mermaCajas, () =>
            ejecutarImpresion(mermaProd, mermaCajas)
          );
        } else {
          ejecutarImpresion(0, 0);
        }
      };
    },
  });
}

function generarEtiquetasPT(paquete, data, config, loteOp, cantProd, cantCajas) {
  const empresa =
    config.etiquetas.empresas.find((e) => e.id === 'proclides') ||
    config.etiquetas.empresas[0] ||
    {};

  const subprods = data.paqueteSubs
    .filter((s) => s.codigo_pt === paquete.codigo_pt)
    .map((s) => s.subproductos?.nombre || 'Subproducto');
  const insumosDir = data.bom
    .filter((b) => b.codigo_pt === paquete.codigo_pt)
    .map((b) => b.insumos?.nombre || 'Insumo');
  const contenidoList = [...subprods, ...insumosDir];

  const hoy = new Date();
  const fabMM = String(hoy.getMonth() + 1).padStart(2, '0');
  const fabYYYY = hoy.getFullYear();
  const fechaVenc = new Date();
  fechaVenc.setMonth(fechaVenc.getMonth() + (paquete.vida_util_meses || 35));
  fechaVenc.setDate(fechaVenc.getDate() - 1);
  const vencMM = String(fechaVenc.getMonth() + 1).padStart(2, '0');
  const vencYYYY = fechaVenc.getFullYear();

  const unidadesPorCaja = paquete.unidades_por_caja || 1;
  const logoUrl = empresa.logo || '';

  // Iconos SVG
  const iconosHTML = `
    <div style="display: flex; gap: 2mm; justify-content: center; margin-bottom: 1mm;">
      <div style="border: 1px solid #000; padding: 1px; width: 6mm; height: 6mm; display: flex; align-items: center; justify-content: center;"><svg viewBox="0 0 24 24" style="width: 100%; height: 100%;" fill="none" stroke="black" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M8 12h8M12 8v8"/></svg></div>
      <div style="border: 1px solid #000; padding: 1px; width: 6mm; height: 6mm; display: flex; align-items: center; justify-content: center;"><svg viewBox="0 0 24 24" style="width: 100%; height: 100%;" fill="none" stroke="black" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg></div>
      <div style="border: 1px solid #000; padding: 1px; width: 6mm; height: 6mm; display: flex; align-items: center; justify-content: center;"><svg viewBox="0 0 24 24" style="width: 100%; height: 100%;" fill="none" stroke="black" stroke-width="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg></div>
    </div>
  `;

  // Configurar páginas según lo seleccionado
  let cssPage = '';
  let htmlToPrint = '';

  const anchoProd = parseInt(empresa.ancho) || 100;
  const altoProd = parseInt(empresa.alto) || 150;
  const anchoCaja = parseInt(empresa.anchoCaja) || 150;
  const altoCaja = parseInt(empresa.altoCaja) || 100;

  if (cantProd > 0 && cantCajas > 0) {
    cssPage = `@page { size: ${anchoProd}mm ${altoProd}mm; margin: 0; }`;
  } else if (cantProd > 0) {
    cssPage = `@page { size: ${anchoProd}mm ${altoProd}mm; margin: 0; }`;
  } else if (cantCajas > 0) {
    cssPage = `@page { size: ${anchoCaja}mm ${altoCaja}mm; margin: 0; }`;
  }

  // Etiquetas de Producto
  if (cantProd > 0) {
    let etiquetasInd = '';
    for (let i = 0; i < cantProd; i++) {
      etiquetasInd += `
        <div style="width: ${anchoProd}mm; height: ${altoProd}mm; border: 1.5px solid #000; padding: 3mm; display: flex; flex-direction: column; box-sizing: border-box; page-break-after: always; background: #fff; color: #000; font-family: Arial, sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2mm;">
            <div style="flex: 1;">
              <div style="font-size: 10pt; font-weight: bold; text-decoration: underline;">${esc(paquete.nombre.toUpperCase())}</div>
              <div style="font-size: 11pt; font-weight: bold; margin-top: 1mm;">${esc(paquete.codigo_pt)}</div>
            </div>
            ${logoUrl ? `<img src="${logoUrl}" style="height: 12mm; max-width: 30mm; object-fit: contain;">` : `<div style="font-size: 10pt; font-weight: bold;">LOGO</div>`}
          </div>
          <div style="display: flex; gap: 2mm; flex: 1;">
            <div style="width: 50%; border: 1px solid #000; padding: 1.5mm; font-size: 7pt; line-height: 1.2;">
              <b>CONTENIDO:</b><br>
              ${contenidoList.map((c) => `• ${esc(c)}`).join('<br>')}
            </div>
            <div style="width: 50%; display: flex; flex-direction: column; justify-content: space-between;">
               <div>
                 ${iconosHTML}
                 <div style="font-size: 6pt; text-align: center; font-weight: bold; margin-bottom: 1mm;">INVIMA:<br>${esc(empresa.invima || 'N/A')}</div>
                 <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; margin-bottom: 1mm;">LOTE: <b>${esc(loteOp)}</b></div>
                 <div style="display: flex; gap: 1mm;">
                   <div style="border: 1px solid #000; padding: 1mm; font-size: 6pt; flex: 1;">FAB: ${fabMM}/${fabYYYY}</div>
                   <div style="border: 1px solid #000; padding: 1mm; font-size: 6pt; flex: 1;">VENC: ${vencMM}/${vencYYYY}</div>
                 </div>
               </div>
            </div>
          </div>
          <div style="font-size: 5.5pt; margin-top: 1.5mm; text-align: center; border-top: 1px solid #000; padding-top: 1mm;">
            <b>${esc(empresa.razon || '')}</b> | ${esc(empresa.dir || '')} | Tel: ${esc(empresa.tel || '')}
          </div>
        </div>
      `;
    }
    htmlToPrint += `<div>${etiquetasInd}</div>`;
  }

  // Etiquetas de Caja
  if (cantCajas > 0) {
    let etiquetasCaja = '';
    for (let i = 0; i < cantCajas; i++) {
      etiquetasCaja += `
        <div style="width: ${anchoCaja}mm; height: ${altoCaja}mm; border: 1.5px solid #000; padding: 3mm; display: flex; flex-direction: column; box-sizing: border-box; page-break-after: always; background: #fff; color: #000; font-family: Arial, sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2mm;">
            <div style="flex: 1;">
              <div style="font-size: 12pt; font-weight: bold; text-decoration: underline;">${esc(paquete.nombre.toUpperCase())}</div>
              <div style="font-size: 13pt; font-weight: bold; margin-top: 1mm;">${esc(paquete.codigo_pt)}</div>
            </div>
            ${logoUrl ? `<img src="${logoUrl}" style="height: 18mm; max-width: 40mm; object-fit: contain;">` : `<div style="font-size: 12pt; font-weight: bold;">LOGO</div>`}
          </div>
          <div style="display: flex; justify-content: space-between; flex: 1;">
            <div style="width: 55%; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                ${iconosHTML}
                <div style="display: flex; gap: 2mm; margin-top: 2mm; margin-bottom: 1mm;">
                  <div style="border: 1px solid #000; padding: 1mm; font-size: 8pt; width: 30mm;">LOTE: <b>${esc(loteOp)}</b></div>
                </div>
                <div style="display: flex; gap: 2mm;">
                  <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; flex: 1;">FAB: ${fabMM}/${fabYYYY}</div>
                  <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; flex: 1;">VENC: ${vencMM}/${vencYYYY}</div>
                </div>
                <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; text-align: center; margin-top: 2mm; width: fit-content;">
                  INVIMA: ${esc(empresa.invima || 'N/A')}
                </div>
              </div>
            </div>
            <div style="width: 40%; display: flex; justify-content: center; align-items: center; border-left: 1px solid #000;">
              <div style="font-size: 18pt; font-weight: bold; text-align: center; line-height: 1.1;">
                CAJA X ${unidadesPorCaja}<br>PAQUETES
              </div>
            </div>
          </div>
          <div style="font-size: 6pt; margin-top: 2mm; text-align: center; border-top: 1px solid #000; padding-top: 1mm;">
            <b>${esc(empresa.razon || '')}</b> | ${esc(empresa.dir || '')} | ${esc(empresa.web || '')}
          </div>
        </div>
      `;
    }
    htmlToPrint += `<div>${etiquetasCaja}</div>`;
  }

  const css = `
    ${cssPage}
    body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .print-container { display: flex; flex-direction: column; align-items: center; }
  `;

  imprimirHTML(`<div class="print-container">${htmlToPrint}</div>`, 'Etiquetas', css);
}

function mostrarAlertaExcedentes(mermaProd, mermaCajas, onConfirm) {
  const id = 'modal-confirm-merma';
  if (document.getElementById(id)) document.getElementById(id).remove();

  const modal = document.createElement('div');
  modal.id = id;
  modal.style =
    'position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 9999;';
  modal.innerHTML = `
    <div style="background: var(--surface-1); padding: 24px; border-radius: 12px; max-width: 400px; border: 1px solid var(--border); box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
      <h3 style="margin-top:0; color: var(--text-primary); font-size: 18px; display: flex; align-items: center; gap: 8px;">
        <span style="color: var(--warning); font-size: 24px;">⚠</span> Advertencia de Excedentes
      </h3>
      <p style="color: var(--text-secondary); font-size: 14px; line-height: 1.5;">
        Se detectaron excedentes que se registrarán como <b>merma</b>:<br><br>
        ${mermaProd > 0 ? `• <b>${mermaProd}</b> etiqueta(s) de producto.<br>` : ''}
        ${mermaCajas > 0 ? `• <b>${mermaCajas}</b> etiqueta(s) de caja.<br>` : ''}
      </p>
      <p style="color: var(--text-primary); font-size: 14px; font-weight: 600;">¿Confirmas que deseas continuar?</p>
      <div style="display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px;">
        <button id="btn-cancel-merma" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
        <button id="btn-accept-merma" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Aceptar y Generar</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#btn-cancel-merma').onclick = () => modal.remove();
  modal.querySelector('#btn-accept-merma').onclick = () => {
    modal.remove();
    onConfirm();
  };
}
