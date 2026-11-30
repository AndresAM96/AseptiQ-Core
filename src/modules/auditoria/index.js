import {
  renderAuditoria,
  renderTablaMovimientos,
  renderTablaConteo,
  imprimirInformeMovs,
  imprimirConteoFisico,
} from './view.js';
import {
  getInsumos,
  getSubproductos,
  getMovimientos,
  registrarSalidaInsumo,
  registrarSalidaSubproducto,
  getExistencias,
  aplicarAjuste,
} from './repository.js';
import { toast } from '../../shared/ui/toast.js';
import { traducirError } from '../../shared/http/errores.js';
import { exportarCSV } from '../../shared/ui/csv.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';

export const moduloAuditoria = {
  id: 'auditoria',
  mount: async (container) => {
    container.innerHTML = '<div style="color: var(--text-muted);">Cargando auditoría...</div>';

    try {
      // 1. Cargar listas básicas para los selectores
      const [insumos, subproductos] = await Promise.all([getInsumos(), getSubproductos()]);

      const data = { insumos, subproductos };

      const handlers = {
        onGenerarMovimientos: async (filtros) => {
          const box = container.querySelector('#aud-resultado');
          box.innerHTML =
            '<div style="text-align:center; color:var(--text-muted); padding:40px;">Generando informe...</div>';

          try {
            const movimientos = await getMovimientos(filtros);

                        const onPrint = (movs, filts) => imprimirInformeMovs(movs, filts);
            const onExport = (movs) => {
              const headers = ['Fecha', 'Tipo', 'Ítem', 'Cantidad', 'Observaciones'];
              const nombresMov = {
                'entrada': 'Entrada', 'salida': 'Salida Manual', 'consumo': 'Consumo de OP',
                'ajuste': 'Ajuste', 'devolucion_proveedor': 'Devolución a Proveedor'
              };
              const filas = movs.map(m => {
                const item = m.insumos?.nombre || '—';
                const nombreTipo = nombresMov[m.tipo] || m.tipo;
                return [new Date(m.fecha).toLocaleString('es-CO'), nombreTipo, item, m.cantidad, m.observaciones];
              });
              exportarCSV('informe_movimientos', headers, filas);
            };

            renderTablaMovimientos(container, movimientos, filtros, onPrint, onExport);
            if (movimientos.length > 0)
              toast(`Se encontraron ${movimientos.length} movimientos.`, 'success');
          } catch (err) {
            box.innerHTML = `<div style="color:var(--danger);">Error: ${err.message}</div>`;
          }
        },

        onCargarConteo: async (tipoFiltro) => {
          const box = container.querySelector('#aud-resultado');
          box.innerHTML =
            '<div style="text-align:center; color:var(--text-muted); padding:40px;">Cargando existencias...</div>';

          try {
            const existencias = await getExistencias();
            const items = [];

            if (tipoFiltro === 'todos' || tipoFiltro === 'insumos') {
              existencias.insumos.forEach((i) =>
                items.push({
                  tipo: 'insumo',
                  id: i.id,
                  codigo: i.codigo,
                  nombre: i.nombre,
                  unidad: i.unidad_consumo,
                  sistema: i.existencia_actual,
                })
              );
            }
            if (tipoFiltro === 'todos' || tipoFiltro === 'subproductos') {
              existencias.subproductos.forEach((s) =>
                items.push({
                  tipo: 'subproducto',
                  id: s.id,
                  codigo: s.codigo,
                  nombre: s.nombre,
                  unidad: 'u',
                  sistema: s.existencia_actual,
                })
              );
            }

            items.sort((a, b) => a.nombre.localeCompare(b.nombre));

            const onAplicar = (ajustes) => {
              abrirModal({
                title: 'Confirmar ajustes',
                subtitle: `Se aplicarán ${ajustes.length} ajustes de inventario.`,
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 24px; height: 24px;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
                iconBg: 'var(--danger-bg)',
                iconColor: 'var(--danger)',
                size: 'sm',
                body: '',
                footer: `
                  <button id="btn-cancel-ajuste" style="background: transparent; border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;">Cancelar</button>
                  <button id="btn-conf-ajuste" style="background: var(--danger-bg); color: var(--danger); border: 1px solid transparent; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Aplicar Ajustes</button>
                `,
                onOpen: (overlay) => {
                  overlay.querySelector('#btn-cancel-ajuste').onclick = () => cerrarModal();
                  overlay.querySelector('#btn-conf-ajuste').onclick = async () => {
                    cerrarModal();
                    let ok = 0;
                    for (const a of ajustes) {
                      try {
                        await aplicarAjuste(a.tipo, a.id, a.nuevaExistencia);
                        ok++;
                      } catch (e) {
                        console.error(e);
                      }
                    }
                    toast(`Ajustes completados: ${ok}`, 'success');
                    handlers.onCargarConteo(tipoFiltro); // Recargar
                  };
                },
              });
            };

            renderTablaConteo(container, items, onAplicar, imprimirConteoFisico);
          } catch (err) {
            box.innerHTML = `<div style="color:var(--danger);">Error: ${err.message}</div>`;
          }
        },

        onRegistrarSalida: async (tipo, id, cant, stockActual, motivo) => {
          if (tipo === 'insumo') {
            await registrarSalidaInsumo(id, cant, motivo);
          } else {
            await registrarSalidaSubproducto(id, stockActual, cant, motivo);
          }
          toast('Salida registrada exitosamente', 'success');
        },
      };

      renderAuditoria(container, data, handlers);
    } catch (error) {
      container.innerHTML = `<div style="color: var(--danger);">Error: ${traducirError(error.message)}</div>`;
    }
  },
  unmount: () => {},
};