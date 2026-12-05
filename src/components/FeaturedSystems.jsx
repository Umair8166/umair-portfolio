import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Cpu, Expand, Layers, Monitor, X } from 'lucide-react';

function getProjectSlides(project) {
  if (Array.isArray(project?.gallery) && project.gallery.length > 0) {
    return project.gallery;
  }
  if (project?.cover) {
    return [{ src: project.cover, label: project.windowTitle || project.title, shortLabel: 'Preview' }];
  }
  return [];
}

/**
 * @param {{ projects?: Array<Record<string, any>> }} props
 */
export default function FeaturedSystems({ projects = [] }) {
  const [modes, setModes] = useState(() => {
    const initial = {};
    projects.forEach((p) => {
      initial[p.title] = 'ui';
    });
    return initial;
  });

  const [slideIndices, setSlideIndices] = useState(() => {
    const initial = {};
    projects.forEach((p) => {
      initial[p.title] = 0;
    });
    return initial;
  });

  // Lightbox state: { project, index } | null
  const [lightbox, setLightbox] = useState(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const touchStartX = useRef(null);
  const didSwipe = useRef(false);

  const openLightbox = (payload) => {
    lastTriggerRef.current = document.activeElement;
    setLightbox(payload);
  };

  const closeLightbox = () => {
    setLightbox(null);
    setTimeout(() => {
      if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
        lastTriggerRef.current.focus();
      }
    }, 0);
  };

  useEffect(() => {
    if (lightbox) {
      setTimeout(() => closeButtonRef.current?.focus(), 0);
    }
  }, [Boolean(lightbox)]);

  const stepCardSlide = (title, total, delta) => {
    if (total <= 1) return;
    setSlideIndices((prev) => {
      const current = prev[title] ?? 0;
      return { ...prev, [title]: (current + delta + total) % total };
    });
  };

  const stepLightboxSlide = (delta) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const slides = getProjectSlides(prev.project);
      if (slides.length <= 1) return prev;
      const nextIdx = (prev.index + delta + slides.length) % slides.length;
      setSlideIndices((map) => ({ ...map, [prev.project.title]: nextIdx }));
      return { ...prev, index: nextIdx };
    });
  };

  const selectLightboxSlide = (idx) => {
    setLightbox((prev) => {
      if (!prev) return null;
      setSlideIndices((map) => ({ ...map, [prev.project.title]: idx }));
      return { ...prev, index: idx };
    });
  };

  useEffect(() => {
    const onInspect = (e) => {
      const targetTitle = e.detail?.title;
      if (!targetTitle) return;
      setModes((prev) => ({ ...prev, [targetTitle]: 'arch' }));
      const el = document.getElementById(`system-${targetTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    const onKeyDown = (e) => {
      if (!lightbox) return;
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightboxSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightboxSlide(-1);
      }
    };

    window.addEventListener('inspect-system-arch', onInspect);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('inspect-system-arch', onInspect);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightbox]);

  const setMode = (title, mode) => {
    setModes((prev) => ({ ...prev, [title]: mode }));
  };

  const handleTouchStart = (e) => {
    didSwipe.current = false;
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e, onPrev, onNext) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX === 'number') {
      const diff = endX - touchStartX.current;
      if (diff <= -45) {
        didSwipe.current = true;
        onNext();
      } else if (diff >= 45) {
        didSwipe.current = true;
        onPrev();
      }
    }
    touchStartX.current = null;
  };

  const lightboxSlides = lightbox ? getProjectSlides(lightbox.project) : [];
  const activeLightboxSlide = lightboxSlides[lightbox?.index ?? 0];

  return (
    <section
      id="systems"
      aria-labelledby="systems-heading"
      className="border-t border-border-subtle py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-7">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-dim">
              01 · Flagship Production Systems
            </p>
            <h2
              id="systems-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Engineered Systems &amp; Live Interfaces
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-right">
            Switch any project between <strong className="text-ink">UI Preview</strong> and{' '}
            <strong className="text-ink">Architecture</strong> data flow.
          </p>
        </div>

        {/* 2-Column Engineered Systems Grid (Compact Laptop-Balanced Proportions) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {projects.map((project, index) => {
            const currentMode = modes[project.title] || 'ui';
            const cardId = `system-${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
            const steps = project.architectureSteps || [];
            const slides = getProjectSlides(project);
            const activeSlideIdx = Math.min(slideIndices[project.title] ?? 0, Math.max(slides.length - 1, 0));
            const activeSlide = slides[activeSlideIdx] || {
              src: project.cover,
              label: project.windowTitle || project.title,
              shortLabel: 'Preview',
            };
            const hasMultipleSlides = slides.length > 1;

            return (
              <article
                key={project.title}
                id={cardId}
                className="bento-tile flex flex-col gap-2.5 rounded-2xl p-4"
              >
                {/* Card Top Header — Compact Single-Line Alignment */}
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider">
                      <span className="shrink-0 font-semibold text-ink">
                        {project.code || `SYS-0${index + 1}`}
                      </span>
                      <span className="text-border-strong" aria-hidden="true">
                        ·
                      </span>
                      <span className="truncate text-ink-muted">{project.domain}</span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-lg font-bold tracking-tight text-ink sm:text-[19px]">
                      {project.title}
                    </h3>
                  </div>

                  {/* Interactive [ UI | Architecture ] Segmented Switch */}
                  <div
                    role="tablist"
                    aria-label={`${project.title} view mode`}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-border-strong bg-canvas p-0.5 font-mono text-[11px] sm:text-xs"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={currentMode === 'ui'}
                      onClick={() => setMode(project.title, 'ui')}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition-colors sm:px-2.5 ${
                        currentMode === 'ui'
                          ? 'border-border-strong bg-elevated font-semibold text-ink shadow-sm'
                          : 'border-transparent text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>UI</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={currentMode === 'arch'}
                      onClick={() => setMode(project.title, 'arch')}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition-colors sm:px-2.5 ${
                        currentMode === 'arch'
                          ? 'border-amberAccent bg-amberAccent font-semibold text-[var(--accent-amber-on)] shadow-sm'
                          : 'border-transparent font-medium text-amberAccent hover:border-[var(--accent-amber-border)] hover:bg-[var(--accent-amber-soft)]'
                      }`}
                    >
                      <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="sm:hidden">Arch</span>
                      <span className="hidden sm:inline">Architecture</span>
                    </button>
                  </div>
                </div>

                {/* Unified Framed Viewport Stage — Identical 21:10 Height in UI & Arch Modes */}
                <div className="relative overflow-hidden rounded-xl border border-border-subtle bg-canvas">
                  {currentMode === 'ui' ? (
                    <>
                      {/* OS Window Top Chrome with Integrated Multi-Screen Stepper [‹ 1/N ›] */}
                      <div className="flex h-8 items-center justify-between gap-2 border-b border-border-subtle bg-elevated px-3">
                        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                          <span className="h-2.5 w-2.5 rounded-full bg-red-400/75" />
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
                        </div>

                        <span
                          className="min-w-0 flex-1 truncate text-center font-mono text-[11px] text-ink-muted"
                          title={activeSlide.label}
                        >
                          {activeSlide.label}
                        </span>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {project.redactionNote && (
                            <span
                              className="hidden font-mono text-[10px] text-ink-dim xl:inline"
                              title={project.redactionNote}
                            >
                              Redacted
                            </span>
                          )}
                          {hasMultipleSlides && (
                            <div
                              className="inline-flex items-center rounded-md border border-border-subtle bg-canvas px-0.5 py-0.5 font-mono text-[11px] text-ink-muted"
                              role="group"
                              aria-label={`${project.title} screenshot navigation`}
                            >
                              <button
                                type="button"
                                onClick={() => stepCardSlide(project.title, slides.length, -1)}
                                className="inline-flex h-5 w-5 items-center justify-center rounded text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
                                aria-label={`Previous ${project.title} screenshot`}
                                title="Previous screen"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="px-1 text-[10px] font-medium tabular-nums text-ink">
                                {activeSlideIdx + 1}/{slides.length}
                              </span>
                              <button
                                type="button"
                                onClick={() => stepCardSlide(project.title, slides.length, 1)}
                                className="inline-flex h-5 w-5 items-center justify-center rounded text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
                                aria-label={`Next ${project.title} screenshot`}
                                title="Next screen"
                              >
                                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => openLightbox({ project, index: activeSlideIdx })}
                            className="inline-flex h-6 w-6 items-center justify-center rounded font-mono text-[11px] text-ink-muted transition-colors hover:bg-surface hover:text-ink"
                            aria-label={`Expand ${project.title} screenshot`}
                            title="Click preview to expand full resolution"
                          >
                            <Expand className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Unclipped 21:10 Dual-Res AVIF/WebP Screenshot (Zero Dark Bars, Zero Cropping) */}
                      <button
                        type="button"
                        onClick={() => {
                          if (didSwipe.current) {
                            didSwipe.current = false;
                            return;
                          }
                          openLightbox({ project, index: activeSlideIdx });
                        }}
                        onTouchStart={hasMultipleSlides ? handleTouchStart : undefined}
                        onTouchEnd={
                          hasMultipleSlides
                            ? (e) =>
                                handleTouchEnd(
                                  e,
                                  () => stepCardSlide(project.title, slides.length, -1),
                                  () => stepCardSlide(project.title, slides.length, 1)
                                )
                            : undefined
                        }
                        className="group relative block w-full cursor-zoom-in overflow-hidden bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amberAccent"
                        aria-label={`Inspect full dashboard preview for ${project.title} — ${activeSlide.label}`}
                      >
                        <div className="flex aspect-[21/10] w-full items-center justify-center overflow-hidden bg-white">
                          <picture className="block h-full w-full">
                            {activeSlide.thumbAvif && (
                              <source type="image/avif" srcSet={activeSlide.thumbAvif} />
                            )}
                            <img
                              src={activeSlide.src}
                              alt={`${project.title} — ${activeSlide.label} screenshot`}
                              width={activeSlide.width || 900}
                              height={activeSlide.height || 428}
                              loading="lazy"
                              decoding="async"
                              className="block h-full w-full object-contain object-center"
                            />
                          </picture>
                        </div>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-[#09090B]/95 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#FAFAFA] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                        >
                          <Expand className="h-2.5 w-2.5" />
                          <span>Full size</span>
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Matching Architecture Top Chrome */}
                      <div className="flex h-8 items-center justify-between gap-2 border-b border-border-subtle bg-elevated px-3">
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-emeraldAccent">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>System Data Flow</span>
                        </span>
                        <span className="truncate font-mono text-[11px] text-ink-dim">Role: {project.role}</span>
                      </div>

                      {/* Matching 21:10 Stage Geometry on Desktop (Zero Layout Shift on Toggle) */}
                      <div className="flex w-full items-center bg-canvas p-3 sm:aspect-[21/10] sm:p-3.5">
                        <ol className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
                          {steps.map((s) => (
                            <li
                              key={s.step}
                              className="flex flex-col justify-center rounded-xl border border-border-subtle bg-elevated p-2.5"
                            >
                              <div className="flex items-center gap-2 font-mono text-[11px]">
                                <span className="font-bold text-ink-dim">{s.step}</span>
                                <span className="font-semibold text-ink">{s.label}</span>
                              </div>
                              <p className="mt-1 text-xs leading-snug text-ink-muted">{s.detail}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </>
                  )}
                </div>

                {/* Single-Row Verified Outcomes Directly Below Stage */}
                {project.metrics?.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label={`${project.title} verified engineering outcomes`}>
                    {project.metrics.map((m) => (
                      <li
                        key={m}
                        className="rounded-md border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-soft)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-emeraldAccent"
                      >
                        ✓ {m}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Concise Project Narrative */}
                <p className="text-[13px] leading-[1.55] text-ink-muted">{project.description}</p>

                {/* Bottom Stack & Live Link Row — Pinned Cleanly to Card Footer */}
                <div className="mt-auto flex items-end justify-between gap-3 border-t border-border-subtle pt-2.5">
                  <ul className="flex flex-1 flex-wrap gap-1.5" aria-label={`${project.title} technology stack`}>
                    {(project.tech || []).map((t) => (
                      <li
                        key={t}
                        className="rounded-md border border-border-subtle bg-elevated px-2 py-0.5 font-mono text-[10.5px] text-ink-muted"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>

                  {project.external && (
                    <a
                      href={project.external}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-strong bg-elevated px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Gallery Modal (Keyboard ←/→/Esc + Swipe + Screen Tabs) */}
      {lightbox && activeLightboxSlide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.project.title} screenshot gallery`}
          onClick={() => closeLightbox()}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle bg-elevated px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-display text-sm font-bold text-ink">{lightbox.project.title}</h3>
                  {lightboxSlides.length > 1 && (
                    <span className="shrink-0 rounded-md border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
                      {lightbox.index + 1} / {lightboxSlides.length}
                    </span>
                  )}
                </div>
                <p className="truncate font-mono text-xs text-ink-muted">{activeLightboxSlide.label}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {lightbox.project.external && (
                  <a
                    href={lightbox.project.external}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-amberAccent px-3 py-1.5 text-xs font-semibold text-[var(--accent-amber-on)] transition-colors hover:brightness-110"
                  >
                    <span>Visit Live</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => closeLightbox()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted hover:text-ink"
                  aria-label="Close screenshot gallery"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Lightbox Image Viewport (Serves Crisp 1800w Master) */}
            <div
              className="relative flex-1 overflow-auto bg-elevated"
              onTouchStart={lightboxSlides.length > 1 ? handleTouchStart : undefined}
              onTouchEnd={
                lightboxSlides.length > 1
                  ? (e) =>
                      handleTouchEnd(
                        e,
                        () => stepLightboxSlide(-1),
                        () => stepLightboxSlide(1)
                      )
                  : undefined
              }
            >
              <img
                src={activeLightboxSlide.fullSrc || activeLightboxSlide.src}
                alt={`${lightbox.project.title} — ${activeLightboxSlide.label}`}
                className="mx-auto h-auto w-full object-contain"
              />
            </div>

            {/* Lightbox Multi-Screen Navigation Footer (Shown only when 2+ screens exist) */}
            {lightboxSlides.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-elevated px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Select screenshot">
                  {lightboxSlides.map((slide, sIdx) => {
                    const isActive = sIdx === lightbox.index;
                    return (
                      <button
                        key={`${slide.src}-${sIdx}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => selectLightboxSlide(sIdx)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          isActive
                            ? 'border-amberAccent bg-amberAccent font-semibold text-[var(--accent-amber-on)]'
                            : 'border-border-subtle bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                        }`}
                      >
                        {String(sIdx + 1).padStart(2, '0')} · {slide.shortLabel || slide.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepLightboxSlide(-1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                    aria-label="Previous screenshot (Left Arrow)"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightboxSlide(1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                    aria-label="Next screenshot (Right Arrow)"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
