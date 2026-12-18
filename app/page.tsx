"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, BadgeCheck, Flame, Search, ShieldCheck, Tag } from "lucide-react";
import dealsData from "@/data/deals.json";

type Deal = (typeof dealsData)[number];

const STORE_LABEL: Record<string, string> = {
  mercadolivre: "Mercado Livre",
  amazon: "Amazon",
  shopee: "Shopee",
};
const CATEGORIES = [
  { key: "todas", label: "Todas" },
  { key: "celulares", label: "Celulares" },
  { key: "tablets", label: "Tablets" },
  { key: "perifericos", label: "Periféricos gamer" },
  { key: "computadores", label: "Computadores" },
];
const STORES = [
  { key: "todas", label: "Todas as lojas" },
  { key: "mercadolivre", label: "Mercado Livre" },
  { key: "amazon", label: "Amazon" },
  { key: "shopee", label: "Shopee" },
];

// Tag de associado Amazon do Lucas: links da Amazon ganham a tag
// automaticamente quando a promoção não tem affiliate_url próprio.
const AMAZON_ASSOCIATE_TAG = "19980859-20";

function dealHref(deal: Deal) {
  if (deal.affiliate_url) return deal.affiliate_url;
  if (deal.store === "amazon") {
    try {
      const url = new URL(deal.url);
      url.searchParams.set("tag", AMAZON_ASSOCIATE_TAG);
      return url.toString();
    } catch {
      return deal.url;
    }
  }
  return deal.url;
}

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");

// Regra do Lucas: só entram produtos com mais de 50 vendidos nas informações.
function salesCount(deal: Deal): number {
  const label = (deal.sales_label ?? "").toLowerCase().replace(/\./g, "");
  const match = label.match(/(\d+)\s*(mil|m)?/);
  if (!match) return 0;
  const base = parseInt(match[1], 10);
  if (match[2] === "mil") return base * 1000;
  if (match[2] === "m") return base * 1000000;
  return base;
}

function DealCard({ deal, featured = false }: { deal: Deal; featured?: boolean }) {
  const href = dealHref(deal);
  return (
    <article className={`card${featured ? " card-featured" : ""}`}>
      <div className="card-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={deal.image_url} alt={deal.title} loading="lazy" />
        <span className="badge-discount">-{deal.discount_pct}%</span>
        {featured && (
          <span className="badge-hot">
            <Flame size={14} /> Maior desconto
          </span>
        )}
      </div>
      <div className="card-body">
        <span className="store">{STORE_LABEL[deal.store] ?? deal.store}</span>
        <h3>{deal.title}</h3>
        <p className="seller">
          Vendido por <strong>{deal.seller}</strong>
          {deal.sales_label ? <> · {deal.sales_label}</> : null}
        </p>
        <ul className="trust">
          {deal.trust_signals.slice(0, 3).map((s) => (
            <li key={s}>
              <BadgeCheck size={14} /> {s}
            </li>
          ))}
        </ul>
        <p className="old-price">{brl(deal.old_price_cents)}</p>
        <p className="price">{brl(deal.price_cents)}</p>
        <p className="checked">Preço conferido em {fmtDate(deal.checked_at)}</p>
        <a className="button" href={href} target="_blank" rel="noreferrer sponsored">
          Ver oferta na {STORE_LABEL[deal.store] ?? deal.store}
          <ArrowUpRight size={18} />
        </a>
      </div>
    </article>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("todas");
  const [store, setStore] = useState("todas");
  const [sort, setSort] = useState("desconto");
  const [onlyNew, setOnlyNew] = useState(false);

  const deals = (dealsData as Deal[]).filter((d) => salesCount(d) > 50);
  const featured = useMemo(
    () => [...deals].sort((a, b) => b.discount_pct - a.discount_pct).slice(0, 4),
    [deals],
  );
  const newestDate = useMemo(
    () => deals.reduce((max, d) => (d.checked_at > max ? d.checked_at : max), ""),
    [deals],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = deals.filter(
      (d) =>
        (category === "todas" || d.category === category) &&
        (store === "todas" || d.store === store) &&
        (!q || d.title.toLowerCase().includes(q) || d.seller.toLowerCase().includes(q)) &&
        (!onlyNew || d.checked_at === newestDate),
    );
    if (sort === "desconto") list.sort((a, b) => b.discount_pct - a.discount_pct);
    if (sort === "menor-preco") list.sort((a, b) => a.price_cents - b.price_cents);
    if (sort === "maior-preco") list.sort((a, b) => b.price_cents - a.price_cents);
    return list;
  }, [deals, query, category, store, sort, onlyNew, newestDate]);

  return (
    <main>
      <header className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-banner" src="/banner-pokeluk.png" alt="POKELUK — Ofertas e Promoções" />
        <h1 className="sr-only">Loja de Promoções POKELUK</h1>
        <p className="subtitle">
          Celulares, tablets, periféricos gamer e produtos de computador com desconto de verdade no Mercado Livre,
          Amazon e Shopee — só vendedor confiável, conferido antes de entrar.
        </p>
        <p className="trust-note">
          <ShieldCheck size={16} /> Cada oferta passa por varredura de reputação do vendedor
          (loja oficial, MercadoLíder ou loja verificada).
        </p>
      </header>

      {featured.length > 0 && (
        <section className="section">
          <h2>Destaques do dia</h2>
          <div className="grid">
            {featured.map((deal) => (
              <DealCard key={`destaque-${deal.id}`} deal={deal} featured />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <h2>Todas as promoções</h2>
        <div className="controls">
          <label className="search">
            <Search size={18} />
            <input
              placeholder="Buscar produto ou vendedor…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="chips" role="group" aria-label="Categoria">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={category === c.key ? "chip active" : "chip"}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Loja">
            {STORES.map((s) => (
              <button
                key={s.key}
                className={store === s.key ? "chip active" : "chip"}
                onClick={() => setStore(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Novidades">
            <button
              className={onlyNew ? "chip active" : "chip"}
              onClick={() => setOnlyNew(!onlyNew)}
            >
              Só produtos novos
            </button>
          </div>
          <label className="sort">
            Ordenar
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="desconto">Maior desconto</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
            </select>
          </label>
        </div>

        {filtered.length === 0 ? (
          <p className="empty">Nenhuma promoção encontrada com esses filtros.</p>
        ) : (
          <div className="grid">
            {filtered.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        )}
      </section>

      <footer>
        <p>
          Os preços foram conferidos na data indicada em cada oferta e podem mudar na loja a
          qualquer momento — o valor final é sempre o que aparece no site da loja ao clicar.
          Os links podem ser links de afiliado: comprando por eles, você ajuda o canal sem
          pagar nada a mais. A compra é feita diretamente no site da loja.
        </p>
        <p>Loja de Promoções do POKELUK 💜</p>
      </footer>
    </main>
  );
}
