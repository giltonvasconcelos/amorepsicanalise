// Biblioteca pública Escuta do Cotidiano.
// Sem conteúdo do livro no pacote: o acesso é validado na Edge Function
// escuta-validate-access e capítulos/imagens descem por URLs assinadas (600s),
// ficando em cache neste aparelho para leitura offline.
const app = document.getElementById('app');
const API = 'https://obwkbvdvizjuijaxsjlo.supabase.co/functions/v1';
const LINK_PUBLICO = 'https://giltonvasconcelos.github.io/amorepsicanalise/esgotamento/';
const CACHE_CONTEUDO = 'escuta-conteudo-v1';
const $ = s => document.querySelector(s);
let volumes = [], livro = null, capaUrl = null, deferredInstall = null;
let acesso = { estado: 'verificando', mensagem: '' }; // verificando|liberado|bloqueado|erro
const estado = JSON.parse(localStorage.getItem('escuta-estado') || '{}');
estado.tema = estado.tema || 'claro'; estado.fonte = estado.fonte || 1.13; estado.espaco = estado.espaco || 1.65;
function salvar() { localStorage.setItem('escuta-estado', JSON.stringify(estado)); }
function aplicar() {
  document.documentElement.dataset.theme = estado.tema;
  document.documentElement.style.setProperty('--leitura', estado.fonte + 'rem');
  document.body.style.lineHeight = estado.espaco;
}
aplicar();
$('#btn-tema').onclick = () => { estado.tema = estado.tema === 'claro' ? 'escuro' : 'claro'; salvar(); aplicar(); };
let appInstalado = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; atualizarBotoesInstalar(); });
window.addEventListener('appinstalled', () => { appInstalado = true; deferredInstall = null; atualizarBotoesInstalar(); toast('E-book instalado. Abra pelo ícone na tela inicial para ler depois.'); });
function atualizarBotoesInstalar() {
  document.querySelectorAll('[data-install]').forEach(b => { b.hidden = appInstalado; });
  document.querySelectorAll('[data-install-note]').forEach(n => { n.hidden = !appInstalado; });
}
function botaoInstalar(rotulo = 'Instalar e-book para ler depois') {
  return appInstalado
    ? '<span class="aviso" data-install-note>✓ E-book instalado neste aparelho</span>'
    : `<button class="botao secundario" data-install>${rotulo}</button>`;
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

// ---- token de acesso e aparelho ----
function guardarTokenDaUrl() {
  const q = new URLSearchParams(location.search);
  const token = q.get('access');
  if (token) {
    localStorage.setItem('escuta-access-token', token);
    q.delete('access');
    const resto = q.toString();
    history.replaceState(null, '', location.pathname + (resto ? '?' + resto : '') + location.hash);
  }
}
function tokenSalvo() { return localStorage.getItem('escuta-access-token') || ''; }
function deviceId() {
  let id = localStorage.getItem('escuta-device-id');
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID()
      : [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''));
    localStorage.setItem('escuta-device-id', id);
  }
  return id;
}
function livroEmCache() {
  try { return JSON.parse(localStorage.getItem('escuta-livro-esgotamento') || 'null'); }
  catch (_) { return null; }
}

// Baixa JSON + imagens pelas URLs assinadas e guarda para offline.
// As imagens ficam no Cache Storage sob chaves locais "conteudo/<arquivo>".
async function baixarConteudo(content) {
  const nomeJson = content['esgotamento.json'] ? 'esgotamento.json'
    : Object.keys(content).find(k => k.endsWith('.json'));
  if (!nomeJson) throw new Error('sem_json');
  const resp = await fetch(content[nomeJson]);
  if (!resp.ok) throw new Error('json_' + resp.status);
  const dados = await resp.json();
  const cache = ('caches' in window) ? await caches.open(CACHE_CONTEUDO) : null;
  const reescrever = src => {
    const nome = src.split('/').pop();
    return content[nome] ? 'conteudo/' + nome : src;
  };
  if (dados.cover) dados.cover = reescrever(dados.cover);
  for (const sec of dados.sections || []) {
    sec.html = sec.html.replace(/src="([^"]+)"/g, (m, src) => 'src="' + reescrever(src) + '"');
  }
  if (cache) {
    await Promise.all(Object.entries(content)
      .filter(([nome]) => !nome.endsWith('.json'))
      .map(async ([nome, url]) => {
        try {
          const r = await fetch(url);
          if (r.ok) await cache.put(new URL('conteudo/' + nome, location.href), r);
        } catch (_) { /* imagem tenta de novo na próxima abertura */ }
      }));
  }
  localStorage.setItem('escuta-livro-esgotamento', JSON.stringify(dados));
  return dados;
}

