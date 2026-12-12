/* ================================================================== */
/* Aba Lab: bancada de testes do Nano Banana 3 e das funções de camadas */
/* (carregado depois de app.js; os visualizadores ficam em labview.js)  */
/* ================================================================== */

Object.assign(ICONS, {
  flask: '<path d="M9 3h6"/><path d="M10 3v6.2L4.7 18a2 2 0 0 0 1.7 3h11.2a2 2 0 0 0 1.7-3L14 9.2V3"/><path d="M7.4 14.5h9.2"/>',
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  vector: '<path d="M4 20c1.5-6 5-11 12-13"/><path d="m14 4 6 2-2 6"/><circle cx="4" cy="20" r="1.6"/>',
  scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9"/><path d="M12 17h.01"/>',
  brush: '<path d="m14.5 4.5 5 5L11 18l-5-5 8.5-8.5Z"/><path d="M6 13c-2 1-3 3-3 6 3 0 5-1 6-3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
});

const LSTORE = 'gerador.lab.v1';

// O que cada função faz. Os textos de ajuda aparecem no painel e no guia.
const LFEATURES = [
  {
    key: 'layers', label: 'Camadas', icon: 'layers', title: 'Separar em camadas', go: 'Separar',
    what: 'Pega uma imagem pronta e devolve as partes dela em arquivos separados: um fundo reconstruído (o modelo redesenha o que estava escondido atrás dos objetos) e cada elemento num PNG transparente, na mesma posição e no mesmo tamanho.',
    steps: ['Envie a imagem: um pôster, um anúncio, uma cena.', 'Deixe o modelo decidir as camadas ou descreva cada uma, do fundo para a frente.', 'Abra o resultado para ligar e desligar camadas, arrastar, ver a pilha em 3D e baixar tudo num .zip.'],
    tips: ['A primeira camada é sempre o fundo. Ao descrever, peça um "fundo limpo, reconstruído".', 'Cada camada custa como uma imagem inteira. Raciocínio alto ajuda em cenas cheias.', 'O Seedream corta em mais pedaços (dezenas, se precisar) e entrega cada um recortado, com nome e posição. O Nano Banana 3 entrega de 3 a 6 camadas do tamanho da imagem.'],
    prompt: 'Instruções extras (opcional). Ex.: mantenha o título inteiro numa camada só',
  },
  {
    key: 'svg', label: 'SVG', icon: 'vector', title: 'Arte em SVG com camadas', go: 'Criar SVG',
    what: 'Cria uma arte que já nasce editável: um arquivo SVG em que cada elemento é um grupo separado e os textos são texto de verdade, que você reescreve sem gerar de novo. Junto vem uma prévia em PNG.',
    steps: ['Descreva a peça: pôster, banner, post, logo.', 'Coloque entre aspas o texto exato que deve aparecer.', 'No resultado, troque os textos, esconda camadas e baixe o SVG ou um PNG do que ficou.'],
    tips: ['Diga a fonte pelo nome e as cores em hexadecimal (#1A1A1A) para o modelo acertar.', 'Imagens de referência são opcionais: servem para manter um personagem, um produto ou um estilo.', 'O arquivo abre no Figma, no Illustrator e no Inkscape com as camadas separadas.'],
    prompt: 'Descreva a arte. Ex.: pôster de festival de jazz, título "Noite Azul" em fonte serifada, fundo azul-marinho',
  },
  {
    key: 'cutout', label: 'Recortar', icon: 'scissors', title: 'Recortar objetos', go: 'Recortar',
    what: 'Isola objetos de uma imagem, cada um num PNG de fundo transparente. Diferente de "tirar o fundo", aqui você escolhe o que sai: pelo nome, marcando na imagem ou descrevendo.',
    steps: ['Envie a imagem.', 'Liste os objetos (um recorte por item, na ordem), ou marque o alvo com o pincel vermelho.', 'Escolha se o recorte fica no lugar original ou centralizado.'],
    tips: ['Em cenas cheias, marcar na imagem resolve o que o texto não consegue dizer ("essa garrafa, não aquela").', 'No lugar original, os recortes se encaixam de volta sobre a foto: bom para montagem.', 'Para um recorte bem limpo, escreva no prompt: zero white outline, zero outer glow, zero drop shadow.'],
    prompt: 'Instruções extras (opcional). Ex.: inclua a sombra de contato',
  },
  {
    key: 'maps', label: 'Mapas', icon: 'scan', title: 'Mapas de percepção', go: 'Gerar mapa',
    what: 'O modelo "enxerga" a imagem e devolve um mapa alinhado pixel a pixel: os objetos pintados cada um de uma cor, a distância de cada ponto até a câmera ou a direção de cada superfície. É a visão computacional do Nano Banana 3.',
    steps: ['Envie a imagem.', 'Escolha o tipo de mapa: objetos, profundidade ou normais.', 'No resultado, compare com a original e, no mapa de objetos, clique numa cor para tirar a máscara daquele objeto.'],
    tips: ['Objetos: cada um numa cor chapada sobre fundo preto. Dá para mapear só um tipo ("carro", "pessoa").', 'Profundidade: preto é perto (0 m), branco é longe. Serve para desfoque, parallax e composição 3D.', 'Normais: as cores dizem para onde cada superfície aponta. Serve para reiluminar em programas de composição.'],
    prompt: 'Instruções extras (opcional)',
  },
  {
    key: 'create', label: 'Criar', icon: 'sparkles', title: 'Criar do zero', go: 'Gerar',
    what: 'Texto para imagem com tudo o que o Nano Banana 3 tem: até 8k, proporções extremas (de 8:1 a 1:8), fundo transparente de verdade, raciocínio ajustável e busca no Google para acertar fatos e aparências.',
    steps: ['Descreva a imagem.', 'Ajuste proporção, resolução e raciocínio.', 'Ligue a busca quando o pedido depende do mundo real: um lugar, um produto, um evento recente.'],
    tips: ['Texto na imagem: coloque entre aspas e diga a fonte. Use 2k ou mais para letra pequena.', 'Fundo transparente: escolha "Transparente" em Fundo, em vez de pedir no prompt.', '4k e 8k são ampliações feitas depois: demoram mais e custam mais.'],
    prompt: 'Descreva a imagem',
  },
  {
    key: 'edit', label: 'Editar', icon: 'brush', title: 'Editar com precisão', go: 'Editar',
    what: 'Edita uma imagem mexendo só no que você apontar. Há três jeitos de apontar: descrever no prompt, rabiscar por cima da imagem ou pintar uma máscara, que trava todo o resto pixel a pixel.',
    steps: ['Envie a imagem (a primeira é a que será editada; as outras servem de referência).', 'Diga o que mudar. Se quiser, pinte a máscara ou rabisque o lugar.', 'Compare o antes e o depois no resultado.'],
    tips: ['Máscara: branco é o que muda, preto fica intacto. O app pinta e manda no formato certo.', 'Rabisco: desenhe por cima e termine o prompt com "remove the drawn outline".', 'Aceita até 14 imagens e mantém até 4 personagens e 10 objetos consistentes.'],
    prompt: 'Diga o que mudar. Ex.: troque o céu por um pôr do sol alaranjado',
  },
  {
    key: 'refs', label: 'Misturar', icon: 'images', title: 'Misturar referências', go: 'Gerar',
    what: 'Gera uma imagem nova a partir de materiais diferentes ao mesmo tempo: imagens, trechos de vídeo (arquivo ou YouTube) e documentos em PDF. O modelo assiste, lê e usa o que encontrar.',
    steps: ['Adicione pelo menos uma referência: imagem, vídeo ou PDF.', 'Nos vídeos, escolha o trecho e quantos quadros por segundo o modelo deve olhar.', 'Diga no prompt o que tirar de cada material.'],
    tips: ['Cada trecho de vídeo soma bastante ao custo. Recorte só o que interessa e use poucos quadros por segundo.', 'PDF serve para brand book, roteiro, ficha técnica: o modelo lê o texto e as páginas.', 'Vale no máximo um vídeo do YouTube por pedido.'],
    prompt: 'Diga o que criar com as referências. Ex.: capa de relatório no estilo do PDF, com o produto do vídeo',
  },
  {
    key: 'upscale', label: 'Ampliar', icon: 'maximize', title: 'Ampliar até 8k', go: 'Ampliar',
    what: 'Aumenta a resolução de imagens prontas para 2k, 4k ou 8k, mantendo a proporção. Não precisa de prompt.',
    steps: ['Envie até 14 imagens: cada uma volta ampliada, na mesma ordem.', 'Escolha a resolução de saída.', 'Compare com a original no resultado.'],
    tips: ['8k só aceita imagens que já estão no nível 2k. Uma imagem pequena precisa passar por 2k ou 4k antes.', 'O custo é por imagem e sobe com a resolução.'],
    prompt: '',
  },
];
const lFeature = (key = S.l.feature) => LFEATURES.find((f) => f.key === key) || LFEATURES[0];

