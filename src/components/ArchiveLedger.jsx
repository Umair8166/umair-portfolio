import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Search, Smartphone, Star, X } from 'lucide-react';

/**
 * @param {{ projects?: Array<Record<string, any>> }} props
 */
export default function ArchiveLedger({ projects = [] }) {
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      if (q) setQuery(q);
    } catch {}
  }, []);

  const domains = useMemo(() => {
    const set = new Set(['All']);
    projects.forEach((p) => {
      if (p.domain) set.add(p.domain);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesDomain = selectedDomain === 'All' || p.domain === selectedDomain;
      if (!matchesDomain) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.company || ''} ${p.domain || ''} ${p.year || ''} ${(p.tech || []).join(' ')} ${p.description || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, query, selectedDomain]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <a
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Overview</span>
      </a>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-dim">
            Complete Engineering Index
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Project Archive ({projects.length})
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Complete index of flagship apps, CRM/ERP integrations, automation pipelines, and mobile builds.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by project, stack, company..."
            aria-label="Search archive projects"
            className="w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-9 pr-9 font-mono text-xs text-ink placeholder:text-ink-dim focus:border-amberAccent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Domain Filter Chips */}
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter archive by domain">
        {domains.map((dom) => {
          const active = selectedDomain === dom;
          return (
            <button
              key={dom}
              type="button"
              onClick={() => setSelectedDomain(dom)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-amberAccent bg-amberAccent font-semibold text-[var(--accent-amber-on)]'
                  : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
              }`}
            >
              {dom}
            </button>
          );
        })}
      </div>

      {/* Responsive Engineering Ledger Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border-subtle bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-subtle bg-elevated/70 font-mono text-[11px] uppercase tracking-wider text-ink-dim">
                <th className="px-4 py-3.5">Year</th>
                <th className="px-4 py-3.5">System &amp; Summary</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Domain / Org</th>
                <th className="hidden px-4 py-3.5 lg:table-cell">Stack</th>
                <th className="px-4 py-3.5 text-right">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center font-mono text-xs text-ink-muted">
                    No matching builds found. Try clearing your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={`${p.title}-${p.year}`} className="transition-colors hover:bg-elevated/40">
                    <td className="whitespace-nowrap px-4 py-4 align-top font-mono text-xs text-ink-muted">
                      {p.year || 'Prod'}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-ink">{p.title}</span>
                        {p.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded border border-border-strong bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink">
                            <Star className="h-2.5 w-2.5 text-amberAccent" aria-hidden="true" />
                            Flagship
                          </span>
                        )}
                      </div>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">{p.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1 lg:hidden">
                        {(p.tech || []).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-border-subtle bg-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-4 align-top md:table-cell">
                      <div className="font-mono text-xs text-emeraldAccent">{p.domain}</div>
                      {p.company && <div className="mt-0.5 font-mono text-[11px] text-ink-dim">{p.company}</div>}
                    </td>
                    <td className="hidden px-4 py-4 align-top lg:table-cell">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {(p.tech || []).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-border-subtle bg-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right align-top">
                      <div className="inline-flex items-center justify-end gap-2">
                        {p.android && (
                          <a
                            href={p.android}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-elevated px-2.5 py-1 font-mono text-xs text-emeraldAccent hover:border-[var(--accent-emerald-border)]"
                            aria-label={`${p.title} on Google Play`}
                          >
                            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Play</span>
                          </a>
                        )}
                        {p.external ? (
                          <a
                            href={p.external}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-elevated px-2.5 py-1 font-mono text-xs text-ink hover:border-[var(--accent-amber-border)] hover:text-amberAccent"
                            aria-label={`Visit ${p.title}`}
                          >
                            <span>Live</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : !p.android ? (
                          <span className="font-mono text-[11px] text-ink-dim">Private</span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

