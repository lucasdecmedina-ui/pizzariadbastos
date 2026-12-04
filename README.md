# Pizzaria D’Bastos

Site institucional e cardápio digital com pedidos pelo WhatsApp.

## Prévia local

Execute `python -m http.server 4173` nesta pasta e abra http://localhost:4173.

## Publicação

Projeto estático: publique a raiz do repositório no Cloudflare Pages, sem comando de build.

## Conteúdo

- `index.html`: página principal.
- `cardapio.html`: sabores, busca, meio a meio, carrinho e finalização.
- `menu.js`: sabores e preços transcritos do material enviado. Valores não legíveis ficam sob consulta.
- `app.js`: interações e pedidos pelo WhatsApp.
- `styles.css`: visual e responsividade.

O valor da pizza meio a meio segue o sabor mais caro. A taxa de entrega é confirmada no atendimento. Imagens de ambientação são ilustrativas.
