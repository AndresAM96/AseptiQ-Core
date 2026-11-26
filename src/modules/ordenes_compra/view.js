import { esc, num, money } from '../../core/formatters.js';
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

      // Calcular subtotal e IVA
      const subtotal = (oc.ordenes_compra_items || []).reduce(
        (acc, item) => acc + Number(item.cantidad_solicitada) * Number(item.precio_unitario),
        0
      );
      const iva = (oc.ordenes_compra_items || []).reduce((acc, item) => {
        const st = Number(item.cantidad_solicitada) * Number(item.precio_unitario);
        return acc + st * (Number(item.impuesto_porcentaje) / 100);
      }, 0);

      // Calcular impuestos adicionales (retenciones e ICA)
      let totalAdicional = 0;
      (oc.impuestos || []).forEach((imp) => {
        const base = imp.base === 'iva' ? iva : subtotal;
        const valor = base * (Number(imp.porcentaje) / 100);
        totalAdicional += imp.tipo === 'retencion' ? -valor : valor;
      });

      const totalOC = subtotal + iva + totalAdicional;

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; font-family: var(--font-mono); font-weight: 600;">${esc(oc.numero_oc)}</td>
        <td style="padding: 10px 12px;">${esc(oc.sys_proveedores?.razon_social || '—')}</td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${new Date(oc.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: var(--accent);">${money(totalOC)}</td>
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
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Total Neto</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: center;">Estado</th>
                  <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
                </tr>
              </thead>
              <tbody>${ocs.length === 0 ? '<tr><td colspan="6" style="padding: 24px; text-align: center; color: var(--text-muted);">No hay órdenes de compra registradas.</td></tr>' : filas}</tbody>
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

export function abrirModalNuevaOC(proveedores, insumos, sugerido, onSave) {
  const opcionesProvs = proveedores
    .map((p) => `<option value="${p.id}">${esc(p.razon_social)}</option>`)
    .join('');
  const filas = [{ insumo_id: '', cantidad: '', precio_unitario: '', impuesto_porcentaje: 19 }];
  let impuestosOC = []; // Array para guardar las retenciones/impuestos

  abrirModal({
    title: 'Cargar Nueva Orden de Compra',
    subtitle: 'Registra los insumos, precios e impuestos pactados.',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 24px; height: 24px;"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>',
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info)',
    size: 'lg',
    body: `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 24px;">
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">N° Orden de Compra</label>
          <input type="text" id="oc-numero" value="${sugerido}" placeholder="Ej: OC-0001" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px; font-family: var(--font-mono);">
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
        <div style="display: flex; justify-content: space-between; margin-bottom: 12px; align-items: center;">
          <h4 style="margin: 0; font-size: 13px; color: var(--accent); text-transform: uppercase;">Ítems de la OC</h4>
          <div style="display: flex; gap: 8px;">
            <button id="btn-config-impuestos" style="background: var(--surface-2); border: 1px solid var(--accent); color: var(--accent); padding: 4px 10px; border-radius: 4px; font-size: 11px; cursor: pointer; display: flex; align-items: center; gap: 4px;">
              ${icono('gear', 'sm')} Impuestos / Retenciones
            </button>
            <button id="btn-add-item" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">+ Agregar ítem</button>
          </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 3fr 1.2fr 1.2fr 0.8fr auto; gap: 8px; margin-bottom: 4px; padding: 0 8px;">
          <span style="font-size: 11px; color: var(--text-muted); font-weight: 600; padding-left: 4px;">INSUMO</span>
          <span style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-align: right; padding-right: 10px;">CANT. (COMPRA)</span>
          <span style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-align: right; padding-right: 10px;">PRECIO U.</span>
          <span style="font-size: 11px; color: var(--text-muted); font-weight: 600; text-align: right; padding-right: 10px;">IVA (%)</span>
          <span style="width: 28px;"></span>
        </div>
        
        <div id="oc-items-container" style="display: flex; flex-direction: column; gap: 8px;"></div>
        
        <div id="oc-impuestos-resumen" style="margin-top: 12px; font-size: 11.5px; color: var(--text-secondary); display: flex; flex-wrap: wrap; gap: 8px;"></div>

        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; margin-top: 16px; padding-right: 8px; padding-top: 12px; border-top: 1px dashed var(--border);">
          <div style="font-size: 12px; color: var(--text-secondary);">Subtotal: <b id="oc-lbl-subtotal" style="color: var(--text-primary); margin-left: 10px;">$ 0</b></div>
          <div style="font-size: 12px; color: var(--text-secondary);">IVA: <b id="oc-lbl-iva" style="color: var(--text-primary); margin-left: 10px;">$ 0</b></div>
          <div style="font-size: 12px; color: var(--text-secondary);">Otros Impuestos / Retenciones: <b id="oc-lbl-otros" style="color: var(--text-primary); margin-left: 10px;">$ 0</b></div>
          <div style="display: flex; align-items: center; gap: 12px; margin-top: 8px;">
            <span style="font-size: 14px; font-weight: 600; color: var(--text-secondary);">Total Neto a Pagar:</span>
            <span id="oc-total-preview" style="font-size: 22px; font-weight: 700; color: var(--accent);">$ 0</span>
          </div>
        </div>
      </div>
    `,
    footer: `
      <button id="btn-cancel" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Guardar Orden</button>
    `,
    onOpen: (overlay) => {
      const contenedor = overlay.querySelector('#oc-items-container');
      const resumenImpuestos = overlay.querySelector('#oc-impuestos-resumen');

      const opcionesIns = insumos
        .map(
          (i) =>
            `<option value="${i.id}" data-costo="${i.costo_unitario || 0}">${esc(i.nombre)} (${esc(i.unidad_medida)})</option>`
        )
        .join('');

      const calcularTotal = () => {
        let subtotal = 0;
        let iva = 0;

        filas.forEach((f) => {
          const st = (Number(f.cantidad) || 0) * (Number(f.precio_unitario) || 0);
          subtotal += st;
          iva += st * ((Number(f.impuesto_porcentaje) || 0) / 100);
        });

        let otros = 0;
        impuestosOC.forEach((imp) => {
          const base = imp.base === 'iva' ? iva : subtotal;
          const valor = base * (Number(imp.porcentaje) / 100);
          otros += imp.tipo === 'retencion' ? -valor : valor;
        });

        const totalNeto = subtotal + iva + otros;

        overlay.querySelector('#oc-lbl-subtotal').textContent = money(subtotal);
        overlay.querySelector('#oc-lbl-iva').textContent = money(iva);
        overlay.querySelector('#oc-lbl-otros').textContent = money(otros);
        overlay.querySelector('#oc-total-preview').textContent = money(totalNeto);

        // Renderizar chips de impuestos seleccionados
        if (impuestosOC.length === 0) {
          resumenImpuestos.innerHTML =
            '<span style="font-style: italic;">No se han configurado impuestos adicionales.</span>';
        } else {
          resumenImpuestos.innerHTML = impuestosOC
            .map(
              (imp) => `
            <span style="background: var(--${imp.tipo === 'retencion' ? 'warning' : 'info'}-bg); color: var(--${imp.tipo === 'retencion' ? 'warning' : 'info'}); padding: 2px 6px; border-radius: 4px; font-weight: 600; font-size: 10.5px;">
              ${esc(imp.nombre)}: ${imp.porcentaje}% (${imp.tipo === 'retencion' ? 'Resta' : 'Suma'})
            </span>
          `
            )
            .join('');
        }
      };

      const renderItems = () => {
        contenedor.innerHTML = filas
          .map((r, i) => {
            const insumo = insumos.find((ins) => ins.id === r.insumo_id);
            const uCompra = insumo
              ? insumo.conversiones && insumo.conversiones.length > 0
                ? insumo.conversiones[0].unidad
                : insumo.unidad_medida
              : 'u';

            return `
          <div style="display: grid; grid-template-columns: 3fr 1.2fr 1.2fr 0.8fr auto; gap: 8px; align-items: center; padding: 0 8px;">
            <select data-idx="${i}" class="oc-ins" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px 10px; width: 100%;">
              <option value="">— Seleccionar insumo —</option>${opcionesIns}
            </select>
            <input type="number" data-idx="${i}" class="oc-cant" value="${r.cantidad || ''}" step="0.0001" placeholder="0" title="Cantidad en unidad de compra (${esc(uCompra)})" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px; text-align: right; width: 100%; box-sizing: border-box; font-family: var(--font-mono);">
            <input type="number" data-idx="${i}" class="oc-precio" value="${r.precio_unitario || ''}" step="0.01" placeholder="0" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px; text-align: right; width: 100%; box-sizing: border-box; font-family: var(--font-mono);">
            <input type="number" data-idx="${i}" class="oc-impuesto" value="${r.impuesto_porcentaje !== undefined ? r.impuesto_porcentaje : 19}" step="0.01" placeholder="19" style="border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary); padding: 8px; text-align: right; width: 100%; box-sizing: border-box; font-family: var(--font-mono);">
            <button data-remove="${i}" style="background: var(--danger-bg); border: none; color: var(--danger); padding: 8px; border-radius: 6px; cursor: pointer;">✕</button>
          </div>
        `;
          })
          .join('');

        contenedor.querySelectorAll('.oc-ins').forEach((el) => {
          el.value = filas[parseInt(el.dataset.idx)].insumo_id || '';
          el.onchange = (e) => {
            const idx = parseInt(e.target.dataset.idx);
            filas[idx].insumo_id = e.target.value;
            const selectedOpt = e.target.options[e.target.selectedIndex];

            // Autocompletar costo si está vacío
            if (selectedOpt && !filas[idx].precio_unitario) {
              const costo = selectedOpt.getAttribute('data-costo');
              filas[idx].precio_unitario = parseFloat(costo) || 0;
            }

            // Re-renderizar la fila para actualizar el placeholder de la unidad
            renderItems();
            // Mantener el foco en el input de cantidad después de re-renderizar
            setTimeout(() => {
              const cantInput = contenedor.querySelectorAll('.oc-cant')[idx];
              if (cantInput) cantInput.focus();
            }, 10);

            calcularTotal();
          };
        });

        contenedor.querySelectorAll('.oc-cant').forEach((el) => {
          el.onchange = (e) => {
            filas[parseInt(e.target.dataset.idx)].cantidad = parseFloat(e.target.value);
            calcularTotal();
          };
        });
        contenedor.querySelectorAll('.oc-precio').forEach((el) => {
          el.onchange = (e) => {
            filas[parseInt(e.target.dataset.idx)].precio_unitario = parseFloat(e.target.value);
            calcularTotal();
          };
        });
        contenedor.querySelectorAll('.oc-impuesto').forEach((el) => {
          el.onchange = (e) => {
            filas[parseInt(e.target.dataset.idx)].impuesto_porcentaje = parseFloat(e.target.value);
            calcularTotal();
          };
        });
        contenedor.querySelectorAll('[data-remove]').forEach((b) => {
          b.onclick = (e) => {
            filas.splice(parseInt(e.target.dataset.remove), 1);
            renderItems();
            calcularTotal();
          };
        });
      };

      overlay.querySelector('#btn-add-item').onclick = () => {
        filas.push({ insumo_id: '', cantidad: '', precio_unitario: '', impuesto_porcentaje: 19 });
        renderItems();
      };

      // BOTÓN PARA ABRIR MODAL DE IMPUESTOS
      overlay.querySelector('#btn-config-impuestos').onclick = () => {
        abrirModalImpuestosOC(impuestosOC, (nuevosImpuestos) => {
          impuestosOC = nuevosImpuestos;
          calcularTotal();
        });
      };

      renderItems();
      calcularTotal();

      overlay.querySelector('#btn-cancel').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save').onclick = async () => {
        const numero_oc = overlay.querySelector('#oc-numero').value.trim();
        const proveedor_id = overlay.querySelector('#oc-prov').value;
        const fecha = overlay.querySelector('#oc-fecha').value;
        const items = filas.filter((f) => f.insumo_id && f.cantidad > 0 && f.precio_unitario >= 0);

        if (!numero_oc || !proveedor_id || items.length === 0) {
          return toast(
            'Número OC, Proveedor y al menos un ítem completo son obligatorios.',
            'error'
          );
        }

        const btn = overlay.querySelector('#btn-save');
        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
          await onSave({ numero_oc, proveedor_id, fecha, items, impuestos: impuestosOC });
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

// --- MODAL APILADO PARA CONFIGURAR IMPUESTOS ---
function abrirModalImpuestosOC(impuestosActuales, onSave) {
  const lista = impuestosActuales.length > 0 ? JSON.parse(JSON.stringify(impuestosActuales)) : [];

  // Impuestos predefinidos comunes en Colombia
  const sugeridos = [
    { nombre: 'ReteFuente', porcentaje: 2.5, base: 'subtotal', tipo: 'retencion' },
    { nombre: 'ReteICA', porcentaje: 0.414, base: 'subtotal', tipo: 'retencion' },
    { nombre: 'ReteIVA', porcentaje: 15, base: 'iva', tipo: 'retencion' },
    { nombre: 'ICA', porcentaje: 0.7, base: 'subtotal', tipo: 'impuesto' },
  ];

  abrirModal({
    title: 'Configurar Impuestos y Retenciones',
    subtitle: 'Selecciona los impuestos que aplican para este proveedor.',
    icon: icono('gear', 'lg'),
    iconBg: 'var(--surface-3)',
    iconColor: 'var(--text-primary)',
    size: 'md',
    body: `
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px;">
        ${sugeridos
          .map((s) => {
            const activo = lista.some((l) => l.nombre === s.nombre);
            const item = lista.find((l) => l.nombre === s.nombre) || s;
            return `
            <div style="display: grid; grid-template-columns: 30px 2fr 1fr 1.5fr; gap: 12px; align-items: center; padding: 8px; background: var(--surface-2); border-radius: 8px; border: 1px solid var(--border);">
              <input type="checkbox" class="chk-imp" data-nombre="${s.nombre}" data-base="${s.base}" data-tipo="${s.tipo}" ${activo ? 'checked' : ''}>
              <div style="font-weight: 600; font-size: 13px;">${s.nombre}</div>
              <div style="display: flex; align-items: center; gap: 4px;">
                <input type="number" class="inp-imp" data-nombre="${s.nombre}" data-base="${s.base}" data-tipo="${s.tipo}" value="${item.porcentaje}" step="0.001" ${activo ? '' : 'disabled'} style="width: 70px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface-1); color: var(--text-primary); padding: 6px; text-align: right;">
                <span style="font-size: 12px; color: var(--text-muted);">%</span>
              </div>
              <div style="font-size: 11px; color: var(--text-muted); text-transform: capitalize;">
                ${s.tipo === 'retencion' ? 'Retención (Resta)' : 'Impuesto (Suma)'} sobre ${s.base === 'iva' ? 'IVA' : 'Subtotal'}
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `,
    footer: `
      <button id="btn-cancel-imp" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cancelar</button>
      <button id="btn-save-imp" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Aplicar Impuestos</button>
    `,
    onOpen: (overlay) => {
      // Habilitar/deshabilitar inputs
      overlay.querySelectorAll('.chk-imp').forEach((chk) => {
        chk.onchange = (e) => {
          const inp = overlay.querySelector(`.inp-imp[data-nombre="${e.target.dataset.nombre}"]`);
          if (inp) inp.disabled = !e.target.checked;
        };
      });

      overlay.querySelector('#btn-cancel-imp').onclick = () => cerrarModal();

      overlay.querySelector('#btn-save-imp').onclick = () => {
        const nuevos = [];
        overlay.querySelectorAll('.chk-imp:checked').forEach((chk) => {
          const nombre = chk.dataset.nombre;
          const base = chk.dataset.base;
          const tipo = chk.dataset.tipo;
          const inp = overlay.querySelector(`.inp-imp[data-nombre="${nombre}"]`);
          nuevos.push({ nombre, porcentaje: parseFloat(inp.value) || 0, base, tipo });
        });
        onSave(nuevos);
        cerrarModal();
      };
    },
  });
}

export async function abrirModalDetalleOC(oc, onGetItems) {
  const items = await onGetItems(oc.id);

  let subtotal = 0;
  let iva = 0;

  const filas = items
    .map((i) => {
      const st = Number(i.cantidad_solicitada) * Number(i.precio_unitario);
      const imp = st * (Number(i.impuesto_porcentaje) / 100);
      subtotal += st;
      iva += imp;

      const totalItem = st + imp;
      const pendiente = i.cantidad_solicitada - i.cantidad_recibida;

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; font-weight: 500;">${esc(i.insumos?.nombre || '—')}</td>
        <td style="padding: 10px 12px; text-align: right;">${num(i.cantidad_solicitada)} ${esc(i.insumos?.unidad_medida || '')}</td>
        <td style="padding: 10px 12px; text-align: right;">${money(i.precio_unitario)}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--text-secondary);">${num(i.impuesto_porcentaje, 1)}%</td>
        <td style="padding: 10px 12px; text-align: right; font-weight: 600;">${money(totalItem)}</td>
        <td style="padding: 10px 12px; text-align: right; color: var(--success);">${num(i.cantidad_recibida)}</td>
        <td style="padding: 10px 12px; text-align: right; color: ${pendiente > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">${num(pendiente)}</td>
      </tr>
    `;
    })
    .join('');

  // Calcular Otros Impuestos de la cabecera
  let totalOtros = 0;
  const listaImpuestos = (oc.impuestos || [])
    .map((imp) => {
      const base = imp.base === 'iva' ? iva : subtotal;
      const valor = base * (Number(imp.porcentaje) / 100);
      totalOtros += imp.tipo === 'retencion' ? -valor : valor;
      return `<div style="font-size: 12px; color: var(--text-secondary); display: flex; justify-content: space-between; width: 250px;">
      <span>${esc(imp.nombre)} (${imp.porcentaje}%):</span>
      <b style="color: ${imp.tipo === 'retencion' ? 'var(--danger)' : 'var(--text-primary)'};">${imp.tipo === 'retencion' ? '-' : ''}${money(valor)}</b>
    </div>`;
    })
    .join('');

  const totalNeto = subtotal + iva + totalOtros;

  abrirModal({
    title: `Detalle OC: ${oc.numero_oc}`,
    subtitle: `Proveedor: ${oc.sys_proveedores?.razon_social || '—'}`,
    icon: icono('clipboard', 'lg'),
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info)',
    size: 'lg',
    body: `
      <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 16px; display: flex; justify-content: space-between;">
        <div><span style="color: var(--text-secondary); font-size: 12px;">Estado:</span> <b class="badge ${oc.estado === 'Cerrada' ? 'success' : oc.estado === 'Recibida Parcial' ? 'info' : 'warning'}">${oc.estado}</b></div>
        <div><span style="color: var(--text-secondary); font-size: 12px;">Fecha:</span> <b>${new Date(oc.fecha + 'T12:00:00').toLocaleDateString('es-CO')}</b></div>
      </div>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cant.</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Precio U.</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">IVA</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Total</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Recibido</th>
              <th style="padding: 10px 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Pendiente</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      
      <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px; margin-top: 16px; padding-top: 16px; border-top: 1px dashed var(--border);">
        <div style="display: flex; justify-content: space-between; width: 250px; font-size: 13px; color: var(--text-secondary);"><span>Subtotal:</span> <b style="color: var(--text-primary);">${money(subtotal)}</b></div>
        <div style="display: flex; justify-content: space-between; width: 250px; font-size: 13px; color: var(--text-secondary);"><span>IVA:</span> <b style="color: var(--text-primary);">${money(iva)}</b></div>
        ${listaImpuestos}
        <div style="display: flex; align-items: center; justify-content: space-between; width: 320px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border);">
          <span style="font-size: 14px; font-weight: 600; color: var(--text-secondary);">Total Neto:</span>
          <span style="font-size: 22px; font-weight: 700; color: var(--accent);">${money(totalNeto)}</span>
        </div>
      </div>
    `,
    footer: `<button id="btn-cerrar" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar</button>`,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar').onclick = () => cerrarModal();
    },
  });
}