async function validarAcesso() {
  const token = tokenSalvo();
  if (!token) { acesso = { estado: 'bloqueado', mensagem: '' }; return; }
  try {
    const resp = await fetch(API + '/escuta-validate-access', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ access_token: token, device_id: deviceId() }),
    });
    const dados = await resp.json().catch(() => ({}));
    if (resp.ok && dados.valid) {
      if (dados.content && Object.keys(dados.content).length) {
        livro = await baixarConteudo(dados.content);
        capaUrl = livro.cover || null;
        acesso = { estado: 'liberado', mensagem: '' };
      } else {
        acesso = { estado: 'erro', mensagem: 'Seu acesso foi confirmado, mas o conteúdo ainda está sendo preparado. Tente de novo em alguns minutos.' };
      }
      return;
    }
    if (dados.error === 'device_limit') {
      acesso = { estado: 'bloqueado', mensagem: 'Este acesso já está em uso em 3 aparelhos, que é o limite. Abra pelo link do e-mail em um dos aparelhos já liberados ou peça ajuda.' };
    } else if (resp.status === 401) {
      acesso = { estado: 'bloqueado', mensagem: 'Este link de acesso não foi reconhecido. Confira se abriu o link completo enviado ao e-mail da compra.' };
    } else {
      throw new Error('http_' + resp.status);
    }
  } catch (_) {
    // Sem rede ou servidor indisponível: se já baixou antes, lê offline.
    const cacheado = livroEmCache();
    if (cacheado) {
      livro = cacheado; capaUrl = livro.cover || null;
      acesso = { estado: 'liberado', mensagem: 'Você está lendo a cópia salva neste aparelho (sem conexão agora).' };
    } else {
      acesso = { estado: 'erro', mensagem: 'Não foi possível confirmar seu acesso agora. Confira a conexão e tente de novo.' };
    }
  }
}

async function compartilhar() {
  // Sempre a página pública de amostra + compra; nunca o link de acesso.
  const dados = { title: 'Esgotamento: O cansaço que não passa', text: 'Leia a amostra gratuita de Esgotamento, da série Escuta do Cotidiano.', url: LINK_PUBLICO };
  try { if (navigator.share) { await navigator.share(dados); return; } throw 0; }
  catch (e) {
    if (e && e.name === 'AbortError') return;
    try { await navigator.clipboard.writeText(LINK_PUBLICO); toast('Link da amostra copiado.'); }
    catch (_) { prompt('Copie o link da amostra e do e-book:', LINK_PUBLICO); }
  }
}
async function instalar() {
  if (appInstalado) { toast('O e-book já está instalado neste aparelho.'); atualizarBotoesInstalar(); return; }
  if (deferredInstall) {
    deferredInstall.prompt();
    const escolha = await deferredInstall.userChoice;
    deferredInstall = null;
    if (escolha && escolha.outcome === 'accepted') toast('Instalando… depois abra pelo ícone na tela inicial.');
    else toast('Instalação não concluída. Você pode tentar de novo por este botão ou pelo menu do navegador.');
  } else {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    toast(ios
      ? 'No Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.'
      : 'Seu navegador não mostrou a instalação automática. No menu (⋮), escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.');
  }
}
function ligarComuns() {
  document.querySelectorAll('[data-share]').forEach(b => b.onclick = compartilhar);
  document.querySelectorAll('[data-install]').forEach(b => b.onclick = instalar);
}
async function carregarVolumes() { if (!volumes.length) volumes = await (await fetch('data/volumes.json')).json(); }
function totalSecoes() { return livro && livro.sections ? livro.sections.length : 15; }
function progressoLivro() {
  const p = estado.progresso || {};
  return p.capitulo != null ? Math.round(((p.capitulo + 1) / totalSecoes()) * 100) : 0;
}

