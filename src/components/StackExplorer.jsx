import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, Filter, RotateCcw, Smartphone } from 'lucide-react';

const QUICK_FILTERS = [
  { id: 'all', label: 'All Builds' },
  { id: 'crm', label: 'SuiteCRM / SugarCRM' },
  { id: 'react', label: 'React & TypeScript' },
  { id: 'node', label: 'Node.js & MongoDB' },
  { id: 'python', label: 'Python Automation' },
  { id: 'mobile', label: 'React Native' },
  { id: 'ecommerce', label: 'Shopify & E-Commerce' },
];

function matchesFilter(project, activeFilter) {
  if (activeFilter === 'all') return true;
  const hay = `${project.title} ${project.domain} ${(project.tech || []).join(' ')} ${project.description}`.toLowerCase();

  switch (activeFilter) {
    case 'crm':
      return hay.includes('suitecrm') || hay.includes('sugarcrm') || hay.includes('crm');
    case 'react':
      return (hay.includes('react') && !hay.includes('react native')) || hay.includes('typescript');
    case 'node':
      return hay.includes('node') || hay.includes('express') || hay.includes('mongodb');
    case 'python':
      return hay.includes('python') || hay.includes('automation');
    case 'mobile':
      return hay.includes('react native') || hay.includes('mobile') || Boolean(project.android);
    case 'ecommerce':
      return hay.includes('shopify') || hay.includes('e-commerce') || hay.includes('grocery') || hay.includes('retail');
    default:
      return hay.includes(activeFilter.toLowerCase());
  }
}

function matchesSkill(project, skill) {
  const hay = `${project.title} ${project.domain || ''} ${(project.tech || []).join(' ')} ${project.description || ''}`.toLowerCase();
  const normalized = skill.toLowerCase();
  if (normalized.includes('llm')) return hay.includes('llm') || hay.includes('gemini') || hay.includes('ai');
  if (normalized.includes('jwt') || normalized.includes('rbac')) return hay.includes('rbac') || hay.includes('jwt');
  if (normalized.includes('rest')) return hay.includes('rest');
  if (normalized.includes('google')) return hay.includes('google');
  if (normalized.includes('linux')) return hay.includes('linux') || hay.includes('ec2') || hay.includes('apache');
  const key = normalized.replace('.js', '').replace(' (es6+)', '').replace(' api', '');
  return hay.includes(key);
}

const INITIAL_VISIBLE_COUNT = 6;

/**
 * @param {{
 *   skillGroups?: Array<{ id: string; label: string; items: string[] }>;
 *   featuredProjects?: Array<Record<string, any>>;
 *   projects?: Array<Record<string, any>>;
 * }} props
 */
