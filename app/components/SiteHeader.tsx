"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, useEffect, useState } from "react";

import { brand, navItems } from "../siteContent";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // prag dublu: bara se micșorează după 40px și revine abia sub 12px,
    // ca să nu sară înainte-înapoi când pagina se oprește chiar pe prag
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((current) => (current ? y > 12 : y > 40));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleHomeLink = (event: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);

    if (pathname !== "/") {
      return;
    }

    event.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      behavior: reduceMotion ? "auto" : "smooth",
      top: 0,
    });
  };

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <nav aria-label="Navigație principală" className="container site-nav">
        <Link className="brand-mark" href="/" onClick={handleHomeLink}>
          <img
            alt=""
            className="brand-mark__semn"
            height={50}
            src="/logo/semn.svg"
            width={46}
          />
          <span className="brand-mark__text">
            <img
              alt={brand.name}
              className="brand-mark__nume"
              height={26}
              src="/logo/nume.svg"
              width={176}
            />
            <span>{brand.role}</span>
          </span>
        </Link>

        <button
          aria-controls="main-navigation"
          aria-expanded={open}
          className="mobile-menu-button"
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          Meniu
        </button>

        <div
          className={`nav-links ${open ? "is-open" : ""}`}
          id="main-navigation"
        >
          {navItems.map((item) => (
            <Link
              aria-current={
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href))
                  ? "page"
                  : undefined
              }
              className="nav-link"
              href={item.href}
              key={item.href}
              onClick={
                item.href === "/" ? handleHomeLink : () => setOpen(false)
              }
            >
              {item.label}
            </Link>
          ))}
          <a
            className="nav-link nav-cta"
            href={brand.bookingUrl}
            onClick={() => setOpen(false)}
          >
            Programează-te
          </a>
        </div>
      </nav>
    </header>
  );
}
