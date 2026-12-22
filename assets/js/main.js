(function(){
  var y=document.getElementById('ano'); if(y){y.textContent=new Date().getFullYear();}
  var btn=document.getElementById('menu-btn'), nav=document.getElementById('main-nav');
  if(btn&&nav){
    btn.addEventListener('click',function(){
      var open=nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open?'true':'false');
    });
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');}});
  }
  var fb=document.querySelectorAll('.filters button');
  if(fb.length){
    fb.forEach(function(b){b.addEventListener('click',function(){
      fb.forEach(function(x){x.classList.remove('active');}); b.classList.add('active');
      var f=b.getAttribute('data-filter');
      document.querySelectorAll('[data-cat]').forEach(function(c){
        c.style.display=(f==='todas'||c.getAttribute('data-cat')===f)?'':'none';
      });
    });});
  }
  // Formulario (site estatico) com envio direto pela Formspree.
  // O ID abaixo e substituido pelo script aplicar-id.sh apos a criacao do formulario.
  var FORMSPREE_ID='xaejdzpy';
  var form=document.getElementById('form-contato');
  if(form){
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var el=function(n){return form.elements.namedItem(n);};
      var dados={nome:el('nome').value.trim(),contato:el('contato').value.trim(),assunto:el('assunto').value,mensagem:el('mensagem').value.trim()};
      var status=document.getElementById('form-status');
      var btnEnviar=form.querySelector('button[type="submit"]');
      if(!dados.nome||!dados.contato||!dados.mensagem){status.textContent='Preencha nome, contato e mensagem para continuar.';return;}
      // Campos reconhecidos pela Formspree: "email" vira o Reply-To (responder
      // direto a quem escreveu) e "subject" vira o assunto do e-mail recebido.
      dados.subject='[Amor e Psicanálise] '+dados.assunto+' — '+dados.nome;
      dados.pagina=window.location.pathname;
      if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.contato)){dados.email=dados.contato;}
      if(FORMSPREE_ID!=='__FORMSPREE_ID__') {
        status.textContent='Enviando...';
        if(btnEnviar){btnEnviar.disabled=true;}
        fetch('https://formspree.io/f/'+FORMSPREE_ID,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(dados)})
        .then(function(r){status.textContent=r.ok?'Mensagem enviada. Obrigado pelo contato — retorno em horário comercial.':'Não foi possível enviar agora. Tente pelo Instagram @gilton__vasconcelos.';if(r.ok)form.reset();})
        .catch(function(){status.textContent='Não foi possível enviar agora. Tente pelo Instagram @gilton__vasconcelos.';})
        .finally(function(){if(btnEnviar){btnEnviar.disabled=false;}});
      }else{
        var texto='Nome: '+dados.nome+'\nContato: '+dados.contato+'\nAssunto: '+dados.assunto+'\nMensagem: '+dados.mensagem;
        if(navigator.clipboard){navigator.clipboard.writeText(texto);}
        status.innerHTML='Sua mensagem foi copiada. Envie pelo Instagram <a href="https://www.instagram.com/gilton__vasconcelos/" target="_blank" rel="noopener">@gilton__vasconcelos</a> (cole o texto na conversa).';
      }
    });
  }
})();

/* ===== Revisão 21/12/2026 — barra de leitura das matérias =====
   Acrescentar ao final de assets/js/main.js, dentro do IIFE existente.
   Vale para todas as páginas com <article> (as matérias), sem editar uma a uma.
   Não toca no formulário de contato (Formspree). */