export default function StackExplorer({ skillGroups = [], featuredProjects = [], projects = [] }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [showAll, setShowAll] = useState(false);

  const matchingFeatured = useMemo(() => {
    if (!selectedSkill) return [];
    return featuredProjects.filter((p) => matchesSkill(p, selectedSkill));
  }, [featuredProjects, selectedSkill]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (selectedSkill) {
        return matchesSkill(p, selectedSkill);
      }
      return matchesFilter(p, activeFilter);
    });
  }, [projects, activeFilter, selectedSkill]);

  const isFiltering = Boolean(selectedSkill) || activeFilter !== 'all';
  const visibleProjects = isFiltering || showAll ? filteredProjects : filteredProjects.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = filteredProjects.length - visibleProjects.length;

  const handleSelectSkill = (skill) => {
    if (selectedSkill === skill) {
      setSelectedSkill('');
      setActiveFilter('all');
    } else {
      setSelectedSkill(skill);
      setActiveFilter('all');
    }
  };

  const handleSelectCategory = (id) => {
    setSelectedSkill('');
    setActiveFilter(id);
  };

  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="border-t border-border-subtle py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-dim">
              02 · Skills &amp; More Work
            </p>
            <h2
              id="stack-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Technical Stack &amp; Shipped Modules
            </h2>
            <p className="mt-1.5 text-xs text-ink-muted">
              Click any technology below to filter related projects.
            </p>
          </div>
          <a
            href="/archive"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
          >
            <span>View All 17 Projects</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* De-boxed 2x2 Architectural Stack Matrix */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div key={group.id} className="border-t border-border-subtle pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {group.label}
                </h3>
                <span className="font-mono text-[11px] text-ink-dim">{group.items.length}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((skill) => {
                  const isActive = selectedSkill === skill;
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleSelectSkill(skill)}
                      aria-pressed={isActive}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                        isActive
                          ? 'border-amberAccent bg-amberAccent font-semibold text-[var(--accent-amber-on)]'
                          : 'border-border-subtle bg-surface text-ink hover:border-border-strong hover:bg-elevated'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Additional Builds Section */}
        <div className="mt-10 border-t border-border-subtle pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Filter className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-ink">
                Additional Production Builds
              </h3>
              <span className="shrink-0 whitespace-nowrap rounded-md border border-border-subtle bg-surface px-2 py-0.5 font-mono text-xs text-ink-muted">
                Showing {visibleProjects.length} of {filteredProjects.length}
              </span>
            </div>

            {selectedSkill && (
              <button
                type="button"
                onClick={() => setSelectedSkill('')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 py-1 font-mono text-xs text-ink transition-colors hover:border-ink"
              >
                <span>Filtered by: {selectedSkill}</span>
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Domain Quick-Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {QUICK_FILTERS.map((f) => {
              const active = !selectedSkill && activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleSelectCategory(f.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-amberAccent bg-amberAccent font-semibold text-[var(--accent-amber-on)]'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Matching Flagship Systems Strip (Prevents Dead-End Skill Clicks) */}
          {selectedSkill && matchingFeatured.length > 0 && (
            <div className="mt-4 rounded-xl border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-soft)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emeraldAccent">
                  Used in {matchingFeatured.length} Flagship {matchingFeatured.length === 1 ? 'System' : 'Systems'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {matchingFeatured.map((fp) => {
                    const slug = `system-${fp.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                    return (
                      <a
                        key={fp.title}
                        href={`#${slug}`}
                        className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:border-border-strong"
                      >
                        <span>{fp.title}</span>
                        <ArrowUpRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Filtered Project Cards */}
          {filteredProjects.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border-subtle bg-surface p-8 text-center">
              <p className="text-xs text-ink-muted">
                {matchingFeatured.length > 0 ? (
                  <>
                    <strong className="text-ink">{selectedSkill}</strong> is featured in the Flagship{' '}
                    {matchingFeatured.length === 1 ? 'System' : 'Systems'} linked above rather than the additional builds archive.
                  </>
                ) : (
                  <>
                    No additional builds explicitly tag <strong className="text-ink">{selectedSkill}</strong>. It is part of my core daily engineering toolkit.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill('');
                  setActiveFilter('all');
                }}
                className="mt-3 rounded-lg border border-border-subtle bg-elevated px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-border-strong"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleProjects.map((project) => (
                  <article
                    key={project.title}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4 sm:p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-emeraldAccent">{project.domain}</span>
                        <span className="text-ink-dim">{project.year || 'Production'}</span>
                      </div>

                      <h4 className="mt-1.5 font-display text-base font-bold text-ink">{project.title}</h4>

                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{project.description}</p>
                    </div>

                    <div className="mt-auto space-y-2.5 border-t border-border-subtle pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {(project.tech || []).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-border-subtle bg-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5 font-mono text-[11px]">
                        <span className="truncate text-ink-dim">
                          {project.company ? `Built at ${project.company}` : 'Production Build'}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          {project.android && (
                            <a
                              href={project.android}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-elevated px-2 py-0.5 text-ink transition-colors hover:border-border-strong hover:text-emeraldAccent"
                              aria-label={`${project.title} on Google Play`}
                            >
                              <Smartphone className="h-3 w-3" aria-hidden="true" />
                              <span>Play</span>
                            </a>
                          )}
                          {project.external ? (
                            <a
                              href={project.external}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-elevated px-2 py-0.5 text-ink transition-colors hover:border-border-strong"
                              aria-label={`Open ${project.title} live link`}
                            >
                              <span>Live</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : !project.android ? (
                            <span className="text-ink-dim">Private</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {!isFiltering && filteredProjects.length > INITIAL_VISIBLE_COUNT && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    aria-expanded={showAll}
                    className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-elevated"
                  >
                    {showAll ? (
                      <>
                        <span>Show Fewer Builds</span>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>Show All {filteredProjects.length} Builds (+{hiddenCount} more)</span>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <a
                    href="/archive"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
                  >
                    <span>Open Full Archive</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

