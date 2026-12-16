// Lógica del formulario (Alpine.js)
function nuevaPaginaLayout(img = null) {
  return { titulo: 'Layout tipo', imgs: [img], incluir: true, fondo: true, alinear: 'derecha', escala: 100, marco: 'sombra', ajuste: 'completa', callouts: [] };
}
function nuevoEstado() {
  return {
    v: 1, marca: 'CMT',
    portada: { zona: 'Zona Carnemart', plaza: '', punto: '' },
    tituloLamina: '',
    footerLogos: ['carnemart', 'lapastora', 'valley', 'meatmarket', 'casahernandez'],
    incluir: { portada: true, condiciones: true, indicadores: true, calles: true, caracteristicas: true },
    cond: { operacion: 'Arrendamiento', vigencia: '10 años', gracia: '', anticipada: '', deposito: '', incremento: 'INPC',
      rentaOriginal: '', rentaNegociada: '', otros: '', estrategia: 'crecer',
      mostrarPob: true, nomLocalidad: '', nomMunicipio: '', fuentePob: 'INEGI, Encuesta Intercensal 2025',
      pctHonorarios: 1.5, pctAvaluo: 1, pctTraslado: 2, tasaRenta: 10.5 },
    lev: { titulo: '', fecha: '', zona: '', nombre: '', tipo: '', dom1: '', dom2: '', dom3: '', otroRestriccion: '', marks: {}, incluirOperaciones: false },
    mapas: [
      { titulo: 'Macro localización', imgs: [null], ajuste: 'completa', incluir: true },
      { titulo: 'Macro localización', imgs: [null], ajuste: 'completa', incluir: true },
      { titulo: 'Mapeo Niveles Socioeconómicos', imgs: [null], ajuste: 'completa', incluir: true },
      { titulo: 'Mapeo carnicería, cremería, pescadería', imgs: [null], ajuste: 'completa', incluir: true },
      { titulo: 'Mapeo Tiendas de Conveniencia', imgs: [null], ajuste: 'completa', incluir: true },
      { titulo: 'Mapeo Negocios de Alimentos', imgs: [null], ajuste: 'completa', incluir: true },
    ],
    ind: { prom: { denues: 455, hab: 43995, viv: 14834 }, area: { denues: '', hab: '', viv: '' }, conteo: '', pobLocalidad: '', pobMunicipio: '',
      giros: [], calles: [], callesTop: 22, resaltarCalle: '', imgA: null, imgB: null, mismasImgs: true, imgA2: null, imgB2: null },
    inm: { operacion: '', superficie: '', frente: '', fondo: '', ubicacion: '', imgSat: null, img1: null, img2: null, fotosExtra: [] },
    viab: [
      { titulo: 'Panorama Expansión', imgs: [null], ajuste: 'completa', incluir: true, callouts: [] },
      { titulo: 'Expediente final de sitio', imgs: [null], ajuste: 'completa', incluir: true, sinBarra: true,
        callouts: [{ texto: '', resaltar: false, auto: 'renta' }, { texto: '', resaltar: true }] },
    ],
    cons: { tipo: 'Terreno', titulo: '', slides: [], layout: [nuevaPaginaLayout()], tabla: { titulo: '', rows: [], nota: 'PENDIENTE MECÁNICA DE SUELOS PARA DEFINIR MEJORAMIENTO DE TERRENO.', porLamina: 8 } },
  };
}

const PASOS = [
  { k: 'generales', t: 'Generales', i: '①' }, { k: 'condiciones', t: 'Condiciones', i: '②' },
  { k: 'levantamiento', t: 'Levantamiento', i: '③' }, { k: 'mapas', t: 'Localización y mapas', i: '④' },
  { k: 'indicadores', t: 'Indicadores', i: '⑤' }, { k: 'inmueble', t: 'El inmueble', i: '⑥' },
  { k: 'viabilidad', t: 'Viabilidad', i: '⑦' }, { k: 'construccion', t: 'Construcción', i: '⑧' },
  { k: 'generar', t: 'Revisar y generar', i: '⑨' },
];
const SEC_PASO = { generales: 'generales', condiciones: 'condiciones', levantamiento: 'condiciones', mapas: 'mapas', indicadores: 'indicadores', inmueble: 'inmueble', viabilidad: 'viabilidad', construccion: 'construccion' };

