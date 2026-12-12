// Lab: as funções novas dos modelos de imagem que não cabem na aba Imagens — separar em camadas, SVG em
// camadas, recortar objetos, mapas de percepção — e, nas famílias que trazem o pacote inteiro (Nano Banana 3),
// também criar, editar com máscara, misturar referências (imagens, vídeos e PDFs) e ampliar.
// As opções e os limites saem do schema de cada modelo; aqui fica só o que cada campo significa.

// função -> final do nome do modelo no catálogo
const SUFFIX = {
  create: 'text-to-image',
  edit: 'edit',
  refs: 'reference-to-image',
  svg: 'svg-layering',
  layers: 'layer-decomposition',
  cutout: 'segmentation',
  maps: 'dense-perception',
  upscale: 'upscale',
};
const FEATURES = Object.keys(SUFFIX);
// funções que só existem aqui: são elas que fazem um modelo entrar no Lab
const SPECIAL = new Set(['svg', 'layers', 'cutout', 'maps']);

// campos que a tela preenche com arquivos, listas ou o prompt; o resto são opções
const INPUT_KEYS = new Set(['prompt', 'image', 'reference_images', 'mask_image', 'marked_image', 'video_clips', 'reference_documents', 'objects', 'layers']);
const SKIP_KEYS = new Set(['model', 'enable_sync_mode', 'enable_base64_output']);

function priceOf(m) {
  const p = m.price || {};
  const n = Number(p.actual?.base_price ?? p.origin?.base_price ?? m.basePrice);
  return Number.isFinite(n) ? n : null;
}

const NAME_TAIL = /[\s\-–:]*(layer[- ]decomposition|svg[- ]layering|dense[- ]perception|segmentation|text[- ]to[- ]image|reference[- ]to[- ]image|edit|upscale)\s*$/i;
const baseName = (m) => String(m.displayName || m.name || m.model).replace(NAME_TAIL, '').trim() || m.model;

// Motores do Lab: um por modelo do catálogo. group junta os que são do mesmo modelo ("google/nano-banana-3").
// suite = o modelo traz o pacote inteiro; os outros entram só com a função especial que têm.
function engines(models) {
  const groups = new Map();
  for (const m of models || []) {
    if (!m || m.type !== 'Image' || m.display_console === false || typeof m.model !== 'string') continue;
    const parts = m.model.split('/');
    if (parts.length < 3) continue;
    const tail = parts.slice(2).join('/');
    const feature = FEATURES.find((f) => SUFFIX[f] === tail);
    if (!feature) continue;
    const group = parts.slice(0, 2).join('/');
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push({ m, feature });
  }
  const out = [];
  for (const [group, list] of groups) {
    const special = list.filter((x) => SPECIAL.has(x.feature));
    if (!special.length) continue;
    const suite = special.length >= 2;
    for (const { m, feature } of suite ? list : special) {
      out.push({
        id: m.model, lab: true, feature, group, suite,
        name: baseName(m), provider: m.organization || group.split('/')[0], avatar: m.avatar || '',
        about: String(m.profile || '').slice(0, 400),
        price: priceOf(m), schema: m.schema || null, priority: Number(m.priority) || 0,
      });
    }
  }
  // o pacote completo vem primeiro; depois, os mais novos de cada família
  // o conjunto completo primeiro; depois, o mais novo de cada família (5.5 antes de 5.0)
  out.sort((a, b) => (b.suite - a.suite) || b.group.localeCompare(a.group, 'en', { numeric: true }) || (b.priority - a.priority));
  return out;
}

function deref(schema, p) {
  let cur = p;
  for (let i = 0; cur && cur.$ref && i < 5; i++) {
    const name = String(cur.$ref).split('/').pop();
    cur = schema?.components?.schemas?.[name];
  }
  return cur || {};
}

function inputOf(schema) {
  const input = schema?.components?.schemas?.Input;
  return input && typeof input === 'object' && input.properties ? input : null;
}

/* ---------- o que o modelo exige dos arquivos ---------- */

const FORMAT_WORDS = { png: 'png', jpeg: 'jpg', jpg: 'jpg', webp: 'webp', heic: 'heic', heif: 'heif', bmp: 'bmp', tiff: 'tiff', gif: 'gif' };
const num = (s) => Number(String(s).replace(/[.,]/g, ''));

