# Amor e Psicanálise — site profissional

Site de Gilton Bezerra de Vasconcelos, hospedado no GitHub Pages em
https://giltonvasconcelos.github.io/amorepsicanalise/

## Estrutura

- Páginas principais: `index.html`, `sobre.html`, `psicanalise.html`, `conteudo.html`,
  `redes-sociais.html`, `projeto-social.html`, `servicos.html`, `loja.html`, `contato.html`,
  `faq.html`, `privacidade.html`, `termos.html`, `404.html`
- Artigos migrados do blog original (2026): `artigos/artigo01/`,
  `artigos/o-objetivo-da-psicanalise/`, `artigos/sobre-esse-projeto/`
- URLs antigas do blog redirecionam para as páginas novas (`pages/*/index.html`, `artigos/index.html`)
- Os arquivos-fonte originais do blog (`.md` em `artigos/` e `pages/`) foram mantidos
  neste repositório como arquivo histórico

## Publicação

Site estático (HTML/CSS/JS puros, com `.nojekyll`). Para atualizar, edite os arquivos
e envie para a branch `main`; o GitHub Pages publica automaticamente.

## Observações

- A foto da página Sobre está embutida na própria página; a imagem de compartilhamento
  é `assets/img/og-image.svg`. Para uma prévia de compartilhamento em PNG (WhatsApp/Facebook),
  envie `og-image.png` para `assets/img/` e troque `og-image.svg` por `og-image.png`
  nas meta tags `og:image` das páginas.
- O formulário de contato copia a mensagem e orienta o envio pelo Instagram;
  para recebimento por e-mail, configure o Formspree em `assets/js/main.js`.
- Atendimento divulgado: Espaço do Sentir — 4 sessões online de 50 min por R$ 300,00
  (valor confirmado por Gilton em 14/12/2026).
