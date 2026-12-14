
(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('nav.main');
  if(btn&&nav){btn.addEventListener('click',function(){nav.classList.toggle('open');});}
  var y=document.getElementById('ano'); if(y){y.textContent=new Date().getFullYear();}
  // Filtro de matérias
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
  // Formulário de contato (site estático)
  // CONFIGURAÇÃO: crie uma conta gratuita em formspree.io, crie um formulário e
  // substitua SEU_ID abaixo pelo ID recebido. Enquanto isso, o formulário copia
  // a mensagem e orienta o envio pelo Instagram.
  var FORMSPREE_ID='SEU_ID';
  var form=document.getElementById('form-contato');
  if(form){
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var dados={nome:form.nome.value.trim(),contato:form.contato.value.trim(),assunto:form.assunto.value,mensagem:form.mensagem.value.trim()};
      var status=document.getElementById('form-status');
      if(!dados.nome||!dados.contato||!dados.mensagem){status.textContent='Preencha nome, contato e mensagem para continuar.';return;}
      var texto='Nome: '+dados.nome+'\nContato: '+dados.contato+'\nAssunto: '+dados.assunto+'\nMensagem: '+dados.mensagem;
      if(FORMSPREE_ID!=='SEU_ID'){
        status.textContent='Enviando...';
        fetch('https://formspree.io/f/'+FORMSPREE_ID,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(dados)})
        .then(function(r){status.textContent=r.ok?'Mensagem enviada. Obrigado pelo contato — retorno em horário comercial.':'Não foi possível enviar agora. Tente pelo Instagram @gilton__vasconcelos.';if(r.ok)form.reset();})
        .catch(function(){status.textContent='Não foi possível enviar agora. Tente pelo Instagram @gilton__vasconcelos.';});
      }else{
        if(navigator.clipboard){navigator.clipboard.writeText(texto);}
        status.innerHTML='Sua mensagem foi copiada. Envie pelo Instagram <a href="https://www.instagram.com/gilton__vasconcelos/" target="_blank" rel="noopener">@gilton__vasconcelos</a> (cole o texto na conversa). O envio direto por este formulário será ativado em breve.';
      }
    });
  }
})();

// Menu lateral verde: abre/fecha, some após escolher uma opção, fecha com Esc/backdrop
(function () {
  var body = document.body;
  var fab = document.getElementById('abrir-menu');
  var fechar = document.getElementById('fechar-menu');
  var backdrop = document.getElementById('menu-backdrop');
  var mq = window.matchMedia('(max-width: 900px)');
  function lembrarOculto(v) { try { sessionStorage.setItem('ap-menu-oculto', v ? '1' : '0'); } catch (e) {} }
  if (fab) fab.addEventListener('click', function () {
    if (mq.matches) { body.classList.add('menu-aberto'); }
    else { body.classList.remove('menu-oculto'); lembrarOculto(false); }
  });
  if (fechar) fechar.addEventListener('click', function () {
    if (mq.matches) { body.classList.remove('menu-aberto'); }
    else { body.classList.add('menu-oculto'); lembrarOculto(true); }
  });
  if (backdrop) backdrop.addEventListener('click', function () { body.classList.remove('menu-aberto'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') body.classList.remove('menu-aberto'); });
  document.querySelectorAll('.side-nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      // o menu some após abrir uma das opções
      body.classList.remove('menu-aberto');
      if (!mq.matches) { lembrarOculto(true); }
    });
  });
})();
