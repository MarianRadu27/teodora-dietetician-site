"use client";

import { useEffect, useMemo, useState } from "react";

/* Întrebări frecvente ca un cuprins de revistă: categoriile sunt scrise foarte
   mare, una sub alta, cu numărul de întrebări alături. Când apeși pe una, se
   desfac dedesubt întrebările ei, pe două coloane (pe telefon, pe una).
   Linkurile directe (/faq?categorie=...#...) deschid în continuare categoria cerută. */

type FAQItem = {
  question: string;
  answer: string;
};

type FAQCategory = {
  id: string;
  items: FAQItem[];
  title: string;
};

type FAQAccordionProps = {
  columns?: 1 | 2;
  idPrefix?: string;
  items: FAQItem[];
};

type FAQCategoryAccordionProps = {
  categories: FAQCategory[];
};

function getCategoryIdFromUrl(categoryIds: string[]) {
  const params = new URLSearchParams(window.location.search);
  const requestedCategory = params.get("categorie");
  const hashCategory = window.location.hash.replace("#", "");

  if (requestedCategory && categoryIds.includes(requestedCategory)) {
    return requestedCategory;
  }

  if (categoryIds.includes(hashCategory)) {
    return hashCategory;
  }

  return null;
}

function countLabel(count: number) {
  return count === 1 ? "1 întrebare" : `${count} întrebări`;
}

export function FAQCategoryAccordion({ categories }: FAQCategoryAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const categoryIds = useMemo(
    () => categories.map((category) => category.id),
    [categories],
  );

  useEffect(() => {
    function openRequestedCategory() {
      const categoryId = getCategoryIdFromUrl(categoryIds);

      if (!categoryId) {
        return;
      }

      setOpenId(categoryId);

      const target = document.getElementById(categoryId);

      if (!(target instanceof HTMLElement)) {
        return;
      }

      window.requestAnimationFrame(() => {
        target.scrollIntoView({ block: "start" });
        target.focus({ preventScroll: true });
      });
    }

    openRequestedCategory();
    window.addEventListener("popstate", openRequestedCategory);

    return () => window.removeEventListener("popstate", openRequestedCategory);
  }, [categoryIds]);

  function toggleCategory(categoryId: string) {
    setOpenId((current) => (current === categoryId ? null : categoryId));
  }

  return (
    <div className="faq-index">
      {categories.map((category) => {
        const isOpen = openId === category.id;
        const panelId = `faq-category-panel-${category.id}`;

        return (
          <section
            aria-labelledby={category.id}
            className={`faq-index-row ${isOpen ? "is-open" : ""}`.trim()}
            key={category.id}
          >
            <h2 className="faq-index-heading">
              <button
                aria-controls={panelId}
                aria-expanded={isOpen}
                className="faq-index-toggle"
                id={category.id}
                onClick={() => toggleCategory(category.id)}
                type="button"
              >
                <span className="faq-index-name">{category.title}</span>
                <span className="faq-index-count">{countLabel(category.items.length)}</span>
                <span aria-hidden="true" className="faq-round-icon" />
              </button>
            </h2>
            <div
              aria-labelledby={category.id}
              className="faq-index-body"
              hidden={!isOpen}
              id={panelId}
              role="region"
            >
              <FAQAccordion
                columns={2}
                idPrefix={`faq-${category.id}`}
                items={category.items}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function FAQAccordion({ columns = 1, idPrefix = "faq", items }: FAQAccordionProps) {
  // o singură întrebare deschisă: când o deschizi pe alta, cea de dinainte se închide
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggleItem(index: number) {
    setOpenIndex((current) => (current === index ? null : index));
  }

  function renderItem(item: FAQItem, index: number) {
    const isOpen = openIndex === index;
    const panelId = `${idPrefix}-panel-${index}`;
    const buttonId = `${idPrefix}-button-${index}`;

    return (
      <section className={`faq-item ${isOpen ? "is-open" : ""}`.trim()} key={item.question}>
        <button
          aria-controls={panelId}
          aria-expanded={isOpen}
          className="faq-button"
          id={buttonId}
          onClick={() => toggleItem(index)}
          type="button"
        >
          <span>{item.question}</span>
          <span aria-hidden="true" className="faq-round-icon faq-round-icon--small" />
        </button>
        <div
          aria-labelledby={buttonId}
          className="faq-panel"
          hidden={!isOpen}
          id={panelId}
          role="region"
        >
          {item.answer}
        </div>
      </section>
    );
  }

  // pe două coloane, fiecare coloană își are întrebările ei, ca un răspuns
  // deschis să împingă în jos doar coloana lui
  if (columns === 2 && items.length > 1) {
    const half = Math.ceil(items.length / 2);
    return (
      <div className="faq-list faq-list--columns">
        <div className="faq-list-column">
          {items.slice(0, half).map((item, index) => renderItem(item, index))}
        </div>
        <div className="faq-list-column">
          {items.slice(half).map((item, index) => renderItem(item, index + half))}
        </div>
      </div>
    );
  }

  return <div className="faq-list">{items.map((item, index) => renderItem(item, index))}</div>;
}
