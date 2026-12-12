/* ================================================================== */
/* Lab: visualizadores (camadas, SVG, recortes, mapas) e o pincel       */
/* (carregado depois de lab.js)                                         */
/* ================================================================== */

const LV = { key: '', sel: 0, want: 0, hidden: new Set(), off: {}, explode: 0, bg: 'checker', original: false, svgEl: null, svgFor: '', svgErr: '', preview: false, cmp: 50, mapMode: 'compare', alpha: 70, compare: false, over: false, picked: null };
const LV_BG = [['checker', 'Xadrez'], ['light', 'Claro'], ['dark', 'Escuro']];
const lvBytes = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(n >= 10485760 ? 0 : 1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const lvLoadImg = (url) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Não consegui abrir a imagem.')); im.src = url; });
const lvBlob = (canvas, type = 'image/png', q) => new Promise((ok) => canvas.toBlob(ok, type, q));
function lvSave(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const lvUploadBlob = (blob, name) => api('/api/refs', { method: 'POST', raw: blob, headers: { 'Content-Type': blob.type, 'X-Filename': encodeURIComponent(name) } });

function lvRender() { if (LB.open && LB.current()) lRenderCard(LB, LB.current()); }

// Imagem de entrada que serve de "antes" para o resultado mostrado
function lvInput(b, sel) {
  const i = b.inputs || {};
  if (i.image) return i.image;
  if (b.feature === 'upscale') return (i.images || [])[sel] || null;
  return (i.images || [])[0] || null;
}

/* ---------- cartão ---------- */

function lvSideHTML(lb, x, panel) {
  const { b, it } = x;
  const f = lFeatOf(b);
  const o = it.outputs[LV.sel] || it.outputs[0];
  const params = [it.variantId ? `modelo: ${it.variantId}` : '', ...Object.entries(it.params || {}).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join('\n');
  const ins = [b.inputs?.image, ...(b.inputs?.images || [])].filter(Boolean);
  const facts = [
    ['Função', f.title],
    o && o.w ? ['Tamanho', `${o.w} × ${o.h} px`] : null,
    it.outputs.length > 1 ? ['Arquivos', `${it.outputs.length} (${lvBytes(it.outputs.reduce((s, y) => s + (y.bytes || 0), 0))})`] : null,
    it.cost != null ? ['Custo', `${it.costEstimated ? '≈ ' : ''}${cost(it.cost)}`] : null,
    ['Criado', `${dayLabel(dayKey(b.createdAt))}, ${hhmm(it.finishedAt || b.createdAt)}`],
  ].filter(Boolean);
  const raster = o && o.ext !== 'svg';
  return `
    <div class="lb-head">
      <span class="lb-model">${avatarHTML(it.family, it.familyName, it.avatar)}<span>${esc(it.familyName)}</span></span>
      ${params ? `<span class="lb-params" data-tip="${esc(params)}" aria-label="Parâmetros enviados">${svg('info', 's16')}</span>` : ''}
      <button class="icon-btn" data-act="lb-close" ${tip('Fechar (Esc)')}>${svg('x', 's20')}</button>
    </div>
    <div class="lb-scroll">
      ${panel}
      ${b.prompt ? `<div class="lb-label"><span>Prompt</span><button data-act="copy-prompt" data-batch="${b.id}" ${tip('Copiar prompt')}>${svg('copy', 's14')}</button></div><p class="lb-prompt">${esc(b.prompt)}</p>` : ''}
      ${ins.length ? `<div class="lb-label"><span>${ins.length > 1 ? 'Imagens de entrada' : 'Imagem de entrada'}</span></div><div class="d3-inputs">${ins.slice(0, 6).map((r) => `<img src="${esc(r.url)}" alt="">`).join('')}${b.inputs.mask ? `<img src="${esc(b.inputs.mask.url)}" alt="" ${tip('Máscara')}>` : ''}${b.inputs.marked ? `<img src="${esc(b.inputs.marked.url)}" alt="" ${tip('Imagem marcada')}>` : ''}</div>` : ''}
      <dl class="lb-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="num">${esc(v)}</dd></div>`).join('')}</dl>
      ${it.note ? `<p class="lb-note">${svg('info', 's14')}<span>${esc(it.note)}</span></p>` : ''}
    </div>
    <div class="lb-foot">
      <div class="lb-actions">
        ${raster ? `<button class="icon-btn" data-act="use-ref" data-item="${it.id}" data-idx="${LV.sel}" ${tip('Levar para o painel do Lab')}>${svg('imageUp')}</button>
        <button class="icon-btn" data-act="lib-save-output" data-item="${it.id}" data-idx="${LV.sel}" ${tip('Salvar na biblioteca de referências')}>${svg('bookmark')}</button>
        <button class="icon-btn" data-act="copy-img" data-item="${it.id}" data-idx="${LV.sel}" ${tip('Copiar imagem')}>${svg('copy')}</button>` : ''}
        <button class="icon-btn" data-act="download" data-item="${it.id}" data-idx="${LV.sel}" ${tip('Baixar este arquivo')}>${svg('download')}</button>
        <button class="icon-btn" data-act="variation" data-item="${it.id}" ${tip('Gerar de novo com os mesmos ajustes')}>${svg('refresh')}</button>
        <button class="icon-btn" data-act="lb-reuse" data-batch="${b.id}" ${tip('Levar para o painel e editar')}>${svg('pencil')}</button>
        <button class="icon-btn" data-act="del-item" data-item="${it.id}" ${tip('Apagar')}>${svg('trash')}</button>
      </div>
      <div class="lb-count num">${lb.i + 1} de ${lb.list.length}</div>
    </div>`;
}

const lvBgSeg = () => `<div class="seg">${LV_BG.map(([k, label]) => `<button class="${LV.bg === k ? 'on' : ''}" data-act="lx-bg" data-v="${k}" ${tip(`Fundo ${label.toLowerCase()} atrás da imagem`)}>${label}</button>`).join('')}</div>`;

// Lista de saídas (recortes, imagens ampliadas): escolhe qual aparece no palco
function lvPickList(it, title) {
  if (it.outputs.length < 2) return '';
  return `<div class="lb-label"><span>${title}</span><a href="/api/items/${it.id}/pack" download data-act="noop" ${tip('Baixar tudo num .zip')}>${svg('download', 's14')}</a></div>
    <div class="lx-list">${it.outputs.map((o, n) => `<div class="lx-row ${n === LV.sel ? 'sel' : ''}" data-act="lx-sel" data-n="${n}" tabindex="0"><span class="lx-thumb checker"><img src="${esc(o.url)}" alt="" loading="lazy"></span><span class="lx-name"><b>${esc(o.name || `Imagem ${n + 1}`)}</b><small class="num">${o.w ? `${o.w} × ${o.h}` : ''}</small></span><button data-act="download" data-item="${it.id}" data-idx="${n}" ${tip('Baixar')}>${svg('download', 's14')}</button></div>`).join('')}</div>`;
}

function lRenderCard(lb, x) {
  const card = $('.lb-card', lb.el);
  const { b, it } = x;
  const key = `${it.id}|${it.outputs.map((o) => o.url).join(',')}`;
  if (LV.key !== key) {
    Object.assign(LV, { key, sel: Math.min(LV.want || 0, it.outputs.length - 1), want: 0, hidden: new Set(), off: {}, explode: 0, original: false, preview: false, cmp: 50, compare: false, over: false, picked: null, svgErr: '' });
    if (LV.svgFor !== key) { LV.svgEl = null; LV.svgFor = ''; }
  }
  const nav = `<button class="lb-nav prev" data-act="lb-prev" ${lb.i === 0 ? 'disabled' : ''} ${tip('Anterior (←)')}>${svg('chevL', 's20')}</button>
    <button class="lb-nav next" data-act="lb-next" ${lb.i >= lb.list.length - 1 ? 'disabled' : ''} ${tip('Próximo (→)')}>${svg('chevR', 's20')}</button>`;
  const view = b.feature === 'layers' ? lvLayers(x) : b.feature === 'svg' ? lvSvg(x) : b.feature === 'cutout' ? lvCutout(x) : b.feature === 'maps' ? lvMaps(x) : lvImage(x);
  card.innerHTML = `<div class="lb-stage lx-stage bg-${LV.bg}">${view.stage}${nav}</div><aside class="lb-side">${lvSideHTML(lb, x, view.panel)}</aside>`;
  if (view.mount) view.mount(card);
  lvFit();
}

// Ajusta o quadro ao espaço do palco, mantendo a proporção
function lvFit() {
  const fit = $('.lx-stage .lx-fit');
  if (!fit) return;
  const stage = fit.closest('.lx-stage');
  const w = Number(fit.dataset.w) || 1; const h = Number(fit.dataset.h) || 1;
  const room = { w: stage.clientWidth - 72, h: stage.clientHeight - 150 };
  const k = Math.max(0.05, Math.min(room.w / w, room.h / h));
  fit.style.width = `${Math.round(w * k)}px`;
  fit.style.height = `${Math.round(h * k)}px`;
  if (fit.classList.contains('lx-layers')) lvPaintLayers();
}
window.addEventListener('resize', () => { if (LB.open) lvFit(); });

/* ---------- camadas ---------- */

function lvLayers(x) {
  const { b, it } = x;
  const c = lCanvasOf(it);
  const input = lvInput(b, 0);
  const stage = `<div class="lx-fit lx-layers" data-w="${c.w}" data-h="${c.h}"><div class="lx-canvas">
      ${it.outputs.map((o, n) => `<img class="lx-layer" data-n="${n}" src="${esc(o.url)}" alt="" draggable="false" style="${lLayerStyle(o, c)}">`).join('')}
      ${LV.original && input ? `<img class="lx-orig" src="${esc(input.url)}" alt="" draggable="false">` : ''}
    </div></div>
    <div class="d3-bar lx-bar">${lvBgSeg()}
      <label class="lx-range" ${tip('Afasta as camadas umas das outras para ver a pilha')}>${svg('layers', 's16')}<input class="range" type="range" min="0" max="100" value="${LV.explode}" data-lv="explode" aria-label="Afastar as camadas"></label>
      ${input ? `<button class="toggle ${LV.original ? 'on' : ''}" data-act="lx-original" aria-pressed="${LV.original}" ${tip('Mostra a imagem original por cima, para comparar')}>${svg('image', 's16')}<span>Original</span></button>` : ''}
      <button class="toggle" data-act="lx-reset" ${tip('Mostrar tudo e devolver as camadas ao lugar')}>${svg('undo', 's16')}</button>
    </div>
    <p class="d3-help">Clique numa parte da imagem para escolher a camada · arraste para mover a camada escolhida</p>`;
  const rows = it.outputs.map((o, n) => ({ o, n })).reverse().map(({ o, n }) => `<div class="lx-row ${n === LV.sel ? 'sel' : ''} ${LV.hidden.has(n) ? 'off' : ''}" data-act="lx-sel" data-n="${n}" tabindex="0">
      <span class="lx-thumb checker"><img src="${esc(o.url)}" alt="" loading="lazy"></span>
      <span class="lx-name"><b>${esc(o.name || (n === 0 ? 'Fundo' : `Camada ${n}`))}</b><small>${esc(o.text ? `“${o.text.replace(/\s+/g, ' ')}”` : o.desc || (n === 0 ? 'Fundo reconstruído' : `Camada ${n}`))}</small></span>
      <button data-act="lx-eye" data-n="${n}" ${tip(LV.hidden.has(n) ? 'Mostrar' : 'Esconder')}>${svg(LV.hidden.has(n) ? 'eyeOff' : 'eye', 's14')}</button>
      <button data-act="lx-solo" data-n="${n}" ${tip('Ver só esta camada')}>${svg('target', 's14')}</button>
      <button data-act="download" data-item="${it.id}" data-idx="${n}" ${tip('Baixar esta camada')}>${svg('download', 's14')}</button></div>`).join('');
  const panel = `<div class="lb-label"><span>Camadas (da frente para o fundo)</span></div><div class="lx-list">${rows}</div>
    <div class="crop-buttons even lx-buttons"><a class="btn line" href="/api/items/${it.id}/pack" download data-act="noop" ${tip('Todas as camadas num .zip, numeradas na ordem de empilhar, com um JSON das posições')}>${svg('download', 's16')}Tudo (.zip)</a>
      <button class="btn line" data-act="lx-flat" ${tip('Baixa um PNG do que está aparecendo agora, com as camadas onde você deixou')}>${svg('image', 's16')}Montagem</button></div>`;
  return { stage, panel, mount: (card) => { lvPaintLayers(); lvBindLayers(card, x); } };
}

function lvPaintLayers() {
  const fit = $('.lx-stage .lx-layers');
  if (!fit) return;
  const t = LV.explode / 100;
  const w = fit.clientWidth; const h = fit.clientHeight;
  const imgs = $$('.lx-layer', fit);
  const mid = (imgs.length - 1) / 2;
  const gap = Math.min(0.17, 1.3 / Math.max(1, imgs.length - 1)); // com muitas camadas, a pilha não cresce sem fim
  fit.classList.toggle('exploded', t > 0);
  $('.lx-canvas', fit).style.transform = t ? `rotateX(${t * 14}deg) rotateY(${-t * 34}deg) scale(${1 - t * 0.22})` : '';
  for (const im of imgs) {
    const n = Number(im.dataset.n);
    const [fx, fy] = LV.off[n] || [0, 0];
    im.style.transform = `translate3d(${fx * w}px, ${fy * h}px, ${t ? (n - mid) * w * gap * t : 0}px)`;
    im.style.visibility = LV.hidden.has(n) ? 'hidden' : '';
    im.classList.toggle('sel', n === LV.sel && t === 0 && imgs.length > 1);
    im.classList.toggle('boxed', t > 0);
  }
}

// Transparência de cada camada, em baixa resolução, para saber em qual delas o clique caiu
const lvAlphaCache = new Map();
async function lvAlpha(url) {
  if (lvAlphaCache.has(url)) return lvAlphaCache.get(url);
  const p = (async () => {
    const im = await lvLoadImg(url);
    const w = Math.min(320, im.naturalWidth); const h = Math.max(1, Math.round((w / im.naturalWidth) * im.naturalHeight));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, w, h);
    return { w, h, data: g.getImageData(0, 0, w, h).data };
  })().catch(() => null);
  lvAlphaCache.set(url, p);
  if (lvAlphaCache.size > 60) lvAlphaCache.delete(lvAlphaCache.keys().next().value);
  return p;
}

// Camada visível mais à frente no ponto (px, py), em frações do quadro
async function lvHit(it, px, py) {
  const c = lCanvasOf(it);
  for (let n = it.outputs.length - 1; n >= 0; n--) {
    if (LV.hidden.has(n)) continue;
    const o = it.outputs[n];
    const [fx, fy] = LV.off[n] || [0, 0];
    const box = o.box ? [o.box[0] / c.w, o.box[1] / c.h, o.box[2] / c.w, o.box[3] / c.h] : [0, 0, 1, 1];
    const u = (px - fx - box[0]) / (box[2] - box[0]); const v = (py - fy - box[1]) / (box[3] - box[1]);
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const a = await lvAlpha(o.url);
    if (!a) continue;
    if (a.data[(Math.floor(v * a.h) * a.w + Math.floor(u * a.w)) * 4 + 3] > 24) return n;
  }
  return -1;
}

function lvBindLayers(card, x) {
  const fit = $('.lx-layers', card);
  let drag = null;
  for (const o of x.it.outputs) lvAlpha(o.url); // adianta a leitura
  fit.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || LV.explode > 0) return;
    const r = fit.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, r, moved: false, from: [...(LV.off[LV.sel] || [0, 0])] };
    fit.setPointerCapture(e.pointerId);
  });
  fit.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    fit.classList.add('grabbing');
    LV.off[LV.sel] = [drag.from[0] + dx / drag.r.width, drag.from[1] + dy / drag.r.height];
    lvPaintLayers();
  });
  const end = async (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    fit.classList.remove('grabbing');
    if (d.moved) return;
    const n = await lvHit(x.it, (e.clientX - d.r.left) / d.r.width, (e.clientY - d.r.top) / d.r.height);
    if (n >= 0 && n !== LV.sel) { LV.sel = n; lvRender(); }
  };
  fit.addEventListener('pointerup', end);
  fit.addEventListener('pointercancel', () => { drag = null; fit.classList.remove('grabbing'); });
}

// PNG do que está na tela: camadas visíveis, cada uma onde foi deixada
async function lvFlatten(it) {
  const c = lCanvasOf(it);
  const canvas = document.createElement('canvas');
  canvas.width = c.w; canvas.height = c.h;
  const g = canvas.getContext('2d');
  for (const [n, o] of it.outputs.entries()) {
    if (LV.hidden.has(n)) continue;
    const im = await lvLoadImg(o.url);
    const [fx, fy] = LV.off[n] || [0, 0];
    const box = o.box || [0, 0, c.w, c.h];
    g.drawImage(im, box[0] + fx * c.w, box[1] + fy * c.h, box[2] - box[0], box[3] - box[1]);
  }
  return lvBlob(canvas);
}

/* ---------- SVG ---------- */

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_DROP = new Set(['script', 'foreignobject', 'iframe', 'object', 'embed', 'audio', 'video', 'animate', 'animatetransform', 'animatemotion', 'set', 'handler', 'listener']);
// Tira do SVG tudo o que executa ou carrega coisa de fora: o arquivo vem de um modelo, não dá para confiar
function lvSanitizeSvg(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) throw new Error('O arquivo SVG veio com defeito e não abre.');
  for (const el of [...root.querySelectorAll('*')]) {
    const tag = el.localName.toLowerCase();
    if (SVG_DROP.has(tag)) { el.remove(); continue; }
    if (tag === 'style') { el.textContent = el.textContent.replace(/@import[^;]+;?/gi, '').replace(/url\(\s*['"]?\s*(?!data:|#)[^)]*\)/gi, 'none'); continue; }
    for (const a of [...el.attributes]) {
      const name = a.name.toLowerCase();
      if (name.startsWith('on')) { el.removeAttribute(a.name); continue; }
      if (name === 'href' || name === 'xlink:href') {
        const v = a.value.trim();
        const ok = tag === 'image' ? /^(data:image\/(png|jpe?g|webp|gif|avif);|https:\/\/|\/media\/)/i.test(v) : /^#/.test(v);
        if (!ok) el.removeAttribute(a.name);
      } else if (name === 'style' && /url\(\s*['"]?\s*(?!data:|#)|expression\(|javascript:/i.test(a.value)) el.removeAttribute(a.name);
    }
  }
  if (!root.getAttribute('viewBox')) {
    const w = parseFloat(root.getAttribute('width')); const h = parseFloat(root.getAttribute('height'));
    if (w > 0 && h > 0) root.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  return document.importNode(root, true);
}

// As camadas do SVG: os filhos diretos (ou os de dentro, quando há um grupo só embrulhando tudo)
function lvSvgLayers(root) {
  const skip = new Set(['defs', 'title', 'desc', 'metadata', 'style']);
  let kids = [...root.children].filter((el) => !skip.has(el.localName));
  while (kids.length === 1 && kids[0].localName === 'g' && kids[0].children.length > 1) kids = [...kids[0].children].filter((el) => !skip.has(el.localName));
  return kids.map((el, i) => {
    const text = el.localName === 'text' ? el.textContent.trim() : (el.querySelector('text') && !el.querySelector('image') ? el.textContent.trim() : '');
    const label = el.getAttribute('data-name') || el.getAttribute('inkscape:label') || el.getAttribute('aria-label') || el.id || '';
    const kind = el.localName === 'text' || (text && el.localName === 'g') ? 'Texto' : el.localName === 'image' || el.querySelector('image') ? 'Imagem' : el.localName === 'g' ? 'Grupo' : 'Forma';
    return { el, kind, name: label || (text ? `“${text.replace(/\s+/g, ' ').slice(0, 40)}”` : `${kind} ${i + 1}`) };
  });
}
// Cada trecho de texto que dá para reescrever
function lvSvgTexts(root) {
  const out = [];
  for (const t of root.querySelectorAll('text')) {
    const spans = [...t.querySelectorAll('tspan')].filter((s) => !s.querySelector('tspan') && s.textContent.trim());
    if (spans.length) out.push(...spans.map((s) => ({ node: s, owner: t }))); else if (t.textContent.trim()) out.push({ node: t, owner: t });
  }
  return out;
}
const lvHex = (v) => { const s = String(v || '').trim(); return /^#[0-9a-f]{6}$/i.test(s) ? s : /^#[0-9a-f]{3}$/i.test(s) ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : ''; };
const lvFill = (node, owner) => lvHex(node.getAttribute('fill') || node.style.fill) || lvHex(owner.getAttribute('fill') || owner.style.fill) || '#000000';

function lvSvg(x) {
  const { it } = x;
  const o = it.outputs.find((y) => y.role === 'svg');
  const pv = it.outputs.find((y) => y.role === 'preview');
  const dims = o || pv || it.outputs[0];
  if (o && LV.svgFor !== LV.key && !LV.svgErr) {
    LV.svgFor = LV.key;
    fetch(o.url).then((r) => r.text()).then((text) => { LV.svgEl = lvSanitizeSvg(text); }).catch((e) => { LV.svgErr = e.message || 'Não consegui abrir o SVG.'; LV.svgFor = ''; }).finally(() => { if (LB.open) lvRender(); });
  }
  const live = !!o && !LV.preview;
  const stage = `<div class="lx-fit lx-svg" data-w="${dims.w || 1}" data-h="${dims.h || 1}">${live ? (LV.svgEl ? '' : LV.svgErr ? '' : '<span class="mini-spin"></span>') : pv ? `<img src="${esc(pv.url)}" alt="">` : ''}</div>
    ${live && LV.svgErr ? `<p class="d3-why">${svg('info', 's14')}<span>${esc(LV.svgErr)} Baixe o arquivo para abrir em outro programa.</span></p>` : ''}
    <div class="d3-bar lx-bar">${lvBgSeg()}${o && pv ? `<div class="seg"><button class="${LV.preview ? '' : 'on'}" data-act="lx-preview" data-v="0" ${tip('O SVG de verdade: dá para editar os textos e esconder camadas')}>SVG editável</button><button class="${LV.preview ? 'on' : ''}" data-act="lx-preview" data-v="1" ${tip('A imagem achatada que o modelo mandou junto')}>Prévia do modelo</button></div>` : ''}</div>`;
  let panel = '';
  if (LV.svgEl) {
    const layers = lvSvgLayers(LV.svgEl);
    const texts = lvSvgTexts(LV.svgEl);
    panel = `<div class="lb-label"><span>Camadas do SVG</span></div>
      <div class="lx-list">${layers.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => { const off = l.el.style.display === 'none'; return `<div class="lx-row ${off ? 'off' : ''}"><span class="lx-kind">${svg(l.kind === 'Texto' ? 'type' : l.kind === 'Imagem' ? 'image' : 'layers', 's14')}</span><span class="lx-name"><b>${esc(l.name)}</b><small>${l.kind}</small></span><button data-act="lx-svg-eye" data-n="${i}" ${tip(off ? 'Mostrar' : 'Esconder')}>${svg(off ? 'eyeOff' : 'eye', 's14')}</button></div>`; }).join('')}</div>
      ${texts.length ? `<div class="lb-label"><span>Textos (edite à vontade)</span></div><div class="lx-texts">${texts.map((t, i) => `<div class="lx-text"><input class="dtext" type="text" value="${esc(t.node.textContent)}" data-lv="svg-text" data-n="${i}" aria-label="Texto ${i + 1}"><input type="color" value="${lvFill(t.node, t.owner)}" data-lv="svg-color" data-n="${i}" ${tip('Cor do texto')}></div>`).join('')}</div>` : '<p class="lb-note"><span>Este SVG não trouxe texto editável.</span></p>'}`;
  }
  panel += `<div class="crop-buttons even lx-buttons">${o ? `<button class="btn line" data-act="lx-svg-save" ${tip('Baixa o SVG com as suas alterações')}>${svg('download', 's16')}SVG</button>` : ''}
    <button class="btn line" data-act="lx-svg-png" ${tip('Baixa um PNG do que está aparecendo')}>${svg('image', 's16')}PNG</button></div>`;
  return { stage, panel, mount: (card) => { if (live && LV.svgEl) { LV.svgEl.setAttribute('width', '100%'); LV.svgEl.setAttribute('height', '100%'); $('.lx-svg', card).appendChild(LV.svgEl); } } };
}

function lvSvgText() {
  const clone = LV.svgEl.cloneNode(true);
  const vb = (clone.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
  if (vb.length === 4) { clone.setAttribute('width', vb[2]); clone.setAttribute('height', vb[3]); }
  if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', SVG_NS);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}
async function lvSvgPng(it) {
  const pv = it.outputs.find((y) => y.role === 'preview');
  if (LV.preview || !LV.svgEl) { if (pv) lvSave(await (await fetch(pv.url)).blob(), `arte-${it.id.slice(-6)}.png`); return; }
  const vb = (LV.svgEl.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
  const w0 = vb.length === 4 ? vb[2] : pv?.w || 1024; const h0 = vb.length === 4 ? vb[3] : pv?.h || 1024;
  const k = Math.max(1, Math.min(4, (pv ? Math.max(pv.w, pv.h) : 2048) / Math.max(w0, h0)));
  const url = URL.createObjectURL(new Blob([lvSvgText()], { type: 'image/svg+xml' }));
  try {
    const im = await lvLoadImg(url);
    const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    lvSave(await lvBlob(c), `arte-${it.id.slice(-6)}.png`);
  } catch { toast('Não consegui transformar este SVG em PNG. Baixe o SVG e exporte em outro programa.', 'error'); } finally { URL.revokeObjectURL(url); }
}

/* ---------- recortes ---------- */

function lvCutout(x) {
  const { b, it } = x;
  const o = it.outputs[LV.sel] || it.outputs[0];
  const input = lvInput(b, 0);
  const canOver = !!input && (b.opts || {}).placement !== 'centered';
  const over = LV.over && canOver;
  const stage = `<div class="lx-fit lx-over" data-w="${o.w || 1}" data-h="${o.h || 1}">${over ? `<img class="dim" src="${esc(input.url)}" alt="">` : ''}<img src="${esc(o.url)}" alt=""></div>
    <div class="d3-bar lx-bar">${lvBgSeg()}${canOver ? `<button class="toggle ${over ? 'on' : ''}" data-act="lx-over" aria-pressed="${over}" ${tip('Mostra o recorte por cima da foto original, apagada')}>${svg('image', 's16')}<span>Sobre a original</span></button>` : ''}</div>`;
  return { stage, panel: lvPickList(it, 'Recortes') };
}

/* ---------- mapas e comparação ---------- */

// Antes e depois com uma divisória que arrasta
function lvCompareHTML(before, after, w, h) {
  return `<div class="lx-fit lx-cmp" data-w="${w || 1}" data-h="${h || 1}"><img src="${esc(before)}" alt="" draggable="false"><div class="lx-cmp-top" style="clip-path:inset(0 0 0 ${LV.cmp}%)"><img src="${esc(after)}" alt="" draggable="false"></div><div class="lx-cmp-line" style="left:${LV.cmp}%"><span>${svg('chevL', 's14')}${svg('chevR', 's14')}</span></div><span class="lx-cmp-tag a">Original</span><span class="lx-cmp-tag b">Resultado</span></div>`;
}
function lvBindCompare(card) {
  const box = $('.lx-cmp', card);
  if (!box) return;
  const set = (e) => {
    const r = box.getBoundingClientRect();
    LV.cmp = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    $('.lx-cmp-top', box).style.clipPath = `inset(0 0 0 ${LV.cmp}%)`;
    $('.lx-cmp-line', box).style.left = `${LV.cmp}%`;
  };
  let down = false;
  box.addEventListener('pointerdown', (e) => { down = true; box.setPointerCapture(e.pointerId); set(e); });
  box.addEventListener('pointermove', (e) => { if (down) set(e); });
  box.addEventListener('pointerup', () => { down = false; });
  box.addEventListener('pointercancel', () => { down = false; });
}

const LV_MAP_HELP = {
  instance_segmentation: 'Cada objeto está pintado de uma cor chapada, sobre fundo preto. Clique numa cor (no modo "Só o mapa") para tirar a máscara daquele objeto e levar para a edição.',
  metric_depth: 'Quanto mais escuro, mais perto da câmera (preto = 0 m); quanto mais claro, mais longe. Use como mapa de profundidade em desfoque, parallax e composição.',
  surface_normals: 'As cores mostram para onde cada superfície aponta: vermelho é o eixo horizontal, verde o vertical e azul a direção da câmera. Serve para reiluminar a cena em programas de composição.',
};

function lvMaps(x) {
  const { b, it } = x;
  const o = it.outputs[LV.sel] || it.outputs[0];
  const input = lvInput(b, 0);
  const task = o.task || (b.opts || {}).task || 'instance_segmentation';
  const mode = input ? LV.mapMode : 'map';
  let stage;
  if (mode === 'compare') stage = lvCompareHTML(input.url, o.url, o.w, o.h);
  else if (mode === 'overlay') stage = `<div class="lx-fit lx-over" data-w="${o.w || 1}" data-h="${o.h || 1}"><img src="${esc(input.url)}" alt=""><img class="lx-blend ${task === 'instance_segmentation' ? 'screen' : ''}" src="${esc(o.url)}" alt="" style="opacity:${LV.alpha / 100}"></div>`;
  else stage = `<div class="lx-fit lx-over ${task === 'instance_segmentation' ? 'pickable' : ''}" data-w="${o.w || 1}" data-h="${o.h || 1}"><img class="lx-map" src="${esc(o.url)}" alt="" draggable="false"></div>`;
  stage += `<div class="d3-bar lx-bar">${input ? `<div class="seg">${[['compare', 'Comparar'], ['overlay', 'Sobrepor'], ['map', 'Só o mapa']].map(([k, label]) => `<button class="${mode === k ? 'on' : ''}" data-act="lx-map-mode" data-v="${k}">${label}</button>`).join('')}</div>` : ''}
    ${mode === 'overlay' ? `<label class="lx-range" ${tip('Quanto do mapa aparece por cima da foto')}>${svg('eye', 's16')}<input class="range" type="range" min="5" max="100" value="${LV.alpha}" data-lv="alpha" aria-label="Opacidade do mapa"></label>` : ''}</div>
    ${mode === 'map' && task === 'instance_segmentation' ? '<p class="d3-help">Clique num objeto colorido para tirar a máscara dele</p>' : ''}`;
  const p = LV.picked;
  const panel = `<div class="lb-label"><span>${esc(o.name || 'Mapa')}</span></div><p class="lb-note lx-explain">${svg('info', 's14')}<span>${esc(LV_MAP_HELP[task] || '')}</span></p>
    ${p ? `<div class="lb-label"><span>Máscara do objeto</span></div><div class="lx-picked"><img src="${esc(p.url)}" alt=""><div><span class="lx-swatch" style="background:rgb(${p.rgb.join(',')})"></span><button class="btn line" data-act="lx-mask-save">${svg('download', 's16')}Baixar</button>${input ? `<button class="btn line" data-act="lx-mask-edit" ${tip('Abre a função Editar com a foto original e esta máscara: o que você pedir muda só esse objeto')}>${svg('brush', 's16')}Editar só isto</button>` : ''}</div></div>` : ''}`;
  return { stage, panel, mount: (card) => { lvBindCompare(card); const map = $('.pickable .lx-map', card); if (map) map.addEventListener('click', (e) => lvPickObject(e, map, input)); } };
}

// Clique numa cor do mapa de objetos -> máscara em preto e branco daquele objeto, do tamanho da foto original
async function lvPickObject(e, img, input) {
  const r = img.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width; const v = (e.clientY - r.top) / r.height;
  try {
    const src = await lvLoadImg(img.src);
    const W = (input && input.w) || src.naturalWidth; const H = (input && input.h) || src.naturalHeight;
    const k = Math.min(1, Math.sqrt(4.1e6 / (W * H))); // a edição com máscara aceita até uns 4 megapixels
    const w = Math.round(W * k); const h = Math.round(H * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h);
    const at = (Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4;
    const rgb = [d.data[at], d.data[at + 1], d.data[at + 2]];
    if (rgb[0] + rgb[1] + rgb[2] < 45) { toast('Aí é o fundo preto. Clique em cima de um objeto colorido.'); return; }
    let count = 0;
    for (let i = 0; i < d.data.length; i += 4) {
      const hit = Math.abs(d.data[i] - rgb[0]) + Math.abs(d.data[i + 1] - rgb[1]) + Math.abs(d.data[i + 2] - rgb[2]) < 60;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = hit ? 255 : 0; d.data[i + 3] = 255;
      if (hit) count++;
    }
    g.putImageData(d, 0, 0);
    const blob = await lvBlob(c);
    if (LV.picked) URL.revokeObjectURL(LV.picked.url);
    LV.picked = { url: URL.createObjectURL(blob), blob, rgb, w, h, share: count / (w * h) };
    lvRender();
  } catch (err) { toast(err.message, 'error'); }
}

// Leva a foto original e a máscara tirada do mapa para a função Editar
async function lvMaskToEdit(b) {
  const p = LV.picked;
  const input = lvInput(b, 0);
  if (!p || !input) return;
  try {
    const target = await lEditTarget(input, p.w, p.h);
    if (!target) return;
    const mask = await lvUploadBlob(p.blob, 'mascara.png');
    const l = S.l;
    l.prompts[l.feature] = l.prompt;
    Object.assign(l, { feature: 'edit', prompt: l.prompts.edit || '', images: [target], mask, maskFor: target.id });
    LB.close();
    renderComposer(); saveLab();
    $('#prompt').focus();
    toast('Foto e máscara prontas na função Editar. Diga o que mudar nesse objeto.', 'ok');
  } catch (e) { toast(e.message, 'error'); }
}

/* ---------- imagem comum (criar, editar, misturar, ampliar) ---------- */

function lvImage(x) {
  const { b, it } = x;
  const o = it.outputs[LV.sel] || it.outputs[0];
  const input = b.feature === 'edit' || b.feature === 'upscale' ? lvInput(b, LV.sel) : null;
  const cmp = LV.compare && input;
  const stage = `${cmp ? lvCompareHTML(input.url, o.url, o.w, o.h) : `<div class="lx-fit lx-over" data-w="${o.w || 1}" data-h="${o.h || 1}"><img src="${esc(o.url)}" alt=""></div>`}
    <div class="d3-bar lx-bar">${lvBgSeg()}${input ? `<button class="toggle ${cmp ? 'on' : ''}" data-act="lx-compare" aria-pressed="${!!cmp}" ${tip('Antes e depois, com uma divisória para arrastar')}>${svg('image', 's16')}<span>Comparar com a original</span></button>` : ''}</div>`;
  return { stage, panel: lvPickList(it, b.feature === 'upscale' ? 'Imagens ampliadas' : 'Imagens'), mount: (card) => lvBindCompare(card) };
}

/* ---------- eventos do visualizador ---------- */

document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'l-open') {
    if (e.target.closest('.tools')) return;
    LV.want = Number(t.dataset.idx) || 0;
    LV.key = '';
    LB.show(t.dataset.item, 0);
    return;
  }
  if (!act.startsWith('lx-') || !LB.open) return;
  const x = LB.current();
  if (!x || x.b.kind !== 'lab') return;
  const n = Number(t.dataset.n);
  switch (act) {
    case 'lx-sel': if (e.target.closest('button, a')) return; LV.sel = n; LV.picked = null; lvRender(); break;
    case 'lx-eye': e.stopPropagation(); if (LV.hidden.has(n)) LV.hidden.delete(n); else LV.hidden.add(n); hideTip(); lvRender(); break;
    case 'lx-solo': {
      e.stopPropagation();
      const all = x.it.outputs.map((_, i) => i);
      const solo = all.every((i) => (i === n ? !LV.hidden.has(i) : LV.hidden.has(i)));
      LV.hidden = new Set(solo ? [] : all.filter((i) => i !== n));
      LV.sel = n; hideTip(); lvRender();
      break;
    }
    case 'lx-bg': LV.bg = t.dataset.v; lvRender(); break;
    case 'lx-original': LV.original = !LV.original; lvRender(); break;
    case 'lx-reset': LV.hidden = new Set(); LV.off = {}; LV.explode = 0; LV.original = false; hideTip(); lvRender(); break;
    case 'lx-flat': { const blob = await lvFlatten(x.it).catch(() => null); if (blob) lvSave(blob, `montagem-${x.it.id.slice(-6)}.png`); else toast('Não consegui montar a imagem.', 'error'); break; }
    case 'lx-preview': LV.preview = t.dataset.v === '1'; lvRender(); break;
    case 'lx-svg-eye': { const l = lvSvgLayers(LV.svgEl)[n]; if (l) l.el.style.display = l.el.style.display === 'none' ? '' : 'none'; hideTip(); lvRender(); break; }
    case 'lx-svg-save': if (LV.svgEl) lvSave(new Blob([lvSvgText()], { type: 'image/svg+xml' }), `arte-${x.it.id.slice(-6)}.svg`); else downloadImage(x.b, x.it, x.it.outputs.findIndex((o) => o.role === 'svg')); break;
    case 'lx-svg-png': lvSvgPng(x.it); break;
    case 'lx-over': LV.over = !LV.over; lvRender(); break;
    case 'lx-compare': LV.compare = !LV.compare; lvRender(); break;
    case 'lx-map-mode': LV.mapMode = t.dataset.v; lvRender(); break;
    case 'lx-mask-save': if (LV.picked) lvSave(LV.picked.blob, `mascara-${x.it.id.slice(-6)}.png`); break;
    case 'lx-mask-edit': lvMaskToEdit(x.b); break;
    default: break;
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (!t.dataset || !t.dataset.lv || !LB.open) return;
  if (t.dataset.lv === 'explode') { LV.explode = Number(t.value); lvPaintLayers(); return; }
  if (t.dataset.lv === 'alpha') { LV.alpha = Number(t.value); const im = $('.lx-blend'); if (im) im.style.opacity = LV.alpha / 100; return; }
  if (!LV.svgEl) return;
  const item = lvSvgTexts(LV.svgEl)[Number(t.dataset.n)];
  if (!item) return;
  if (t.dataset.lv === 'svg-text') item.node.textContent = t.value;
  if (t.dataset.lv === 'svg-color') item.node.setAttribute('fill', t.value);
});

/* ================================================================== */
/* Pincel: máscara de edição, rabisco e marcação do alvo                */
/* ================================================================== */

// Deixa a imagem como a edição com máscara exige (até ~4 megapixels, no sentido em que o navegador mostra).
// w e h: tamanho exato pedido (quando a máscara já existe). Devolve a referência a usar, ou null.
async function lEditTarget(ref, w, h) {
  const im = await lvLoadImg(ref.url);
  const W = im.naturalWidth; const H = im.naturalHeight;
  if (Math.min(W, H) < 512) { toast(`A edição com máscara pede uma imagem de pelo menos 512 × 512 px (esta tem ${W} × ${H}).`, 'error'); return null; }
  if (Math.max(W / H, H / W) > 8) { toast('A edição com máscara não aceita imagem mais estreita que 8:1.', 'error'); return null; }
  const k = Math.min(1, Math.sqrt(4.1e6 / (W * H)));
  const tw = w || Math.round(W * k); const th = h || Math.round(H * k);
  // serve como está: mesmo tamanho, e o arquivo tem as medidas que o navegador mostra (sem rotação escondida)
  if (tw === W && th === H && (!ref.w || (ref.w === W && ref.h === H))) return ref;
  const c = document.createElement('canvas'); c.width = tw; c.height = th;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, 0, tw, th);
  let blob = await lvBlob(c, 'image/png');
  if (blob.size > 6.5 * 1048576) blob = await lvBlob(c, 'image/jpeg', 0.92);
  return lvUploadBlob(blob, blob.type === 'image/png' ? 'imagem.png' : 'imagem.jpg');
}

const LP = { el: null, mode: 'mask', ref: null, img: null, strokes: [], cur: null, tool: 'brush', size: 6, color: '#ff2020', busy: false };
const LP_TEXT = {
  mask: ['Pintar máscara', 'Pinte a área que pode mudar. O que ficar sem tinta não é tocado.', 'Usar máscara'],
  ink: ['Rabiscar na imagem', 'Desenhe por cima para mostrar onde e o que mudar: um contorno, uma seta, um esboço.', 'Usar rabisco'],
  mark: ['Marcar o alvo', 'Circule ou enquadre em vermelho o objeto que você quer recortar.', 'Usar marcação'],
};

async function lOpenPainter(mode) {
  if (LP.el || LP.busy) return;
  const l = S.l;
  let ref = mode === 'mark' ? l.image : l.images[0];
  if (!lReady(ref)) return;
  LP.busy = true;
  try {
    if (mode === 'mask') {
      const t = await lEditTarget(ref);
      if (!t) return;
      if (t.id !== ref.id) { l.images[0] = t; ref = t; l.mask = null; l.maskFor = ''; lRefresh(); toast('A imagem foi ajustada para o tamanho que a edição com máscara aceita'); }
    }
    const img = await lvLoadImg(ref.url);
    Object.assign(LP, { mode, ref, img, strokes: [], cur: null, tool: mode === 'mark' ? 'rect' : 'brush', size: mode === 'mask' ? 7 : 1.2, color: '#ff2020' });
    const el = document.createElement('div');
    el.className = 'lpaint';
    el.innerHTML = `<header><div><b>${LP_TEXT[mode][0]}</b><span>${LP_TEXT[mode][1]}</span></div><button class="icon-btn" data-act="lp-close" ${tip('Cancelar (Esc)')}>${svg('x', 's20')}</button></header>
      <div class="lpaint-stage"><div class="lpaint-box"><img src="${esc(ref.url)}" alt="" draggable="false"><canvas class="${mode === 'mask' ? 'soft' : ''}"></canvas></div></div>
      <footer><div class="lpaint-tools"></div><div class="lpaint-end"><button class="btn line" data-act="lp-close">Cancelar</button><button class="btn" data-act="lp-done">${svg('check', 's16')}${LP_TEXT[mode][2]}</button></div></footer>`;
    document.body.appendChild(el);
    LP.el = el;
    lpTools(); lpFit(); lpBind();
  } catch (e) { toast(e.message, 'error'); } finally { LP.busy = false; }
}

function lpTools() {
  const tools = [['brush', 'Pincel', 'brush'], ['rect', 'Retângulo', 'square'], ['erase', 'Borracha', 'eraser']];
  $('.lpaint-tools', LP.el).innerHTML = `<div class="seg">${tools.map(([k, label, icon]) => `<button class="${LP.tool === k ? 'on' : ''}" data-act="lp-tool" data-v="${k}" ${tip(label)}>${svg(icon, 's16')}<span>${label}</span></button>`).join('')}</div>
    <label class="lx-range" ${tip('Espessura do traço')}>${svg('minus', 's14')}<input class="range" type="range" min="0.4" max="20" step="0.2" value="${LP.size}" data-lp="size" aria-label="Espessura">${svg('plus', 's14')}</label>
    ${LP.mode === 'ink' ? `<input type="color" value="${LP.color}" data-lp="color" ${tip('Cor do traço')}>` : ''}
    <button class="toggle" data-act="lp-undo" ${LP.strokes.length ? '' : 'disabled'} ${tip(`Desfazer (${MOD} + Z)`)}>${svg('undo', 's16')}</button>
    <button class="toggle" data-act="lp-clear" ${LP.strokes.length ? '' : 'disabled'} ${tip('Apagar tudo')}>${svg('trash', 's16')}</button>
    ${LP.mode === 'mask' ? `<button class="toggle" data-act="lp-invert" ${LP.strokes.length ? '' : 'disabled'} ${tip('Troca: o que está pintado fica travado e o resto pode mudar')}>${svg('repeat', 's16')}<span>Inverter</span></button>` : ''}`;
}

function lpFit() {
  if (!LP.el) return;
  const stage = $('.lpaint-stage', LP.el);
  const box = $('.lpaint-box', LP.el);
  const W = LP.img.naturalWidth; const H = LP.img.naturalHeight;
  const k = Math.min((stage.clientWidth - 48) / W, (stage.clientHeight - 48) / H);
  const w = Math.max(40, Math.round(W * k)); const h = Math.max(40, Math.round(H * k));
  box.style.width = `${w}px`; box.style.height = `${h}px`;
  const c = $('canvas', box);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  lpDraw(c.getContext('2d'), c.width, c.height);
}
window.addEventListener('resize', lpFit);

// Desenha os traços (guardados em frações da imagem) num quadro de w x h. color = cor única (máscara)
function lpDraw(g, w, h, color) {
  g.clearRect(0, 0, w, h);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const unit = Math.min(w, h) / 100;
  const tint = LP.mode === 'mask' ? '#12b76a' : LP.mode === 'mark' ? '#ff2020' : null;
  for (const s of [...LP.strokes, ...(LP.cur ? [LP.cur] : [])]) {
    g.globalCompositeOperation = s.tool === 'erase' ? 'destination-out' : 'source-over';
    g.strokeStyle = g.fillStyle = color || tint || s.color;
    g.lineWidth = Math.max(1, s.size * unit);
    if (s.tool === 'rect') {
      const [a, b] = [s.pts[0], s.pts[s.pts.length - 1]];
      const x = Math.min(a[0], b[0]) * w; const y = Math.min(a[1], b[1]) * h; const rw = Math.abs(b[0] - a[0]) * w; const rh = Math.abs(b[1] - a[1]) * h;
      if (LP.mode === 'mask') g.fillRect(x, y, rw, rh); else g.strokeRect(x, y, rw, rh);
      continue;
    }
    g.beginPath();
    s.pts.forEach(([px, py], i) => (i ? g.lineTo(px * w, py * h) : g.moveTo(px * w, py * h)));
    if (s.pts.length === 1) g.lineTo(s.pts[0][0] * w + 0.01, s.pts[0][1] * h);
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  if (LP.invert && LP.mode === 'mask') { g.globalCompositeOperation = 'source-out'; g.fillStyle = color || tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
}
const lpRedraw = () => { const c = $('canvas', LP.el); lpDraw(c.getContext('2d'), c.width, c.height); };

function lpBind() {
  const c = $('canvas', LP.el);
  const pos = (e) => { const r = c.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  c.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    c.setPointerCapture(e.pointerId);
    LP.cur = { tool: LP.tool, size: LP.size, color: LP.color, pts: [pos(e)] };
    lpRedraw();
  });
  c.addEventListener('pointermove', (e) => {
    if (!LP.cur) return;
    const p = pos(e);
    if (LP.cur.tool === 'rect') LP.cur.pts[1] = p; else LP.cur.pts.push(p);
    lpRedraw();
  });
  const end = () => { if (!LP.cur) return; LP.strokes.push(LP.cur); LP.cur = null; lpRedraw(); lpTools(); };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);
}

function lpClose() { LP.el?.remove(); LP.el = null; LP.strokes = []; LP.cur = null; LP.invert = false; hideTip(); }

async function lpDone() {
  if (!LP.strokes.some((s) => s.tool !== 'erase')) { toast(LP.mode === 'mask' ? 'Pinte a área que deve mudar' : 'Desenhe alguma coisa na imagem', 'error'); return; }
  const W = LP.img.naturalWidth; const H = LP.img.naturalHeight;
  const ink = document.createElement('canvas'); ink.width = W; ink.height = H;
  lpDraw(ink.getContext('2d'), W, H, LP.mode === 'mask' ? '#ffffff' : null);
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const g = out.getContext('2d');
  if (LP.mode === 'mask') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } else g.drawImage(LP.img, 0, 0, W, H);
  g.drawImage(ink, 0, 0);
  const btn = $('[data-act="lp-done"]', LP.el);
  btn.disabled = true;
  try {
    let blob = await lvBlob(out, 'image/png');
    if (LP.mode !== 'mask' && blob.size > 6.5 * 1048576) blob = await lvBlob(out, 'image/jpeg', 0.92);
    const ref = await lvUploadBlob(blob, LP.mode === 'mask' ? 'mascara.png' : blob.type === 'image/png' ? 'marcada.png' : 'marcada.jpg');
    const l = S.l;
    const mode = LP.mode;
    if (mode === 'mask') { l.mask = ref; l.maskFor = LP.ref.id; }
    else if (mode === 'mark') { l.marked = ref; l.markedFor = LP.ref.id; }
    else {
      const i = l.images.findIndex((r) => r.id === LP.ref.id);
      if (i >= 0) l.images[i] = ref; else l.images.unshift(ref);
      if (!/drawn outline|rabisco|doodle|sketch lines/i.test(l.prompt)) { l.prompt = `${l.prompt.trim()}${l.prompt.trim() ? ' ' : ''}Remove the drawn outline.`; toast('Rabisco aplicado. Pus no fim do prompt o pedido para o modelo apagar o traço.', 'ok'); }
    }
    lpClose();
    renderComposer(); saveLab();
  } catch (e) { toast(e.message, 'error'); btn.disabled = false; }
}

document.addEventListener('click', (e) => {
  if (!LP.el) return;
  const t = e.target.closest('[data-act]');
  if (!t) return;
  switch (t.dataset.act) {
    case 'lp-close': lpClose(); break;
    case 'lp-tool': LP.tool = t.dataset.v; lpTools(); break;
    case 'lp-undo': LP.strokes.pop(); lpRedraw(); lpTools(); break;
    case 'lp-clear': LP.strokes = []; LP.invert = false; lpRedraw(); lpTools(); break;
    case 'lp-invert': LP.invert = !LP.invert; lpRedraw(); break;
    case 'lp-done': lpDone(); break;
    default: break;
  }
});
document.addEventListener('input', (e) => {
  if (!LP.el || !e.target.dataset || !e.target.dataset.lp) return;
  if (e.target.dataset.lp === 'size') LP.size = Number(e.target.value);
  if (e.target.dataset.lp === 'color') LP.color = e.target.value;
});
document.addEventListener('keydown', (e) => {
  if (!LP.el) return;
  if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); lpClose(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); LP.strokes.pop(); lpRedraw(); lpTools(); }
}, true);
