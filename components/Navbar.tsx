"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

/** Places go in the nav; actions (Contact, Apply) get their own buttons. */
const navLinks = [
  { href: "/about", label: "About us" },
  { href: "/#support", label: "What we fund" },
  { href: "/#process", label: "How selection works" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close the menu when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Close on Escape or a click outside the header.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const isCurrent = (href: string) => !href.includes("#") && pathname === href;

  return (
    <header className="gnav" ref={wrapRef}>
      <div className="gnav-bar glass">
        <Link href="/" className="gnav-brand" aria-label="Liftaura Initiative, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpeg" alt="" width={40} height={40} />
          <span>Liftaura Initiative</span>
        </Link>

        <nav className="gnav-links" aria-label="Main">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="gnav-link" aria-current={isCurrent(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="gnav-actions">
          <Link href="/contact" className="gnav-btn gnav-btn-quiet" aria-current={isCurrent("/contact") ? "page" : undefined}>
            Contact
          </Link>
          <Link href="/apply" className="gnav-btn gnav-btn-primary" aria-current={isCurrent("/apply") ? "page" : undefined}>
            Apply now
          </Link>
        </div>

        <button
          type="button"
          className="gnav-toggle"
          aria-expanded={open}
          aria-controls="gnav-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div id="gnav-menu" className={`gnav-menu glass ${open ? "is-open" : ""}`} hidden={!open}>
        <nav aria-label="Main">
          {[{ href: "/", label: "Home" }, ...navLinks].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="gnav-menu-link"
              aria-current={isCurrent(l.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="gnav-menu-actions">
          <Link href="/contact" className="gnav-btn gnav-btn-quiet" onClick={() => setOpen(false)}>Contact</Link>
          <Link href="/apply" className="gnav-btn gnav-btn-primary" onClick={() => setOpen(false)}>Apply now</Link>
        </div>
      </div>
    </header>
  );
}