(function(){
  var art=document.querySelector('article');
  if(!art) return;

  /* --- A− / A+ com preferência salva --- */
  var PASSOS=[0.95,1.06,1.18,1.32,1.48]; /* rem; índice 1 = padrão */
  var idx=1;
  try{
    var salvo=parseInt(localStorage.getItem('ap-leitura-idx'),10);
    if(!isNaN(salvo)&&salvo>=0&&salvo<PASSOS.length) idx=salvo;
  }catch(e){}
  function aplicar(){
    document.documentElement.style.setProperty('--leitura-fs',PASSOS[idx]+'rem');
    try{localStorage.setItem('ap-leitura-idx',String(idx));}catch(e){}
    document.querySelectorAll('[data-fonte="menos"]').forEach(function(b){b.disabled=(idx===0);});
    document.querySelectorAll('[data-fonte="mais"]').forEach(function(b){b.disabled=(idx===PASSOS.length-1);});
  }

  /* --- Compartilhar: WhatsApp direto; Instagram via folha nativa / copiar link --- */
  var titulo=(document.querySelector('h1')||{}).textContent||document.title;
  titulo=titulo.trim();
  var url=window.location.href.split('#')[0];
  var texto=titulo+' — Amor e Psicanálise';
  var wa='https://wa.me/?text='+encodeURIComponent(texto+'\n'+url);

  var ICO_WA='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>';
  var ICO_IG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>';

  function aviso(barra,msg){
    var a=barra.querySelector('.leitura-aviso');
    if(a){a.textContent=msg;setTimeout(function(){a.textContent='';},3500);}
  }
  function compartilharInstagram(barra){
    if(navigator.share){
      navigator.share({title:texto,text:texto,url:url}).catch(function(){});
    }else if(navigator.clipboard){
      navigator.clipboard.writeText(url).then(function(){
        aviso(barra,'Link copiado — cole no Instagram');
      });
    }
  }

  /* --- Alinhamento: justificado (padrão) x à esquerda (acessibilidade) --- */
  var alinhamento='justificado';
  try{
    if(localStorage.getItem('ap-leitura-alinhamento')==='esquerda') alinhamento='esquerda';
  }catch(e){}
  function aplicarAlinhamento(){
    document.documentElement.classList.toggle('leitura-esquerda',alinhamento==='esquerda');
    try{localStorage.setItem('ap-leitura-alinhamento',alinhamento);}catch(e){}
    document.querySelectorAll('[data-alinhamento]').forEach(function(b){
      var esquerda=(alinhamento==='esquerda');
      b.setAttribute('aria-pressed',esquerda?'true':'false');
      b.setAttribute('aria-label',esquerda?'Voltar ao texto justificado':'Alinhar o texto à esquerda, para facilitar a leitura');
      b.querySelector('.txt').textContent=esquerda?'Justificar':'À esquerda';
    });
  }

  /* --- Ouvir a matéria: áudio narrado (MP3) com voz do navegador de reserva ---
     Cada matéria tem sua narração em assets/audio/artigos/<slug>.mp3.
     Se o áudio não carregar, cai para a leitura do navegador (Web Speech API). */
  var TTS=('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window);
  var slugMatch=window.location.pathname.match(/\/artigos\/([^\/]+)\/?/);
  var audioSrc=slugMatch?('../../assets/audio/artigos/'+slugMatch[1]+'.mp3'):null;
  var audio=null, usandoAudio=false;
  var ICO_OUVIR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>';
  var ICO_PAUSA='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var ICO_PARAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  var ICO_ALINHAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 10h10M4 14h16M4 18h10"/></svg>';

  var vozEstado='parado'; /* parado | ouvindo | pausado */
  var fila=[], filaIdx=0, blocoAtual=null;

  function vozPtBr(){
    var vozes=window.speechSynthesis.getVoices()||[];
    return vozes.filter(function(v){return /^pt[-_]BR/i.test(v.lang);})[0]||
           vozes.filter(function(v){return /^pt/i.test(v.lang);})[0]||null;
  }
  if(TTS&&window.speechSynthesis.onvoiceschanged!==undefined){
    window.speechSynthesis.onvoiceschanged=function(){};
  }
  function limparDestaque(){
    if(blocoAtual){blocoAtual.classList.remove('lendo');blocoAtual=null;}
  }
  function destacar(el){
    limparDestaque();
    if(!el) return;
    blocoAtual=el;
    el.classList.add('lendo');
    var r=el.getBoundingClientRect();
    if(r.top<0||r.bottom>window.innerHeight){
      el.scrollIntoView({block:'center',behavior:'smooth'});
    }
  }
  function atualizarBotoesVoz(){
    document.querySelectorAll('[data-ouvir]').forEach(function(b){
      var txt=b.querySelector('.txt'), ico=b.querySelector('.ico');
      if(vozEstado==='ouvindo'){
        txt.textContent='Pausar'; ico.innerHTML=ICO_PAUSA;
        b.setAttribute('aria-label','Pausar a leitura em voz alta');
      }else if(vozEstado==='pausado'){
        txt.textContent='Continuar'; ico.innerHTML=ICO_OUVIR;
        b.setAttribute('aria-label','Continuar a leitura em voz alta');
      }else{
        txt.textContent='Ouvir a matéria'; ico.innerHTML=ICO_OUVIR;
        b.setAttribute('aria-label','Ouvir a matéria em voz alta');
      }
    });
    document.querySelectorAll('[data-parar]').forEach(function(b){
      b.hidden=(vozEstado==='parado');
    });
    document.querySelectorAll('.leitura-progresso').forEach(function(p){
      p.hidden=!(usandoAudio&&vozEstado!=='parado');
    });
  }
  function atualizarProgresso(){
    if(!audio||!audio.duration) return;
    var pct=Math.min(100,(audio.currentTime/audio.duration)*100);
    document.querySelectorAll('.leitura-progresso span').forEach(function(s){
      s.style.width=pct+'%';
    });
  }
  function montarFila(){
    var blocos=[];
    var h1=document.querySelector('h1');
    if(h1&&h1.textContent.trim()) blocos.push({el:h1,texto:h1.textContent.trim()});
    art.querySelectorAll('p,h2,h3,li,blockquote').forEach(function(el){
      if(el.closest('figure')) return;
      var t=el.textContent.replace(/\s+/g,' ').trim();
      if(t.length>1) blocos.push({el:el,texto:t});
    });
    /* Frases curtas por vez: evita o corte de falas longas em alguns navegadores */
    var itens=[];
    blocos.forEach(function(b){
      var frases=b.texto.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g)||[b.texto];
      var atual='';
      frases.forEach(function(f){
        if((atual+f).length>220&&atual){itens.push({el:b.el,texto:atual.trim()});atual=f;}
        else atual+=f;
      });
      if(atual.trim()) itens.push({el:b.el,texto:atual.trim()});
    });
    return itens;
  }
  function falarProximo(){
    if(vozEstado!=='ouvindo') return;
    if(filaIdx>=fila.length){pararVoz();return;}
    var item=fila[filaIdx];
    destacar(item.el);
    var u=new SpeechSynthesisUtterance(item.texto);
    u.lang='pt-BR'; u.rate=1;
    var v=vozPtBr(); if(v) u.voice=v;
    u.onend=function(){if(vozEstado==='ouvindo'){filaIdx++;falarProximo();}};
    u.onerror=function(e){
      if(e.error==='interrupted'||e.error==='canceled') return;
      if(vozEstado==='ouvindo'){filaIdx++;falarProximo();}
    };
    window.speechSynthesis.speak(u);
  }
  function pararVoz(){
    vozEstado='parado'; fila=[]; filaIdx=0;
    if(audio){audio.pause();audio.currentTime=0;}
    if(TTS) window.speechSynthesis.cancel();
    limparDestaque();
    atualizarProgresso();
    atualizarBotoesVoz();
  }
  function iniciarReserva(barra){
    /* Reserva: voz do navegador, só se o MP3 não carregar */
    usandoAudio=false;
    if(!TTS){vozEstado='parado';atualizarBotoesVoz();aviso(barra,'Não foi possível carregar o áudio desta matéria');return;}
    window.speechSynthesis.cancel();
    fila=montarFila(); filaIdx=0;
    if(!fila.length){vozEstado='parado';atualizarBotoesVoz();aviso(barra,'Não encontrei texto para ler nesta matéria');return;}
    vozEstado='ouvindo'; atualizarBotoesVoz();
    falarProximo();
  }
  function alternarVoz(barra){
    if(vozEstado==='ouvindo'){
      if(usandoAudio&&audio) audio.pause(); else if(TTS) window.speechSynthesis.pause();
      vozEstado='pausado'; atualizarBotoesVoz();
    }else if(vozEstado==='pausado'){
      vozEstado='ouvindo'; atualizarBotoesVoz();
      if(usandoAudio&&audio) audio.play().catch(function(){iniciarReserva(barra);});
      else if(TTS) window.speechSynthesis.resume();
    }else if(audioSrc){
      if(!audio){
        audio=new Audio(audioSrc);
        audio.preload='auto';
        audio.addEventListener('timeupdate',atualizarProgresso);
        audio.addEventListener('ended',pararVoz);
        audio.addEventListener('error',function(){
          if(usandoAudio&&vozEstado!=='parado') iniciarReserva(barra);
        });
      }
      usandoAudio=true;
      vozEstado='ouvindo'; atualizarBotoesVoz();
      audio.play().catch(function(){iniciarReserva(barra);});
    }else{
      iniciarReserva(barra);
    }
  }
  window.addEventListener('pagehide',function(){if(audio)audio.pause();if(TTS)window.speechSynthesis.cancel();});
  window.addEventListener('beforeunload',function(){if(audio)audio.pause();if(TTS)window.speechSynthesis.cancel();});

  function montarBarra(classe){
    var barra=document.createElement('div');
    barra.className='leitura-barra'+(classe?' '+classe:'');
    barra.setAttribute('aria-label','Ferramentas de leitura e compartilhamento');
    barra.innerHTML=
      '<span class="rotulo">Letra</span>'+
      '<button type="button" data-fonte="menos" aria-label="Diminuir o tamanho da letra">A−</button>'+
      '<button type="button" data-fonte="mais" aria-label="Aumentar o tamanho da letra">A+</button>'+
      '<button type="button" data-alinhamento aria-pressed="false">'+ICO_ALINHAR+'<span class="txt">À esquerda</span></button>'+
      ((audioSrc||TTS)?'<button type="button" data-ouvir><span class="ico">'+ICO_OUVIR+'</span><span class="txt">Ouvir a matéria</span></button>'+
           '<button type="button" data-parar hidden aria-label="Parar a leitura em voz alta">'+ICO_PARAR+'Parar</button>':'')+
      '<span class="espaco"></span>'+
      '<span class="rotulo">Compartilhar</span>'+
      '<a class="btn-share" target="_blank" rel="noopener" href="'+wa+'" aria-label="Compartilhar no WhatsApp">'+ICO_WA+'WhatsApp</a>'+
      '<button type="button" data-share="instagram" aria-label="Compartilhar no Instagram">'+ICO_IG+'Instagram</button>'+
      '<span class="leitura-aviso" role="status" aria-live="polite"></span>'+
      '<span class="leitura-progresso" hidden aria-hidden="true"><span></span></span>';
    barra.querySelector('[data-fonte="menos"]').addEventListener('click',function(){if(idx>0){idx--;aplicar();}});
    barra.querySelector('[data-fonte="mais"]').addEventListener('click',function(){if(idx<PASSOS.length-1){idx++;aplicar();}});
    barra.querySelector('[data-alinhamento]').addEventListener('click',function(){
      alinhamento=(alinhamento==='esquerda')?'justificado':'esquerda';
      aplicarAlinhamento();
    });
    var bOuvir=barra.querySelector('[data-ouvir]');
    if(bOuvir) bOuvir.addEventListener('click',function(){alternarVoz(barra);});
    var bParar=barra.querySelector('[data-parar]');
    if(bParar) bParar.addEventListener('click',pararVoz);
    barra.querySelector('[data-share="instagram"]').addEventListener('click',function(){compartilharInstagram(barra);});
    return barra;
  }

  art.parentNode.insertBefore(montarBarra(''),art);
  art.parentNode.insertBefore(montarBarra('fim'),art.nextSibling);
  aplicar();
  aplicarAlinhamento();
  atualizarBotoesVoz();
})();
