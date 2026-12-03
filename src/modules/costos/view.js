import { esc, num, money } from '../../core/formatters.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';
import Chart from 'chart.js/auto';

export function renderCostosOP(container, ordenes, data, onVerDetalle) {
  if (ordenes.length === 0) {
    container.innerHTML = `
      <h2 style="font-size: 20px; margin: 0 0 4px;">Costos de Producción</h2>
      <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 24px;">Compara el costo teórico (receta) vs el costo real (consumos).</p>
      <div style="background: var(--surface-1); border: 1px solid var(--border); padding: 40px; border-radius: 12px; text-align: center; color: var(--text-muted);">
        No hay OPs terminadas para analizar.
      </div>`;
    return;
  }

  const filas = ordenes
    .map((op) => {
      const prod = op.productos_terminados?.nombre || op.codigo_pt;
      const fecha = op.fecha_completado
        ? new Date(op.fecha_completado).toLocaleDateString('es-CO')
        : '—';

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 10px 12px; font-family: var(--font-mono); font-weight: 600;">${esc(op.numero_op || '—')}</td>
        <td style="padding: 10px 12px;">${esc(prod)}</td>
        <td style="padding: 10px 12px; text-align: right;">${num(op.cantidad_proyectada)}</td>
        <td style="padding: 10px 12px; color: var(--text-secondary); font-size: 12px;">${fecha}</td>
        <td style="padding: 10px 12px; text-align: right;">
          <button data-ver="${op.id}" class="secondary small" title="Comparar costos" style="background: var(--surface-3); border: 1px solid var(--border); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">Comparar</button>
        </td>
      </tr>
    `;
    })
    .join('');

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Costos de Producción</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Compara el costo teórico (receta) vs el costo real (consumos).</p>
      </div>
    </div>

    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border);">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Órdenes terminadas · ${ordenes.length}</h3>
      </div>
      
      <div style="padding: 12px 18px; border-bottom: 1px solid var(--border); display: flex; gap: 8px;">
        <input type="text" id="buscar_costos" placeholder="Buscar por N° OP, lote o producto..." style="flex: 1; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px 12px; font-size: 13.5px;">
      </div>
      
      <div style="overflow-x: auto;">
        <table id="tablaCostos" class="responsive-table" style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">N° OP</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Producto</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Unidades</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500;">Fecha Fin</th>
              <th style="padding: 12px; color: var(--text-secondary); font-weight: 500; text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-ver]').forEach((btn) => {
    btn.onclick = () => onVerDetalle(btn.dataset.ver);
  });

  // Buscador
  const inputBuscar = container.querySelector('#buscar_costos');
  if (inputBuscar) {
    inputBuscar.oninput = () => {
      const q = inputBuscar.value.toLowerCase().trim();
      container.querySelectorAll('#tablaCostos tbody tr').forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    };
  }
}

export async function abrirModalComparativo(op, data, onGetConsumos) {
  const consumos = await onGetConsumos(op.id);
  const { totalTeorico, detalle: detTeorico } = calcularCostoTeorico(op, data);
  const { totalReal, detalle: detReal } = calcularCostoReal(consumos);

  // Combinar detalles
  const detalle = [];
  const mapa = {};

  detTeorico.forEach((d) => {
    mapa[d.insumo_id] = { ...d, cantReal: 0, costoReal: 0 };
  });
  detReal.forEach((d) => {
    if (mapa[d.insumo_id]) {
      mapa[d.insumo_id].cantReal = d.cantReal;
      mapa[d.insumo_id].costoReal = d.costoReal;
    } else {
      mapa[d.insumo_id] = {
        insumo_id: d.insumo_id,
        nombre: d.nombre,
        codigo: d.codigo,
        unidad: d.unidad,
        cantTeo: 0,
        costoTeo: 0,
        cantReal: d.cantReal,
        costoReal: d.costoReal,
      };
    }
  });

  Object.values(mapa).forEach((d) => detalle.push(d));
  detalle.sort((a, b) => Math.abs(b.costoReal - b.costoTeo) - Math.abs(a.costoReal - a.costoTeo));

  const diferencia = totalReal - totalTeorico;
  const pct = totalTeorico > 0 ? (diferencia / totalTeorico) * 100 : 0;
  const cuTeo = op.cantidad_proyectada > 0 ? totalTeorico / op.cantidad_proyectada : 0;
  const cuReal = op.cantidad_proyectada > 0 ? totalReal / op.cantidad_proyectada : 0;

  const filas = detalle
    .map((d) => {
      const difCant = d.cantReal - d.cantTeo;
      const difCosto = d.costoReal - d.costoTeo;
      const pctCosto = d.costoTeo > 0 ? (difCosto / d.costoTeo) * 100 : null;

      const colorCant =
        difCant > 0.001
          ? 'var(--danger)'
          : difCant < -0.001
            ? 'var(--success)'
            : 'var(--text-muted)';
      const colorCosto =
        difCosto > 0.001
          ? 'var(--danger)'
          : difCosto < -0.001
            ? 'var(--success)'
            : 'var(--text-muted)';

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 8px 10px;">${esc(d.nombre)} <span class="mono" style="color:var(--text-muted); font-size:10.5px;">${esc(d.codigo)}</span></td>
        <td style="padding: 8px 10px; text-align: right;">${num(d.cantTeo, 4)} ${esc(d.unidad)}</td>
        <td style="padding: 8px 10px; text-align: right;">${num(d.cantReal, 4)} ${esc(d.unidad)}</td>
        <td style="padding: 8px 10px; text-align: right; color: ${colorCant}; font-weight: 600;">${difCant >= 0.001 ? '+' : ''}${num(difCant, 4)}</td>
        <td style="padding: 8px 10px; text-align: right;">${money(d.costoTeo)}</td>
        <td style="padding: 8px 10px; text-align: right;">${money(d.costoReal)}</td>
        <td style="padding: 8px 10px; text-align: right; color: ${colorCosto}; font-weight: 600;">${difCosto >= 0.01 ? '+' : ''}${money(difCosto)}</td>
        <td style="padding: 8px 10px; text-align: right; color: ${colorCosto};">${pctCosto === null ? '—' : (pctCosto >= 0 ? '+' : '') + num(pctCosto, 1) + '%'}</td>
      </tr>
    `;
    })
    .join('');

  abrirModal({
    title: `Comparativo · ${op.numero_op || ''}${op.lote ? ' · Lote ' + op.lote : ''}`,
    subtitle: `${op.productos_terminados?.nombre || op.codigo_pt} · ${num(op.cantidad_proyectada)} u`,
    icon: icono('dollar', 'lg'),
    iconBg: 'var(--info-bg)',
    iconColor: 'var(--info)',
    size: 'wide',
    body: `
      <div class="grid-cols-4" style="gap: 12px; margin-bottom: 20px;">
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 11px; color: var(--text-secondary);">Costo Teórico</div>
          <div style="font-size: 18px; font-weight: 700;">${money(totalTeorico)}</div>
        </div>
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 11px; color: var(--text-secondary);">Costo Real</div>
          <div style="font-size: 18px; font-weight: 700;">${money(totalReal)}</div>
        </div>
        <div style="background: var(--surface-2); padding: 12px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 11px; color: var(--text-secondary);">Costo Unitario Teo / Real</div>
          <div style="font-size: 16px; font-weight: 700;">${money(cuTeo)} / ${money(cuReal)}</div>
        </div>
        <div style="background: ${diferencia > 0 ? 'var(--danger-bg)' : 'var(--success-bg)'}; padding: 12px; border-radius: 8px; border: 1px solid ${diferencia > 0 ? 'var(--danger)' : 'var(--success)'};">
          <div style="font-size: 11px; color: ${diferencia > 0 ? 'var(--danger)' : 'var(--success)'};">Variación</div>
          <div style="font-size: 18px; font-weight: 700; color: ${diferencia > 0 ? 'var(--danger)' : 'var(--success)'};">${diferencia >= 0 ? '+' : ''}${money(diferencia)}</div>
          <div style="font-size: 11px; color: ${diferencia > 0 ? 'var(--danger)' : 'var(--success)'};">${pct >= 0 ? '+' : ''}${num(pct, 1)}%</div>
        </div>
      </div>

      <div style="margin-bottom: 20px; height: 280px; position: relative;">
        <canvas id="ch-comparativo"></canvas>
      </div>

      <div style="overflow-x: auto; max-height: 400px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead style="position: sticky; top: 0; background: var(--surface-2);">
            <tr style="border-bottom: 1px solid var(--border); text-align: left;">
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500;">Insumo</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cant. Teo.</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Cant. Real</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Δ Cant.</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Costo Teo.</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Costo Real</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">Δ Costo</th>
              <th style="padding: 10px; color: var(--text-secondary); font-weight: 500; text-align: right;">%</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    `,
    footer: `<button id="btn-cerrar-comp" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer;">Cerrar</button>`,
    onOpen: (overlay) => {
      overlay.querySelector('#btn-cerrar-comp').onclick = () => cerrarModal();

      // Gráfico comparativo
      setTimeout(() => {
        const ctx = overlay.querySelector('#ch-comparativo').getContext('2d');
        const top8 = detalle.slice(0, 8);

        new Chart(ctx, {
          type: 'bar',
          data: {
            labels: top8.map((d) =>
              d.nombre.length > 25 ? d.nombre.slice(0, 22) + '…' : d.nombre
            ),
            datasets: [
              {
                label: 'Teórico',
                data: top8.map((d) => d.costoTeo),
                backgroundColor: '#6ab7ff',
                borderRadius: 4,
              },
              {
                label: 'Real',
                data: top8.map((d) => d.costoReal),
                backgroundColor: '#ffb020',
                borderRadius: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
            scales: {
              x: { grid: { display: false }, ticks: { color: '#8d95a6', font: { size: 10 } } },
              y: {
                grid: { color: '#2b3140' },
                ticks: { color: '#8d95a6', callback: (v) => money(v) },
              },
            },
          },
        });
      }, 60);
    },
  });
}

// --- Helpers ---
function calcularCostoTeorico(op, data) {
  const { insumos, recetasSub, hijosSub, bom, paqueteSubs } = data;
  const mapa = {};
  let totalTeorico = 0;

  // 1. Agrega un insumo al detalle consolidado
  function agregarInsumo(insId, cant) {
    const ins = insumos.find((i) => i.id === insId);
    if (!ins) return;

    const costo = cant * (ins.costo_unitario || 0);
    totalTeorico += costo;

    if (mapa[insId]) {
      mapa[insId].cantTeo += cant;
      mapa[insId].costoTeo += costo;
    } else {
      mapa[insId] = {
        insumo_id: ins.id,
        nombre: ins.nombre,
        codigo: ins.codigo,
        unidad: ins.unidad_consumo || 'u',
        cantTeo: cant,
        costoTeo: costo,
      };
    }
  }

  // 2. Explota recursivamente un subproducto
  function explotarSub(subId, cantidad, visited = []) {
    if (visited.includes(subId)) return;

    const recs = recetasSub.filter((r) => r.subproducto_id === subId);
    const hijos = hijosSub.filter((h) => h.subproducto_padre_id === subId);

    recs.forEach((r) => {
      agregarInsumo(r.insumo_id, r.cantidad_por_unidad * (r.factor_receta || 1) * cantidad);
    });

    hijos.forEach((h) => {
      explotarSub(h.subproducto_hijo_id, h.cantidad_por_unidad * cantidad, [...visited, subId]);
    });
  }

  // 3. Insumos directos del BOM
  bom
    .filter((b) => b.codigo_pt === op.codigo_pt)
    .forEach((b) => {
      agregarInsumo(b.insumo_id, b.cantidad_por_unidad * op.cantidad_proyectada);
    });

  // 4. Subproductos del paquete (explosión recursiva)
  paqueteSubs
    .filter((p) => p.codigo_pt === op.codigo_pt)
    .forEach((p) => {
      explotarSub(p.subproducto_id, p.cantidad * op.cantidad_proyectada);
    });

  const detalle = Object.values(mapa);
  return { totalTeorico, detalle };
}

function calcularCostoReal(consumos) {
  const detalle = [];
  const mapa = {};
  let totalReal = 0;

  consumos.forEach((c) => {
    const cant = Number(c.cantidad) || 0;
    const cu = Number(c.costo_unitario_momento) || 0;
    const costo = cant * cu;
    totalReal += costo;

    if (mapa[c.insumo_id]) {
      mapa[c.insumo_id].cantReal += cant;
      mapa[c.insumo_id].costoReal += costo;
    } else {
      mapa[c.insumo_id] = {
        insumo_id: c.insumo_id,
        nombre: c.insumos?.nombre || '?',
        codigo: c.insumos?.codigo || '',
        unidad: c.insumos?.unidad_consumo || 'u',
        cantReal: cant,
        costoReal: costo,
      };
    }
  });

  Object.values(mapa).forEach((d) => detalle.push(d));
  return { totalReal, detalle };
}