import Link from "next/link";

import { BlogExplorer, type BlogCardData } from "../components/blog/BlogExplorer";
import { client } from "../../sanity/client";
import { urlFor } from "../../sanity/image";
import { BLOG_ARTICLES_QUERY } from "../../sanity/queries";
import type { BlogArticleCard } from "../../sanity/types";
import { formatReadingTime } from "../../lib/readingTime";
import { createPageMetadata } from "../../lib/pageMetadata";

export const metadata = createPageMetadata({
  title: "Blog despre nutriție și dietetică | Teodora Pălii",
  description:
    "Citește articole despre nutriție, alimentație echilibrată, obiceiuri sustenabile și alegeri alimentare adaptate vieții de zi cu zi.",
  canonical: "/blog",
});

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

async function getBlogArticles() {
  try {
    return await client.fetch<BlogArticleCard[]>(BLOG_ARTICLES_QUERY);
  } catch (error) {
    console.error("Nu am putut prelua articolele din Sanity.", error);
    return [];
  }
}

function toCard(article: BlogArticleCard, width: number, height: number): BlogCardData {
  return {
    id: article._id,
    title: article.title ?? "",
    href: article.slug ? `/blog/${article.slug}` : "/blog",
    excerpt: article.excerpt ?? null,
    imageUrl: article.mainImage?.asset
      ? urlFor(article.mainImage).width(width).height(height).fit("crop").url()
      : null,
    imageAlt: article.mainImage?.alt ?? "",
    lqip: article.mainImage?.asset?.metadata?.lqip ?? null,
    publishedAt: article.publishedAt ?? null,
    publishedLabel: article.publishedAt
      ? dateFormatter.format(new Date(article.publishedAt))
      : null,
    readingTime: formatReadingTime(article.bodyPlainText ?? article.excerpt),
    categoryTitle: article.category?.title ?? "Articol",
    categoryKey: article.category?.slug ?? article.category?._id ?? "articol",
  };
}

export default async function BlogPage() {
  const articles = await getBlogArticles();
  const cards = articles.map((article) => toCard(article, 900, 620));

  return (
    <main>
      <section className="section blog-page">
        <div className="container">
          <div className="section-heading center blog-page-heading">
            <h1 className="h1">Articole educative despre nutriție</h1>
          </div>

          {cards.length > 0 ? (
            <BlogExplorer cards={cards} />
          ) : (
            <article className="soft-card blog-empty-state">
              <p>Nu există încă articole publicate.</p>
            </article>
          )}

          <div className="button-row" style={{ justifyContent: "center", marginTop: 34 }}>
            <Link className="button button-primary" href="/programare">
              Programează o consultație
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
