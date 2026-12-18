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
  // Formulario (site estatico). CONFIGURACAO: crie o formulario em formspree.io e
  // substitua SEU_ID pelo ID recebido. Enquanto isso, o formulario copia a
  // mensagem e orienta o envio pelo Instagram (promessa honesta no botao).
  var FORMSPREE_ID='SEU_ID';
  var form=document.getElementById('form-contato');
  if(form){
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var el=function(n){return form.elements.namedItem(n);};
      var dados={nome:el('nome').value.trim(),contato:el('contato').value.trim(),assunto:el('assunto').value,mensagem:el('mensagem').value.trim()};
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
