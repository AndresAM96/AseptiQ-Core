import { esc } from '../../core/formatters.js';
import { toast } from '../../shared/ui/toast.js';
import { abrirModal, cerrarModal } from '../../shared/ui/modal.js';
import { icono } from '../../shared/ui/icons.js';

export function renderConfiguracion(container, config, onSave) {
  // 1. Normalizar datos (Migrar etiquetas de objeto a array si es necesario)
  const cfg = {
    prefijoInsumo: config.prefijoInsumo || 'INS-',
    prefijoSubproducto: config.prefijoSubproducto || 'SUB-',
    prefijoProducto: config.prefijoProducto || 'PT-',
    prefijoOP: config.prefijoOP || 'OP-',
    umbralUrgente: config.umbralUrgente ?? 30,
    umbralReorden: config.umbralReorden ?? 50,
    apariencia: { tema: 'dark', sidebar: 'click', ...config.apariencia },
    unidades: config.unidades || ['UND', 'MT', 'KG', 'CAJA', 'ROLLO'],
    etiquetas: {
      empresas: config.etiquetas?.empresas || [
        {
          id: 'proclides',
          nombre: 'Proclides',
          razon: 'PROCLIDES SOLUCIONES ESTERILES S.A.S.',
          nit: '901.849.726-1',
          dir: 'Acopi Yumbo, Valle del Cauca - Colombia',
          tel: '+57 315 493 2658',
          web: 'www.proclides.co',
          correos: 'gestion@proclides.co',
          invima: '2026DM-0032255',
          logo: '',
        },
        {
          id: 'allers',
          nombre: 'Allers / Allmed',
          razon: 'ALLERS S.A.S',
          nit: '890.312.452-4',
          dir: 'Carrera 67 N° 1B-35, Cali - Colombia',
          tel: '(602) 4890000',
          web: 'www.allers.com.co',
          correos: 'allers@allers.com.co',
          invima: '2026DM-0032276',
          logo: '',
        },
      ],
      medidas: config.etiquetas?.medidas || [
        { nombre: 'Pequeña', ancho: 50, alto: 25 },
        { nombre: 'Mediana', ancho: 80, alto: 44 },
        { nombre: 'Grande', ancho: 150, alto: 100 },
      ],
    },
  };

  // Si existía el formato viejo { proclides: {...}, allers: {...} }
  if (config.etiquetas?.proclides && !config.etiquetas?.empresas) {
    cfg.etiquetas.empresas = [
      {
        id: 'proclides',
        nombre: 'Proclides',
        ...config.etiquetas.proclides,
        invima: config.etiquetas.invima?.[0]?.registro || '',
        logo: config.etiquetas.logos?.proclides || '',
      },
      {
        id: 'allers',
        nombre: 'Allers / Allmed',
        ...config.etiquetas.allers,
        invima: config.etiquetas.invima?.[1]?.registro || '',
        logo: config.etiquetas.logos?.allmed || '',
      },
    ];
  }

  const isDark = cfg.apariencia.tema === 'dark';
  const isClick = cfg.apariencia.sidebar === 'click';

  // Generar la lista de etiquetas
  const listaEtiquetasHTML = cfg.etiquetas.empresas
    .map(
      (emp) => `
    <div style="display: flex; justify-content: space-between; align-items: center; background: var(--surface-2); padding: 12px 16px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 8px;">
      <div style="display: flex; align-items: center; gap: 12px;">
        ${emp.logo ? `<img src="${emp.logo}" style="height: 24px; max-width: 60px; object-fit: contain; background: #fff; border-radius: 4px; padding: 2px;">` : `<div style="width: 24px; height: 24px; background: var(--surface-3); border-radius: 4px;"></div>`}
        <div>
          <div style="font-weight: 600; font-size: 14px;">${esc(emp.nombre)}</div>
          <div style="font-size: 11px; color: var(--text-muted);">${esc(emp.razon)} · INVIMA: ${esc(emp.invima || 'N/A')}</div>
        </div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn-ver-etq" data-id="${emp.id}" style="background: var(--surface-1); border: 1px solid var(--border); color: var(--text-primary); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">${icono('eye', 'sm')} Ver</button>
        <button class="btn-edit-etq" data-id="${emp.id}" style="background: var(--accent); border: none; color: var(--accent-ink); padding: 6px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">${icono('pencil', 'sm')} Editar</button>
        <button class="btn-del-etq" data-id="${emp.id}" style="background: var(--danger-bg); border: none; color: var(--danger); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">${icono('trash', 'sm')} Eliminar</button>
      </div>
    </div>
  `
    )
    .join('');

  // Render Principal (Paneles fijos, sin acordeones)
  container.innerHTML = `
    <div style="max-width: 900px;">
      <h2 style="font-size: 22px; margin: 0 0 4px;">Configuración</h2>
      <p style="color: var(--text-secondary); font-size: 13px; margin-bottom: 24px;">Parámetros globales del sistema. Los cambios se guardan en este navegador.</p>

      <!-- APARIENCIA -->
      <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <h3 style="margin: 0 0 16px; font-size: 14px; color: var(--text-primary);">Apariencia</h3>
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 13px; font-weight: 600;">Tema de la aplicación</div>
              <div style="font-size: 11px; color: var(--text-secondary);">Cambia entre modo oscuro y claro.</div>
            </div>
            <div id="toggle-tema" style="position: relative; width: 48px; height: 26px; background: ${isDark ? 'var(--accent)' : 'var(--surface-3)'}; border-radius: 13px; cursor: pointer; transition: 0.3s; border: 1px solid var(--border);">
              <div id="knob-tema" style="position: absolute; top: 2px; left: ${isDark ? '24px' : '2px'}; width: 20px; height: 20px; background: ${isDark ? 'var(--accent-ink)' : 'var(--text-muted)'}; border-radius: 50%; transition: 0.3s; display: flex; align-items: center; justify-content: center; font-size: 10px;">
                ${isDark ? '🌙' : '☀️'}
              </div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-size: 13px; font-weight: 600;">Comportamiento del menú</div>
              <div style="font-size: 11px; color: var(--text-secondary);">Abrir al hacer clic o al pasar el mouse.</div>
            </div>
            <div id="toggle-menu" style="position: relative; width: 48px; height: 26px; background: ${isClick ? 'var(--surface-3)' : 'var(--accent)'}; border-radius: 13px; cursor: pointer; transition: 0.3s; border: 1px solid var(--border);">
              <div id="knob-menu" style="position: absolute; top: 2px; left: ${isClick ? '2px' : '24px'}; width: 20px; height: 20px; background: ${isClick ? 'var(--text-muted)' : 'var(--accent-ink)'}; border-radius: 50%; transition: 0.3s;"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- PREFIJOS -->
      <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h3 style="margin: 0 0 4px; font-size: 14px; color: var(--text-primary);">Prefijos de códigos</h3>
          <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">INS: <b>${esc(cfg.prefijoInsumo)}</b> · SUB: <b>${esc(cfg.prefijoSubproducto)}</b> · PT: <b>${esc(cfg.prefijoProducto)}</b> · OP: <b>${esc(cfg.prefijoOP)}</b></p>
        </div>
        <button id="btn-edit-prefijos" style="background: var(--surface-2); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;">Editar</button>
      </div>

      <!-- UNIDADES DE MEDIDA -->
      <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h3 style="margin: 0 0 4px; font-size: 14px; color: var(--text-primary);">Unidades de medida</h3>
          <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">${cfg.unidades.length} unidades registradas en el catálogo.</p>
        </div>
        <button id="btn-edit-unidades" style="background: var(--surface-2); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;">Gestionar</button>
      </div>

      <!-- UMBRALES -->
      <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h3 style="margin: 0 0 4px; font-size: 14px; color: var(--text-primary);">Umbrales de stock</h3>
          <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">Urgente: <strong style="color: var(--danger);">${cfg.umbralUrgente}%</strong> · Reorden: <strong style="color: var(--warning);">${cfg.umbralReorden}%</strong></p>
        </div>
        <button id="btn-edit-umbrales" style="background: var(--surface-2); border: 1px solid var(--border); color: var(--text-primary); padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px;">Editar</button>
      </div>

      <!-- DATOS DE ETIQUETAS -->
      <div style="background: var(--surface-1); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <div>
            <h3 style="margin: 0 0 4px; font-size: 14px; color: var(--text-primary);">Datos de etiquetas</h3>
            <p style="margin: 0; font-size: 13px; color: var(--text-secondary);">Empresas y formatos disponibles para imprimir.</p>
          </div>
          <button id="btn-add-etiqueta" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; font-size: 12px; cursor: pointer;">+ Nueva Etiqueta</button>
        </div>
        <div>
          ${listaEtiquetasHTML || '<p style="color: var(--text-muted); font-size: 13px;">No hay empresas configuradas.</p>'}
        </div>
      </div>

    </div>
  `;

  // --- LÓGICA DE APARIENCIA (Guardado automático) ---
  let currentTheme = cfg.apariencia.tema;
  let currentSidebar = cfg.apariencia.sidebar;

  const toggleTema = container.querySelector('#toggle-tema');
  const knobTema = container.querySelector('#knob-tema');
  toggleTema.onclick = async () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    toggleTema.style.background = currentTheme === 'dark' ? 'var(--accent)' : 'var(--surface-3)';
    knobTema.style.left = currentTheme === 'dark' ? '24px' : '2px';
    knobTema.style.background = currentTheme === 'dark' ? 'var(--accent-ink)' : 'var(--text-muted)';
    knobTema.textContent = currentTheme === 'dark' ? '🌙' : '☀️';

    cfg.apariencia.tema = currentTheme;
    await onSave(cfg);
  };

  const toggleMenu = container.querySelector('#toggle-menu');
  const knobMenu = container.querySelector('#knob-menu');
  toggleMenu.onclick = async () => {
    currentSidebar = currentSidebar === 'click' ? 'hover' : 'click';
    toggleMenu.style.background = currentSidebar === 'click' ? 'var(--surface-3)' : 'var(--accent)';
    knobMenu.style.left = currentSidebar === 'click' ? '2px' : '24px';
    knobMenu.style.background =
      currentSidebar === 'click' ? 'var(--text-muted)' : 'var(--accent-ink)';

    cfg.apariencia.sidebar = currentSidebar;
    await onSave(cfg);

    // Refrescar la vista del layout si es necesario
    window.dispatchEvent(new Event('resize'));
  };

  // --- LÓGICA MODAL PREFIJOS ---
  container.querySelector('#btn-edit-prefijos').onclick = () => {
    abrirModal({
      title: 'Editar Prefijos',
      size: 'md',
      body: `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div><label style="font-size:12px; color:var(--text-secondary);">Insumos</label><input type="text" id="p-ins" value="${esc(cfg.prefijoInsumo)}" style="width:100%; padding:10px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text-primary); font-family:monospace;"></div>
          <div><label style="font-size:12px; color:var(--text-secondary);">Subproductos</label><input type="text" id="p-sub" value="${esc(cfg.prefijoSubproducto)}" style="width:100%; padding:10px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text-primary); font-family:monospace;"></div>
          <div><label style="font-size:12px; color:var(--text-secondary);">Productos (PT)</label><input type="text" id="p-pt" value="${esc(cfg.prefijoProducto)}" style="width:100%; padding:10px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text-primary); font-family:monospace;"></div>
          <div><label style="font-size:12px; color:var(--text-secondary);">Órdenes (OP)</label><input type="text" id="p-op" value="${esc(cfg.prefijoOP)}" style="width:100%; padding:10px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text-primary); font-family:monospace;"></div>
        </div>
      `,
      footer: `
        <button onclick="cerrarModal()" style="background:transparent; border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cancelar</button>
        <button id="btn-save-prefijos" style="background:var(--accent); color:var(--accent-ink); border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">Guardar</button>
      `,
      onOpen: (overlay) => {
        overlay.querySelector('#btn-save-prefijos').onclick = async () => {
          cfg.prefijoInsumo = overlay.querySelector('#p-ins').value.trim();
          cfg.prefijoSubproducto = overlay.querySelector('#p-sub').value.trim();
          cfg.prefijoProducto = overlay.querySelector('#p-pt').value.trim();
          cfg.prefijoOP = overlay.querySelector('#p-op').value.trim();
          await onSave(cfg);
          cerrarModal();
          renderConfiguracion(container, cfg, onSave);
          toast('Prefijos actualizados', 'success');
        };
      },
    });
  };

  // --- LÓGICA MODAL UNIDADES ---
  container.querySelector('#btn-edit-unidades').onclick = () => {
    const tempUnidades = [...cfg.unidades];

    abrirModal({
      title: 'Gestionar Unidades de Medida',
      size: 'md',
      body: `
        <div style="display: flex; gap: 12px; margin-bottom: 16px;">
          <input type="text" id="new-unit" placeholder="Nueva unidad (ej: caja)" style="flex:1; padding:10px; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; color:var(--text-primary);">
          <button id="btn-add-unit" style="background:var(--accent); color:var(--accent-ink); border:none; padding:10px 20px; border-radius:8px; font-weight:600; cursor:pointer;">+ Agregar</button>
        </div>
        <div id="list-units" style="display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto;"></div>
      `,
      footer: `
        <button onclick="cerrarModal()" style="background:transparent; border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cerrar</button>
      `,
      onOpen: (overlay) => {
        const renderList = () => {
          overlay.querySelector('#list-units').innerHTML = tempUnidades
            .map(
              (u, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:var(--surface-2); padding:10px 14px; border-radius:8px; border:1px solid var(--border);">
              <span style="font-weight:600; font-size:13px;">${esc(u)}</span>
              <button class="del-unit" data-idx="${i}" style="background:var(--danger-bg); color:var(--danger); border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:12px;">Eliminar</button>
            </div>
          `
            )
            .join('');

          overlay.querySelectorAll('.del-unit').forEach((btn) => {
            btn.onclick = async () => {
              tempUnidades.splice(parseInt(btn.dataset.idx), 1);
              renderList();
            };
          });
        };

        overlay.querySelector('#btn-add-unit').onclick = () => {
          const inp = overlay.querySelector('#new-unit');
          const val = inp.value.trim();
          if (!val) return;
          if (tempUnidades.some((u) => u.toLowerCase() === val.toLowerCase()))
            return toast('Ya existe', 'error');
          tempUnidades.push(val);
          inp.value = '';
          renderList();
        };

        renderList();

        overlay.querySelector('.btn-close').onclick = async () => {
          cfg.unidades = tempUnidades;
          await onSave(cfg);
          renderConfiguracion(container, cfg, onSave);
          cerrarModal();
        };
      },
    });
  };

  // --- LÓGICA MODAL UMBRALES ---
  container.querySelector('#btn-edit-umbrales').onclick = () => {
    abrirModal({
      title: 'Umbrales de stock',
      size: 'md',
      body: `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Urgente (%)</label>
            <input type="number" id="m-urgente" value="${cfg.umbralUrgente}" style="width: 100%; padding: 10px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; color: var(--text-primary);">
          </div>
          <div>
            <label style="display: block; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px;">Reorden (%)</label>
            <input type="number" id="m-reorden" value="${cfg.umbralReorden}" style="width: 100%; padding: 10px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; color: var(--text-primary);">
          </div>
        </div>
      `,
      footer: `
        <button onclick="cerrarModal()" style="background:transparent; border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cancelar</button>
        <button id="m-save-umbrales" style="background:var(--accent); color:var(--accent-ink); border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">Guardar</button>
      `,
      onOpen: (overlay) => {
        overlay.querySelector('#m-save-umbrales').onclick = async () => {
          const u = parseInt(overlay.querySelector('#m-urgente').value);
          const r = parseInt(overlay.querySelector('#m-reorden').value);
          if (u >= r) return toast('Urgente debe ser menor que Reorden', 'error');
          cfg.umbralUrgente = u;
          cfg.umbralReorden = r;
          await onSave(cfg);
          renderConfiguracion(container, cfg, onSave);
          cerrarModal();
        };
      },
    });
  };

  // --- LÓGICA ETIQUETAS (VER, EDITAR, ELIMINAR) ---

  container.querySelectorAll('.btn-ver-etq').forEach((btn) => {
    btn.onclick = () => {
      const emp = cfg.etiquetas.empresas.find((e) => e.id === btn.dataset.id);
      if (!emp) return;

      const previewHTML = `
        <div style="display: flex; gap: 10px; margin-bottom: 16px; justify-content: center;">
          <button id="tab-ver-prod" style="background: var(--accent); color: var(--accent-ink); border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Producto</button>
          <button id="tab-ver-caja" style="background: var(--surface-3); color: var(--text-primary); border: 1px solid var(--border); padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Caja</button>
        </div>
        <div id="preview-container" style="display: flex; justify-content: center; overflow-x: auto; padding: 10px;"></div>
      `;

      // Render fiel de la etiqueta de Producto
      const renderProd = () => {
        const w = emp.ancho || 100;
        const h = emp.alto || 150;
        return `
          <div style="background: #fff; color: #000; width: ${w}mm; height: ${h}mm; padding: 3mm; border-radius: 2px; font-family: Arial, sans-serif; border: 1.5px solid #000; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2mm;">
              <div style="flex: 1;">
                <div style="font-size: 10pt; font-weight: bold; text-decoration: underline;">PRODUCTO DEMO (CAJA X 12)</div>
                <div style="font-size: 11pt; font-weight: bold; margin-top: 1mm;">PT-0001</div>
              </div>
              ${emp.logo ? `<img src="${emp.logo}" style="height: 12mm; max-width: 30mm; object-fit: contain;">` : `<div style="font-size: 10pt; font-weight: bold;">LOGO</div>`}
            </div>
            <div style="display: flex; gap: 2mm; flex: 1;">
              <div style="width: 50%; border: 1px solid #000; padding: 1.5mm; font-size: 7pt; line-height: 1.2;">
                <b>CONTENIDO:</b><br>• Artículo de prueba
              </div>
              <div style="width: 50%; display: flex; flex-direction: column; justify-content: space-between;">
                 <div>
                   <div style="display: flex; gap: 1mm; justify-content: center; margin-bottom: 1mm;">
                      <div style="border:1px solid #000; width:4mm; height:4mm;"></div>
                      <div style="border:1px solid #000; width:4mm; height:4mm;"></div>
                   </div>
                   <div style="font-size: 6pt; text-align: center; font-weight: bold; margin-bottom: 1mm;">INVIMA:<br>${esc(emp.invima || 'N/A')}</div>
                   <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; margin-bottom: 1mm;">LOTE: <b>OP-0001</b></div>
                   <div style="display: flex; gap: 1mm;">
                     <div style="border: 1px solid #000; padding: 1mm; font-size: 6pt; flex: 1;">FAB: 10/26</div>
                     <div style="border: 1px solid #000; padding: 1mm; font-size: 6pt; flex: 1;">VENC: 09/29</div>
                   </div>
                 </div>
              </div>
            </div>
            <div style="font-size: 5.5pt; margin-top: 1.5mm; text-align: center; border-top: 1px solid #000; padding-top: 1mm;">
              <b>${esc(emp.razon || '')}</b> | ${esc(emp.dir || '')} | Tel: ${esc(emp.tel || '')}
            </div>
          </div>
        `;
      };

      // Render fiel de la etiqueta de Caja (Copiado exacto de la impresión)
      const renderCaja = () => {
        const w = emp.anchoCaja || 150;
        const h = emp.altoCaja || 100;
        return `
          <div style="background: #fff; color: #000; width: ${w}mm; height: ${h}mm; padding: 3mm; border-radius: 2px; font-family: Arial, sans-serif; border: 1.5px solid #000; box-sizing: border-box; display: flex; flex-direction: column; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2mm;">
              <div style="flex: 1;">
                <div style="font-size: 12pt; font-weight: bold; text-decoration: underline;">PRODUCTO DEMO (CAJA X 12)</div>
                <div style="font-size: 13pt; font-weight: bold; margin-top: 1mm;">PT-0001</div>
              </div>
              ${emp.logo ? `<img src="${emp.logo}" style="height: 18mm; max-width: 40mm; object-fit: contain;">` : `<div style="font-size: 12pt; font-weight: bold;">LOGO</div>`}
            </div>
            <div style="display: flex; justify-content: space-between; flex: 1;">
              <div style="width: 55%; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="display: flex; gap: 1mm; justify-content: center; margin-bottom: 1mm;">
                    <div style="border:1px solid #000; width:6mm; height:6mm;"></div>
                    <div style="border:1px solid #000; width:6mm; height:6mm;"></div>
                    <div style="border:1px solid #000; width:6mm; height:6mm;"></div>
                  </div>
                  <div style="display: flex; gap: 2mm; margin-top: 2mm; margin-bottom: 1mm;">
                    <div style="border: 1px solid #000; padding: 1mm; font-size: 8pt; width: 30mm;">LOTE: <b>OP-0001</b></div>
                  </div>
                  <div style="display: flex; gap: 2mm;">
                    <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; flex: 1;">FAB: 10/26</div>
                    <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; flex: 1;">VENC: 09/29</div>
                  </div>
                  <div style="border: 1px solid #000; padding: 1mm; font-size: 7pt; text-align: center; margin-top: 2mm; width: fit-content;">
                    INVIMA: ${esc(emp.invima || 'N/A')}
                  </div>
                </div>
              </div>
              <div style="width: 40%; display: flex; justify-content: center; align-items: center; border-left: 1px solid #000;">
                <div style="font-size: 18pt; font-weight: bold; text-align: center; line-height: 1.1;">
                  CAJA X 12<br>PAQUETES
                </div>
              </div>
            </div>
            <div style="font-size: 6pt; margin-top: 2mm; text-align: center; border-top: 1px solid #000; padding-top: 1mm;">
              <b>${esc(emp.razon || '')}</b> | ${esc(emp.dir || '')} | ${esc(emp.web || '')}
            </div>
          </div>
        `;
      };

      abrirModal({
        title: 'Previsualización de Etiqueta',
        subtitle: emp.nombre,
        size: 'lg',
        body: `<div style="padding: 20px; background: var(--surface-3); border-radius: 8px;">${previewHTML}</div>`,
        footer: `<button onclick="cerrarModal()" style="background:var(--surface-2); border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cerrar</button>`,
        onOpen: (overlay) => {
          const cont = overlay.querySelector('#preview-container');
          const btnProd = overlay.querySelector('#tab-ver-prod');
          const btnCaja = overlay.querySelector('#tab-ver-caja');

          cont.innerHTML = renderProd();

          btnProd.onclick = () => {
            btnProd.style.background = 'var(--accent)';
            btnProd.style.color = 'var(--accent-ink)';
            btnProd.style.border = 'none';
            btnCaja.style.background = 'var(--surface-3)';
            btnCaja.style.color = 'var(--text-primary)';
            btnCaja.style.border = '1px solid var(--border)';
            cont.innerHTML = renderProd();
          };

          btnCaja.onclick = () => {
            btnCaja.style.background = 'var(--accent)';
            btnCaja.style.color = 'var(--accent-ink)';
            btnCaja.style.border = 'none';
            btnProd.style.background = 'var(--surface-3)';
            btnProd.style.color = 'var(--text-primary)';
            btnProd.style.border = '1px solid var(--border)';
            cont.innerHTML = renderCaja();
          };
        },
      });
    };
  });

  // Función compartida para abrir el formulario de Edición/Creación
  const abrirFormularioEmpresa = (emp, isNew = false) => {
    let tempLogo = emp.logo || '';

    abrirModal({
      title: isNew ? 'Nueva Etiqueta' : 'Editar Empresa y Etiqueta',
      subtitle: isNew ? 'Configura los datos para la nueva etiqueta' : emp.nombre,
      size: 'md',
      body: `
        <div style="display: flex; flex-direction: column; gap: 12px; max-height: 60vh; overflow-y: auto; padding-right: 4px;">
          <div><label style="font-size:11px; color:var(--text-muted);">Nombre Corto</label><input type="text" id="e-nombre" value="${esc(emp.nombre)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          <div><label style="font-size:11px; color:var(--text-muted);">Razón Social</label><input type="text" id="e-razon" value="${esc(emp.razon)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
            <div><label style="font-size:11px; color:var(--text-muted);">NIT</label><input type="text" id="e-nit" value="${esc(emp.nit)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
            <div><label style="font-size:11px; color:var(--text-muted);">Registro INVIMA</label><input type="text" id="e-invima" value="${esc(emp.invima)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          </div>
          
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; background: var(--surface-3); padding: 10px; border-radius: 8px; border: 1px dashed var(--border); margin-bottom: 12px;">
            <div style="grid-column: 1 / -1; font-size: 11px; font-weight: 600; color: var(--accent);">Tamaño Etiqueta Producto (mm)</div>
            <div><label style="font-size:11px; color:var(--text-muted);">Ancho</label><input type="number" id="e-ancho" value="${emp.ancho || 100}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
            <div><label style="font-size:11px; color:var(--text-muted);">Alto</label><input type="number" id="e-alto" value="${emp.alto || 150}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; background: var(--surface-3); padding: 10px; border-radius: 8px; border: 1px dashed var(--border);">
            <div style="grid-column: 1 / -1; font-size: 11px; font-weight: 600; color: var(--accent);">Tamaño Etiqueta Caja (mm)</div>
            <div><label style="font-size:11px; color:var(--text-muted);">Ancho</label><input type="number" id="e-ancho-caja" value="${emp.anchoCaja || 150}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
            <div><label style="font-size:11px; color:var(--text-muted);">Alto</label><input type="number" id="e-alto-caja" value="${emp.altoCaja || 100}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          </div>

          <div><label style="font-size:11px; color:var(--text-muted);">Dirección</label><input type="text" id="e-dir" value="${esc(emp.dir)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
            <div><label style="font-size:11px; color:var(--text-muted);">Teléfono</label><input type="text" id="e-tel" value="${esc(emp.tel)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
            <div><label style="font-size:11px; color:var(--text-muted);">Web</label><input type="text" id="e-web" value="${esc(emp.web)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          </div>
          <div><label style="font-size:11px; color:var(--text-muted);">Correos</label><input type="text" id="e-correos" value="${esc(emp.correos)}" style="width:100%; padding:8px; background:var(--surface-2); border:1px solid var(--border); border-radius:6px; color:var(--text-primary);"></div>
          
          <div>
            <label style="font-size:11px; color:var(--text-muted);">Logo (JPG, PNG, WEBP)</label>
            <div style="display:flex; gap:8px; align-items:center; margin-top:4px;">
              <input type="file" id="e-logo-file" accept="image/*" style="display: none;">
              <button id="btn-select-logo" style="background:var(--surface-3); border:1px solid var(--border); color:var(--text-primary); padding:8px 12px; border-radius:6px; cursor:pointer; font-size:12px;">Subir imagen</button>
              <button id="btn-remove-logo" style="background:transparent; border:1px solid var(--border); color:var(--text-muted); padding:8px 12px; border-radius:6px; cursor:pointer; font-size:12px;">Quitar</button>
              <img id="e-logo-preview" src="${tempLogo}" style="display: ${tempLogo ? 'block' : 'none'}; height: 32px; max-width: 100px; background: #fff; border-radius: 4px; padding: 2px; object-fit: contain; margin-left: auto;">
            </div>
          </div>
        </div>
      `,
      footer: `
        <button onclick="cerrarModal()" style="background:transparent; border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cancelar</button>
        <button id="btn-save-emp" style="background:var(--accent); color:var(--accent-ink); border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">${isNew ? 'Crear Etiqueta' : 'Guardar Cambios'}</button>
      `,
      onOpen: (overlay) => {
        overlay.querySelector('#btn-select-logo').onclick = () =>
          overlay.querySelector('#e-logo-file').click();

        overlay.querySelector('#btn-remove-logo').onclick = () => {
          tempLogo = '';
          const preview = overlay.querySelector('#e-logo-preview');
          preview.src = '';
          preview.style.display = 'none';
          overlay.querySelector('#e-logo-file').value = '';
        };

        overlay.querySelector('#e-logo-file').onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;

          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const MAX_WIDTH = 400;
              let scale = 1;
              if (img.width > MAX_WIDTH) scale = MAX_WIDTH / img.width;

              canvas.width = img.width * scale;
              canvas.height = img.height * scale;
              const ctx = canvas.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

              tempLogo = canvas.toDataURL('image/webp', 0.75);
              const preview = overlay.querySelector('#e-logo-preview');
              preview.src = tempLogo;
              preview.style.display = 'block';
            };
            img.src = event.target.result;
          };
          reader.readAsDataURL(file);
        };

        overlay.querySelector('#btn-save-emp').onclick = async () => {
          emp.nombre = overlay.querySelector('#e-nombre').value;
          emp.razon = overlay.querySelector('#e-razon').value;
          emp.nit = overlay.querySelector('#e-nit').value;
          emp.invima = overlay.querySelector('#e-invima').value;
          emp.ancho = parseInt(overlay.querySelector('#e-ancho').value) || 100;
          emp.alto = parseInt(overlay.querySelector('#e-alto').value) || 150;
          emp.anchoCaja = parseInt(overlay.querySelector('#e-ancho-caja').value) || 150;
          emp.altoCaja = parseInt(overlay.querySelector('#e-alto-caja').value) || 100;
          emp.dir = overlay.querySelector('#e-dir').value;
          emp.tel = overlay.querySelector('#e-tel').value;
          emp.web = overlay.querySelector('#e-web').value;
          emp.correos = overlay.querySelector('#e-correos').value;
          emp.logo = tempLogo;

          if (isNew) {
            cfg.etiquetas.empresas.push(emp);
          }

          await onSave(cfg);
          renderConfiguracion(container, cfg, onSave);
          cerrarModal();
          toast(isNew ? 'Etiqueta creada' : 'Empresa actualizada', 'success');
        };
      },
    });
  };

  // Configurar el botón de Editar de las tarjetas
  container.querySelectorAll('.btn-edit-etq').forEach((btn) => {
    btn.onclick = () => {
      const emp = cfg.etiquetas.empresas.find((e) => e.id === btn.dataset.id);
      if (emp) abrirFormularioEmpresa(emp, false);
    };
  });

  // Configurar el botón de Eliminar
  container.querySelectorAll('.btn-del-etq').forEach((btn) => {
    btn.onclick = () => {
      const emp = cfg.etiquetas.empresas.find((e) => e.id === btn.dataset.id);
      if (!emp) return;

      abrirModal({
        title: 'Eliminar Empresa',
        size: 'sm',
        body: `<p style="font-size:13px; color:var(--text-secondary);">¿Estás seguro de eliminar la configuración de <b>${esc(emp.nombre)}</b>? Esta acción no se puede deshacer.</p>`,
        footer: `
          <button onclick="cerrarModal()" style="background:transparent; border:1px solid var(--border); color:var(--text-primary); padding:8px 16px; border-radius:6px; cursor:pointer;">Cancelar</button>
          <button id="btn-confirm-del-emp" style="background:var(--danger-bg); color:var(--danger); border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">Eliminar</button>
        `,
        onOpen: (overlay) => {
          overlay.querySelector('#btn-confirm-del-emp').onclick = async () => {
            cfg.etiquetas.empresas = cfg.etiquetas.empresas.filter((e) => e.id !== emp.id);
            await onSave(cfg);
            renderConfiguracion(container, cfg, onSave);
            cerrarModal();
            toast('Empresa eliminada', 'success');
          };
        },
      });
    };
  });

  // Botón para agregar nueva etiqueta
  container.querySelector('#btn-add-etiqueta').onclick = () => {
    const nuevaEmpresa = {
      id: 'emp_' + Date.now(),
      nombre: 'Nueva Etiqueta',
      razon: '',
      nit: '',
      dir: '',
      tel: '',
      web: '',
      correos: '',
      invima: '',
      logo: '',
      ancho: 100,
      alto: 150,
      anchoCaja: 150,
      altoCaja: 100,
    };
    // Abrimos directamente el formulario pasándole el flag isNew = true
    abrirFormularioEmpresa(nuevaEmpresa, true);
  };
}