// Formatos, peso e tamanho, lidos da descrição do campo ("Supported formats: PNG, JPEG, WebP", "limited to 7MB",
// "total pixels within [512*512, 6000*6000]", "Each side must be between 16 and 16,384 px")
function imageRules(desc) {
  const d = String(desc || '');
  const r = {};
  const fm = [...new Set((d.match(/\b(png|jpe?g|webp|heic|heif|bmp|tiff|gif)\b/gi) || []).map((x) => FORMAT_WORDS[x.toLowerCase()]))];
  if (fm.length) r.formats = fm;
  const mb = d.match(/(?:limited to|at most|max(?:imum)?|up to)\s*(\d+(?:\.\d+)?)\s*MB/i);
  if (mb) r.maxBytes = Math.floor(Number(mb[1]) * 1048576);
  const px = d.match(/total pixels[^[]{0,30}\[(\d+)\s*[*x]\s*(\d+),\s*(\d+)\s*[*x]\s*(\d+)\]/i);
  if (px) { r.minPixels = Number(px[1]) * Number(px[2]); r.maxPixels = Number(px[3]) * Number(px[4]); }
  const side = d.match(/each side must be between\s+([\d.,]+)\s+and\s+([\d.,]+)\s*px/i);
  if (side) { r.minSide = num(side[1]); r.maxSide = num(side[2]); }
  const total = d.match(/total size at most\s+(\d+)\s*[*x]\s*(\d+)/i);
  if (total) r.maxPixels = Number(total[1]) * Number(total[2]);
  const ar = d.match(/aspect ratio[^.]{0,40}?(?:\[1\/(\d+),\s*\d+\]|between 1:(\d+) and)/i);
  if (ar) r.maxRatio = Number(ar[1] || ar[2]);
  return Object.keys(r).length ? r : null;
}

const mbOf = (n) => Math.round((n / 1048576) * 10) / 10;
// A imagem cabe nas regras? Devolve o motivo em português, ou null. img: { ext, bytes, w, h }
function imageProblem(rules, img) {
  if (!rules || !img) return null;
  const ext = img.ext === 'jpeg' ? 'jpg' : img.ext;
  if (rules.formats && ext && !rules.formats.includes(ext)) return `só aceita ${rules.formats.map((x) => x.toUpperCase()).join(', ')}, e esta é ${String(ext).toUpperCase()}`;
  if (rules.maxBytes && img.bytes > rules.maxBytes) return `aceita até ${mbOf(rules.maxBytes)} MB por imagem, e esta tem ${mbOf(img.bytes)} MB`;
  if (img.w && img.h) {
    const px = img.w * img.h;
    if (rules.maxSide && Math.max(img.w, img.h) > rules.maxSide) return `aceita até ${rules.maxSide} px de lado, e esta tem ${img.w} × ${img.h}`;
    if (rules.minSide && Math.min(img.w, img.h) < rules.minSide) return `precisa de pelo menos ${rules.minSide} px de lado, e esta tem ${img.w} × ${img.h}`;
    if (rules.maxPixels && px > rules.maxPixels) return `aceita até ${Math.round(rules.maxPixels / 1e6)} megapixels, e esta tem ${img.w} × ${img.h}`;
    if (rules.minPixels && px < rules.minPixels) return `precisa de uma imagem maior (pelo menos ${Math.round(Math.sqrt(rules.minPixels))} × ${Math.round(Math.sqrt(rules.minPixels))} px), e esta tem ${img.w} × ${img.h}`;
    if (rules.maxRatio && Math.max(img.w / img.h, img.h / img.w) > rules.maxRatio) return `não aceita imagem tão estreita (no máximo ${rules.maxRatio}:1)`;
  }
  return null;
}

// Máscara de edição: PNG do tamanho exato da primeira imagem, que precisa ter entre 512 × 512 e ~4 megapixels
const MASK_MAX_PIXELS = 4.2e6;
function maskProblem(first, mask) {
  if (!first || !mask) return null;
  if (mask.ext !== 'png') return 'A máscara precisa ser um PNG (branco = área que muda, preto = fica como está).';
  if (first.w && first.h) {
    if (first.w < 512 || first.h < 512) return `Para editar com máscara a primeira imagem precisa ter pelo menos 512 × 512 px (a sua tem ${first.w} × ${first.h}).`;
    if (first.w * first.h > MASK_MAX_PIXELS) return `Para editar com máscara a primeira imagem pode ter até uns 4 megapixels (a sua tem ${first.w} × ${first.h}). Pinte a máscara de novo: o app reduz a imagem sozinho.`;
    if (Math.max(first.w / first.h, first.h / first.w) > 8) return 'Para editar com máscara a imagem não pode ser mais estreita que 8:1.';
    if (mask.w && mask.h && (mask.w !== first.w || mask.h !== first.h)) return `A máscara precisa ter exatamente o tamanho da primeira imagem (${first.w} × ${first.h}), e ela tem ${mask.w} × ${mask.h}. Pinte de novo.`;
  }
  return null;
}

// Ampliar para 8k só aceita imagens que já estão no nível 2k
const is2k = (img) => !img.w || !img.h || img.w * img.h > 2e6 || Math.max(img.w, img.h) >= 4096;

/* ---------- schema -> o que a tela mostra ---------- */

function enumOf(p) {
  if (Array.isArray(p.enum)) return p.enum;
  const br = p.anyOf || p.oneOf;
  if (Array.isArray(br)) {
    const e = br.flatMap((x) => (Array.isArray(x.enum) ? x.enum : x.const !== undefined ? [x.const] : []));
    if (e.length) return e;
  }
  return null;
}

function fieldOf(schema, p0, required) {
  const p = deref(schema, p0);
  const f = { type: Array.isArray(p.type) ? p.type.find((t) => t !== 'null') : p.type || 'string', required };
  const e = enumOf(p);
  if (e) f.values = e;
  if (p.default !== undefined) f.def = p.default;
  for (const [from, to] of [['minimum', 'min'], ['maximum', 'max'], ['minItems', 'minItems'], ['maxItems', 'maxItems']]) if (Number.isFinite(p[from])) f[to] = p[from];
  if (p['x-advanced']) f.advanced = true;
  if (p.description) f.desc = String(p.description).slice(0, 600);
  if (f.type === 'array' && p.items) {
    const it = deref(schema, p.items);
    f.item = it.type || 'string';
    if (it.type === 'object' && it.properties) {
      f.itemFields = {};
      for (const [k, v] of Object.entries(it.properties)) f.itemFields[k] = fieldOf(schema, v, (it.required || []).includes(k));
    }
  }
  return f;
}

function analyze(schema, feature) {
  const input = inputOf(schema);
  if (!input) return { known: !!schema, usable: false, feature, fields: {}, opts: [], rules: {} };
  const required = new Set(input.required || []);
  const fields = {};
  const rules = {};
  const order = Array.isArray(input['x-order-properties']) ? input['x-order-properties'] : [];
  const keys = [...new Set([...order.filter((k) => input.properties[k]), ...Object.keys(input.properties)])];
  for (const k of keys) {
    const p = deref(schema, input.properties[k]);
    if (SKIP_KEYS.has(k) || p.disabled) continue;
    fields[k] = fieldOf(schema, p, required.has(k));
    if (/image/.test(k)) { const r = imageRules(p.description); if (r) rules[k] = r; }
  }
  // opções: tudo o que é valor simples e não é entrada
  const opts = Object.keys(fields).filter((k) => !INPUT_KEYS.has(k) && ['string', 'integer', 'number', 'boolean'].includes(fields[k].type));
  const unfillable = [...required].filter((k) => fields[k] && !INPUT_KEYS.has(k) && fields[k].def === undefined && !fields[k].values);
  return { known: true, usable: unfillable.length === 0, feature, fields, opts, rules };
}

const publicCaps = (c) => (c ? { known: c.known, usable: c.usable, feature: c.feature, fields: c.fields, opts: c.opts, rules: c.rules } : null);

/* ---------- pedido ---------- */

const isYouTube = (u) => /^https?:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//i.test(String(u));

function optionValue(f, v) {
  if (v === undefined || v === null || v === '') return undefined;
  if (f.type === 'boolean') return v === true || v === 'true';
  if (f.values) { const hit = f.values.find((x) => String(x) === String(v)); return hit === undefined ? undefined : hit; }
  if (f.type === 'integer' || f.type === 'number') {
    let n = Number(v);
    if (!Number.isFinite(n)) return undefined;
    if (f.type === 'integer') n = Math.round(n);
    if (Number.isFinite(f.min)) n = Math.max(f.min, n);
    if (Number.isFinite(f.max)) n = Math.min(f.max, n);
    return n;
  }
  const s = String(v).trim();
  return s || undefined;
}

// inp: { prompt, image, images, mask, marked, clips: [{ url, start, ends, fps }], docs, objects, layers, opts }
// (endereços já no Atlas). Devolve { body } ou { error } em português.
function buildBody(id, caps, inp) {
  const f = caps.fields || {};
  const body = { model: id };
  const err = (error) => ({ error });
  const feature = caps.feature;
  const prompt = String(inp.prompt || '').trim();
  if (f.prompt && prompt) body.prompt = prompt;
  if (f.prompt?.required && !prompt) return err(feature === 'svg' ? 'Descreva a arte que você quer em SVG.' : 'Escreva um prompt.');

  if (f.image) {
    if (inp.image) body.image = inp.image;
    else if (f.image.required) return err('Envie a imagem.');
  }
  const lists = [
    ['reference_images', inp.images, 'imagens', 'imagem'],
    ['reference_documents', inp.docs, 'PDFs', 'PDF'],
    ['objects', (inp.objects || []).map((s) => String(s).trim()).filter(Boolean), 'objetos', 'objeto'],
  ];
  for (const [key, raw, many, one] of lists) {
    const list = (raw || []).filter(Boolean);
    if (!f[key]) continue;
    if (!list.length) { if (f[key].required) return err(`Envie pelo menos ${f[key].minItems > 1 ? `${f[key].minItems} ${many}` : `um${one === 'imagem' ? 'a' : ''} ${one}`}.`); continue; }
    if (Number.isFinite(f[key].maxItems) && list.length > f[key].maxItems) return err(`Esse modelo aceita até ${f[key].maxItems} ${many}; você mandou ${list.length}.`);
    body[key] = list;
  }
  if (f.mask_image && inp.mask) body.mask_image = inp.mask;
  if (f.marked_image && inp.marked) body.marked_image = inp.marked;

  if (f.video_clips && (inp.clips || []).length) {
    const lim = f.video_clips.itemFields || {};
    const n = (v, k, fallback) => { const x = Number(v); const c = lim[k] || {}; return Number.isFinite(x) ? Math.min(Number.isFinite(c.max) ? c.max : Infinity, Math.max(Number.isFinite(c.min) ? c.min : 0, x)) : fallback; };
    const clips = inp.clips.filter((c) => c && c.url).map((c) => ({ url: c.url, start: n(c.start, 'start', 0), ends: n(c.ends, 'ends', 0), fps: n(c.fps, 'fps', 1) || 1 }));
    if (Number.isFinite(f.video_clips.maxItems) && clips.length > f.video_clips.maxItems) return err(`Esse modelo aceita até ${f.video_clips.maxItems} trechos de vídeo.`);
    if (clips.filter((c) => isYouTube(c.url)).length > 1) return err('Dá para usar no máximo um vídeo do YouTube por vez.');
    const bad = clips.find((c) => c.ends > 0 && c.ends <= c.start);
    if (bad) return err('Num dos trechos de vídeo o fim vem antes do começo. Deixe o fim em 0 para usar o vídeo até o final.');
    if (clips.length) body.video_clips = clips;
  }

  if (f.layers) {
    const layers = (inp.layers || []).map((s) => String(s).trim()).filter(Boolean);
    if (layers.length) {
      const min = f.layers.minItems || 1; const max = f.layers.maxItems || 99;
      if (layers.length < min || layers.length > max) return err(`Descreva de ${min} a ${max} camadas (a primeira é o fundo), ou apague as descrições para o modelo decidir sozinho.`);
      body.layers = layers;
    }
  }

  const opts = inp.opts || {};
  for (const k of caps.opts || []) {
    const v = optionValue(f[k], opts[k]);
    if (v === undefined || v === f[k].def) continue;
    body[k] = v;
  }
  if (body.layers) delete body.num_images; // a lista de camadas já diz quantas são
  if (f.target && (body.task ?? f.task?.def) !== 'instance_segmentation') delete body.target; // só vale no mapa de objetos

  if (feature === 'refs' && !body.reference_images && !body.video_clips && !body.reference_documents) return err('Adicione pelo menos uma referência: imagem, trecho de vídeo ou PDF.');
  if (feature === 'cutout' && !body.objects && !body.marked_image && !body.prompt) return err('Diga o que recortar: liste os objetos, marque na imagem ou descreva no prompt.');
  return { body };
}

// Quantas imagens o pedido deve devolver (para a tela reservar os quadros e para a conta de tabela)
function expectedOutputs(caps, body) {
  const f = caps.fields || {};
  if (caps.feature === 'layers') return body.layers ? body.layers.length : Number(body.num_images ?? f.num_images?.def) || 4;
  if (caps.feature === 'cutout') return body.objects ? body.objects.length : 1;
  if (caps.feature === 'svg') return 2;
  if (caps.feature === 'upscale') return (body.reference_images || []).length || 1;
  return 1;
}

module.exports = { FEATURES, SUFFIX, engines, analyze, publicCaps, buildBody, expectedOutputs, imageRules, imageProblem, maskProblem, is2k, isYouTube };
