# Loja de Promoções — POKELUK

Site de promoções de eletrônicos (celulares, tablets e periféricos gamer) do Mercado Livre, Amazon e Shopee, no visual roxo/preto/branco do POKELUK. Os botões **"Ver oferta na <loja>"** apenas encaminham a pessoa para o site da loja (nova aba) — a compra nunca é fechada aqui.

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicar na Vercel (grátis)

1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel, **Add New → Project**, importe o repositório e clique em **Deploy** (não precisa configurar nada: é Next.js padrão, sem variáveis de ambiente).
3. Pronto: o site ganha um endereço `*.vercel.app`. Cada novo commit no GitHub republica sozinho.

## Atualizar as promoções

As ofertas ficam em **`data/deals.json`**. Para atualizar:

- **Adicionar**: copie um item existente e troque os campos (`title`, `category` = `celulares` | `tablets` | `perifericos`, `store` = `mercadolivre` | `amazon` | `shopee`, `price_cents` e `old_price_cents` em centavos, `discount_pct`, `seller`, `trust_signals`, `image_url`, `url`, `checked_at` no formato `AAAA-MM-DD`).
- **Remover**: apague o item do arquivo.
- Depois faça commit/push — a Vercel republica automaticamente.

Só coloque oferta depois de conferir a confiabilidade do vendedor (loja oficial, MercadoLíder Platinum, loja verificada/oficial na Shopee, vendido pela Amazon) e o preço na página do produto.

## Cadastrar o link de afiliado

Cada promoção tem o campo **`affiliate_url`** (começa `null`). Cole ali o link de afiliado gerado no painel do programa (Mercado Livre Afiliados, Amazon Associados ou Shopee Afiliados):

```json
"affiliate_url": "https://meli.la/xxxxxxx"
```

Com o campo preenchido, o botão "Ver oferta" usa o link de afiliado; com `null`, usa o link normal do produto (`url`). Ao atualizar as promoções, preserve o `affiliate_url` das ofertas que continuarem.
