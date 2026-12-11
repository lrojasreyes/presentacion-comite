// Lectura de Excel (Ficha Potencial y Formato de Levantamiento), PDF e imágenes — todo dentro del navegador
(function () {
  const norm = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const val = (ws, a) => ws && ws[a] ? ws[a].v : undefined;
  const findSheet = (wb, ...names) => {
    for (const n of names) { const k = wb.SheetNames.find((s) => norm(s) === norm(n)); if (k) return wb.Sheets[k]; }
    for (const n of names) { const k = wb.SheetNames.find((s) => norm(s).includes(norm(n))); if (k) return wb.Sheets[k]; }
    return null;
  };
  function cellsOf(ws) {
    const out = []; if (!ws || !ws['!ref']) return out;
    const r = XLSX.utils.decode_range(ws['!ref']);
    for (let R = r.s.r; R <= r.e.r; R++) for (let C = r.s.c; C <= r.e.c; C++) {
      const a = XLSX.utils.encode_cell({ r: R, c: C }); if (ws[a] && ws[a].v !== undefined && ws[a].v !== null && ws[a].v !== '') out.push({ a, R, C, v: ws[a].v });
    }
    return out;
  }
  // lista "etiqueta / cantidad" a partir de una tabla dinámica (busca la fila de encabezado y baja hasta "Total general")
  function pivotList(ws) {
    const cells = cellsOf(ws); if (!cells.length) return { rows: [], total: null };
    let start = cells.find((c) => /etiquetas de fila|^giro$/.test(norm(c.v)));
    let col, row;
    if (start) { col = start.C; row = start.R + 1; }
    else { const first = cells.find((c) => typeof c.v === 'string' && typeof val(ws, XLSX.utils.encode_cell({ r: c.R, c: c.C + 1 })) === 'number'); if (!first) return { rows: [], total: null }; col = first.C; row = first.R; }
    const rows = []; let total = null;
    for (let R = row; R < row + 600; R++) {
      const l = val(ws, XLSX.utils.encode_cell({ r: R, c: col })); const v = val(ws, XLSX.utils.encode_cell({ r: R, c: col + 1 }));
      if (l === undefined && v === undefined) { if (rows.length) break; else continue; }
      if (/total general/.test(norm(l))) { total = v; break; }
      if (typeof v === 'number' && l !== undefined && String(l).trim()) rows.push({ l: String(l).trim(), v });
    }
    return { rows, total };
  }

  // Formato 2026 "Datos Sociodemográficos y Giros": hojas Indicadores + Tabla Giros (se lee por nombre de fila)
  function readFicha2026(wb) {
    const out = { tipo: 'ficha', formato: '2026', ind: { calles: [] }, gen: {}, avisos: [] };
    const nz = (v) => (typeof v === 'number' && v !== 0) ? v : (typeof v === 'string' && v.trim() && !isNaN(+v.replace(/,/g, '')) && +v.replace(/,/g, '') !== 0 ? +v.replace(/,/g, '') : null);
    // filas etiqueta -> valores de las columnas siguientes
    const rowsByLabel = (ws) => {
      const m = {}; for (const c of cellsOf(ws)) if (typeof c.v === 'string') {
        const k = norm(c.v); if (m[k]) continue;
        m[k] = [1, 2, 3].map((d) => val(ws, XLSX.utils.encode_cell({ r: c.R, c: c.C + d })));
      } return m;
    };
    const ind = findSheet(wb, 'Indicadores');
    if (ind) {
      const m = rowsByLabel(ind); const g = (k) => (m[norm(k)] || [])[0];
      out.gen.zonaExcel = g('Zona'); out.gen.punto = g('Punto');
      out.ind.pobMunicipio = nz(g('Pob. Municipio')); out.ind.pobLocalidad = nz(g('Pob. Localidad'));
      out.ind.areaDenues = nz(g('No. Denues INEGI')); out.ind.areaHab = nz(g('Pob. Zona')); out.ind.areaViv = nz(g('No. Viv. Zona'));
      out.ind.conteo = nz(g('Conteo Fisico'));
    }
    const tg = findSheet(wb, 'Tabla Giros');
    if (tg) {
      const m = rowsByLabel(tg); const r = (k) => m[norm(k)] || [];
      const [pd, ad, cf] = r('Total Denues'), [ph, ah] = r('Total Habitantes'), [pv, av] = r('Total Viviendas');
      out.ind.prom = { denues: nz(pd), hab: nz(ph), viv: nz(pv) };
      out.ind.areaDenues = nz(ad) ?? out.ind.areaDenues; out.ind.areaHab = nz(ah) ?? out.ind.areaHab; out.ind.areaViv = nz(av) ?? out.ind.areaViv;
      out.ind.conteo = nz(cf) ?? out.ind.conteo;
      out.ind.pobMunicipio = nz(r('Población Municipio')[0]) ?? out.ind.pobMunicipio;
      out.ind.pobLocalidad = nz(r('Población Localidad')[0]) ?? out.ind.pobLocalidad;
      const p = pivotList(tg); out.ind.giros = p.rows; if (p.total != null) out.ind.areaDenues = p.total;
    }
    if (!out.ind.conteo) out.ind.conteo = '';
    return out;
  }

  function readFicha(wb) {
    const out = { tipo: 'ficha', ind: {}, gen: {}, avisos: [] };
    const res = findSheet(wb, 'Resumen Giros');
    if (res) {
      out.gen.zonaExcel = val(res, 'C1'); out.gen.punto = val(res, 'G3');
      out.ind.pobLocalidad = val(res, 'C2'); out.ind.areaHab = val(res, 'E2'); out.ind.areaViv = val(res, 'G2');
    }
    const ficha = findSheet(wb, 'Ficha Potencial (OC 15000)', 'Ficha Potencial');
    if (ficha) {
      out.ind.areaDenues = out.ind.areaDenues ?? val(ficha, 'AY3');
      out.ind.pobLocalidad = out.ind.pobLocalidad ?? val(ficha, 'G4');
      out.ind.areaHab = out.ind.areaHab ?? val(ficha, 'Q4'); out.ind.areaViv = out.ind.areaViv ?? val(ficha, 'AE4');
      out.gen.punto = out.gen.punto ?? val(ficha, 'D9');
    }
    const g = findSheet(wb, 'Grafica x Giros');
    if (g) { const p = pivotList(g); out.ind.giros = p.rows; if (p.total != null) out.ind.areaDenues = p.total; }
    else if (res) { const p = pivotList(res); out.ind.giros = p.rows; }
    const c = findSheet(wb, 'Grafica x Calle');
    if (c) out.ind.calles = pivotList(c).rows;
    const comp = findSheet(wb, 'Comparativo vs Prom');
    if (comp) {
      out.ind.prom = { denues: val(comp, 'D5'), hab: val(comp, 'D6'), viv: val(comp, 'D7') };
      out.ind.conteo = val(comp, 'G5'); out.ind.pobMunicipio = val(comp, 'D9');
      out.avisos.push('Revisa "Conteo físico" y "Población municipio": vienen de la hoja Comparativo vs Prom y a veces no están actualizados.');
    }
    return out;
  }

  function isMarked(cell) {
    if (!cell) return false;
    if (typeof cell.v === 'string' && /^\s*x\s*$/i.test(cell.v)) return true;
    const s = cell.s; if (!s || !s.patternType || s.patternType === 'none') return false;
    const fg = s.fgColor || {};
    if (fg.rgb && /^(FF)?FFFFFF$/i.test(fg.rgb)) return false;
    if (fg.theme === 0 && !(fg.tint < -0.1)) return false;
    if (fg.rgb || fg.theme !== undefined || fg.indexed !== undefined) return true;
    return false;
  }
  function readLev(wb) {
    const ws = findSheet(wb, 'Nuevo Formato') || wb.Sheets[wb.SheetNames[0]];
    const out = { tipo: 'lev', lev: { marks: {} }, avisos: [] };
    const cells = cellsOf(ws);
    const fmtDate = (v) => v instanceof Date ? v.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }) : (v ?? '');
    const t = val(ws, 'C2'); if (t) out.lev.titulo = String(t).replace(/^formato de levantamiento:\s*/i, '').trim();
    out.lev.fecha = fmtDate(val(ws, 'L5')); out.lev.zona = val(ws, 'AJ5') ?? ''; out.lev.nombre = val(ws, 'L7') ?? ''; out.lev.tipo = val(ws, 'AJ7') ?? '';
    out.lev.dom1 = val(ws, 'D11') ?? ''; out.lev.dom2 = val(ws, 'D13') ?? ''; out.lev.dom3 = val(ws, 'D15') ?? '';
    const o = val(ws, 'AK15'); if (o) out.lev.otroRestriccion = String(o);
    // casillas: se verifica que la etiqueta esté junto a la casilla; si no, se busca la etiqueta en la hoja
    for (const g of LEV_GROUPS) for (const op of g.opts) {
      let addr = op.cell; const d = XLSX.utils.decode_cell(addr);
      const lab = val(ws, XLSX.utils.encode_cell({ r: d.r, c: d.c + 2 }));
      if (!lab || norm(lab).slice(0, 6) !== norm(op.k).slice(0, 6)) {
        const hit = cells.find((c) => typeof c.v === 'string' && norm(c.v).slice(0, 8) === norm(op.k).slice(0, 8));
        if (hit) addr = XLSX.utils.encode_cell({ r: hit.R, c: Math.max(0, hit.C - 2) });
      }
      if (isMarked(ws[addr])) out.lev.marks[g.key + '.' + op.k] = true;
    }
    for (const gg of LEV_GENERALES) {
      if (isMarked(ws['AV' + gg.row])) out.lev.marks['gen.' + gg.k] = 'Si';
      else if (isMarked(ws['AX' + gg.row])) out.lev.marks['gen.' + gg.k] = 'No';
    }
    return out;
  }


  // Detecta el contenido de una página (quita márgenes blancos y el pie de página tipo "Bafar · … · 2/8")
  function trimCanvas(cv, quitarPie = true) {
    const W = cv.width, H = cv.height, cx = cv.getContext('2d');
    const d = cx.getImageData(0, 0, W, H).data;
    const ink = (i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; return Math.min(r, g, b) < 232 || (Math.max(r, g, b) - Math.min(r, g, b) > 18 && Math.min(r, g, b) < 245); };
    const rows = [];
    for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x += 2) { if (ink((y * W + x) * 4) && ++n > 2) break; } if (n > 2) rows.push(y); }
    if (!rows.length) return null;
    let top = rows[0], bottom = rows[rows.length - 1];
    if (quitarPie) {
      for (let k = rows.length - 2; k >= 0; k--) {
        if (rows[k + 1] - rows[k] >= 0.06 * H) { if (bottom - rows[k + 1] <= 0.10 * H) bottom = rows[k]; break; }
        if (bottom - rows[k] > 0.10 * H) break;
      }
    }
    let left = W, right = 0;
    for (let y = top; y <= bottom; y += 2) for (let x = 0; x < W; x++) if (ink((y * W + x) * 4)) { if (x < left) left = x; break; }
    for (let y = top; y <= bottom; y += 2) for (let x = W - 1; x >= 0; x--) if (ink((y * W + x) * 4)) { if (x > right) right = x; break; }
    if (right <= left) return null;
    const pad = Math.round(Math.max(W, H) * 0.012);
    left = Math.max(0, left - pad); top = Math.max(0, top - pad); right = Math.min(W - 1, right + pad); bottom = Math.min(H - 1, bottom + pad);
    const out = document.createElement('canvas'); out.width = right - left + 1; out.height = bottom - top + 1;
    const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0, 0, out.width, out.height);
    o.drawImage(cv, left, top, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  async function blobToCanvas(blob) {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('No se pudo leer la imagen')); i.src = URL.createObjectURL(blob); });
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(im, 0, 0); return cv;
  }
  const toJpg = (cv) => new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9));

  window.Importers = {
    async excel(file) {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { cellStyles: true, cellDates: true });
      const names = wb.SheetNames.map(norm);
      if (names.some((n) => n.includes('nuevo formato')) || names.includes('formato')) return readLev(wb);
      if (names.includes('tabla giros') || (names.includes('indicadores') && names.some((n) => n.includes('base datos')))) return readFicha2026(wb);
      if (names.some((n) => n.includes('ficha potencial') || n.includes('resumen giros') || n.includes('grafica x giros'))) return readFicha(wb);
      // último intento: buscar el título del formato
      const first = wb.Sheets[wb.SheetNames[0]];
      if (cellsOf(first).some((c) => /formato de levantamiento/i.test(String(c.v)))) return readLev(wb);
      return { tipo: 'desconocido', avisos: ['No reconocí este Excel. Por ahora leo la "Ficha Potencial" y el "Formato de Levantamiento".'] };
    },
    // Reduce la imagen para que el PDF no pese de más (máx. 2400 px por lado)
    async image(fileOrBlob, max = 2400) {
      // 1) método rápido; 2) si falla, método clásico con <img>
      let src, w0, h0;
      try { src = await createImageBitmap(fileOrBlob); w0 = src.width; h0 = src.height; }
      catch (e) {
        src = await new Promise((res, rej) => {
          const im = new Image(); const u = URL.createObjectURL(fileOrBlob);
          im.onload = () => res(im); im.onerror = () => rej(new Error('El navegador no pudo leer la imagen (formato ' + (fileOrBlob.type || 'desconocido') + ')'));
          im.src = u;
        });
        w0 = src.naturalWidth; h0 = src.naturalHeight;
      }
      const k = Math.min(1, max / Math.max(w0, h0));
      const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(src, 0, 0, w, h);
      const out = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.88));
      if (!out) throw new Error('No se pudo convertir la imagen');
      return out;
    },
    async pdfPages(file, onProgress, recortar = true) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const out = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i); const vp0 = page.getViewport({ scale: 1 });
        const scale = 2000 / Math.max(vp0.width, vp0.height); const vp = page.getViewport({ scale });
        const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: cx, viewport: vp }).promise;
        const t = recortar ? trimCanvas(cv, true) : null;
        out.push(await toJpg(t || cv));
        onProgress && onProgress(i, pdf.numPages);
      }
      return out;
    },
    async autoTrim(blob) { const cv = await blobToCanvas(blob); const t = trimCanvas(cv, true); return t ? toJpg(t) : blob; },
    async crop(blob, r) {
      const cv = await blobToCanvas(blob);
      const x = Math.round(r.x * cv.width), y = Math.round(r.y * cv.height), w = Math.max(2, Math.round(r.w * cv.width)), h = Math.max(2, Math.round(r.h * cv.height));
      const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(cv, x, y, w, h, 0, 0, w, h);
      return toJpg(o);
    },
    // Tabla pegada desde Excel (columnas separadas por tabulador)
    parsePasted(text) {
      const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
      const rows = [];
      for (const l of lines) {
        let c = l.split('\t').map((x) => x.trim());
        if (/^concepto$/i.test(c[0]) || /^concepto$/i.test(c[1] || '')) continue;
        if (/^\d+$/.test(c[0]) && c.length >= 6) c = c.slice(1);
        if (/^total$/i.test(c[0]) || /^total$/i.test(c[c.length - 2] || '')) continue;
        rows.push({ concepto: c[0] || '', unidad: c[1] || '', cantidad: c[2] || '', pu: c[3] || '', importe: c[4] || '' });
      }
      return rows;
    },
  };
})();
