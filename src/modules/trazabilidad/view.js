import { esc, num } from '../../core/formatters.js';

export function renderTrazabilidad(container) {
  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Trazabilidad INVIMA</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Rastrea el origen y destino de los lotes de principio a fin.</p>
      </div>
    </div>

    <div style="display: flex; gap: 6px; margin-bottom: 16px;">
      <button id="tab-forward" class="tab-btn active" style="background: var(--surface-3); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-primary); font-weight: 600;">⬅ ¿De dónde vino? (PT a Insumos)</button>
      <button id="tab-backward" class="tab-btn" style="background: transparent; border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-secondary);">➡ ¿A dónde fue? (Insumo a PT)</button>
    </div>

    <div id="trazabilidad-panel" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 24px; min-height: 300px;">
      <!-- Panel dinámico -->
    </div>
  `;

  const btnFwd = container.querySelector('#tab-forward');
  const btnBwd = container.querySelector('#tab-backward');
  const panel = container.querySelector('#trazabilidad-panel');

  const setActiveTab = (isForward) => {
    if (isForward) {
      btnFwd.style.cssText =
        'background: var(--surface-3); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-primary); font-weight: 600;';
      btnBwd.style.cssText =
        'background: transparent; border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-secondary);';
    } else {
      btnBwd.style.cssText =
        'background: var(--surface-3); border: 1px solid var(--border); padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-primary); font-weight: 600;';
      btnFwd.style.cssText =
        'background: transparent; border: 1px solid transparent; padding: 8px 16px; border-radius: 8px; cursor: pointer; color: var(--text-secondary);';
    }
    panel.innerHTML = '';
  };

  btnFwd.onclick = () => setActiveTab(true);
  btnBwd.onclick = () => setActiveTab(false);
}

export function renderPanelForward(panel, lotesPT, onTrazar) {
  const prodsUnicos = [...new Map(lotesPT.map((item) => [item.codigo_pt, item])).values()];

  // Generar opciones para el datalist
  const opcionesPT = prodsUnicos
    .map(
      (p) =>
        `<option value="${esc(p.codigo_pt)}" data-name="${esc(p.productos_terminados?.nombre)}"></option>`
    )
    .join('');

  panel.innerHTML = `
    <h3 style="margin: 0 0 16px; font-size: 15px;">Rastrear Producto Terminado</h3>
    <div style="display: flex; gap: 12px; align-items: flex-end; margin-bottom: 24px; flex-wrap: wrap;">
      <div style="flex: 1; min-width: 200px;">
        <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Producto (Nombre o Código)</label>
        <input type="text" id="fwd-pt" list="dl-pt" placeholder="Escribe para buscar..." style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        <datalist id="dl-pt">${opcionesPT}</datalist>
      </div>
      <div style="flex: 1; min-width: 150px;">
        <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Lote OP</label>
        <input type="text" id="fwd-lote-op" list="dl-op" placeholder="Ej: OP-0001" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;" disabled>
        <datalist id="dl-op"></datalist>
      </div>
      <div style="flex: 1; min-width: 150px;">
        <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Lote EO</label>
        <input type="text" id="fwd-lote-eo" list="dl-eo" placeholder="Opcional" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;" disabled>
        <datalist id="dl-eo"></datalist>
      </div>
      <button id="btn-fwd-trazar" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 10px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; height: 39px;">Trazar</button>
    </div>
    <div id="fwd-resultado"></div>
  `;

  const inputPT = panel.querySelector('#fwd-pt');
  const inputOp = panel.querySelector('#fwd-lote-op');
  const inputEo = panel.querySelector('#fwd-lote-eo');
  const dlOp = panel.querySelector('#dl-op');
  const dlEo = panel.querySelector('#dl-eo');
  const res = panel.querySelector('#fwd-resultado');

  // Obtener el código PT real (buscando por código o por nombre en el datalist)
  function getCodigoPT() {
    const v = inputPT.value.trim();
    const opciones = Array.from(panel.querySelectorAll('#dl-pt option'));
    const found = opciones.find((o) => o.value === v || o.dataset.name === v);
    return found ? found.value : '';
  }

  inputPT.oninput = () => {
    const pt = getCodigoPT();
    inputOp.value = '';
    inputEo.value = '';
    dlOp.innerHTML = '';
    dlEo.innerHTML = '';
    inputEo.disabled = true;

    if (!pt) {
      inputOp.disabled = true;
      return;
    }

    const ops = [...new Set(lotesPT.filter((l) => l.codigo_pt === pt).map((l) => l.lote_op))];
    dlOp.innerHTML = ops.map((op) => `<option value="${op}"></option>`).join('');
    inputOp.disabled = false;
  };

  inputOp.oninput = () => {
    const pt = getCodigoPT();
    const op = inputOp.value.trim();
    inputEo.value = '';
    dlEo.innerHTML = '';

    if (!pt || !op) {
      inputEo.disabled = true;
      return;
    }

    const eos = lotesPT
      .filter((l) => l.codigo_pt === pt && l.lote_op === op)
      .map((l) => l.lote_eo)
      .filter(Boolean);
    if (eos.length === 0) {
      inputEo.placeholder = 'No tiene lote EO';
      inputEo.disabled = true;
    } else {
      inputEo.placeholder = 'Opcional (Escribe o selecciona)';
      dlEo.innerHTML = eos.map((eo) => `<option value="${eo}"></option>`).join('');
      inputEo.disabled = false;
    }
  };

  panel.querySelector('#btn-fwd-trazar').onclick = async () => {
    const pt = getCodigoPT();
    if (!pt || !inputOp.value.trim()) return alert('Selecciona Producto y Lote OP');

    res.innerHTML = '<div style="text-align:center; color:var(--text-muted);">Rastreando...</div>';

    try {
      const data = await onTrazar(pt, inputOp.value.trim(), inputEo.value.trim());
      renderResultadoForward(res, data, pt, inputOp.value.trim(), inputEo.value.trim());
    } catch (e) {
      res.innerHTML = `<div style="color:var(--danger)">Error: ${e.message}</div>`;
    }
  };
}

function renderResultadoForward(container, data, pt, op, eo) {
  if (data.error) {
    container.innerHTML = `<div style="color: var(--danger);">${data.error}</div>`;
    return;
  }

  const insumos = data.insumos || [];
  const subs = data.subproductos || [];

  const filas = insumos
    .map(
      (i) => `
    <tr style="border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 12px;">${esc(i.insumo_nombre)} <span class="mono" style="color:var(--text-muted)">${esc(i.insumo_codigo)}</span></td>
      <td style="padding: 10px 12px; font-family: var(--font-mono); color: var(--accent); font-weight: 600;">${esc(i.lote)}</td>
      <td style="padding: 10px 12px; text-align: right;">${num(i.cantidad)}</td>
      <td style="padding: 10px 12px; color: var(--text-secondary);">${esc(i.proveedor || '—')}</td>
    </tr>
  `
    )
    .join('');

  container.innerHTML = `
    <div style="background: var(--surface-2); padding: 16px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 16px;">
      <h4 style="margin: 0 0 8px 0;">Trazabilidad: ${pt} (OP: ${op} ${eo ? '| EO: ' + eo : ''})</h4>
      <p style="font-size: 12px; color: var(--text-secondary); margin: 0;">Se consumieron ${insumos.length} lotes de insumos y ${subs.length} subproductos.</p>
    </div>
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <thead>
        <tr style="border-bottom: 1px solid var(--border); text-align: left;">
          <th style="padding: 10px 12px; color: var(--text-secondary);">Insumo</th>
          <th style="padding: 10px 12px; color: var(--text-secondary);">Lote Utilizado</th>
          <th style="padding: 10px 12px; color: var(--text-secondary); text-align: right;">Cant. Usada</th>
          <th style="padding: 10px 12px; color: var(--text-secondary);">Proveedor</th>
        </tr>
      </thead>
      <tbody>${filas || '<tr><td colspan="4" style="text-align:center; padding:16px; color:var(--text-muted)">No hay consumos directos registrados.</td></tr>'}</tbody>
    </table>
  `;
}

export function renderPanelBackward(panel, insumos, onTrazar) {
  const opcionesIns = insumos
    .map(
      (i) =>
        `<option value="${esc(i.codigo)}" data-name="${esc(i.nombre)}" data-id="${i.id}"></option>`
    )
    .join('');

  panel.innerHTML = `
    <h3 style="margin: 0 0 16px; font-size: 15px;">Rastrear Insumo</h3>
    <div style="display: flex; gap: 12px; align-items: flex-end; margin-bottom: 24px; flex-wrap: wrap;">
      <div style="flex: 1; min-width: 250px;">
        <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Insumo (Nombre o Código)</label>
        <input type="text" id="bwd-insumo" list="dl-ins" placeholder="Escribe para buscar..." style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;">
        <datalist id="dl-ins">${opcionesIns}</datalist>
      </div>
      <div style="flex: 1; min-width: 200px;">
        <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Lote del Insumo</label>
        <input type="text" id="bwd-lote" list="dl-lotes" placeholder="Ej: L-2026-125" style="width: 100%; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); color: var(--text-primary); padding: 10px;" disabled>
        <datalist id="dl-lotes"></datalist>
      </div>
      <button id="btn-bwd-trazar" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 10px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; height: 39px;">Trazar</button>
    </div>
    <div id="bwd-resultado"></div>
  `;

  const inputIns = panel.querySelector('#bwd-insumo');
  const inputLote = panel.querySelector('#bwd-lote');
  const dlLotes = panel.querySelector('#dl-lotes');
  const res = panel.querySelector('#bwd-resultado');

  function getInsumo() {
    const v = inputIns.value.trim();
    const opciones = Array.from(panel.querySelectorAll('#dl-ins option'));
    const found = opciones.find((o) => o.value === v || o.dataset.name === v);
    return found ? { id: found.dataset.id, codigo: found.value } : null;
  }

  inputIns.oninput = () => {
    const ins = getInsumo();
    inputLote.value = '';
    dlLotes.innerHTML = '';

    if (!ins) {
      inputLote.disabled = true;
      return;
    }

    const insData = insumos.find((i) => i.id === ins.id);
    const lotes = insData.insumo_lotes || [];

    if (lotes.length === 0) {
      inputLote.placeholder = 'Sin lotes';
      inputLote.disabled = true;
    } else {
      inputLote.placeholder = 'Escribe o selecciona lote';
      dlLotes.innerHTML = lotes.map((l) => `<option value="${l.lote}"></option>`).join('');
      inputLote.disabled = false;
    }
  };

  panel.querySelector('#btn-bwd-trazar').onclick = async () => {
    const ins = getInsumo();
    const lote = inputLote.value.trim();
    if (!ins || !lote) return alert('Selecciona Insumo y Lote');

    res.innerHTML = '<div style="text-align:center; color:var(--text-muted);">Rastreando...</div>';

    try {
      const data = await onTrazar(ins.id, lote);
      renderResultadoBackward(res, data, ins.codigo, lote);
    } catch (e) {
      res.innerHTML = `<div style="color:var(--danger)">Error: ${e.message}</div>`;
    }
  };
}

function renderResultadoBackward(container, data, insumoCodigo, lote) {
  if (data.error) {
    container.innerHTML = `<div style="color: var(--danger);">${data.error}</div>`;
    return;
  }

  const opsAfectadas = data.ops_afectadas || [];

  // AGRUPAR POR OP
  const agrupado = {};
  opsAfectadas.forEach((op) => {
    if (!agrupado[op.orden_id]) {
      agrupado[op.orden_id] = {
        numero_op: op.numero_op,
        codigo_pt: op.codigo_pt,
        lote_op: op.lote_op,
        lotes_eo: new Set(),
      };
    }
    if (op.lote_eo) agrupado[op.orden_id].lotes_eo.add(op.lote_eo);
  });

  const opsArray = Object.values(agrupado);
  let totalCiclosEO = 0;
  opsArray.forEach((op) => (totalCiclosEO += op.lotes_eo.size));

  // Generar las tarjetas por OP
  const filas = opsArray
    .map((op) => {
      const eoBadges =
        Array.from(op.lotes_eo)
          .map(
            (eo) =>
              `<span style="background: var(--success-bg); color: var(--success); padding: 2px 6px; border-radius: 4px; font-size: 10.5px; font-family: var(--font-mono); margin-right: 4px; display: inline-block; margin-bottom: 4px;">${esc(eo)}</span>`
          )
          .join('') ||
        '<span style="color: var(--text-muted); font-style: italic;">Sin esterilizar</span>';

      return `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 12px; font-family: var(--font-mono); font-weight: 600;">${esc(op.numero_op)}</td>
        <td style="padding: 12px;">${esc(op.codigo_pt)}</td>
        <td style="padding: 12px; font-family: var(--font-mono);">${esc(op.lote_op)}</td>
        <td style="padding: 12px;">${eoBadges}</td>
      </tr>
    `;
    })
    .join('');

  container.innerHTML = `
    <div style="background: var(--surface-2); padding: 16px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 16px;">
      <h4 style="margin: 0 0 8px 0;">El lote ${esc(lote)} fue utilizado en ${opsArray.length} orden(es) de producción y ${totalCiclosEO} ciclo(s) de esterilización.</h4>
    </div>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <thead>
        <tr style="border-bottom: 1px solid var(--border); text-align: left; background: var(--surface-2);">
          <th style="padding: 10px 12px; color: var(--text-secondary);">OP</th>
          <th style="padding: 10px 12px; color: var(--text-secondary);">Producto Terminado</th>
          <th style="padding: 10px 12px; color: var(--text-secondary);">Lote OP</th>
          <th style="padding: 10px 12px; color: var(--text-secondary);">Lotes EO (Esterilización)</th>
        </tr>
      </thead>
      <tbody>${filas || '<tr><td colspan="4" style="text-align:center; padding:16px; color:var(--text-muted)">Este lote no registra consumos en OPs.</td></tr>'}</tbody>
    </table>
  `;
}