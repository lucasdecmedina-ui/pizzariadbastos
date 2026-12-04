# Pizzaria D’Bastos
Site estático com página institucional e cardápio digital. Identidade visual em verde e dourado.

## Executar localmente
Com Node.js instalado:
```sh
npm start
```
Abra http://127.0.0.1:4173. O projeto não usa dependências de npm.

## Verificar os cálculos
```sh
npm test
```

## Publicar no Cloudflare Pages
Conecte este repositório, use a branch `main`, selecione framework `None`, deixe o comando de build vazio e use `/` como diretório de saída.

## Arquivos
- `index.html`: site institucional.
- `cardapio.html`: cardápio, montagem e finalização.
- `menu.js`: 90 pizzas, 34 esfihas, 9 porções e preços em centavos, transcritos do cardápio fornecido.
- `core.js`: cálculos, mensagem e horários.
- `app.js`: interações.
- `styles.css`: identidade visual, responsividade e animações.
- `assets/logo.svg`: versão vetorial baseada na marca fornecida.
- `assets/favicon.svg`: símbolo da marca.
- `tools/order.test.mjs`: testes de preços, meio a meio, carrinho, mensagem e horários.

## Pedidos
- Uma pizza pode ter um ou dois sabores, no mesmo tamanho.
- O preço do meio a meio é o maior entre os dois sabores no tamanho escolhido.
- Cada pizza pode ter uma observação e as opções de recheio do cardápio.
- Carrinho salvo no navegador. Dados de nome e endereço não são persistidos.
- O resumo inclui pizzas, quantidade, tamanho, recheios, observações e entrega ou retirada.
- O site abre o WhatsApp; o cliente confere e envia a mensagem.
- Disponibilidade, pagamento, taxa e prazo são confirmados no atendimento.
- Contato configurado: +55 13 98171-4210.
- Funcionamento: segunda a quinta, 18h30–0h30; sexta a domingo, 18h30–1h, no fuso America/Sao_Paulo.

## Mídia
A marca foi reproduzida em SVG a partir da referência enviada. Fotos de ambientação são ilustrativas, carregadas do Unsplash. As fontes Barlow Condensed e DM Sans são servidas pelo Google Fonts, com alternativas locais.

## Segunda página do cardápio
- Pizzas 71 a 77: doces, com valores Grande e Broto.
- Pizzas 78 a 90: novidades, Grande R$ 55 e Broto R$ 40.
- Esfihas salgadas e doces: R$ 6 por unidade.
- Porções com preços próprios de inteira e meia.
- Meio a meio disponível apenas nas pizzas.
- Borda de requeijão/cheddar: R$ 10. Mussarela: R$ 15.
- Catupiry Original: R$ 10 em meia pizza, R$ 15 na pizza inteira.
- Acréscimo de ingrediente: R$ 10.
- Promoção: na compra de 2 pizzas ou mais, ganhe 1 refrigerante 2L, de segunda a quinta; confirmação no atendimento.
- Endereço: Rua do Meio, 69 — Vila Margarida, São Vicente.
