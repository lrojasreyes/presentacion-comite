// Construye las láminas (HTML) a partir de los datos del formulario.
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nl = (v) => esc(v).replace(/\n/g, '<br>');
  const num = (v) => { const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; };
  const fmt = (v, d = 0) => { const n = num(v); return n === null ? esc(v) : n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const money = (v, d = 0) => { const n = num(v); return n === null ? '' : '$' + n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  function prefijo(s) { return s.marca === 'LP' ? 'LP' : 'CMT'; }
  function titulo(s) {
    if (s.tituloLamina && s.tituloLamina.trim()) return s.tituloLamina.trim();
    const p = [s.portada.plaza, s.portada.punto].filter(Boolean);
    return `${prefijo(s)} ${s.portada.plaza || ''}${s.portada.punto ? ' – ' + s.portada.punto : ''}`.trim();
  }
  function tituloCons(s) {
    if (s.cons.titulo && s.cons.titulo.trim()) return s.cons.titulo.trim();
    return titulo(s).replace(/\s+–\s+/g, ' ');
  }

  // Encabezado superior (sustituye al cintillo inferior con logos)
  function footer(s, sub) {
    return `<div class="hd"><div class="hd-t">${esc(titulo(s))}</div>${sub ? `<div class="hd-s">${esc(sub)}</div>` : ''}</div>`;
  }
  const frame = '<div class="frame"></div>';
  const img = (U, id, cls = '', fit = 'contain') => id && U(id) ? `<div class="cell${fit === 'cover' ? ' cover' : ''}"><img class="${cls}" src="${U(id)}"></div>` : '';
  const mk = (m, def = 'ninguno') => ' mk-' + ((m && m !== 'auto') ? m : def);

  // ---------- 1. Portada ----------
  function portada(s) {
    return `<div class="slide cover"><img class="cover-bg" src="assets/portada.jpg">
      <div class="cover-txt"><div class="cz">${esc(s.portada.zona)}</div><div class="cp">${esc(s.portada.plaza)}</div><div class="cs">${esc(s.portada.punto)}</div></div></div>`;
  }

  // ---------- 2. Condiciones + levantamiento ----------
  function box(on) { return `<span class="bx${on ? ' on' : ''}"></span>`; }
  function grp(s, g) {
    const m = s.lev.marks || {};
    let h = `<div class="lg"><div class="lt">${esc(g.title)}</div>`;
    for (const o of g.opts) {
      const extra = g.key === 'restricciones' && o.k === 'Otro' && s.lev.otroRestriccion ? `: ${esc(s.lev.otroRestriccion)}` : '';
      h += `<div class="lo">${box(m[g.key + '.' + o.k])}<span>${esc(o.k)}${extra}</span></div>`;
    }
    return h + '</div>';
  }
  function levantamiento(s) {
    const G = (k) => grp(s, LEV_GROUPS.find((g) => g.key === k));
    const m = s.lev.marks || {};
    const gen = LEV_GENERALES.map((g) => `<div class="lo gen"><span>${esc(g.k)}</span>${box(m['gen.' + g.k] === 'Si')}${box(m['gen.' + g.k] === 'No')}</div>`).join('');
    let ops = '';
    if (s.lev.incluirOperaciones) {
      ops = `<div class="lev-ops"><div class="ops-t">Operaciones</div><div class="ops-g">` + LEV_OPERACIONES.map((g) =>
        `<div class="lg"><div class="lt">${esc(g.title)}</div>` + g.opts.map((o) => `<div class="lo">${box(m[g.key + '.' + o])}<span>${esc(o)}</span></div>`).join('') + '</div>').join('') + '</div></div>';
    }
    const dom = [s.lev.dom1, s.lev.dom2, s.lev.dom3].filter((d) => d && String(d).trim()).map((d) => `<span class="fld">${esc(d)}</span>`).join('');
    const orden = ['concepto', 'zona', 'inmueble', 'ubicacion', 'flujo', 'restricciones', 'anclas', 'estacionamiento', 'subestacion', 'paleta'];
    const genH = `<div class="lg"><div class="lt">Generales: <span class="sn">Si&nbsp;&nbsp;No</span></div>${gen}</div>`;
    return `<div class="lev-h">FORMATO DE LEVANTAMIENTO: ${esc(s.lev.titulo || s.lev.nombre || s.portada.punto)}</div>
    <div class="lev ${s.lev.incluirOperaciones ? 'withops' : ''}">
      <div class="lev-top">
        <span class="lk">Fecha Solicitud</span><span class="fld c">${esc(s.lev.fecha)}</span>
        <span class="lk">Zona</span><span class="fld c">${esc(s.lev.zona)}</span>
        <span class="lk">Nombre de la Tienda</span><span class="fld c">${esc(s.lev.nombre)}</span>
        <span class="lk">Tipo Tienda</span><span class="fld c">${esc(s.lev.tipo)}</span>
        <span class="lk">Domicilio</span><span class="dom">${dom}</span>
      </div>
      <div class="lev-cols">${orden.map(G).join('')}${genH}${G('surtido')}${G('descarga')}</div>${ops}
    </div>`;
  }
  function matriz(s) {
    const q = ESTRATEGIAS.map((e) => `<div class="mq mq-${e.k}${s.cond.estrategia === e.k ? ' sel' : ''}"><b>${e.t}</b><span>${esc(e.d)}</span>${e.d2 ? `<span>${e.d2}</span>` : ''}</div>`).join('');
    return `<div class="mat"><div class="mat-y">(+) Competencia (-)</div><div class="mat-g">${q}</div><div class="mat-x">(-) Presencia (+)</div></div>`;
  }
  function compraCalc(s) {
    const c = s.cond; const precio = num(c.rentaNegociada) || num(c.rentaOriginal);
    if (!precio) return null;
    const p = (v, d) => { const n = num(v); return n === null ? d : n; };
    const hon = p(c.pctHonorarios, 1.5), ava = p(c.pctAvaluo, 1), tra = p(c.pctTraslado, 2), tasa = p(c.tasaRenta, 10.5);
    const gastos = precio * (hon + ava + tra) / 100;
    const total = precio + gastos;
    return { precio, hon, ava, tra, tasa, gHon: precio * hon / 100, gAva: precio * ava / 100, gTra: precio * tra / 100, gastos, total, renta: total * tasa / 100 / 12, pctG: hon + ava + tra };
  }
  function rentaTexto(s) {
    const c = s.cond; const o = num(c.rentaOriginal), n = num(c.rentaNegociada);
    const lbl = c.operacion === 'Compra' ? 'Precio de compra' : 'Renta';
    if (o && n && n !== o) {
      const pct = ((o - n) / o * 100);
      const verbo = n < o ? 'disminución' : 'incremento';
      return `${lbl}: <b>${money(o)}</b> <mark>Negociada a ${money(n)} con ${verbo} del ${Math.abs(pct).toFixed(1)}%</mark>`;
    }
    if (n || o) return `${lbl}: <b>${money(n || o)}</b>`;
    return '';
  }
  function poblacionTexto(s) {
    const L = num(s.ind.pobLocalidad), M = num(s.ind.pobMunicipio);
    if (!L && !M) return '';
    const parts = [];
    if (L) parts.push(`Población localidad${s.cond.nomLocalidad ? ' (' + esc(s.cond.nomLocalidad) + ')' : ''}: <b>${fmt(L)}</b> hab.`);
    if (M) parts.push(`Población municipio${s.cond.nomMunicipio ? ' (' + esc(s.cond.nomMunicipio) + ')' : ''}: <b>${fmt(M)}</b> hab.`);
    return parts.join('<br>') + (s.cond.fuentePob ? `<br><small class="src">Fuente: ${esc(s.cond.fuentePob)}</small>` : '');
  }
  function condiciones(s) {
    const c = s.cond;
    const items = [];
    const pob = s.cond.mostrarPob !== false ? poblacionTexto(s) : '';
    if (c.operacion) items.push(`Tipo Operación: ${esc(c.operacion)}`);
    if (c.vigencia) items.push(`Vigencia: ${esc(c.vigencia)}`);
    if (c.gracia) items.push(`Periodo Gracia: ${esc(c.gracia)}`);
    if (c.anticipada) items.push(`Renta Anticipada: ${esc(c.anticipada)}`);
    if (c.deposito) items.push(`Depósito en Garantía: ${esc(c.deposito)}`);
    if (c.incremento) items.push(`Incremento Anual : ${esc(c.incremento)}`);
    const r = rentaTexto(s); if (r) items.push(r);
    if (c.operacion === 'Compra') {
      const k = compraCalc(s);
      if (k) {
        items.push(`Estimación gastos notariales (${k.pctG.toLocaleString('es-MX')}%): <b>${money(k.gastos)}</b>`);
        items.push(`Renta equivalente mensual: <mark>${money(k.renta)}</mark>`);
      }
    }
    (c.otros || '').split('\n').map((x) => x.trim()).filter(Boolean).forEach((x) => items.push(esc(x)));
    return `<div class="slide std nohd">${frame}<div class="bd cond">
      <div class="cond-l"><div class="h1">${esc(titulo(s))}<br>Condiciones Generales:</div>
        ${pob ? `<div class="pob">${pob}</div>` : ''}<ul class="bul">${items.map((i) => `<li>${i}</li>`).join('')}</ul>${matriz(s)}</div>
      <div class="cond-r">${levantamiento(s)}</div></div></div>`;
  }

  // ---------- Láminas de imagen (mapas, viabilidad) ----------
  function imageSlide(s, U, it, defaultSub) {
    const ids = (it.imgs || []).filter((id) => id && U(id));
    if (!ids.length) return null;
    const fit = it.ajuste === 'llenar' ? 'cover' : 'contain';
    const calls = (it.callouts || []).filter((c) => c.texto && c.texto.trim());
    const esc = Math.max(30, Math.min(100, parseInt(it.escala) || 100));
    const al = it.alinear || 'centro';
    const pics = `<div class="pics n${ids.length}${mk(it.marco)}" style="--esc:${esc}%">${ids.map((id) => img(U, id, '', fit)).join('')}</div>`;
    const callH = calls.length ? `<div class="calls">${calls.map((c) => `<div class="call${c.resaltar ? ' hl' : ''}">${nl(c.texto)}</div>`).join('')}</div>` : '';
    const bg = it.fondo ? '<img class="slide-bg" src="assets/fondo_bafar.jpg">' : '';
    const body = `<div class="bd imgs al-${al}${calls.length ? ' withcalls' : ''}">${pics}${callH}</div>`;
    if (it.sinBarra) return `<div class="slide std nobar${it.fondo ? ' conbg' : ''}">${bg}${frame}${body}</div>`;
    return `<div class="slide std${it.fondo ? ' conbg' : ''}">${bg}${frame}${body}${footer(s, it.titulo || defaultSub)}</div>`;
  }

  // ---------- Indicadores ----------
  function barChart(rows, w, h, opts = {}) {
    if (!rows.length) return '';
    if (opts.reverse) rows = rows.slice().reverse();
    const gid = 'gx' + Math.random().toString(36).slice(2, 8);
    const max0 = Math.max(...rows.map((r) => r.v), 1);
    const max = (() => { const raw = max0 / 5, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))); const st = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag; return Math.ceil(max0 / st) * st; })();
    const lw = opts.labelW ?? 150, top = 6, rh = (h - top - 22) / rows.length;
    const bw = w - lw - 46;
    let g = '';
    rows.forEach((r, i) => {
      const y = top + i * rh, bh = Math.max(3, rh * (opts.excel ? 0.7 : 0.62)), L = (r.v / max) * bw;
      const lab = r.l.length > (opts.cut || 30) ? r.l.slice(0, (opts.cut || 30) - 1) + '…' : r.l;
      g += `<text x="${lw - 6}" y="${y + rh / 2 + 4}" text-anchor="end" class="bl">${esc(lab)}</text>`;
      g += `<rect x="${lw}" y="${y + (rh - bh) / 2}" width="${L}" height="${bh}" class="bb"${opts.excel ? ` style="fill:url(#${gid})"` : ''}/>`;
      g += `<text x="${lw + L + 5}" y="${y + rh / 2 + 4}" class="bv">${fmt(r.v)}</text>`;
    });
    const raw = max / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), stepN = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag;
    const top2 = Math.ceil(max / stepN) * stepN, ticks = Math.round(top2 / stepN); let ax = '';
    for (let t = 0; t <= ticks; t++) {
      const x = lw + (bw * t) / ticks, val = stepN * t;
      ax += `<line x1="${x}" y1="${top}" x2="${x}" y2="${h - 20}" class="gl"/><text x="${x}" y="${h - 5}" text-anchor="middle" class="bv">${fmt(val)}</text>`;
    }
    const defs = opts.excel ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7fb8"/><stop offset=".55" stop-color="#1f5f93"/><stop offset="1" stop-color="#174a73"/></linearGradient></defs>` : '';
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${defs}${ax}${g}</svg>`;
  }
  // Calcula el ancho de la columna derecha para que las imágenes llenen todo el alto
  const BODY_W = 1285, BODY_H = 640, GAP = 14;
  function autoImgs(U, D, a, b) {
    const ids = [a, b].filter((id) => id && U(id));
    if (!ids.length) return { html: '', w: 0 };
    const ar = ids.map((id) => { const d = D && D(id); return d && d.w && d.h ? d.w / d.h : 1.5; });
    const H = BODY_H - (ids.length - 1) * GAP;
    let W = H / ar.reduce((t, r) => t + 1 / r, 0);
    const minW = 260, maxW = BODY_W - 18 - 500;
    W = Math.max(minW, Math.min(maxW, W));
    const hs = ar.map((r) => W / r);
    const tot = hs.reduce((t, h) => t + h, 0) + (ids.length - 1) * GAP;
    const k = tot > BODY_H ? (BODY_H - (ids.length - 1) * GAP) / (tot - (ids.length - 1) * GAP) : 1; // si son muy altas, se reducen
    const w = Math.round(W * k);
    const html = `<div class="ind-r auto" style="flex:0 0 ${w}px;width:${w}px">${ids.map((id, i) => `<img src="${U(id)}" style="width:${w}px;height:${Math.round(hs[i] * k)}px">`).join('')}</div>`;
    return { html, w };
  }
  function rightImgs(U, a, b) {
    const A = a && U(a), B = b && U(b);
    if (!A && !B) return '';
    return `<div class="ind-r${A && B ? ' two' : ''}">${A ? `<img src="${A}">` : ''}${B ? `<img src="${B}">` : ''}</div>`;
  }
  function topRows(list, n, otrosLabel = 'Otros') {
    const rows = (list || []).filter((r) => r && r.l && r.v !== '' && r.v !== null).map((r) => ({ l: String(r.l), v: num(r.v) || 0 }));
    if (rows.length <= n) return rows;
    const head = rows.slice(0, n - 1); const rest = rows.slice(n - 1).reduce((a, r) => a + r.v, 0);
    return [...head, { l: otrosLabel, v: rest }];
  }
  function indicadores(s, U, D) {
    const d = s.ind;
    const R = autoImgs(U, D, d.imgA, d.imgB);
    const leftW = BODY_W - (R.w ? R.w + 18 : 0);
    const angosto = leftW < 760, muyAngosto = leftW < 620;
    const rows = topRows(d.giros, 22);
    const total = (d.giros || []).reduce((a, r) => a + (num(r.v) || 0), 0);
    const hasR = !!R.w;
    const conteo = num(d.conteo) ? fmt(d.conteo) : '-';
    // Comparativo con la misma cuadrícula y colores del Excel origen
    const comp = `<table class="cmpx">
      <tr class="h"><th>Comparativo Datos (1.5 Km)</th><th>Prom. CMT</th><th>Area a 1.5<br>km Punto</th><th>Conteo<br>Fisico</th></tr>
      <tr><td>Total Denues</td><td>${fmt(d.prom.denues)}</td><td>${fmt(d.area.denues)}</td><td class="c">${conteo}</td></tr>
      <tr><td>Total Habitantes</td><td>${fmt(d.prom.hab)}</td><td>${fmt(d.area.hab)}</td><td></td></tr>
      <tr><td>Total Viviendas</td><td>${fmt(d.prom.viv)}</td><td>${fmt(d.area.viv)}</td><td></td></tr>
      <tr class="p"><td>Población Municipio</td><td>${fmt(d.pobMunicipio)}</td><td></td><td></td></tr>
      <tr class="p"><td>Población Localidad</td><td>${fmt(d.pobLocalidad)}</td><td></td><td></td></tr></table>`;
    const tbl = `<table class="pvx"><tr class="h"><th>Etiquetas de fila</th><th>Suma de Cantidad</th></tr>${rows.map((r) => `<tr><td>${esc(r.l)}</td><td>${fmt(r.v)}</td></tr>`).join('')}
      <tr class="t"><td>Total general</td><td>${fmt(total)}</td></tr></table>`;
    // la tabla y la gráfica se reparten el espacio que deja la imagen
    const tblW = Math.round((leftW - 22) * (hasR ? 0.44 : 0.42));
    const cw = Math.max(200, leftW - 22 - tblW - 26);
    const lblW = Math.round(Math.min(175, cw * 0.38));
    const cls = `indx${hasR ? '' : ' nor'}${angosto ? ' ang' : ''}${muyAngosto ? ' mang' : ''}`;
    return `<div class="slide std">${frame}<div class="bd ${cls}">
      <div class="ix-l">${comp}
        <div class="ix-row" style="grid-template-columns:${tblW}px 1fr"><div class="ix-t">${tbl}</div><div class="ix-g">${barChart(rows, cw, 445, { labelW: lblW, cut: Math.max(14, Math.round(lblW / 6.2)), reverse: true, excel: true })}</div></div>
      </div>${R.html}
      </div>${footer(s, 'Indicadores')}</div>`;
  }
  function calles(s, U) {
    const d = s.ind;
    const n = Math.max(5, Math.min(30, parseInt(d.callesTop) || 22));
    const rows = (d.calles || []).filter((r) => r && r.l).slice(0, n).map((r) => ({ l: String(r.l), v: num(r.v) || 0 }));
    if (!rows.length) return null;
    const total = (d.calles || []).reduce((a, r) => a + (num(r.v) || 0), 0);
    const hl = (d.resaltarCalle || '').trim().toUpperCase();
    const A = d.mismasImgs ? d.imgA : d.imgA2, B = d.mismasImgs ? d.imgB : d.imgB2;
    const hasR = (A && U(A)) || (B && U(B));
    const tbl = `<table class="pv calle"><tr><th>Calle / Avenida</th><th>Cantidad</th></tr>${rows.map((r) => `<tr class="${hl && r.l.toUpperCase().includes(hl) ? 'hl' : ''}"><td>${esc(r.l)}</td><td>${fmt(r.v)}</td></tr>`).join('')}
      <tr class="tot"><td>Total general</td><td>${fmt(total)}</td></tr></table>`;
    return `<div class="slide std">${frame}<div class="bd ind cal${hasR ? '' : ' nor'}">
      <div class="ind-l"><div class="tw">${tbl}</div></div>
      <div class="ind-c">${barChart(rows, hasR ? 400 : 760, 620, { labelW: 190, cut: 30 })}</div>${rightImgs(U, A, B)}
      </div>${footer(s, 'Indicadores · Principales Avenidas – Mayor Densidad de U. Económicas')}</div>`;
  }

  // ---------- Características del inmueble ----------
  function caracteristicas(s, U) {
    const d = s.inm;
    const rows = [['Tipo Operación', d.operacion || (s.cond.operacion === 'Compra' ? 'Compra' : 'Renta')],
      ['Superficie Actual', d.superficie], ['Frente', d.frente], ['Fondo', d.fondo]].filter((r) => r[1]);
    const link = d.ubicacion ? `<div><b>Ubicación:</b> <a href="${esc(d.ubicacion)}">${esc(d.ubicacion)}</a></div>` : '';
    const has = [d.imgSat, d.img1, d.img2].some((x) => x && U(x)) || [d.superficie, d.frente, d.fondo, d.ubicacion].some((x) => x && String(x).trim());
    if (!has) return null;
    const r1 = d.img1 && U(d.img1), r2 = d.img2 && U(d.img2);
    return `<div class="slide std">${frame}<div class="bd car">
      <div class="car-l"><div class="car-t">${rows.map((r) => `<div><b>${r[0]}:</b> ${esc(r[1])}</div>`).join('')}${link}</div>
        ${d.imgSat && U(d.imgSat) ? `<img class="rnd" src="${U(d.imgSat)}">` : ''}</div>
      <div class="car-r${r1 && r2 ? ' two' : ''}">${r1 ? `<img class="rnd" src="${r1}">` : ''}${r2 ? `<img class="rnd" src="${r2}">` : ''}</div>
      </div>${footer(s, 'Características')}</div>`;
  }
  function fotosExtra(s, U, ids) {
    const v = ids.filter((id) => id && U(id));
    if (!v.length) return null;
    return `<div class="slide std">${frame}<div class="bd fotos n${v.length}">${v.map((id) => `<img class="rnd" src="${U(id)}">`).join('')}</div>${footer(s, 'Características')}</div>`;
  }

  // ---------- Construcción ----------
  function consHead(s, sec) {
    return `<div class="ch"><div class="ch-t">➢ ${esc(tituloCons(s))}</div><div class="ch-s">${esc(sec)}</div></div>`;
  }
  const bafarLogo = '<img class="cons-logo" src="assets/bafar40_navy.png">';
  function consSlide(s, U, it) {
    const ids = (it.imgs || []).filter((id) => id && U(id));
    const notas = (it.notas || '').trim();
    if (!ids.length && !notas) return null;
    const lines = notas ? notas.split('\n').filter((x) => x.trim()) : [];
    const bullets = lines.map((l) => l.trim().startsWith('-') || l.trim().startsWith('•') ? `<li>${esc(l.trim().replace(/^[-•]\s*/, ''))}</li>` : `<p>${esc(l)}</p>`).join('');
    const txt = (it.lab || bullets) ? `<div class="cs-txt">${it.lab ? `<div class="cs-lab">${esc(it.lab)}</div>` : ''}${bullets.includes('<li>') ? bullets.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>') : bullets}</div>` : '';
    const side = notas && ids.length;
    const fit = it.ajuste === 'llenar' ? 'cover' : 'contain';
    return `<div class="slide cons">${consHead(s, it.sec)}<div class="cs-bd${side ? ' side' : ''}${!notas ? ' nonotes' : ''}">
      ${txt}<div class="pics n${ids.length}${mk(it.marco, 'sombra')}">${ids.map((id) => img(U, id, '', fit)).join('')}</div></div>${bafarLogo}</div>`;
  }
  function consTabla(s) {
    const t = s.cons.tabla; const rows = (t.rows || []).filter((r) => r.concepto && r.concepto.trim());
    if (!rows.length) return [];
    const per = Math.max(3, parseInt(t.porLamina) || 8);
    const total = rows.reduce((a, r) => a + (importe(r) || 0), 0);
    const out = [];
    for (let i = 0; i < rows.length; i += per) {
      const chunk = rows.slice(i, i + per); const last = i + per >= rows.length;
      const trs = chunk.map((r, j) => `<tr><td class="c">${i + j + 1}</td><td>${esc(r.concepto)}</td><td class="c">${esc(r.unidad)}</td><td class="c">${fmt(r.cantidad, 2)}</td><td class="r">${money(r.pu, 2)}</td><td class="r">${money(importe(r), 2)}</td></tr>`).join('');
      out.push(`<div class="slide cons">${consHead(s, t.titulo || CONS_TABLA_TITULO[s.cons.tipo] || '')}<div class="cs-bd tbl">
        <table class="ext"><tr><th></th><th>CONCEPTO</th><th>UNIDAD</th><th>CANTIDAD</th><th>P U</th><th>IMPORTE</th></tr>${trs}
        ${last ? `<tr class="tot"><td colspan="5">TOTAL</td><td class="r">${money(total, 2)}</td></tr>` : ''}</table>
        ${last && t.nota ? `<div class="ext-nota">➢ ${esc(t.nota)}</div>` : ''}</div>${bafarLogo}</div>`);
    }
    return out;
  }
  function importe(r) { const i = num(r.importe); if (i !== null) return i; const c = num(r.cantidad), p = num(r.pu); return c !== null && p !== null ? c * p : null; }

  // ---------- Armado ----------
  window.buildSlides = function (s, U, D) {
    const out = [];
    const add = (sec, html, key) => { if (html) out.push({ sec, html, key }); };
    if (s.incluir.portada) add('generales', portada(s), 'portada');
    if (s.incluir.condiciones) add('condiciones', condiciones(s), 'condiciones');
    (s.mapas || []).filter((m) => m.incluir !== false).forEach((m, i) => add('mapas', imageSlide(s, U, m, m.titulo), 'mapa' + i));
    if (s.incluir.indicadores) add('indicadores', indicadores(s, U, D), 'ind1');
    if (s.incluir.calles) add('indicadores', calles(s, U), 'ind2');
    if (s.incluir.caracteristicas) {
      add('inmueble', caracteristicas(s, U), 'car');
      const ex = (s.inm.fotosExtra || []);
      for (let i = 0; i < ex.length; i += 4) add('inmueble', fotosExtra(s, U, ex.slice(i, i + 4)), 'fx' + i);
    }
    (s.viab || []).filter((m) => m.incluir !== false).forEach((m, i) => add('viabilidad', imageSlide(s, U, m, m.titulo), 'viab' + i));
    if (s.cons.tipo && s.cons.tipo !== 'Ninguna') {
      (s.cons.layout || []).filter((m) => m.incluir !== false).forEach((m, i) => add('construccion', imageSlide(s, U, m, m.titulo || 'Layout tipo'), 'lay' + i));
      (s.cons.slides || []).filter((m) => m.incluir !== false && m.pdf).forEach((m, i) =>
        add('construccion', imageSlide(s, U, { imgs: m.imgs, sinBarra: true, ajuste: 'contain', marco: m.marco || 'sombra' }, ''), 'cpdf' + i));
    }
    return out;
  };
  window.slideHelpers = { compraCalc, poblacionTexto, titulo, tituloCons, prefijo, money, num, importe, rentaTexto };
})();