async function biblioteca() {
  await carregarVolumes(); const p = estado.progresso;
  const liberado = acesso.estado === 'liberado' && livro;
  app.innerHTML = `<section class="hero-biblioteca">
 <h1>Biblioteca</h1><p class="sub">Leituras curtas para o que pesa no cotidiano.</p>
 <button class="faixa-instalar" data-install><strong>Instalar e-book para ler depois</strong><span>Acesso rápido, mesmo sem internet</span></button>
 <div class="botoes botoes-topo">
 <button class="botao secundario" data-share>Compartilhar amostra</button>
 <a class="botao secundario" href="#/codigo">Tenho um código</a></div></section>
 ${acesso.estado === 'verificando' ? '<div class="aviso">Confirmando seu acesso…</div>' : ''}
 ${acesso.mensagem ? `<div class="aviso">${acesso.mensagem}</div>` : ''}
 ${!liberado && acesso.estado !== 'verificando' ? `<div class="aviso"><strong>Esgotamento</strong> fica liberado aqui depois da compra.
 <p>Compreu? Abra o link enviado ao seu e-mail, ou cole o código em “Tenho um código”.</p>
 <div class="botoes"><a class="botao" href="${LINK_PUBLICO}">Comprar ou ler a amostra gratuita</a>
 <a class="botao secundario" href="#/codigo">Tenho um código</a></div></div>` : ''}
 <section class="grade">${volumes.map(v => `<article class="card">
 ${(window.CAPAS && window.CAPAS[v.id])
    ? `<img class="capa-real" src="${window.CAPAS[v.id]}" alt="Capa de ${v.title}">`
    : `<div class="capa-placeholder"><div><strong>${v.title}</strong><span>${v.subtitle}</span></div></div>`}
 <h2>${v.title}</h2><p>${v.subtitle}</p>
 ${v.id === 'esgotamento'
    ? (liberado
      ? `<p><strong>Liberado para você</strong>${p ? ` · ${progressoLivro()}% lido` : ''}</p><div class="botoes">
 <a class="botao" href="#/ler/esgotamento/${p ? p.capitulo : 0}">${p ? 'Continuar leitura' : 'Iniciar leitura'}</a>
 ${botaoInstalar()}
 <a class="botao secundario" href="#/sumario">Sumário</a>
 <button class="botao secundario" data-share>Compartilhar</button></div>`
      : `<p>Disponível para compra</p><div class="botoes">
 <a class="botao" href="${LINK_PUBLICO}">Amostra grátis e compra</a></div>`)
    : `<p>Em breve</p><div class="botoes"><button class="botao secundario" disabled>Em breve</button></div>`}
 </article>`).join('')}</section>`;
  ligarComuns(); window.scrollTo(0, 0);
}
function barra() {
  return `<div class="barra-leitura">
 <a href="#/biblioteca">Biblioteca</a><a href="#/sumario">Sumário</a><a href="#/buscar">Buscar</a>
 <button id="marcador">Marcador</button><button data-share>Compartilhar</button>
 <button id="fonte-menos" aria-label="Diminuir letra">A−</button><button id="fonte-mais" aria-label="Aumentar letra">A+</button>
 <button id="espaco">Espaçamento</button><a href="#/ajuda">Ajuda</a></div>`;
}
function semAcesso() {
  app.innerHTML = `<section class="leitor"><h1>Acesso necessário</h1>
 <div class="aviso">${acesso.mensagem || 'Este e-book fica liberado depois da compra, pelo link enviado ao seu e-mail.'}</div>
 <div class="botoes"><a class="botao" href="${LINK_PUBLICO}">Comprar ou ler a amostra gratuita</a>
 <a class="botao secundario" href="#/codigo">Tenho um código</a>
 <a class="botao secundario" href="#/biblioteca">Biblioteca</a></div></section>`;
  ligarComuns();
}
async function leitor(cap) {
  if (!livro) return semAcesso();
  cap = Math.max(0, Math.min(livro.sections.length - 1, +cap || 0));
  const sec = livro.sections[cap];
  app.innerHTML = `<article class="leitor">${barra()}
 <p class="sub">${livro.title} · ${cap + 1} de ${livro.sections.length}</p>
 ${sec.html}
 <div class="nav-cap">
 ${cap > 0 ? `<a class="botao secundario" href="#/ler/esgotamento/${cap - 1}">← Anterior</a>` : '<span></span>'}
 ${cap < livro.sections.length - 1 ? `<a class="botao" href="#/ler/esgotamento/${cap + 1}">Próximo →</a>` : `<a class="botao" href="#/final">Página final →</a>`}
 </div></article>`;
  ligarComuns();
  $('#fonte-menos').onclick = () => { estado.fonte = Math.max(.95, +(estado.fonte - .08).toFixed(2)); salvar(); aplicar(); };
  $('#fonte-mais').onclick = () => { estado.fonte = Math.min(1.55, +(estado.fonte + .08).toFixed(2)); salvar(); aplicar(); };
  $('#espaco').onclick = () => { estado.espaco = estado.espaco < 1.8 ? 1.9 : 1.55; salvar(); aplicar(); toast('Espaçamento ajustado.'); };
  $('#marcador').onclick = () => { estado.marcador = { capitulo: cap, titulo: sec.title }; salvar(); toast('Marcador salvo: ' + sec.title); };
  const salvo = estado.progresso;
  window.scrollTo(0, salvo && salvo.capitulo === cap ? salvo.scroll || 0 : 0);
  clearTimeout(window._prog);
  window._prog = setTimeout(() => { estado.progresso = { capitulo: cap, scroll: window.scrollY }; salvar(); }, 300);
}
async function sumario() {
  if (!livro) return semAcesso();
  const atual = estado.progresso?.capitulo;
  app.innerHTML = `<section class="leitor"><h1>Sumário</h1><p class="sub">Esgotamento: O cansaço que não passa</p>
 ${estado.marcador ? `<div class="aviso">Marcador: <a href="#/ler/esgotamento/${estado.marcador.capitulo}">${estado.marcador.titulo}</a></div>` : ''}
 <ol class="sumario">${livro.sections.map((s, i) => `<li><a class="${i === atual ? 'atual' : ''}" href="#/ler/esgotamento/${i}">${s.title}</a></li>`).join('')}</ol>
 <div class="botoes"><a class="botao secundario" href="#/biblioteca">Voltar à biblioteca</a><button class="botao secundario" data-share>Compartilhar amostra</button></div></section>`;
  ligarComuns(); window.scrollTo(0, 0);
}
async function buscar() {
  if (!livro) return semAcesso();
  app.innerHTML = `<section class="leitor"><h1>Buscar no livro</h1><label for="q">Palavra ou trecho</label>
 <input id="q" type="search" placeholder="Ex.: descanso, culpa, torneira"><div id="resultados"></div>
 <div class="botoes"><a class="botao secundario" href="#/biblioteca">Biblioteca</a></div></section>`;
  const q = $('#q'); q.focus();
  q.oninput = () => {
    const termo = q.value.trim().toLowerCase(); const box = $('#resultados');
    if (termo.length < 3) { box.innerHTML = ''; return; }
    const achados = livro.sections.map((s, i) => ({ s, i, texto: s.html.replace(/<[^>]+>/g, ' ') }))
      .filter(x => x.texto.toLowerCase().includes(termo));
    box.innerHTML = achados.length ? achados.map(x => {
      const pos = x.texto.toLowerCase().indexOf(termo);
      const trecho = x.texto.slice(Math.max(0, pos - 70), pos + 110);
      return `<div class="aviso"><a href="#/ler/esgotamento/${x.i}"><strong>${x.s.title}</strong></a><p>…${trecho}…</p></div>`;
    }).join('') : '<p>Nada encontrado com esse termo.</p>';
  };
}
function codigo() {
  app.innerHTML = `<section class="leitor"><h1>Abrir meu e-book</h1>
 <div class="aviso">Cole o <strong>link de acesso</strong> enviado ao e-mail da compra, ou só o código dele.
 O acesso vale para até 3 aparelhos.</div>
 <label for="cod">Link ou código de acesso</label>
 <input id="cod" placeholder="Cole aqui o link recebido por e-mail" autocomplete="off">
 <div class="botoes"><button class="botao" id="abrir">Liberar meu e-book</button>
 <a class="botao secundario" href="#/ajuda">Recuperar acesso</a></div></section>`;
  $('#abrir').onclick = async () => {
    let valor = $('#cod').value.trim();
    const m = valor.match(/[?&]access=([^&\s]+)/);
    if (m) valor = decodeURIComponent(m[1]);
    if (valor.length < 32) { toast('Código incompleto. Confira o link do e-mail.'); return; }
    localStorage.setItem('escuta-access-token', valor);
    acesso = { estado: 'verificando', mensagem: '' };
    app.innerHTML = '<p class="carregando">Confirmando seu acesso…</p>';
    await validarAcesso();
    if (acesso.estado === 'liberado') toast('E-book liberado. Boa leitura!');
    location.hash = '#/biblioteca';
    rota();
  };
}
function ajuda() {
  app.innerHTML = `<section class="leitor"><h1>Ajuda</h1>
 <div class="aviso"><h2>Instalar no celular</h2><p>Toque em Instalar. Se o aparelho não mostrar a opção, use o menu do navegador: “Instalar aplicativo” ou “Adicionar à tela inicial”. Depois de abrir uma vez com internet, a leitura funciona também sem conexão.</p>${botaoInstalar()}</div>
 <div class="aviso"><h2>Recuperar acesso</h2><p>Use o link enviado ao e-mail da compra. Se não encontrar, confira spam/lixo eletrônico. O acesso vale para até 3 aparelhos; para liberar em outro, abra primeiro em um aparelho já liberado ou peça ajuda pelo e-mail da compra.</p><a class="botao secundario" href="#/codigo">Tenho um código</a></div>
 <div class="aviso"><h2>Leitura</h2><p>A−/A+ ajusta a letra; o botão ◐ troca tema claro/escuro; Marcador guarda o capítulo; o progresso fica salvo neste aparelho.</p></div>
 <div class="botoes"><button class="botao secundario" data-share>Compartilhar amostra</button><a class="botao secundario" href="#/biblioteca">Biblioteca</a></div></section>`;
  ligarComuns();
}
function final() {
  app.innerHTML = `<section class="leitor hero"><span class="selo">Fim da leitura</span><h1>Continue a escuta</h1>
 <p class="sub">Outros volumes da série ficarão disponíveis nesta biblioteca, no mesmo formato de leitura.</p>
 <div class="botoes" style="justify-content:center"><a class="botao" href="#/biblioteca">Biblioteca Escuta do Cotidiano</a>
 <a class="botao secundario" href="https://giltonvasconcelos.github.io/amorepsicanalise/loja.html">Biblioteca Amor e Psicanálise</a>
 <button class="botao secundario" data-share>Compartilhar amostra</button></div></section>`;
  ligarComuns();
}
function rota() {
  const h = location.hash || '#/biblioteca'; $('#progresso span').style.width = '0';
  if (h.startsWith('#/ler/')) leitor(h.split('/')[3]);
  else if (h === '#/sumario') sumario();
  else if (h === '#/buscar') buscar();
  else if (h === '#/codigo') codigo();
  else if (h === '#/ajuda') ajuda();
  else if (h === '#/final') final();
  else biblioteca();
}
window.addEventListener('hashchange', rota);
window.addEventListener('scroll', () => {
  const max = document.body.scrollHeight - innerHeight;
  $('#progresso span').style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
  const m = location.hash.match(/#\/ler\/esgotamento\/(\d+)/);
  if (m) { clearTimeout(window._prog); window._prog = setTimeout(() => { estado.progresso = { capitulo: +m[1], scroll: scrollY }; salvar(); }, 250); }
});
guardarTokenDaUrl();
if (tokenSalvo()) {
  app.innerHTML = '<p class="carregando">Confirmando seu acesso…</p>';
  validarAcesso().then(rota);
} else {
  acesso = { estado: 'bloqueado', mensagem: '' };
  rota();
}
