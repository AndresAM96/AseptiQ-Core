import { renderKardex, renderResultadoKardex, imprimirKardex } from './view.js';
import { getInsumos, getMovimientosInsumo } from './repository.js';
import { traducirError } from '../../shared/http/errores.js';
import { exportarCSV } from '../../shared/ui/csv.js';

export const moduloKardex = {
  id: 'kardex',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Cargando insumos...</div>';

    try {
      const insumos = await getInsumos();

      const onConsultar = async (insumoId, desde, hasta, tipo) => {
        const box = container.querySelector('#kar-resultado');
        box.innerHTML =
          '<div style="text-align:center; color:var(--text-muted); padding:40px;">Consultando movimientos...</div>';

        try {
          const insumo = insumos.find((i) => i.id === insumoId);
          const movs = await getMovimientosInsumo(insumoId);

          // 1. Calcular saldo inicial histórico
          let totalMoves = 0;
          movs.forEach((m) => {
            const c = Number(m.cantidad) || 0;
            if (m.tipo === 'entrada') totalMoves += c;
            else if (m.tipo === 'salida' || m.tipo === 'consumo') totalMoves -= c;
          });
          const saldoInicialHistorico = Number(insumo.existencia_actual) - totalMoves;

          // 2. Recorrer y calcular saldo corrido
          let saldo = saldoInicialHistorico;
          const todos = [];

          movs.forEach((m) => {
            const c = Number(m.cantidad) || 0;
            let entrada = 0,
              salida = 0;

            if (m.tipo === 'entrada') {
              entrada = c;
              saldo += c;
            } else if (m.tipo === 'salida' || m.tipo === 'consumo') {
              salida = c;
              saldo -= c;
            }

            let ref = m.observaciones || '—';
            if (m.documento_tipo && m.documento_numero)
              ref = `${m.documento_tipo}: ${m.documento_numero} | ${ref}`;
            if (m.insumo_lotes?.lote) ref = `Lote: ${m.insumo_lotes.lote} | ${ref}`;

            todos.push({
              fecha: m.fecha,
              tipo: m.tipo,
              referencia: ref,
              entrada,
              salida,
              saldo,
            });
          });

          // 3. Filtrar
          const filasFiltradas = [];
          let saldoAntesDelRango = saldoInicialHistorico;
          let saldoPrevio = saldoInicialHistorico;

          todos.forEach((f) => {
            const fStr = f.fecha.split('T')[0];
            const enRango =
              (!desde || fStr >= desde) &&
              (!hasta || fStr <= hasta) &&
              (tipo === 'Todos' || tipo === f.tipo);

            if (enRango) {
              filasFiltradas.push(f);
              if (filasFiltradas.length === 1) saldoAntesDelRango = saldoPrevio;
            }
            saldoPrevio = f.saldo;
          });

          let totEnt = 0,
            totSal = 0;
          filasFiltradas.forEach((f) => {
            totEnt += f.entrada;
            totSal += f.salida;
          });

          const kpis = { saldoInicial: saldoAntesDelRango, totEnt, totSal };

          const onPrint = (filas, ins, kp) => imprimirKardex(filas, ins, kp);
          const onExport = (filas, ins) => {
            const headers = ['Fecha', 'Tipo', 'Referencia', 'Entrada', 'Salida', 'Saldo'];
            const csvFilas = filas.map((f) => [
              new Date(f.fecha).toLocaleDateString('es-CO'),
              f.tipo,
              f.referencia,
              f.entrada,
              f.salida,
              f.saldo,
            ]);
            exportarCSV(`kardex_${ins.codigo}`, headers, csvFilas);
          };

          renderResultadoKardex(container, insumo, filasFiltradas, kpis, onPrint, onExport);
        } catch (err) {
          box.innerHTML = `<div style="color: var(--danger); text-align: center; padding: 20px;">Error: ${traducirError(err.message)}</div>`;
        }
      };

      renderKardex(container, insumos, onConsultar);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};