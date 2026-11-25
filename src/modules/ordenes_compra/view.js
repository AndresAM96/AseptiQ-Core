import { esc, num } from '../../core/formatters.js';
import { toast } from '../../shared/ui/toast.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';

export function renderOrdenesCompra(container, data, handlers) {
  const { ocs } = data;

  const filas = ocs
    .map((oc) => {
      let badgeColor = 'neutral';
      if (oc.estado === 'Pendiente') badgeColor = 'warning';
      else if (oc.estado === 'Recibida Parcial') badgeColor = 'info';
      else if (oc.estado === 'Cerrada') badgeColor = 'success';

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; font-family: var(--font-mono); font-weight: 600;">${esc(oc.numero_oc)}</td>
        <td style="padding: 10px 12px;">${esc(oc.sys_proveedores?.razon_social || '—')}</td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${new Date(oc.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</td>
        <td style="padding: 10px 12px; text-align: center;"><span class="badge ${badgeColor}">${oc.estado}</span></td>
        <td style="padding: 10px 12px; text-align: right; white-space: nowrap;">
          <button data-detail="${oc.id}" title="Ver detalle" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; margin-right: 4px;">
            ${icono('eye', 'sm')}
          </button>
          <button data-del="${oc.id}" data-nombre="${esc(oc.numero_oc)}" title="Eliminar OC" style="background: transparent; border: 1px solid var(--border); color: var(--danger); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">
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
        <h2 style="font-size: 20px; margin: 0 0 4px;">Órdenes de Compra</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Carga las OCs y haz seguimiento a las entregas parciales.</p>
      </div>
    </div>

    <div class="panel-collapsible" id="panel-ocs" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" id="header-ocs" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Listado de OCs</h3>
          <span class="badge" style="font-size: 11px; background: var(--info); color: #fff; padding: 3px 8px; border-radius: 4px; font-weight: 600;">${ocs.length} órdenes</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <button id="btn-nueva-oc" class="btn-add" title="Crear nueva OC" style="background: var(--accent); color: var(--accent-ink); border: none; width: 30px; height: 30px; border-radius: 8px; font-size: 18px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="event.stopPropagation();">+</button>
          <button class="panel-toggle-btn" title="Expandir/Colapsar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
      </div>
      
      <div class="panel-body-wrapper">
        <div class="panel-body-inner">
          <div style="padding: 12px 18px; border-bottom: 1px solid var(--border); display: flex; gap: 12px; flex-wrap: wrap; align-items: center;">
            <input type="text" id="buscar_ocs" placeholder="Buscar por N° OC o proveedor..." style="flex: 1 1 220px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px 12px; font-size: 13.5px;">
          </div>
          
          <div style="overflow-x: auto;">
            <table id="tablaOCs" class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead>
                <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">N° OC</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Proveedor</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Fecha</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Estado</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
                </tr>
              </thead>
              <tbody>${ocs.length === 0 ? '<tr><td colspan="5" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay órdenes de compra registradas.</td></tr>' : filas}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

  // UI Binds
  const panel = container.querySelector('#panel-ocs');
  const header = container.querySelector('#header-ocs');
  header.onclick = (e) => {
    if (e.target.closest('button') && !e.target.closest('.panel-toggle-btn')) return;
    panel.classList.toggle('collapsed');
  };

  const inputBuscar = container.querySelector('#buscar_ocs');
  inputBuscar.oninput = () => {
    const q = inputBuscar.value.toLowerCase();
    container.querySelectorAll('#tablaOCs tbody tr').forEach((tr) => {
      tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  };

  container.querySelector('#btn-nueva-oc').onclick = () =>
    handlers.onNuevo(data.proveedores, data.insumos);

  container.querySelectorAll('[data-detail]').forEach((btn) => {
    btn.onclick = () =>
      handlers.onVerDetalle(
        btn.dataset.detail,
        ocs.find((o) => o.id === btn.dataset.detail)
      );
  });

  container.querySelectorAll('[data-del]').forEach((btn) => {
    btn.onclick = () => handlers.onEliminar(btn.dataset.del, btn.dataset.nombre);
  });
}

export function abrirModalNuevaOC(proveedores, insumos, onSave) {
  const opcionesProvs = proveedores
    .map((p) => `<option value="${p.id}">${esc(p.razon_social)}</option>`)
    .join('');
  const opcionesIns = insumos
    .map((i) => `<option value="${i.id}">${esc(i.nombre)} (${esc(i.unidad_medida)})</option>`)
    .join('');

  const filas = [{ insumo_id: '', cantidad: '' }];

  abrirModal({
    title: 'Cargar Nueva Orden de Compra',
    icon: icono('clipboard', 'lg'),
    size: 'md',
    body: `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">N° Orden de Compra</label>
          <input type="text" id="oc-numero" placeholder="Ej: OC-2026-014" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-family: var(--font-mono);">
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Proveedor</label>
          <select id="oc-prov" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
            <option value="">— Seleccionar —</option>${opcionesProvs}
          </select>
        </div>
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Fecha Emisión</label>
          <input type="date" id="oc-fecha" value="${new Date().toISOString().slice(0, 10)}" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        </div>
      </div>

      <div style="padding-top: 16px; border-top: 1px dashed var(--border);">
        <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
          <h4 style="margin: 0; font-size: 13px; color: var(--accent); text-transform: uppercase;">Ítems de la OC</h4>
          <button id="btn-add-item" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">+ Agregar ítem</button>
        </div>
        <div id="oc-items-container" style="display: flex; flex-direction: column; gap: 8px;"></div>
      </div>
    `,
    footer: `
      <button id="btn-cancel" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Guardar Orden</button>
    `,
    onOpen: (overlay) => {
      const contenedor = overlay.querySelector('#oc-items-container');

      const renderItems = () => {
        contenedor.innerHTML = filas
          .map(
            (r, i) => `
          <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 8px; align-items: center;">
            <select data-idx="${i}" class="oc-ins" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
              <option value="">— Seleccionar insumo —</option>${opcionesIns}
            </select>
            <input type="number" data-idx="${i}" class="oc-cant" value="${r.cantidad || ''}" step="0.0001" placeholder="Cantidad" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px;">
            <button data-remove="${i}" style="background: var(--danger-bg); border: none; color: var(--danger); padding: 8px; border-radius: 6px; cursor: pointer;">✕</button>
          </div>
        `
          )
          .join('');

        contenedor.querySelectorAll('.oc-ins').forEach((el) => {
          el.value = filas[parseInt(el.dataset.idx)].insumo_id || '';
          el.onchange = (e) => (filas[parseInt(e.target.dataset.idx)].insumo_id = e.target.value);
        });
        contenedor.querySelectorAll('.oc-cant').forEach((el) => {
          el.onchange = (e) =>
            (filas[parseInt(e.target.dataset.idx)].cantidad = parseFloat(e.target.value));
        });
        contenedor.querySelectorAll('[data-remove]').forEach((b) => {
          b.onclick = (e) => {
            filas.splice(parseInt(e.target.dataset.remove), 1);
            renderItems();
          };
        });
      };

      overlay.querySelector('#btn-add-item').onclick = () => {
        filas.push({ insumo_id: '', cantidad: '' });
        renderItems();
      };
      renderItems();

      overlay.querySelector('#btn-cancel').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save').onclick = async () => {
        const numero_oc = overlay.querySelector('#oc-numero').value.trim();
        const proveedor_id = overlay.querySelector('#oc-prov').value;
        const fecha = overlay.querySelector('#oc-fecha').value;
        const items = filas.filter((f) => f.insumo_id && f.cantidad > 0);

        if (!numero_oc || !proveedor_id || items.length === 0) {
          return toast('Número OC, Proveedor y al menos un ítem son obligatorios.', 'error');
        }

        const btn = overlay.querySelector('#btn-save');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave({ numero_oc, proveedor_id, fecha, items });
          cerrarModal();
        } catch (err) {
          toast(err.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Guardar Orden';
        }
      };
    },
  });
}

export async function abrirModalDetalleOC(oc, onGetItems) {
  const items = await onGetItems(oc.id);

  const filas = items
    .map((i) => {
      const pendiente = i.cantidad_solicitada - i.cantidad_recibida;
      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; font-weight: 500;">${esc(i.insumos?.nombre || '—')}</td>
        <td style="padding: 10px 12px; text-align: right;">${num(i.cantidad_solicitada)} ${esc(i.insumos?.unidad_medida || '')}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--success);">${num(i.cantidad_recibida)}</td>
        <td style="padding: 10px 12px; text-align: right; color: ${pendiente > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">${num(pendiente)}</td>
      </tr>
    `;
    })
    .join('');

  abrirModal({
    title: `Detalle OC: ${oc.numero_oc}`,
    subtitle: `Proveedor: ${oc.sys_proveedores?.razon_social || '—'}`,
    icon: icono('clipboard', 'lg'),
    size: 'md',
    body: `
      <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 16px; display: flex; justify-content: space-between;">
        <div><span style="color: var(--text-secondary); font-size: 12px;">Estado:</span> <b class="badge ${oc.estado === 'Cerrada' ? 'success' : 'warning'}">${oc.estado}</b></div>
        <div><span style="color: var(--text-secondary); font-size: 12px;">Fecha:</span> <b>${new Date(oc.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</b></div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Solicitado</th>
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Recibido</th>
            <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Pendiente</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    `,
    footer: `<button id="btn-cerrar" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar</button>`,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar').onclick = () => cerrarModal();
    },
  });
}