# PortoSync – Gestão e logística de pátio (Suape)

Projeto Final (UP2) – Universidade Tiradentes – Ariel Luísa, Maria Clara Dias e Vittor Macena.

## Estrutura
- `index.html`, `patio.html`, `painel.html` (gestora), `agendar.html` (motorista), `planos.html`, `contato.html`
- `css/style.css` – estilos (mobile-first, alto contraste)
- `js/main.js` – comportamento; `js/i18n.js` – textos PT/EN
- `images/` – logo e ilustrações (SVG)

## Critérios do projeto
- **Acessibilidade:** tags semânticas (header, nav, main, section, article, aside, figure, footer), listas, link "ir para o conteúdo", `aria-*`, alto contraste (botão "Contraste") e versão em inglês (botão "EN").
- **Responsividade:** pontos de quebra em **600px** (tablet) e **1024px** (desktop); abaixo de 600px é a versão mobile.
- **Dinâmica:** página ativa no menu; carrossel (index); galeria com filtro e lightbox (patio); carrinho de agendamentos com contador no cabeçalho (agendar); classes ativadas/removidas no click (menu, filtros, horários, lightbox) e no scroll (cabeçalho, voltar ao topo, revelar seções).
