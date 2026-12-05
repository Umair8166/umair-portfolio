import React, { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X, FileDown, ArrowUpRight } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Projects', href: '/#systems', id: 'systems' },
  { label: 'Stack & Work', href: '/#stack', id: 'stack' },
  { label: 'Experience', href: '/#experience', id: 'experience' },
  { label: 'Archive', href: '/archive', id: 'archive' },
  { label: 'Contact', href: '/#contact', id: 'contact' },
];

export default function Navbar({ currentPath = '/' }) {
  const [theme, setTheme] = useState('dark');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    setTheme(current);

    const onThemeSync = () => {
      setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    };
    window.addEventListener('uy-theme-change', onThemeSync);

    if (currentPath === '/') {
      const sectionIds = ['overview', 'systems', 'stack', 'experience', 'contact'];
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id === 'overview' ? '' : entry.target.id);
            }
          });
        },
        { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
      );
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
      return () => {
        window.removeEventListener('uy-theme-change', onThemeSync);
        observer.disconnect();
      };
    }

    return () => window.removeEventListener('uy-theme-change', onThemeSync);
  }, [currentPath]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('uy-theme', next);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#F7F7F5' : '#09090B');
    setTheme(next);
    window.dispatchEvent(new CustomEvent('uy-theme-change'));
  };

  const openCommandPalette = () => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-[var(--bg-glass)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg py-0.5 focus-visible:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-surface font-mono text-xs font-semibold text-ink transition-colors group-hover:border-ink">
            UY
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold tracking-tight text-ink">
              umair.younas
            </span>
            <span className="sr-only"> — Home</span>
            <span
              className="hidden h-2 w-2 rounded-full bg-emeraldAccent sm:inline-block"
              title="Available for opportunities"
              aria-hidden="true"
            />
          </div>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (item.href === '/archive' && currentPath.startsWith('/archive')) ||
              (currentPath === '/' && activeSection === item.id);
            return (
              <a
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-elevated text-amberAccent font-semibold'
                    : 'text-ink-muted hover:bg-elevated/70 hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openCommandPalette}
            className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
            title="Open Quick Jump command palette (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-ink-dim" aria-hidden="true" />
            <span className="hidden xl:inline">Quick Jump</span>
            <kbd className="rounded border border-border-subtle bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
              Ctrl+K
            </kbd>
            <span className="sr-only"> — Open command palette</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <span className="resume-link-wrap hidden shrink-0 items-center sm:inline-flex">
            <a
              data-resume-link="true"
              href={hydrated ? '/resume.pdf' : '/#contact'}
              target={hydrated ? '_blank' : undefined}
              rel={hydrated ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amberAccent px-3 py-1.5 text-xs font-semibold text-[var(--accent-amber-on)] transition-colors hover:brightness-110"
            >
              <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-subtle bg-surface px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-elevated hover:text-amberAccent"
              >
                {item.label}
              </a>
            ))}
            <div className="resume-link-wrap mt-2 flex items-center gap-2">
              <a
                data-resume-link="true"
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-amberAccent px-4 py-2.5 text-xs font-semibold text-[var(--accent-amber-on)]"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>View Resume PDF</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

