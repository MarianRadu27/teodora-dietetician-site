"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useState } from "react";

/* Filtrele pe categorii de pe pagina de blog. Categoriile vin din articolele
   publicate în Sanity, deci apar singure când Teodora adaugă una nouă.
   Categoria aleasă se păstrează în adresă (?categorie=...), ca linkul să poată
   fi trimis cuiva. */

export type BlogCardData = {
  id: string;
  title: string;
  href: string;
  excerpt: string | null;
  imageUrl: string | null;
  imageAlt: string;
  lqip: string | null;
  publishedAt: string | null;
  publishedLabel: string | null;
  readingTime: string | null;
  categoryTitle: string;
  categoryKey: string;
};

const ALL = "toate";

export function BlogExplorer({ cards }: { cards: BlogCardData[] }) {
  const categories = useMemo(() => {
    const map = new Map<string, { key: string; title: string; count: number }>();
    cards.forEach((card) => {
      const entry = map.get(card.categoryKey);
      if (entry) entry.count += 1;
      else map.set(card.categoryKey, { key: card.categoryKey, title: card.categoryTitle, count: 1 });
    });
    return [...map.values()];
  }, [cards]);

  const [active, setActive] = useState(ALL);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("categorie");
    if (fromUrl && categories.some((category) => category.key === fromUrl)) {
      setActive(fromUrl);
    }
  }, [categories]);

  const choose = (key: string) => {
    setActive(key);
    const url = new URL(window.location.href);
    if (key === ALL) url.searchParams.delete("categorie");
    else url.searchParams.set("categorie", key);
    window.history.replaceState(null, "", url);
  };

  const visible =
    active === ALL ? cards : cards.filter((card) => card.categoryKey === active);

  return (
    <div className="blog-explorer">
      <div aria-label="Filtrează articolele după categorie" className="blog-filters" role="group">
        <button
          aria-pressed={active === ALL}
          className={`blog-filter ${active === ALL ? "is-active" : ""}`.trim()}
          onClick={() => choose(ALL)}
          type="button"
        >
          Toate <span>{cards.length}</span>
        </button>
        {categories.map((category) => (
          <button
            aria-pressed={active === category.key}
            className={`blog-filter ${active === category.key ? "is-active" : ""}`.trim()}
            key={category.key}
            onClick={() => choose(category.key)}
            type="button"
          >
            {category.title} <span>{category.count}</span>
          </button>
        ))}
      </div>

      <div className="card-grid grid-3 blog-grid" key={active}>
        {visible.map((card, index) => (
          <Link
            aria-label={`Citește articolul ${card.title}`}
            className="blog-card-link blog-grid-item"
            href={card.href}
            key={card.id}
            style={{ "--i": index } as CSSProperties}
          >
            <article className="soft-card blog-card">
              {card.imageUrl ? (
                <div className="photo-hover blog-card-media">
                  <Image
                    alt={card.imageAlt}
                    blurDataURL={card.lqip ?? undefined}
                    className="blog-card-image"
                    height={620}
                    placeholder={card.lqip ? "blur" : "empty"}
                    src={card.imageUrl}
                    width={900}
                  />
                </div>
              ) : null}

              <div className="blog-card-meta">
                <p className="eyebrow">{card.categoryTitle}</p>
                <div className="blog-card-meta-details">
                  {card.publishedLabel && card.publishedAt ? (
                    <time dateTime={card.publishedAt}>{card.publishedLabel}</time>
                  ) : null}
                  {card.readingTime ? <span className="reading-time">{card.readingTime}</span> : null}
                </div>
              </div>

              <h2 className="h3">{card.title}</h2>
              {card.excerpt ? <p className="blog-card-excerpt">{card.excerpt}</p> : null}
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
