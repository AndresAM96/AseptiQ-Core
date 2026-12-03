import { money } from '../../core/formatters.js';
import { icono } from '../../shared/ui/icons.js';
import Chart from 'chart.js/auto';

// Arreglo global para guardar las instancias de las gráficas y destruirlas al salir
const charts = {};

export function renderHistorico(container, data) {
  const { movimientos, insumos, ordenes } = data;

  // Destruir gráficas previas si existen
  Object.keys(charts).forEach((key) => {
    if (charts[key]) charts[key].destroy();
  });

  // KPIs
  const totalValorStock = insumos.reduce(
    (acc, i) => acc + i.existencia_actual * i.costo_unitario,
    0
  );
  const insumosConStock = insumos.filter((i) => i.existencia_actual > 0).length;

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 20px; margin: 0 0 4px;">Histórico</h2>
        <p style="color: var(--text-secondary); font-size: 13px; margin: 0;">Tendencias de consumo, producción y valorización. Se actualiza en vivo con cada movimiento.</p>
      </div>
    </div>

    <!-- Gráficas Superiores -->
    <div class="grid-cols-2" style="gap: 24px; margin-bottom: 24px;">
      
      <!-- Órdenes por período -->
      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Órdenes por período</h3>
          <select id="sel-ordenes" style="width: auto; padding: 4px 8px; font-size: 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary);">
            <option value="mes">Últimos 12 meses</option>
            <option value="semana">Últimas 8 semanas</option>
            <option value="anio">Últimos 5 años</option>
          </select>
        </div>
        <div style="padding: 18px; height: 300px; position: relative;">
          <canvas id="ch-ordenes"></canvas>
        </div>
      </div>

      <!-- Movimientos por tipo -->
      <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
        <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Movimientos por tipo</h3>
          <select id="sel-movs" style="width: auto; padding: 4px 8px; font-size: 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface-2); color: var(--text-primary);">
            <option value="mes">Últimos 30 días</option>
            <option value="semana">Última semana</option>
            <option value="anio">Año actual</option>
          </select>
        </div>
        <div style="padding: 18px; height: 300px; position: relative;">
          <canvas id="ch-movs"></canvas>
        </div>
      </div>
    </div>

    <!-- Consumo Mensual -->
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-consumo" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Consumo mensual · top 5 insumos · últimos 12 meses</h3>
        <button class="panel-toggle-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button>
      </div>
      <div class="panel-body-wrapper">
        <div class="panel-body-inner" style="padding: 18px; height: 320px; position: relative;">
          <canvas id="ch-consumo"></canvas>
        </div>
      </div>
    </div>

    <!-- Top Insumos -->
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <div class="panel-header" id="header-top" style="padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Top 10 insumos por valor en stock</h3>
        <button class="panel-toggle-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button>
      </div>
      <div class="panel-body-wrapper">
        <div class="panel-body-inner" style="padding: 18px; height: 350px; position: relative;">
          <canvas id="ch-top"></canvas>
        </div>
      </div>
    </div>

    <!-- Resumen del período -->
    <div class="panel-collapsible" style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <div class="panel-header" style="padding: 14px 18px; border-bottom: 1px solid var(--border);">
        <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Resumen del período</h3>
      </div>
      <div class="grid-cols-4" style="padding: 18px; gap: 16px;">
        <div style="background: var(--surface-2); padding: 16px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Movimientos analizados</div>
          <div style="font-size: 24px; font-weight: 600;">${movimientos.length}</div>
        </div>
        <div style="background: var(--surface-2); padding: 16px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Órdenes analizadas</div>
          <div style="font-size: 24px; font-weight: 600;">${ordenes.length}</div>
        </div>
        <div style="background: var(--info-bg); padding: 16px; border-radius: 8px; border: 1px solid transparent;">
          <div style="font-size: 12px; color: var(--info); margin-bottom: 6px;">Valor total en stock</div>
          <div style="font-size: 24px; font-weight: 600; color: var(--info);">${money(totalValorStock)}</div>
        </div>
        <div style="background: var(--surface-2); padding: 16px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Insumos con stock</div>
          <div style="font-size: 24px; font-weight: 600;">${insumosConStock}</div>
        </div>
      </div>
    </div>
  `;

  // --- CONFIGURACIÓN DE CHART.JS ---
  Chart.defaults.color = '#8d95a6';
  Chart.defaults.font.family = "'Space Grotesk', sans-serif";
  Chart.defaults.plugins.legend.labels.boxWidth = 10;

  // 1. Órdenes por período
  function renderChartOrdenes() {
    if (charts.ordenes) charts.ordenes.destroy();
    const canvas = container.querySelector('#ch-ordenes');
    const ctx = canvas.getContext('2d');

    // Agrupar por período
    const counts = {};
    const labels = [];
    const dataValues = [];

    // Lógica simplificada para este ejemplo (últimos 12 meses)
    const hoy = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const key =
        d.toLocaleString('es-CO', { month: 'short' }) + ' ' + String(d.getFullYear()).slice(2);
      labels.push(key);
      counts[key] = 0;
    }

    ordenes.forEach((o) => {
      const d = new Date(o.fecha_creacion);
      const key =
        d.toLocaleString('es-CO', { month: 'short' }) + ' ' + String(d.getFullYear()).slice(2);
      if (counts[key] !== undefined) counts[key]++;
    });

    labels.forEach((l) => dataValues.push(counts[l]));

    charts.ordenes = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Órdenes', data: dataValues, backgroundColor: '#ffb020', borderRadius: 4 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0, stepSize: 1 }, // <-- EVITA DECIMALES EN EL EJE Y
            grid: { color: '#2b3140' },
          },
          x: { grid: { display: false }, ticks: { maxRotation: 45, minRotation: 45 } },
        },
      },
    });
  }

  // 2. Movimientos por tipo
  function renderChartMovs() {
    if (charts.movs) charts.movs.destroy();
    const ctx = container.querySelector('#ch-movs').getContext('2d');

    const conteo = { entrada: 0, salida: 0, consumo: 0, ajuste: 0 };
    movimientos.forEach((m) => {
      if (conteo[m.tipo] !== undefined) conteo[m.tipo]++;
    });

    const total = Object.values(conteo).reduce((a, b) => a + b, 0);

    if (total === 0) {
      container.querySelector('#ch-movs').parentElement.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:var(--text-muted);">
          ${icono('chart-line', 'xl')}
          <div style="font-weight:600; margin-top:10px;">Sin movimientos</div>
          <div style="font-size:12px;">No se registraron movimientos en este período.</div>
        </div>`;
      return;
    }

    charts.movs = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Entradas', 'Salidas', 'Consumos', 'Ajustes'],
        datasets: [
          {
            data: [conteo.entrada, conteo.salida, conteo.consumo, conteo.ajuste],
            backgroundColor: ['#3ddc84', '#ff5c5c', '#6ab7ff', '#ffb020'],
            borderWidth: 0,
            cutout: '65%',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
      },
    });
  }

  // 3. Consumo Mensual (Top 5)
  function renderChartConsumo() {
    const ctx = container.querySelector('#ch-consumo').getContext('2d');
    // Lógica simplificada: agrupar por insumo
    const porInsumo = {};
    movimientos
      .filter((m) => m.tipo === 'consumo' && m.insumo_id)
      .forEach((m) => {
        if (!porInsumo[m.insumo_id])
          porInsumo[m.insumo_id] = { nombre: m.insumos?.nombre || '?', total: 0 };
        porInsumo[m.insumo_id].total += Number(m.cantidad);
      });
    const top5 = Object.values(porInsumo)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    if (top5.length === 0) {
      container.querySelector('#ch-consumo').parentElement.innerHTML =
        `<div style="text-align:center; padding:80px 0; color:var(--text-muted);">No hay consumos registrados.</div>`;
      return;
    }

    charts.consumo = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: top5.map((i) => i.nombre),
        datasets: [
          {
            label: 'Consumo Total',
            data: top5.map((i) => i.total),
            backgroundColor: '#6ab7ff',
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });
  }

  // 4. Top Insumos por Valor
  function renderChartTop() {
    const ctx = container.querySelector('#ch-top').getContext('2d');
    const top10 = insumos
      .map((i) => ({ nombre: i.nombre, valor: i.existencia_actual * i.costo_unitario }))
      .filter((i) => i.valor > 0)
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 10);

    if (top10.length === 0) {
      container.querySelector('#ch-top').parentElement.innerHTML =
        `<div style="text-align:center; padding:80px 0; color:var(--text-muted);">No hay insumos con valor en stock.</div>`;
      return;
    }

    charts.top = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: top10.map((i) => i.nombre),
        datasets: [
          {
            label: 'Valor en stock',
            data: top10.map((i) => i.valor),
            backgroundColor: '#ffb020',
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { callback: (v) => money(v) } } },
      },
    });
  }

  // Inicializar gráficas
  renderChartOrdenes();
  renderChartMovs();
  renderChartConsumo();
  renderChartTop();

  // Eventos de UI
  container.querySelector('#sel-ordenes').onchange = () => renderChartOrdenes();

  const setupToggle = (headerId, panelId) => {
    const h = container.querySelector(headerId);
    const p = container.querySelector(panelId);
    h.onclick = () => p.classList.toggle('collapsed');
  };
  setupToggle('#header-consumo', '.panel-collapsible:nth-of-type(3)');
  setupToggle('#header-top', '.panel-collapsible:nth-of-type(4)');
}