function app() {
  return {
    s: nuevoEstado(), pasos: PASOS, paso: 'generales', urls: {}, dims: {}, draftId: null, drafts: [], verMis: false,
    activo: null, recorte: null, MARCOS: [['ninguno', 'Sin marco'], ['linea', 'Línea azul'], ['sombra', 'Sombra'], ['redondo', 'Esquinas redondas'], ['marco', 'Marco blanco']], aviso: '', avisoTipo: 'ok', ocupado: '', zoom: 0.42, guardado: '', pegarTabla: '', ayudaPdf: false,
    LEV_GROUPS, LEV_GENERALES, LEV_OPERACIONES, ESTRATEGIAS, MAPA_TIPOS, VIAB_TIPOS, LOGOS, CONS_TEMPLATES,

    async init() {
      this.drafts = await Store.listDrafts();
      const last = localStorage.getItem('gc-ultimo');
      if (last && this.drafts.find((d) => d.id === last)) await this.abrir(last); else this.nuevo(false);
      let t; this.$watch('s', () => { clearTimeout(t); t = setTimeout(() => this.guardar(), 700); });
      document.addEventListener('paste', (e) => this.onPaste(e));
      this.ajustarZoom(); window.addEventListener('resize', () => this.ajustarZoom());
    },
    ajustarZoom() { const w = this.$refs.prev ? this.$refs.prev.clientWidth - 24 : 560; this.zoom = Math.max(0.2, Math.min(0.75, w / 1333)); },

    // ---------- proyectos ----------
    nuevo(confirmar = true) {
      if (confirmar && !confirm('¿Empezar una presentación nueva? La actual queda guardada en "Mis presentaciones".')) return;
      this.s = nuevoEstado(); this.draftId = 'p' + Date.now().toString(36); this.normalizarMarcos(); this.paso = 'generales';
      this.verMis = false;
    },
    nombreProyecto() { return [this.s.marca, this.s.portada.punto || this.s.lev.nombre || 'Sin nombre'].join(' · '); },
    async guardar() {
      if (!this.draftId) return;
      await Store.putDraft(this.draftId, { name: this.nombreProyecto(), updated: Date.now(), state: JSON.parse(JSON.stringify(this.s)) });
      localStorage.setItem('gc-ultimo', this.draftId);
      this.guardado = 'Guardado ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
      this.drafts = await Store.listDrafts();
    },
    async abrir(id) {
      const d = await Store.getDraft(id); if (!d) return;
      const base = nuevoEstado(); this.s = Object.assign(base, d.state);
      for (const k of ['portada', 'incluir', 'cond', 'lev', 'ind', 'inm', 'cons']) this.s[k] = Object.assign(nuevoEstado()[k], d.state[k] || {});
      this.draftId = id; this.normalizarMarcos(); await this.cargarImagenes(); this.verMis = false; localStorage.setItem('gc-ultimo', id);
    },
    async borrar(id) {
      if (!confirm('¿Borrar esta presentación de este navegador? No se puede deshacer.')) return;
      await Store.delDraft(id); this.drafts = await Store.listDrafts(); if (id === this.draftId) this.nuevo(false);
    },
    idsUsados(obj = this.s) { const out = new Set(); JSON.stringify(obj, (k, v) => { if (typeof v === 'string' && v.startsWith('img_')) out.add(v); return v; }); return [...out]; },
    async cargarImagenes() {
      for (const id of this.idsUsados()) if (!this.urls[id]) { const b = await Store.getImage(id); if (b) { this.urls[id] = URL.createObjectURL(b); this.medir(id); } }
    },
    medir(id) { const im = new Image(); im.onload = () => { this.dims[id] = { w: im.naturalWidth, h: im.naturalHeight }; }; im.src = this.urls[id]; },
    async exportar() {
      this.ocupado = 'Preparando archivo…';
      const imgs = {};
      for (const id of this.idsUsados()) { const b = await Store.getImage(id); if (b) imgs[id] = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }
      const blob = new Blob([JSON.stringify({ tipo: 'presentacion-comite', state: this.s, imgs })], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = this.nombreArchivo() + '.comite.json'; a.click();
      this.ocupado = '';
    },
    async importarProyecto(file) {
      try {
        const d = JSON.parse(await file.text()); if (d.tipo !== 'presentacion-comite') throw 0;
        for (const [id, du] of Object.entries(d.imgs || {})) { const b = await (await fetch(du)).blob(); await Store.putImage(id, b); this.urls[id] = URL.createObjectURL(b); this.medir(id); }
        this.draftId = 'p' + Date.now().toString(36); this.s = Object.assign(nuevoEstado(), d.state); this.normalizarMarcos(); await this.guardar(); this.msg('Presentación abierta.');
      } catch (e) { this.msg('Ese archivo no es una presentación guardada desde esta app.', 'err'); }
    },

    // ---------- imágenes ----------
    U(id) { return id ? this.urls[id] : null; },
    async guardarImagen(fileOrBlob) {
      if (!fileOrBlob) throw new Error('El portapapeles no trae una imagen');
      const conLimite = (pr, ms, txt) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error(txt)), ms))]);
      let blob;
      try { blob = await conLimite(Importers.image(fileOrBlob), 20000, 'Tardó demasiado en procesar la imagen'); }
      catch (e) { console.warn('Se usa la imagen original:', e); blob = fileOrBlob; }
      const id = 'img_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      this.urls[id] = URL.createObjectURL(blob); this.medir(id);
      try { await conLimite(Store.putImage(id, blob), 10000, 'El navegador no respondió al guardar'); }
      catch (e) { console.warn(e); this.msg('La imagen sí se puso, pero este navegador no la pudo guardar para después (' + e.message + '). Usa "Guardar archivo" antes de cerrar.', 'err'); }
      return id;
    },
    async conImagen(texto, obj, key, fuente) {
      this.ocupado = texto;
      try { obj[key] = await this.guardarImagen(await fuente()); }
      catch (e) { console.error(e); this.msg('No se pudo poner la imagen: ' + (e.message || e) + '\nPrueba con "Elegir archivo".', 'err'); }
      finally { this.ocupado = ''; }
    },
    seleccionar(obj, key) { this.activo = { obj, key }; },
    esActivo(obj, key) { return this.activo && this.activo.obj === obj && this.activo.key === key; },
    elegir(obj, key) {
      this.seleccionar(obj, key);
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = () => { if (inp.files[0]) this.conImagen('Cargando imagen…', obj, key, async () => inp.files[0]); };
      inp.click();
    },
    async soltar(ev, obj, key) {
      const f = [...(ev.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) await this.conImagen('Cargando imagen…', obj, key, async () => f);
      else this.msg('Eso no parece una imagen. Arrastra un archivo JPG o PNG.', 'err');
    },
    async onPaste(e) {
      const tag = (e.target.tagName || '').toLowerCase();
      const items = [...(e.clipboardData?.items || [])];
      const item = items.find((i) => i.kind === 'file' && i.type.startsWith('image/')) || items.find((i) => i.type.startsWith('image/'));
      if (!item) {
        if (this.activo && tag !== 'textarea' && tag !== 'input') this.msg('Lo que copiaste no es una imagen. Copia la captura (por ejemplo con Windows + Shift + S) y vuelve a pegar.', 'err');
        return;
      }
      if ((tag === 'textarea' || tag === 'input') && !this.activo) return;
      if (!this.activo) { this.msg('Primero da clic en el recuadro de la imagen y luego pega con Ctrl + V.', 'err'); return; }
      e.preventDefault();
      const { obj, key } = this.activo; const file = item.getAsFile();
      await this.conImagen('Pegando imagen…', obj, key, async () => file);
    },
    quitar(obj, key) { obj[key] = null; },
    async agregarFotos(arr) {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
      inp.onchange = async () => { this.ocupado = 'Cargando fotos…'; try { for (const f of inp.files) arr.push(await this.guardarImagen(f)); } catch (e) { this.msg('No se pudo cargar una foto: ' + e.message, 'err'); } finally { this.ocupado = ''; } };
      inp.click();
    },

    // ---------- listas de láminas ----------
    agregarLamina(lista, titulo, extra = {}) { lista.push(Object.assign({ titulo, imgs: [null], ajuste: 'completa', incluir: true, callouts: [], marco: 'ninguno' }, extra)); },
    mover(lista, i, d) { const j = i + d; if (j < 0 || j >= lista.length) return; const [x] = lista.splice(i, 1); lista.splice(j, 0, x); },
    eliminar(lista, i) { if (confirm('¿Quitar esta lámina?')) lista.splice(i, 1); },
    async importarPdf(file, destino) {
      try {
        const pages = await Importers.pdfPages(file, (i, n) => { this.ocupado = `Leyendo PDF… página ${i} de ${n}`; });
        for (const [i, b] of pages.entries()) {
          const id = await this.guardarImagen(b);
          if (destino === 'cons') this.s.cons.slides.push({ pdf: true, sec: `PDF ${file.name} · pág. ${i + 1}`, imgs: [id], incluir: true, marco: 'sombra' });
          else this.s.viab.push({ titulo: '', imgs: [id], ajuste: 'completa', incluir: true, sinBarra: true, callouts: [], marco: 'sombra', fondo: true, alinear: 'derecha', escala: 100 });
        }
        this.msg(`Listo: agregué ${pages.length} página(s) del PDF como láminas.`);
      } catch (e) { console.error(e); this.msg('No pude leer ese PDF.', 'err'); }
      this.ocupado = '';
    },

    normalizarMarcos() {
      (this.s.mapas || []).forEach((x) => { if (!x.marco) x.marco = 'ninguno'; });
      (this.s.viab || []).forEach((x) => { if (!x.marco) x.marco = x.sinBarra ? 'sombra' : 'ninguno'; if (x.fondo === undefined) x.fondo = true; if (!x.alinear) x.alinear = 'derecha'; if (!x.escala) x.escala = 100; });
      const c = this.s.cons;
      if (!c.layout) {
        // borradores anteriores: las fotos de las láminas fijas pasan a páginas del Layout tipo
        c.layout = [];
        (c.slides || []).filter((x) => !x.pdf).forEach((x) => (x.imgs || []).filter(Boolean).forEach((id) => { const pg = nuevaPaginaLayout(id); pg.titulo = [x.sec, x.lab].filter(Boolean).join(' ').trim() || 'Layout tipo'; pg.marco = x.marco || 'sombra'; c.layout.push(pg); }));
        if (!c.layout.length) c.layout = [nuevaPaginaLayout()];
      }
      c.slides = (c.slides || []).filter((x) => x.pdf);
      c.slides.forEach((x) => { if (!x.marco) x.marco = 'sombra'; });
      c.layout.forEach((x) => { if (!x.marco) x.marco = 'sombra'; if (x.fondo === undefined) x.fondo = true; if (!x.alinear) x.alinear = 'derecha'; if (!x.escala) x.escala = 100; });
    },
    // ---------- recorte ----------
    abrirRecorte(obj, key) { this.recorte = { obj, key, url: this.U(obj[key]), sel: null, drag: null }; },
    _pt(ev) { const r = this.$refs.cropImg.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)) }; },
    cropDown(ev) { ev.preventDefault(); const p = this._pt(ev); this.recorte.drag = p; this.recorte.sel = { x: p.x, y: p.y, w: 0, h: 0 }; },
    cropMove(ev) { const R = this.recorte; if (!R || !R.drag) return; const p = this._pt(ev); R.sel = { x: Math.min(p.x, R.drag.x), y: Math.min(p.y, R.drag.y), w: Math.abs(p.x - R.drag.x), h: Math.abs(p.y - R.drag.y) }; },
    cropUp() { if (this.recorte) this.recorte.drag = null; },
    selStyle() { const z = this.recorte?.sel; return z ? `left:${z.x * 100}%;top:${z.y * 100}%;width:${z.w * 100}%;height:${z.h * 100}%` : ''; },
    async aplicarRecorte(auto = false) {
      const R = this.recorte; if (!R) return;
      if (!auto && (!R.sel || R.sel.w < 0.02 || R.sel.h < 0.02)) { this.msg('Primero arrastra sobre la imagen para marcar la parte que quieres conservar.', 'err'); return; }
      const { obj, key } = R; this.recorte = null;
      await this.conImagen('Recortando…', obj, key, async () => {
        const blob = await (await fetch(this.U(obj[key]))).blob();
        return auto ? Importers.autoTrim(blob) : Importers.crop(blob, R.sel);
      });
    },
    aplicarDisenoViab(m) { this.s.viab.forEach((x) => { x.fondo = m.fondo; x.alinear = m.alinear; x.escala = m.escala; x.marco = m.marco; }); this.msg('Fondo, alineación, tamaño y marco aplicados a todas las láminas de Viabilidad.'); },
    aplicarMarcoATodas(lista, m) { lista.forEach((x) => (x.marco = m)); this.msg('Marco aplicado a todas las láminas de esta sección.'); },

    // ---------- Excel ----------
    async importarExcel(files) {
      const avisos = [];
      for (const f of files) {
        this.ocupado = 'Leyendo ' + f.name + '…';
        try {
          const r = await Importers.excel(f);
          if (r.tipo === 'ficha') { this.aplicarFicha(r); avisos.push(r.formato === '2026'
            ? `✔ Datos Sociodemográficos y Giros: ${r.ind.giros?.length || 0} giros, ${this.fmtN(r.ind.areaDenues)} Denues, ${this.fmtN(r.ind.areaHab)} habitantes y ${this.fmtN(r.ind.areaViv)} viviendas en 1.5 km.`
            : `✔ Ficha Potencial: ${r.ind.giros?.length || 0} giros y ${r.ind.calles?.length || 0} calles cargados.`); }
          else if (r.tipo === 'lev') { this.aplicarLev(r); avisos.push(`✔ Formato de Levantamiento: ${Object.keys(r.lev.marks).length} casillas marcadas.`); }
          avisos.push(...(r.avisos || []));
        } catch (e) { console.error(e); avisos.push('✖ No pude leer ' + f.name); }
      }
      this.ocupado = ''; this.msg(avisos.join('\n'), avisos.some((a) => a.startsWith('✖')) ? 'err' : 'ok');
    },
    aplicarFicha(r) {
      const d = this.s.ind, x = r.ind, nuevo = r.formato === '2026';
      if (x.giros?.length) d.giros = x.giros;
      if (nuevo) { d.calles = []; this.s.incluir.calles = false; } else if (x.calles?.length) { d.calles = x.calles; this.s.incluir.calles = true; }
      if (x.areaDenues != null) d.area.denues = x.areaDenues; if (x.areaHab != null) d.area.hab = x.areaHab; if (x.areaViv != null) d.area.viv = x.areaViv;
      if (x.pobLocalidad != null) d.pobLocalidad = x.pobLocalidad;
      if (x.pobMunicipio != null && (nuevo || !d.pobMunicipio)) d.pobMunicipio = x.pobMunicipio;
      if (nuevo) d.conteo = x.conteo || ''; else if (x.conteo != null && !d.conteo) d.conteo = x.conteo;
      if (x.prom) for (const k of ['denues', 'hab', 'viv']) if (x.prom[k] != null) d.prom[k] = x.prom[k];
      if (r.gen.punto && !this.s.portada.punto) this.s.portada.punto = String(r.gen.punto);
      if (r.gen.punto && !d.resaltarCalle) d.resaltarCalle = String(r.gen.punto);
    },
    aplicarLev(r) {
      const L = this.s.lev, x = r.lev;
      for (const k of ['titulo', 'fecha', 'zona', 'nombre', 'tipo', 'dom1', 'dom2', 'dom3', 'otroRestriccion']) if (x[k]) L[k] = String(x[k]);
      L.marks = x.marks;
      if (/^lp|pastora/i.test(x.tipo || '') || x.marks['concepto.Pastora']) this.cambiarMarca('LP', false);
      else if (/cmt|carne/i.test(x.tipo || '') || x.marks['concepto.Carnemart']) this.cambiarMarca('CMT', false);
      if (!this.s.portada.punto && x.nombre) this.s.portada.punto = String(x.nombre);
      if (x.marks['inmueble.Local'] && !x.marks['inmueble.Terreno']) this.s.cons.tipo = 'Local';
      else if (x.marks['inmueble.Terreno']) this.s.cons.tipo = 'Terreno';
      if (x.marks['inmueble.Propio']) this.s.cond.operacion = 'Compra';
    },

    // ---------- reglas ----------
    cambiarMarca(m, conMsg = true) {
      const z = this.s.portada.zona;
      this.s.marca = m;
      if (!z || /^zona (carnemart|la pastora)$/i.test(z)) this.s.portada.zona = m === 'LP' ? 'Zona La Pastora' : 'Zona Carnemart';
    },
    setMark(k, v) { if (this.s.lev.marks[k] === v || (v === true && this.s.lev.marks[k])) delete this.s.lev.marks[k]; else this.s.lev.marks[k] = v; this.s.lev.marks = { ...this.s.lev.marks }; },
    aplicarPlantillaCons(tipo) {
      // Ya no hay láminas fijas: el tipo sólo define si la sección sale o no. Se conservan las páginas del PDF de Proyectos.
      const c = this.s.cons; c.tipo = tipo;
      c.slides = (c.slides || []).filter((x) => x.pdf);
      if (!c.layout || !c.layout.length) c.layout = [nuevaPaginaLayout()];
    },
    agregarPaginaLayout() { this.s.cons.layout.push(nuevaPaginaLayout()); },
    quitarPaginaLayout() { const L = this.s.cons.layout; if (L.length > 1) L.pop(); else L[0].imgs = [null]; },
    async subirLayout(files) {
      const L = this.s.cons.layout; const vacia = () => L.find((p) => !(p.imgs || []).some(Boolean));
      for (const f of files) {
        if (/pdf$/i.test(f.name) || f.type === 'application/pdf') {
          try {
            const pages = await Importers.pdfPages(f, (i, n) => { this.ocupado = `Leyendo PDF… página ${i} de ${n}`; });
            for (const b of pages) { const id = await this.guardarImagen(b); const v = vacia(); if (v) v.imgs = [id]; else L.push(nuevaPaginaLayout(id)); }
            this.msg(`Listo: agregué ${pages.length} página(s) del PDF al Layout tipo.`);
          } catch (e) { console.error(e); this.msg('No pude leer ese PDF.', 'err'); }
        } else if (f.type.startsWith('image/')) {
          this.ocupado = 'Cargando imagen…';
          try { const id = await this.guardarImagen(f); const v = vacia(); if (v) v.imgs = [id]; else L.push(nuevaPaginaLayout(id)); }
          catch (e) { this.msg('No se pudo cargar la imagen: ' + e.message, 'err'); }
        }
      }
      this.ocupado = '';
    },
    aplicarDisenoLayout(m) { this.s.cons.layout.forEach((x) => { x.fondo = m.fondo; x.alinear = m.alinear; x.escala = m.escala; x.marco = m.marco; }); this.msg('Diseño aplicado a todas las páginas del Layout tipo.'); },
    rentaCallout() {
      const o = slideHelpers.num(this.s.cond.rentaOriginal), n = slideHelpers.num(this.s.cond.rentaNegociada);
      if (!o || !n || o === n) return '';
      const d = o - n; return `${d > 0 ? 'Reducción' : 'Incremento'} de ${slideHelpers.money(Math.abs(d))} de ${this.s.cond.operacion === 'Compra' ? 'precio' : 'renta'}`;
    },
    pegarExtras() {
      const rows = Importers.parsePasted(this.pegarTabla);
      if (!rows.length) { this.msg('No encontré filas. Copia en Excel las columnas Concepto, Unidad, Cantidad, P.U. e Importe y pégalas aquí.', 'err'); return; }
      this.s.cons.tabla.rows.push(...rows); this.pegarTabla = ''; this.msg(`Agregué ${rows.length} concepto(s).`);
    },
    totalExtras() { return this.s.cons.tabla.rows.reduce((a, r) => a + (slideHelpers.importe(r) || 0), 0); },

    // ---------- láminas / vista previa ----------
    get estadoParaLaminas() {
      const s = JSON.parse(JSON.stringify(this.s));
      (s.viab || []).forEach((v) => (v.callouts || []).forEach((c) => { if (c.auto === 'renta' && !c.texto) c.texto = this.rentaCallout(); }));
      return s;
    },
    get laminas() { return buildSlides(this.estadoParaLaminas, (id) => this.U(id), (id) => this.dims[id]); },
    get laminasPaso() {
      const all = this.laminas; if (this.paso === 'generar') return all;
      const sec = SEC_PASO[this.paso]; return all.filter((l) => l.sec === sec);
    },
    get titulo() { return slideHelpers.titulo(this.s); },
    nombreArchivo() {
      const base = [slideHelpers.prefijo(this.s), this.s.portada.punto || this.s.lev.nombre || 'Sitio'].join('_');
      const n = slideHelpers.num(this.s.cond.rentaNegociada), o = slideHelpers.num(this.s.cond.rentaOriginal);
      let suf = '';
      if (n && o && n !== o) suf = `_${this.s.cond.operacion === 'Compra' ? 'Precio' : 'Renta'}_negociada_a_${n.toLocaleString('en-US').replace(/,/g, '_')}`;
      return (base + suf).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_\- ]+/g, '').replace(/\s+/g, '_');
    },
    async generarPdf() {
      this.ayudaPdf = false;
      const root = document.getElementById('print-root');
      root.innerHTML = this.laminas.map((l) => l.html).join('');
      await Promise.all([...root.querySelectorAll('img')].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
      const t = document.title; document.title = this.nombreArchivo();
      setTimeout(() => { window.print(); document.title = t; }, 150);
    },
    // PowerPoint: cada lámina se toma como imagen de alta calidad (se ve idéntica al PDF)
    async descargarPptx() {
      const lams = this.laminas;
      if (!lams.length) { this.msg('Todavía no hay láminas para exportar.', 'err'); return; }
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-20000px;top:0;width:1333px;height:750px;overflow:hidden;';
      document.body.appendChild(host);
      try {
        const pptx = new PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE'; pptx.title = this.nombreArchivo(); pptx.company = 'Grupo BAFAR · Expansión';
        for (const [i, l] of lams.entries()) {
          this.ocupado = `Preparando PowerPoint… lámina ${i + 1} de ${lams.length}`;
          host.innerHTML = l.html; const el = host.firstElementChild;
          await Promise.all([...host.querySelectorAll('img')].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
          const data = await htmlToImage.toJpeg(el, { quality: 0.92, pixelRatio: 2, width: 1333, height: 750, backgroundColor: '#ffffff' });
          pptx.addSlide().addImage({ data, x: 0, y: 0, w: 13.333, h: 7.5 });
        }
        this.ocupado = 'Guardando archivo…';
        await pptx.writeFile({ fileName: this.nombreArchivo() + '.pptx' });
        this.msg(`Listo: se descargó ${this.nombreArchivo()}.pptx con ${lams.length} láminas. Búscalo en tu carpeta de Descargas.`);
      } catch (e) { console.error(e); this.msg('No se pudo crear el PowerPoint: ' + (e.message || e), 'err'); }
      finally { host.remove(); this.ocupado = ''; }
    },
    irA(p) { this.paso = p; this.activo = null; this.$nextTick(() => { document.querySelector('.form')?.scrollTo(0, 0); this.ajustarZoom(); }); },
    sig(d) { const i = this.pasos.findIndex((p) => p.k === this.paso); const j = Math.min(this.pasos.length - 1, Math.max(0, i + d)); this.irA(this.pasos[j].k); },
    msg(t, tipo = 'ok') { this.aviso = t; this.avisoTipo = tipo; clearTimeout(this._mt); this._mt = setTimeout(() => (this.aviso = ''), tipo === 'err' ? 9000 : 6000); },
    fmtN(v) { const n = slideHelpers.num(v); return n === null ? '' : n.toLocaleString('es-MX'); },
    money(v) { return slideHelpers.money(v, 2); },
  };
}