// Nome e explicação de cada opção. O que não estiver aqui aparece com o nome do próprio modelo.
const LOPT = {
  aspect_ratio: ['Proporção', 'Formato da imagem. Em "Auto" o modelo decide; nas funções que partem de uma imagem, Auto mantém o formato dela.'],
  resolution: ['Resolução', '1k (cerca de 1 megapixel) e 2k (cerca de 4) são gerados direto. 4k e 8k são ampliados depois: demoram mais e custam mais.'],
  size: ['Resolução', 'Tamanho da saída. Em "Auto" acompanha a imagem enviada.'],
  thinking_level: ['Raciocínio', 'Quanto o modelo pensa antes de desenhar. Alto ajuda em cenas complexas, texto miúdo e muitas camadas; demora mais e custa um pouco mais.'],
  enable_web_search: ['Buscar na web', 'O modelo consulta o Google para acertar fatos atuais: um placar, um produto que acabou de sair, a previsão do tempo. Soma um custo pequeno.'],
  enable_image_search: ['Buscar imagens', 'O modelo procura imagens no Google para ver como uma coisa é de verdade (um lugar, um objeto específico) antes de desenhar.'],
  background: ['Fundo', 'Transparente entrega um PNG sem fundo de verdade. Opaco força um fundo. Em Auto o modelo decide.'],
  media_resolution: ['Leitura das entradas', 'Quanto detalhe o modelo lê das imagens e vídeos enviados. Alta enxerga texto miúdo e detalhes finos, e custa mais (em vídeo, bem mais).'],
  num_images: ['Quantas camadas', 'Total de camadas, contando o fundo. Cada camada é cobrada como uma imagem.'],
  placement: ['Posição do recorte', 'No lugar original, o objeto fica onde estava, alinhado com a foto. Centralizado coloca o objeto no meio, com margens iguais.'],
  task: ['Tipo de mapa', 'Objetos: cada objeto numa cor. Profundidade: perto escuro, longe claro. Normais: a direção de cada superfície.'],
  target: ['O que mapear', 'Só no mapa de objetos: que tipo de coisa pintar ("car", "person"). Vazio = todos os objetos.'],
  enable_text_recognition: ['Ler os textos', 'Nas camadas de texto, devolve também o texto escrito, linha por linha, com fonte parecida e cor. Bom para trocar ou traduzir a copy.'],
  output_format: ['Formato do fundo', 'Formato da imagem de fundo. As camadas são sempre PNG transparente.'],
};
const LVALUE = {
  _: { auto: 'Auto', default: 'Padrão', minimal: 'Mínimo', low: 'Baixo', medium: 'Médio', high: 'Alto', transparent: 'Transparente', opaque: 'Opaco', png: 'PNG', jpeg: 'JPEG' },
  media_resolution: { low: 'Baixa', medium: 'Média', high: 'Alta' },
  placement: { original: 'No lugar original', centered: 'Centralizado' },
  task: { instance_segmentation: 'Objetos', metric_depth: 'Profundidade', surface_normals: 'Normais' },
};
// no Seedream, o número de camadas é um teto, não um total
const lCap = (k) => k === 'num_images' && !!lEngine() && !lEngine().suite;
const lOptLabel = (k) => (lCap(k) ? 'Máximo de camadas' : LOPT[k] ? LOPT[k][0] : k.replace(/^enable_/, '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()));
const lOptHint = (k, f) => (lCap(k) ? 'Até quantas camadas o modelo pode entregar. Ele usa menos se a imagem tiver poucos elementos, mas a previsão de custo conta com esse teto: baixe o número em imagens simples.' : LOPT[k] ? LOPT[k][1] : f.desc || '');
const lValueLabel = (k, v) => (LVALUE[k] && LVALUE[k][v]) || LVALUE._[v] || String(v);
// do lado do nome da opção: curtas ficam em botões, o resto num seletor
const L_SEG = new Set(['resolution', 'size', 'thinking_level', 'media_resolution', 'task', 'placement', 'background', 'output_format']);

S.l = { feature: 'layers', prompt: '', prompts: {}, image: null, images: [], mask: null, maskFor: '', marked: null, markedFor: '', clips: [], docs: [], objects: [], layers: ['', '', '', ''], layerMode: 'auto', opts: {}, engine: {}, help: true, adv: false };
S.lengines = [];
S.lLoaded = false;
S.lError = null;

const lReady = (r) => r && !r.uploading;
const lKeep = (r) => (lReady(r) ? { id: r.id, url: r.url, w: r.w, h: r.h, kind: r.kind, duration: r.duration, name: r.name } : null);

function loadLab() {
  try {
    const s = JSON.parse(localStorage.getItem(LSTORE) || 'null');
    if (!s) return;
    const { image, images, mask, marked, clips, docs, ...rest } = s;
    Object.assign(S.l, rest, {
      image: lKeep(image), images: (images || []).map(lKeep).filter(Boolean), mask: lKeep(mask), marked: lKeep(marked),
      clips: (clips || []).filter((c) => c && (c.url || lKeep(c.ref))), docs: (docs || []).filter((d) => d && (d.url || lKeep(d.ref))),
    });
    if (!LFEATURES.some((f) => f.key === S.l.feature)) S.l.feature = 'layers';
    if (!Array.isArray(S.l.layers) || S.l.layers.length < 3) S.l.layers = ['', '', '', ''];
  } catch { /* ignora */ }
}
let lSaveTimer;
function saveLab() {
  clearTimeout(lSaveTimer);
  lSaveTimer = setTimeout(() => {
    const l = S.l;
    S.l.prompts[l.feature] = l.prompt;
    try {
      localStorage.setItem(LSTORE, JSON.stringify({ ...l, image: lKeep(l.image), images: l.images.map(lKeep).filter(Boolean), mask: lKeep(l.mask), marked: lKeep(l.marked),
        clips: l.clips.filter((c) => c.url || lReady(c.ref)).map((c) => ({ ...c, ref: c.ref ? lKeep(c.ref) : undefined })), docs: l.docs.filter((d) => d.url || lReady(d.ref)).map((d) => ({ ...d, ref: d.ref ? lKeep(d.ref) : undefined })) }));
    } catch { /* ignora */ }
  }, 200);
}

/* ---------- modelos ---------- */

const lEngines = (feature = S.l.feature) => S.lengines.filter((e) => e.feature === feature);
function lEngine(feature = S.l.feature) {
  const list = lEngines(feature);
  return list.find((e) => e.id === S.l.engine[feature]) || list[0] || null;
}
const lFields = () => lEngine()?.caps?.fields || {};
const lUsable = (e) => !!e && !!e.caps && e.caps.known && e.caps.usable;

async function loadLModels() {
  try {
    const r = await api('/api/lab/models');
    S.lengines = r.engines || [];
    S.lError = S.lengines.length ? null : r.error || 'O catálogo ainda não tem esses modelos.';
  } catch (e) { S.lError = e.message; }
  S.lLoaded = true;
  if (S.tab === 'lab') renderComposer();
}

function lOptsOf(id = lEngine()?.id) { return (id && S.l.opts[id]) || {}; }
function lEffective(key) {
  const f = lFields()[key];
  const mine = lOptsOf()[key];
  return mine !== undefined ? mine : f ? f.def : undefined;
}
function lSetOpt(key, value) {
  const eng = lEngine();
  const f = lFields()[key];
  if (!eng || !f) return;
  const mine = S.l.opts[eng.id] || (S.l.opts[eng.id] = {});
  if (value === undefined || value === '' || value === f.def) delete mine[key]; else mine[key] = value;
  if (!Object.keys(mine).length) delete S.l.opts[eng.id];
}

/* ---------- painel ---------- */

function renderLFeatures() {
  $('#lfeatures').innerHTML = LFEATURES.map((f) => {
    const have = !S.lLoaded || lEngines(f.key).length > 0;
    return `<button class="ratio ${S.l.feature === f.key ? 'on' : ''} ${have ? '' : 'gone'}" role="radio" aria-checked="${S.l.feature === f.key}" data-act="l-feature" data-v="${f.key}" ${tip(f.title)}><span class="g">${svg(f.icon, 's16')}</span><span class="t">${f.label}</span></button>`;
  }).join('');
}

// Preço de tabela do modelo aberto, para dar uma ideia antes de cotar
function lPriceLine() {
  const eng = lEngine();
  if (!eng || eng.price == null) return '';
  return `<p class="lhelp-price">${esc(eng.name)}: a partir de <b>${esc(cost(eng.price))}</b> por imagem. O valor do seu pedido aparece no botão, calculado pelo Atlas Cloud.</p>`;
}

function renderLHelp() {
  const f = lFeature();
  const open = S.l.help;
  $('#lhelp').innerHTML = `<section class="lhelp ${open ? 'open' : ''}">
    <div class="lhelp-head">
      <button class="lhelp-toggle" data-act="l-help" aria-expanded="${open}">${svg('chevR', 's14 chev')}<span>${esc(f.title)}</span></button>
      <button class="lhelp-guide" data-act="l-guide" ${tip('Guia do Lab: o que é o Nano Banana 3, as funções e as opções')}>${svg('help', 's16')}<span>Guia</span></button>
    </div>
    ${open ? `<div class="lhelp-body"><p>${esc(f.what)}</p><h5>Como usar</h5><ol>${f.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><h5>Dicas</h5><ul>${f.tips.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>${lPriceLine()}</div>` : ''}
  </section>`;
}

const lThumb = (r) => (r.kind === 'video' ? `<video src="${esc(r.url)}#t=0.1" muted preload="metadata"></video>` : `<img src="${esc(r.url)}" alt="">`);

// Imagem principal (camadas, recortar, mapas)
function lMainSlot() {
  const r = S.l.image;
  if (!r) return `<div class="vslot-wrap lmain"><button class="vslot" data-act="l-pick" data-slot="image" ${tip('Clique, arraste ou cole a imagem')}>${svg('imagePlus', 's20')}<span>Imagem</span></button>${libOpenBtn('l|image', 'vslot-lib')}</div>`;
  return `<div class="vslot filled lmain ${r.uploading ? 'uploading' : ''}"><img src="${esc(r.url)}" alt="">${r.w ? `<span class="cap num">${r.w} × ${r.h}</span>` : ''}${libSaveBtn(r)}<button class="rm" data-act="l-rm" data-slot="image" ${tip('Remover')}>${svg('x', 's14')}</button></div>`;
}

// Lista de imagens (editar, misturar, SVG, ampliar)
function lImageList() {
  const f = lFields().reference_images;
  const max = (f && f.maxItems) || 14;
  const list = S.l.images;
  const edit = S.l.feature === 'edit';
  return `<div class="limgs">${list.map((r, i) => `<span class="limg ${r.uploading ? 'uploading' : ''}" ${edit && i === 0 ? tip('Esta é a imagem que será editada') : ''}><img src="${esc(r.url)}" alt="">${edit && i === 0 ? '<span class="cap">Editar</span>' : ''}${libSaveBtn(r)}<button class="rm" data-act="l-rm" data-slot="images" data-i="${i}" ${tip('Remover')}>${svg('x', 's14')}</button></span>`).join('')}
    ${list.length < max ? `<button class="limg add" data-act="l-pick" data-slot="images" ${tip(list.length ? 'Adicionar imagem' : 'Clique, arraste ou cole imagens')}>${svg('imagePlus', 's20')}${list.length ? '' : '<span>Imagens</span>'}</button><button class="limg add lib" data-act="lib-open" data-slot="l|images" ${tip('Escolher da biblioteca')}>${svg('bookmark', 's16')}</button>` : ''}</div>`;
}

function lNote(text) { return `<p class="dnote">${esc(text)}</p>`; }

function renderLMedia() {
  const F = lFields();
  const feat = S.l.feature;
  let html = '';
  // a máscara e a marcação só valem para a imagem em que foram feitas
  if (S.l.mask && S.l.maskFor !== (S.l.images[0] && S.l.images[0].id)) { S.l.mask = null; S.l.maskFor = ''; }
  if (S.l.marked && S.l.markedFor !== (S.l.image && S.l.image.id)) { S.l.marked = null; S.l.markedFor = ''; }

  if (F.image) {
    html += lMainSlot();
    if (F.marked_image && lReady(S.l.image)) {
      html += `<div class="lrow">${S.l.marked
        ? `<span class="lchip on">${svg('target', 's14')}<span>Alvo marcado na imagem</span><button data-act="l-paint" data-mode="mark" ${tip('Marcar de novo')}>${svg('pencil', 's14')}</button><button data-act="l-rm" data-slot="marked" ${tip('Tirar a marcação')}>${svg('x', 's14')}</button></span>`
        : `<button class="lbtn" data-act="l-paint" data-mode="mark" ${tip('Desenhe em vermelho em volta do objeto que você quer recortar')}>${svg('target', 's16')}Marcar na imagem</button>`}</div>`;
    }
  }
  if (F.reference_images) {
    html += lImageList();
    if (feat === 'edit' && lReady(S.l.images[0])) {
      html += `<div class="lrow">${S.l.mask
        ? `<span class="lchip on">${svg('brush', 's14')}<span>Máscara pintada</span><button data-act="l-paint" data-mode="mask" ${tip('Pintar de novo')}>${svg('pencil', 's14')}</button><button data-act="l-rm" data-slot="mask" ${tip('Tirar a máscara')}>${svg('x', 's14')}</button></span>`
        : `<button class="lbtn" data-act="l-paint" data-mode="mask" ${tip('Pinte a área que pode mudar. Todo o resto fica travado')}>${svg('brush', 's16')}Pintar máscara</button>`}
        <button class="lbtn" data-act="l-paint" data-mode="ink" ${tip('Desenhe por cima da imagem para mostrar onde e o que mudar')}>${svg('pencil', 's16')}Rabiscar</button></div>`;
    }
    if (feat === 'svg') html += lNote('Imagens são opcionais aqui: use para manter um produto, um personagem ou um estilo.');
    if (feat === 'upscale' && S.l.images.length > 1) html += lNote(`${S.l.images.length} imagens: cada uma volta ampliada e é cobrada à parte.`);
  }
  if (F.video_clips) {
    const lim = F.video_clips.itemFields || {};
    html += `<div class="lblock"><div class="lblock-head"><span>Trechos de vídeo</span><span class="lblock-acts"><button data-act="l-pick" data-slot="clips" ${tip('Enviar um arquivo de vídeo')}>${svg('film', 's14')}Arquivo</button><button data-act="l-add-url" data-slot="clips" ${tip('Colar o endereço de um vídeo (YouTube ou link direto)')}>${svg('link', 's14')}Link</button></span></div>
      ${S.l.clips.map((c, i) => `<div class="lclip ${c.ref && c.ref.uploading ? 'uploading' : ''}">
        <span class="lclip-thumb">${c.ref ? lThumb(c.ref) : svg('link', 's16')}</span>
        <div class="lclip-main"><span class="lclip-name">${esc(c.ref ? `Vídeo enviado${c.ref.duration ? ` · ${Math.round(c.ref.duration)}s` : ''}` : c.url.replace(/^https?:\/\/(www\.)?/, ''))}</span>
          <div class="lclip-fields"><label ${tip('Segundo em que o trecho começa')}>de<input class="dnum num" type="number" min="0" step="0.5" value="${c.start || 0}" data-lclip="start" data-i="${i}"></label><label ${tip('Segundo em que o trecho termina. 0 = até o fim do vídeo')}>até<input class="dnum num" type="number" min="0" step="0.5" value="${c.ends || 0}" data-lclip="ends" data-i="${i}"></label><label ${tip(`Quadros por segundo que o modelo olha (até ${lim.fps?.max || 24}). Menos quadros = mais barato`)}>qps<input class="dnum num" type="number" min="0.1" max="${lim.fps?.max || 24}" step="0.5" value="${c.fps || 1}" data-lclip="fps" data-i="${i}"></label></div></div>
        <button class="lclip-rm" data-act="l-rm" data-slot="clips" data-i="${i}" ${tip('Remover')}>${svg('x', 's14')}</button></div>`).join('')}
      ${S.l.addUrl === 'clips' ? lUrlRow('clips', 'https://www.youtube.com/watch?v=… ou link de um .mp4') : ''}</div>`;
  }
  if (F.reference_documents) {
    html += `<div class="lblock"><div class="lblock-head"><span>Documentos (PDF)</span><span class="lblock-acts"><button data-act="l-pick" data-slot="docs" ${tip('Enviar um PDF')}>${svg('fileText', 's14')}Arquivo</button><button data-act="l-add-url" data-slot="docs" ${tip('Colar o endereço público de um PDF')}>${svg('link', 's14')}Link</button></span></div>
      ${S.l.docs.length ? `<div class="lchips">${S.l.docs.map((d, i) => `<span class="lchip ${d.ref && d.ref.uploading ? 'uploading' : ''}">${svg('fileText', 's14')}<span>${esc(d.ref ? d.ref.name || 'documento.pdf' : d.url.replace(/^https?:\/\/(www\.)?/, ''))}</span><button data-act="l-rm" data-slot="docs" data-i="${i}" ${tip('Remover')}>${svg('x', 's14')}</button></span>`).join('')}</div>` : ''}
      ${S.l.addUrl === 'docs' ? lUrlRow('docs', 'https://…/arquivo.pdf') : ''}</div>`;
  }
  $('#lmedia').innerHTML = html;
}

function lUrlRow(slot, placeholder) {
  return `<div class="lurl"><input class="dtext" type="url" id="lurl-input" placeholder="${esc(placeholder)}" data-slot="${slot}" spellcheck="false"><button class="lbtn dark" data-act="l-url-ok" data-slot="${slot}">Adicionar</button></div>`;
}

// Listas de texto: objetos a recortar e descrição das camadas
function renderLLists() {
  const F = lFields();
  let html = '';
  if (F.objects) {
    html += `<div class="lblock"><div class="lblock-head"><span>O que recortar</span><span class="lblock-hint">${S.l.objects.length ? `${S.l.objects.length} ${S.l.objects.length > 1 ? 'recortes' : 'recorte'}` : 'um recorte por item'}</span></div>
      ${S.l.objects.length ? `<div class="lchips">${S.l.objects.map((o, i) => `<span class="lchip"><span>${esc(o)}</span><button data-act="l-rm" data-slot="objects" data-i="${i}" ${tip('Remover')}>${svg('x', 's14')}</button></span>`).join('')}</div>` : ''}
      <div class="lurl"><input class="dtext" type="text" id="lobj-input" placeholder="ex.: the red bicycle (Enter adiciona)" maxlength="200"><button class="lbtn" data-act="l-obj-add">${svg('plus', 's14')}</button></div></div>`;
  }
  if (F.layers) {
    const manual = S.l.layerMode === 'manual';
    const min = F.layers.minItems || 3; const max = F.layers.maxItems || 6;
    html += `<div class="lblock"><div class="lblock-head"><span>Camadas</span><div class="seg lseg"><button class="${manual ? '' : 'on'}" data-act="l-layer-mode" data-v="auto" ${tip('O modelo decide como dividir a imagem')}>Modelo decide</button><button class="${manual ? 'on' : ''}" data-act="l-layer-mode" data-v="manual" ${tip('Você descreve cada camada, do fundo para a frente')}>Eu descrevo</button></div></div>
      ${manual ? `<div class="llayers">${S.l.layers.map((t, i) => `<div class="llayer"><span class="llayer-n num" ${tip(i === 0 ? 'Camada 0: o fundo' : `Camada ${i}: fica na frente da ${i - 1}`)}>${i}</span><input class="dtext" type="text" value="${esc(t)}" placeholder="${i === 0 ? 'o fundo, limpo e reconstruído' : i === S.l.layers.length - 1 ? 'o que está mais na frente' : 'o próximo elemento'}" data-llayer="${i}" maxlength="400">${S.l.layers.length > min ? `<button data-act="l-layer-rm" data-i="${i}" ${tip('Tirar esta camada')}>${svg('x', 's14')}</button>` : ''}</div>`).join('')}
        ${S.l.layers.length < max ? `<button class="llayer-add" data-act="l-layer-add">${svg('plus', 's14')}Mais uma camada</button>` : ''}</div>${lNote(`De ${min} a ${max} camadas, do fundo (0) para a frente. Escreva em inglês para o modelo entender melhor.`)}` : ''}</div>`;
  }
  $('#llists').innerHTML = html;
}

function lOptControl(k, f) {
  const v = lEffective(k);
  const id = `data-lopt="${esc(k)}"`;
  if (f.type === 'boolean') return `<button class="dswitch ${v ? 'on' : ''}" role="switch" aria-checked="${!!v}" data-act="l-opt-bool" ${id}><span class="switch ${v ? 'on' : ''}"></span></button>`;
  if (f.values && L_SEG.has(k) && f.values.length <= 4) return `<div class="seg lseg">${f.values.map((x) => `<button class="${String(x) === String(v) ? 'on' : ''}" data-act="l-opt-set" ${id} data-v="${esc(x)}">${esc(lValueLabel(k, x))}</button>`).join('')}</div>`;
  if (f.values) return `<select class="dsel" data-lsel="1" ${id}>${f.values.map((x) => `<option value="${esc(x)}" ${String(x) === String(v) ? 'selected' : ''}>${esc(lValueLabel(k, x))}</option>`).join('')}</select>`;
  if ((f.type === 'integer' || f.type === 'number') && Number.isFinite(f.min) && Number.isFinite(f.max)) {
    return `<div class="drange"><input class="range" type="range" min="${f.min}" max="${f.max}" step="${f.type === 'integer' ? 1 : 0.01}" value="${v ?? f.min}" data-lrange="1" ${id} aria-label="${esc(lOptLabel(k))}"><input class="dnum num" type="number" min="${f.min}" max="${f.max}" value="${v ?? ''}" data-lnum="1" ${id} aria-label="${esc(lOptLabel(k))}"></div>`;
  }
  if (f.type === 'integer' || f.type === 'number') return `<input class="dnum wide num" type="number" value="${v ?? ''}" data-lnum="1" ${id} aria-label="${esc(lOptLabel(k))}">`;
  return `<input class="dtext" type="text" value="${esc(v ?? '')}" placeholder="${k === 'target' ? 'ex.: car' : ''}" data-ltext="1" ${id} aria-label="${esc(lOptLabel(k))}">`;
}

function renderLOpts() {
  const eng = lEngine();
  const box = $('#lopts');
  if (!lUsable(eng)) { box.innerHTML = ''; return; }
  const F = eng.caps.fields;
  const mine = lOptsOf();
  let keys = eng.caps.opts.filter((k) => F[k]);
  // quando a lista de camadas está descrita, ela já diz quantas são
  if (F.layers && S.l.layerMode === 'manual') keys = keys.filter((k) => k !== 'num_images');
  if (F.task && lEffective('task') !== 'instance_segmentation') keys = keys.filter((k) => k !== 'target');
  const row = (k) => {
    const f = F[k];
    const wide = (f.type === 'string' && !f.values) || (f.values && L_SEG.has(k) && f.values.length > 2 && f.values.length <= 4) || (Number.isFinite(f.min) && Number.isFinite(f.max));
    return `<div class="dopt ${wide ? 'wide' : ''} ${mine[k] !== undefined ? 'set' : ''}"><span class="dopt-name" ${tip(lOptHint(k, f))}>${esc(lOptLabel(k))}</span>${lOptControl(k, f)}</div>`;
  };
  const main = keys.filter((k) => !F[k].advanced);
  const adv = keys.filter((k) => F[k].advanced);
  const changedAdv = adv.filter((k) => mine[k] !== undefined).length;
  const changed = keys.filter((k) => mine[k] !== undefined).length;
  box.innerHTML = `${main.length ? `<section class="dgroup open"><div class="dgroup-body lfirst">${main.map(row).join('')}</div></section>` : ''}
    ${adv.length ? `<section class="dgroup ${S.l.adv ? 'open' : ''}"><button class="dgroup-head" data-act="l-adv" aria-expanded="${!!S.l.adv}">${svg('chevR', 's14 chev')}<span class="dgroup-name">Avançado</span>${changedAdv ? `<span class="dgroup-count num">${changedAdv} ${changedAdv > 1 ? 'alteradas' : 'alterada'}</span>` : ''}</button>${S.l.adv ? `<div class="dgroup-body">${adv.map(row).join('')}</div>` : ''}</section>` : ''}
    ${changed ? `<button class="dgroup-reset" data-act="l-opts-reset">${svg('undo', 's14')}Voltar ao padrão</button>` : ''}`;
}

function renderLModels() {
  const box = $('#models');
  if (!S.lLoaded) { box.innerHTML = '<div class="pgroup-chips"><span class="chip skeleton"></span><span class="chip skeleton"></span></div>'; return; }
  const list = lEngines();
  if (!list.length) {
    box.innerHTML = `<div class="models-empty">${svg('alert', 's16')}<span>${esc(S.lError || 'Essa função não está no catálogo do Atlas Cloud agora.')}</span><button data-act="reload-models">Tentar de novo</button></div>`;
    return;
  }
  const cur = lEngine();
  box.innerHTML = `<div class="pgroup"><div class="pgroup-head"><span>${list.length > 1 ? 'Modelo' : 'Modelo desta função'}</span></div><div class="pgroup-chips">${list.map((e) => {
    const t = `${e.about || e.name}${e.about ? ' ' : '. '}Usa ${e.id}`;
    return `<button class="chip ${e.id === cur.id ? 'on' : ''} ${lUsable(e) ? '' : 'off-compat'}" data-act="l-engine" data-key="${esc(e.id)}" aria-pressed="${e.id === cur.id}" ${tip(t)}>${avatarHTML(e.id, e.name, e.avatar)}<span>${esc(e.name)}</span></button>`;
  }).join('')}</div></div>`;
}

function lMissing() {
  const F = lFields();
  const l = S.l;
  if (F.image && F.image.required && !l.image) return 'Envie a imagem';
  if (F.reference_images && F.reference_images.required && !l.images.length) return l.feature === 'edit' ? 'Envie a imagem que vai ser editada' : 'Envie pelo menos uma imagem';
  if (l.feature === 'refs' && !l.images.length && !l.clips.length && !l.docs.length) return 'Adicione uma referência: imagem, vídeo ou PDF';
  if (F.prompt && F.prompt.required && !l.prompt.trim()) return l.feature === 'svg' ? 'Descreva a arte' : l.feature === 'edit' ? 'Diga o que mudar' : 'Escreva um prompt';
  if (l.feature === 'cutout' && !l.objects.length && !l.marked && !l.prompt.trim()) return 'Diga o que recortar: liste os objetos ou marque na imagem';
  if (F.layers && l.layerMode === 'manual') {
    const n = l.layers.filter((s) => s.trim()).length;
    const min = F.layers.minItems || 3;
    if (n < min) return `Descreva pelo menos ${min} camadas, ou volte para "Modelo decide"`;
  }
  return '';
}

function lRequestBody() {
  const eng = lEngine();
  const F = lFields();
  const l = S.l;
  const inputs = {};
  if (F.image && lReady(l.image)) inputs.image = l.image.id;
  if (F.reference_images) inputs.images = l.images.filter(lReady).map((r) => r.id);
  if (F.mask_image && lReady(l.mask)) inputs.mask = l.mask.id;
  if (F.marked_image && lReady(l.marked)) inputs.marked = l.marked.id;
  if (F.video_clips) inputs.clips = l.clips.filter((c) => c.url || lReady(c.ref)).map((c) => ({ ...(c.ref ? { ref: c.ref.id } : { url: c.url }), start: Number(c.start) || 0, ends: Number(c.ends) || 0, fps: Number(c.fps) || 1 }));
  if (F.reference_documents) inputs.docs = l.docs.filter((d) => d.url || lReady(d.ref)).map((d) => (d.ref ? { ref: d.ref.id } : { url: d.url }));
  return {
    feature: l.feature, engine: eng ? eng.id : '', prompt: F.prompt ? l.prompt.trim() : '', inputs,
    objects: F.objects ? l.objects : [],
    layers: F.layers && l.layerMode === 'manual' ? l.layers.map((s) => s.trim()).filter(Boolean) : [],
    opts: { ...lOptsOf() },
  };
}

function renderLGo() {
  const btn = $('#go');
  const eng = lEngine();
  $('#go-icon').innerHTML = svg(lFeature().icon, 's16');
  $('#go-label').textContent = lFeature().go;
  let reason = '';
  if (!S.config.hasKey) reason = 'Configure a API key primeiro';
  else if (!S.lLoaded) reason = 'Carregando os modelos…';
  else if (!eng) reason = 'Essa função não está no catálogo do Atlas Cloud agora';
  else if (!lUsable(eng)) reason = 'Não consegui ler as opções desse modelo. Atualize o catálogo nas Configurações';
  else reason = lMissing();
  btn.disabled = !!reason && S.config.hasKey;
  // o texto não muda o preço: a cotação não é refeita a cada tecla
  askEstimate('/api/lab/estimate', lUsable(eng) ? { ...lRequestBody(), prompt: S.l.prompt.trim() ? 'x' : '' } : null);
  paintEstimate(eng ? [eng.id] : [], (eng && eng.price) || 0, reason, lFeature().go);
}

function renderLabPanel() {
  const F = lFields();
  const f = lFeature();
  $('.prompt-wrap').hidden = S.lLoaded && !!lEngine() && !F.prompt;
  $('#prompt').placeholder = f.prompt || 'Descreva';
  renderLFeatures(); renderLHelp(); renderLMedia(); renderLLists(); renderLModels(); renderLOpts(); renderLGo();
}
const lRefresh = () => { renderLabPanel(); saveLab(); };

function lSetFeature(key) {
  if (key === S.l.feature || !LFEATURES.some((f) => f.key === key)) return;
  const l = S.l;
  l.prompts[l.feature] = l.prompt;
  l.feature = key;
  l.prompt = l.prompts[key] || '';
  l.addUrl = '';
  // a imagem acompanha a troca de função: quem estava como principal vira a primeira da lista, e vice-versa
  const F = lFields();
  if (F.image && !l.image && l.images[0]) l.image = l.images[0];
  if (F.reference_images && !l.images.length && l.image) l.images = [l.image];
  renderComposer(); saveLab();
}

/* ---------- arquivos ---------- */

async function lUpload(file, put) {
  const temp = { id: `tmp-${Math.random().toString(36).slice(2)}`, url: URL.createObjectURL(file), kind: file.type.startsWith('video/') ? 'video' : file.type === 'application/pdf' ? 'doc' : 'image', name: file.name, uploading: true };
  put(temp);
  renderLabPanel();
  const p = (async () => {
    try { put(await api('/api/refs', { method: 'POST', raw: file, headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Filename': encodeURIComponent(file.name || 'arquivo') } }), temp); }
    catch (e) { put(null, temp); toast(e.message, 'error'); }
    finally { URL.revokeObjectURL(temp.url); if (S.tab === 'lab') lRefresh(); else saveLab(); }
  })();
  S.uploads.add(p);
  p.finally(() => S.uploads.delete(p));
  return p;
}
// troca o temporário pelo arquivo enviado dentro de uma lista
function lSwap(list, temp, ref, same = (a, b) => a.id === b.id) {
  const i = list.indexOf(temp);
  if (i < 0) return;
  if (ref && !list.some((x) => x !== temp && same(x, ref))) list[i] = ref; else list.splice(i, 1);
}

// Arquivos soltos, colados ou escolhidos. slot: onde o usuário clicou (sem slot, o app decide pelo tipo)
function lAddFiles(files, slot) {
  const F = lFields();
  const l = S.l;
  let skipped = 0;
  for (const file of [...files]) {
    const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
    const vid = file.type.startsWith('video/');
    const img = file.type.startsWith('image/');
    if (pdf && F.reference_documents) {
      if (l.docs.length >= (F.reference_documents.maxItems || 10)) { skipped++; continue; }
      const d = { ref: null };
      l.docs.push(d);
      lUpload(file, (ref, temp) => { if (!temp) d.ref = ref; else if (ref && ref.kind === 'doc') d.ref = ref; else { l.docs = l.docs.filter((x) => x !== d); if (ref) toast('Esse arquivo não é um PDF', 'error'); } });
    } else if (vid && F.video_clips) {
      if (l.clips.length >= (F.video_clips.maxItems || 10)) { skipped++; continue; }
      const c = { ref: null, start: 0, ends: 0, fps: 1 };
      l.clips.push(c);
      lUpload(file, (ref, temp) => { if (!temp) c.ref = ref; else if (ref && ref.kind === 'video') c.ref = ref; else { l.clips = l.clips.filter((x) => x !== c); if (ref) toast('Esse arquivo não é um vídeo', 'error'); } });
    } else if (img && F.image && slot !== 'images') {
      lUpload(file, (ref, temp) => { if (!temp || l.image === temp) l.image = ref; });
    } else if (img && F.reference_images) {
      if (l.images.length >= (F.reference_images.maxItems || 14)) { skipped++; continue; }
      lUpload(file, (ref, temp) => { if (!temp) l.images.push(ref); else lSwap(l.images, temp, ref); });
    } else skipped++;
  }
  if (skipped) toast(F.reference_images || F.image ? `${skipped} ${skipped > 1 ? 'arquivos ficaram' : 'arquivo ficou'} de fora: esta função não usa esse tipo (ou a lista está cheia)` : 'Esta função não recebe arquivos', 'error');
}

// Leva uma imagem para o Lab, na função aberta (ou em Editar, se a função aberta não recebe imagem)
function lTakeImage(ref) {
  const l = S.l;
  let F = lFields();
  if (!F.image && !F.reference_images) { l.prompts[l.feature] = l.prompt; l.feature = 'edit'; l.prompt = l.prompts.edit || ''; F = lFields(); }
  if (F.image) l.image = ref;
  else if (!l.images.some((r) => r.id === ref.id)) { if (l.images.length < ((F.reference_images && F.reference_images.maxItems) || 14)) l.images.push(ref); else l.images[l.images.length - 1] = ref; }
}
async function lUseOutput(itemId, index) {
  try {
    const ref = await api('/api/refs/from-output', { method: 'POST', body: { itemId, index } });
    if (ref.kind && ref.kind !== 'image') { toast('O Lab parte de imagens', 'error'); return; }
    lTakeImage(ref);
    if (LB.open) LB.close();
    if (S.tab !== 'lab') switchTab('lab'); else renderComposer();
    saveLab();
    toast('Imagem levada para o Lab', 'ok');
  } catch (e) { toast(e.message, 'error'); }
}

function lLibraryInUse(slot) {
  return new Set(String(slot).endsWith('images') ? S.l.images.map((r) => r.id) : S.l.image ? [S.l.image.id] : []);
}
function lUseLibrary(ref, slot) {
  if (String(slot).endsWith('images')) {
    const i = S.l.images.findIndex((r) => r.id === ref.id);
    if (i >= 0) S.l.images.splice(i, 1); else S.l.images.push(ref);
  } else if (S.l.image && S.l.image.id === ref.id) S.l.image = null;
  else { S.l.image = ref; closePop(); }
  lRefresh();
}

// Deixa as imagens no que o modelo aceita (formato, peso, tamanho), convertendo no navegador quando precisa
async function lFitInputs() {
  const rules = lEngine()?.caps?.rules || {};
  const norm = (r) => (r ? { formats: (r.formats || []).filter((x) => ['png', 'jpg', 'webp'].includes(x)), maxBytes: r.maxBytes || 0, maxSide: r.maxSide || 0, maxPixels: r.maxPixels || 0, minSide: r.minSide || 0 } : null);
  const F = lFields();
  let changedFirst = false;
  const fit = async (ref, rule, put) => {
    if (!lReady(ref) || !rule) return;
    try { const fixed = await dFitImage(ref, rule); if (fixed) put(fixed); } catch { /* o servidor explica o motivo */ }
  };
  if (F.image) await fit(S.l.image, norm(rules.image), (r) => { S.l.image = r; });
  if (F.reference_images) {
    for (let i = 0; i < S.l.images.length; i++) await fit(S.l.images[i], norm(rules.reference_images), (r) => { S.l.images[i] = r; if (i === 0) changedFirst = true; });
  }
  return changedFirst;
}

/* ---------- gerar ---------- */

async function lGenerate() {
  const btn = $('#go');
  if (!S.config.hasKey) return openSettings(true);
  if (btn.disabled) { toast(btn.dataset.tip, 'error'); return; }
  if (S.uploads.size) await Promise.allSettled([...S.uploads]);
  const hadMask = !!S.l.mask;
  const firstChanged = await lFitInputs();
  if (firstChanged && hadMask) { renderLabPanel(); toast('A imagem foi convertida para caber no limite do modelo. Pinte a máscara de novo.', 'error'); return; }
  btn.classList.remove('sent'); void btn.offsetWidth; btn.classList.add('sent');
  try {
    const b = await api('/api/lab/generate', { method: 'POST', body: lRequestBody() });
    upsertBatch(b);
    $('#stream').scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) { toast(e.message, 'error'); }
  lRefresh();
}

function lReuseBatch(b) {
  const l = S.l;
  const i = b.inputs || {};
  l.prompts[l.feature] = l.prompt;
  Object.assign(l, {
    feature: LFEATURES.some((f) => f.key === b.feature) ? b.feature : 'create',
    prompt: b.prompt || '', image: i.image ? { ...i.image } : null, images: (i.images || []).map((r) => ({ ...r })),
    mask: i.mask ? { ...i.mask } : null, maskFor: i.mask && i.images && i.images[0] ? i.images[0].id : '',
    marked: i.marked ? { ...i.marked } : null, markedFor: i.marked && i.image ? i.image.id : '',
    clips: (i.clips || []).map((c) => ({ ...c })), docs: (i.docs || []).map((d) => ({ ...d })),
    objects: [...(b.objects || [])],
    layerMode: (b.layers || []).length ? 'manual' : 'auto',
  });
  if ((b.layers || []).length) l.layers = [...b.layers];
  const id = b.families && b.families[0];
  if (id) { l.engine[l.feature] = id; if (b.opts && Object.keys(b.opts).length) l.opts[id] = { ...b.opts }; else delete l.opts[id]; }
  renderComposer(); saveLab();
  const ta = $('#prompt');
  if (!$('.prompt-wrap').hidden) { ta.focus(); ta.classList.remove('flash'); void ta.offsetWidth; ta.classList.add('flash'); }
}

/* ---------- linha do tempo ---------- */

const lFeatOf = (b) => LFEATURES.find((f) => f.key === b.feature) || LFEATURES[0];

function lBatchMeta(b) {
  const it = b.items[0];
  const f = lFeatOf(b);
  const parts = [`<span class="m">${avatarHTML(it.family, it.familyName, it.avatar)}${esc(it.familyName)}</span>`, `<span class="m" ${tip(f.title)}>${svg(f.icon, 's14')}${esc(f.label)}</span>`];
  const res = b.opts && (b.opts.resolution || b.opts.size);
  if (res) parts.push(`<span class="m" ${tip('Resolução')}>${esc(String(res).toUpperCase())}</span>`);
  const ins = [b.inputs?.image, ...(b.inputs?.images || [])].filter(Boolean);
  if (ins.length) parts.push(`<span class="m refs-mini" ${tip(ins.length > 1 ? `${ins.length} imagens de entrada` : 'Imagem de entrada')}>${ins.slice(0, 5).map((r) => `<img src="${esc(r.url)}" alt="">`).join('')}</span>`);
  const extra = (b.inputs?.clips || []).length + (b.inputs?.docs || []).length;
  if (extra) parts.push(`<span class="m" ${tip('Vídeos e PDFs de referência')}>${svg('film', 's14')}${extra}</span>`);
  const running = b.items.some((i) => i.status === 'running' || i.status === 'queued');
  const done = b.items.filter((i) => i.status === 'done' && i.cost != null);
  const total = done.reduce((a, i) => a + i.cost, 0);
  const est = done.some((i) => i.costEstimated);
  if (done.length || running) parts.push(`<span class="m cost" ${tip(est ? COST_TIP_EST : COST_TIP)}>${running ? '<span class="mini-spin"></span>' : ''}${done.length ? `${est ? '≈ ' : ''}${costHTML(total)}` : ''}</span>`);
  return parts.join('');
}

// Posição de uma camada dentro do quadro, em porcentagem (as do Seedream vêm recortadas, com a caixa)
function lLayerStyle(o, canvas) {
  if (!o.box || !canvas || !canvas.w || !canvas.h) return 'left:0;top:0;width:100%;height:100%';
  const [x1, y1, x2, y2] = o.box;
  return `left:${(x1 / canvas.w) * 100}%;top:${(y1 / canvas.h) * 100}%;width:${((x2 - x1) / canvas.w) * 100}%;height:${((y2 - y1) / canvas.h) * 100}%`;
}
const lCanvasOf = (it) => (it.canvas && it.canvas.w ? it.canvas : { w: it.outputs[0]?.w || 1, h: it.outputs[0]?.h || 1 });

function lTileSpecs(b, it) {
  const feat = b.feature;
  const tools = (idx, zip) => `<div class="tools">
      ${zip ? `<a href="/api/items/${it.id}/pack" download data-act="noop" ${tip('Baixar tudo num .zip')}>${svg('download')}</a>` : `<button data-act="use-ref" data-item="${it.id}" data-idx="${idx}" ${tip('Usar como entrada no Lab')}>${svg('imageUp')}</button><button data-act="download" data-item="${it.id}" data-idx="${idx}" ${tip('Baixar')}>${svg('download')}</button>`}
      <button data-act="variation" data-item="${it.id}" ${tip('Gerar de novo com os mesmos ajustes')}>${svg('refresh')}</button>
      <button data-act="del-item" data-item="${it.id}" ${tip('Apagar')}>${svg('trash')}</button></div>`;
  const price = (v) => (v != null ? `<span class="tcost num">${it.costEstimated ? '≈ ' : ''}${costHTML(v)}</span>` : '');
  const attrs = (idx) => `data-act="l-open" data-item="${it.id}" data-idx="${idx}" tabindex="0"`;
  if (feat === 'layers') {
    const c = lCanvasOf(it);
    return [{ key: `${it.id}:L`, sig: `d${it.outputs.map((o) => o.url).join('|')}`, item: it,
      make: () => `<div class="tile done lab-stack" style="aspect-ratio:${c.w} / ${c.h}" ${attrs(0)}>
        ${it.outputs.map((o) => `<img src="${esc(o.url)}" alt="" loading="lazy" draggable="false" style="${lLayerStyle(o, c)}">`).join('')}
        <span class="badge">${svg('layers', 's14')}<span>${it.outputs.length} camadas</span></span>${price(it.cost)}${tools(0, true)}</div>` }];
  }
  if (feat === 'svg') {
    const pv = it.outputs.find((o) => o.role === 'preview') || it.outputs[0];
    return [{ key: `${it.id}:S`, sig: `d${pv.url}`, item: it,
      make: () => `<div class="tile done" style="aspect-ratio:${pv.w || 1} / ${pv.h || 1}" ${attrs(0)}><img src="${esc(pv.url)}" alt="" loading="lazy" draggable="false">
        <span class="badge">${svg('vector', 's14')}<span>SVG em camadas</span></span>${price(it.cost)}${tools(0, true)}</div>` }];
  }
  const per = it.cost != null ? it.cost / it.outputs.length : null;
  return it.outputs.map((o, idx) => ({ key: `${it.id}:${idx}`, sig: `d${o.url}`, item: it,
    make: () => `<div class="tile done ${feat === 'cutout' ? 'lab-cut' : ''}" style="aspect-ratio:${o.w || 1} / ${o.h || 1}" ${attrs(idx)} draggable="true">
      <img src="${esc(o.url)}" alt="" loading="lazy" draggable="false">
      ${o.name && feat !== 'create' ? `<span class="badge"><span>${esc(o.name)}</span></span>` : ''}${price(per)}${tools(idx, false)}</div>` }));
}

/* ---------- guia ---------- */

function lGuideHTML() {
  const sec = (title, body) => `<section><h4>${title}</h4>${body}</section>`;
  const opts = ['resolution', 'thinking_level', 'enable_web_search', 'enable_image_search', 'background', 'media_resolution', 'aspect_ratio'];
  return `<div class="lguide-card" role="dialog" aria-modal="true" aria-label="Guia do Lab">
    <header><h3>${svg('flask', 's20')}Guia do Lab</h3><button class="icon-btn" data-act="l-guide-close" ${tip('Fechar (Esc)')}>${svg('x', 's20')}</button></header>
    <div class="lguide-scroll">
      ${sec('O que é o Nano Banana 3', `<p>É o modelo de imagem mais novo do Google, lançado em 8 de dezembro de 2026. A diferença para os anteriores é que ele não só gera: ele entende a imagem em partes. Por isso consegue separar uma arte em camadas, entregar um SVG editável, recortar objetos pelo nome e desenhar mapas de profundidade.</p>
        <p>No Atlas Cloud ele aparece como oito funções. Todas usam o mesmo modelo; o que muda é o que entra e o que sai. A aba Imagens já usa as funções de criar e editar; o Lab existe para as outras e para os ajustes finos.</p>`)}
      ${sec('As oito funções', `<dl>${LFEATURES.map((f) => `<div><dt>${svg(f.icon, 's16')}${esc(f.title)}</dt><dd>${esc(f.what)}</dd></div>`).join('')}</dl>`)}
      ${sec('As opções', `<dl>${opts.map((k) => `<div><dt>${esc(LOPT[k][0])}</dt><dd>${esc(LOPT[k][1])}</dd></div>`).join('')}</dl>`)}
      ${sec('Como o custo funciona', `<p>O Nano Banana 3 é cobrado pelo que realmente processa. Ao gerar, o Atlas Cloud reserva uma previsão e acerta a conta depois, com o uso real. O valor no botão é essa previsão; o valor cobrado aparece no resultado alguns segundos depois de pronto.</p>
        <p>O que pesa: a resolução (8k custa cerca de dez vezes o 1k), a quantidade de saídas (cada camada e cada recorte contam como uma imagem), os trechos de vídeo e, um pouco, o raciocínio e as buscas.</p>`)}
      ${sec('Outros modelos de camadas', `<p>A função Camadas também roda no Seedream (5.5, 5.0 Pro e 5.0 Flash), da ByteDance. Ele trabalha diferente: em vez de 3 a 6 camadas do tamanho da imagem, corta em quantos pedaços precisar, entrega cada pedaço recortado com nome, descrição e posição, e pode ler os textos. É o melhor para pôsteres com muito texto. Vale testar a mesma imagem nos dois.</p><p>No custo eles também diferem: no Seedream 5.5 o valor acompanha o número de camadas (a previsão conta com o máximo que você permitir), e no 5.0 Pro e no 5.0 Flash é um valor fixo por imagem.</p>`)}
      ${sec('Dicas de prompt', `<ul><li>Texto exato vai entre aspas: <code>título "Noite Azul"</code>.</li><li>Cores em hexadecimal e fontes pelo nome dão resultados mais fiéis.</li><li>Para recorte limpo: <code>zero white outline, zero outer glow, zero drop shadow</code>.</li><li>Camadas se descrevem do fundo para a frente, começando por um fundo "clean, inpainted".</li><li>Os modelos entendem português, mas instruções técnicas costumam funcionar melhor em inglês.</li><li>Tudo o que sai do Nano Banana 3 leva a marca invisível SynthID e credenciais C2PA, que identificam a imagem como gerada por IA.</li></ul>`)}
    </div></div>`;
}
let lGuideEl = null;
function lOpenGuide() {
  if (lGuideEl) return;
  lGuideEl = document.createElement('div');
  lGuideEl.className = 'lguide';
  lGuideEl.dataset.act = 'l-guide-backdrop';
  lGuideEl.innerHTML = lGuideHTML();
  document.body.appendChild(lGuideEl);
}
function lCloseGuide() { lGuideEl?.remove(); lGuideEl = null; hideTip(); }

/* ---------- eventos ---------- */

let lPickSlot = 'image';
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const l = S.l;
  const i = Number(t.dataset.i);
  switch (t.dataset.act) {
    case 'l-feature': lSetFeature(t.dataset.v); break;
    case 'l-help': l.help = !l.help; renderLHelp(); saveLab(); break;
    case 'l-guide': lOpenGuide(); break;
    case 'l-guide-close': lCloseGuide(); break;
    case 'l-guide-backdrop': if (e.target === t) lCloseGuide(); break;
    case 'l-engine': l.engine[l.feature] = t.dataset.key; hideTip(); lRefresh(); break;
    case 'l-pick': {
      lPickSlot = t.dataset.slot;
      const inp = $('#lfile-input');
      inp.accept = lPickSlot === 'clips' ? 'video/*' : lPickSlot === 'docs' ? 'application/pdf,.pdf' : 'image/*';
      inp.multiple = lPickSlot !== 'image';
      inp.click();
      break;
    }
    case 'l-rm': {
      const slot = t.dataset.slot;
      if (slot === 'image') l.image = null;
      else if (slot === 'mask') { l.mask = null; l.maskFor = ''; } else if (slot === 'marked') { l.marked = null; l.markedFor = ''; } else l[slot].splice(i, 1);
      hideTip(); lRefresh();
      break;
    }
    case 'l-add-url': l.addUrl = l.addUrl === t.dataset.slot ? '' : t.dataset.slot; renderLMedia(); $('#lurl-input')?.focus(); break;
    case 'l-url-ok': lAddUrl(); break;
    case 'l-obj-add': lAddObject(); break;
    case 'l-layer-mode': l.layerMode = t.dataset.v; lRefresh(); break;
    case 'l-layer-add': l.layers.push(''); lRefresh(); break;
    case 'l-layer-rm': l.layers.splice(i, 1); hideTip(); lRefresh(); break;
    case 'l-opt-bool': lSetOpt(t.dataset.lopt, !lEffective(t.dataset.lopt)); lRefresh(); break;
    case 'l-opt-set': { const f = lFields()[t.dataset.lopt]; lSetOpt(t.dataset.lopt, f.values.find((x) => String(x) === t.dataset.v)); lRefresh(); break; }
    case 'l-adv': l.adv = !l.adv; renderLOpts(); saveLab(); break;
    case 'l-opts-reset': { const eng = lEngine(); if (eng) delete l.opts[eng.id]; lRefresh(); break; }
    case 'l-paint': lOpenPainter(t.dataset.mode); break;
    case 'to-lab': e.stopPropagation(); lUseOutput(t.dataset.item, Number(t.dataset.idx)); break;
    default: break;
  }
});

function lAddUrl() {
  const inp = $('#lurl-input');
  if (!inp) return;
  const url = inp.value.trim();
  const slot = inp.dataset.slot;
  if (!/^https?:\/\/\S+$/i.test(url)) { toast('Cole um endereço completo, começando com https://', 'error'); return; }
  const F = lFields();
  if (slot === 'clips') {
    if (S.l.clips.length >= (F.video_clips?.maxItems || 10)) { toast('A lista de vídeos está cheia', 'error'); return; }
    S.l.clips.push({ url, start: 0, ends: 0, fps: 1 });
  } else {
    if (S.l.docs.length >= (F.reference_documents?.maxItems || 10)) { toast('A lista de PDFs está cheia', 'error'); return; }
    S.l.docs.push({ url });
  }
  S.l.addUrl = '';
  lRefresh();
}
function lAddObject() {
  const inp = $('#lobj-input');
  const max = lFields().objects?.maxItems || 100;
  const items = (inp ? inp.value : '').split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  if (!items.length) return;
  for (const s of items) if (S.l.objects.length < max && !S.l.objects.includes(s)) S.l.objects.push(s);
  lRefresh();
  $('#lobj-input')?.focus();
}

$('#lfile-input').addEventListener('change', (e) => { lAddFiles(e.target.files, lPickSlot); e.target.value = ''; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lGuideEl) { e.stopPropagation(); lCloseGuide(); return; }
  if (e.key !== 'Enter') return;
  if (e.target.id === 'lobj-input') { e.preventDefault(); lAddObject(); }
  if (e.target.id === 'lurl-input') { e.preventDefault(); lAddUrl(); }
}, true);

function lFieldInput(e, done) {
  const t = e.target;
  if (t.dataset.llayer !== undefined) { S.l.layers[Number(t.dataset.llayer)] = t.value; saveLab(); renderLGo(); return; }
  if (t.dataset.lclip) {
    const c = S.l.clips[Number(t.dataset.i)];
    if (c) { c[t.dataset.lclip] = Math.max(0, Number(t.value) || 0); saveLab(); if (done) renderLGo(); }
    return;
  }
  const k = t.dataset.lopt;
  if (!k) return;
  const f = lFields()[k];
  if (!f) return;
  if (t.dataset.lsel) { lSetOpt(k, f.values.find((x) => String(x) === t.value)); lRefresh(); return; }
  if (t.dataset.lrange || t.dataset.lnum) {
    const n = t.value === '' ? undefined : Number(t.value);
    if (n !== undefined && !Number.isFinite(n)) return;
    lSetOpt(k, n === undefined ? undefined : Math.min(f.max ?? n, Math.max(f.min ?? n, f.type === 'integer' ? Math.round(n) : n)));
    const other = t.parentElement.querySelector(t.dataset.lrange ? '[data-lnum]' : '[data-lrange]');
    if (other && n !== undefined) other.value = n;
    saveLab();
    if (done) renderLOpts();
    renderLGo();
    return;
  }
  if (t.dataset.ltext) { lSetOpt(k, t.value.trim() || undefined); saveLab(); if (done) renderLOpts(); renderLGo(); }
}
for (const id of ['#lopts', '#llists', '#lmedia']) {
  $(id).addEventListener('input', (e) => lFieldInput(e, false));
  $(id).addEventListener('change', (e) => lFieldInput(e, true));
}
