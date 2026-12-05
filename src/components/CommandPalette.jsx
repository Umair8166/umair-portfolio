import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Cpu,
  FileText,
  FolderGit2,
  Code2,
  Globe,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X,
} from 'lucide-react';

/**
 * @param {{
 *   featured?: Array<Record<string, any>>;
 *   archive?: Array<Record<string, any>>;
 *   email?: string;
 * }} props
 */
export default function CommandPalette({ featured = [], archive = [], email = 'umairyounas986@gmail.com' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const toggleTheme = () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('uy-theme', next);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#F7F7F5' : '#09090B');
    window.dispatchEvent(new CustomEvent('uy-theme-change'));
    showToast(`Switched to ${next} theme`);
  };

  const commands = useMemo(() => {
    const baseActions = [
      {
        id: 'copy-email',
        group: 'Quick Actions',
        label: `Copy Email (${email})`,
        hint: 'Clipboard',
        icon: Copy,
        keywords: 'email contact mail hire copy',
        run: async () => {
          try {
            await navigator.clipboard.writeText(email);
            showToast(`Copied ${email}`);
          } catch {
            window.location.href = `mailto:${email}`;
          }
        },
      },
      {
        id: 'resume-pdf',
        group: 'Quick Actions',
        label: 'Open Resume PDF',
        hint: '/resume.pdf',
        icon: FileText,
        keywords: 'cv resume pdf download',
        run: () => window.open('/resume.pdf', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'toggle-theme',
        group: 'Quick Actions',
        label: 'Toggle Dark / Light Theme',
        hint: 'Appearance',
        icon: Sun,
        keywords: 'theme dark light mode color appearance',
        run: toggleTheme,
      },
      {
        id: 'github',
        group: 'Quick Actions',
        label: 'Open GitHub Profile (Umair8166)',
        hint: 'External',
        icon: Code2,
        keywords: 'github code repos git',
        run: () => window.open('https://github.com/Umair8166', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        group: 'Quick Actions',
        label: 'Open LinkedIn Profile',
        hint: 'External',
        icon: Globe,
        keywords: 'linkedin profile network',
        run: () => window.open('https://www.linkedin.com/in/umair-uy8166/', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'nav-systems',
        group: 'Navigate',
        label: 'Flagship Production Systems',
        hint: '#systems',
        icon: Cpu,
        keywords: 'featured projects work joley smartforge pos casefirst',
        run: () => (window.location.href = '/#systems'),
      },
      {
        id: 'nav-stack',
        group: 'Navigate',
        label: 'Interactive Stack & Project Query',
        hint: '#stack',
        icon: Terminal,
        keywords: 'skills tech stack filter react node python suitecrm',
        run: () => (window.location.href = '/#stack'),
      },
      {
        id: 'nav-experience',
        group: 'Navigate',
        label: 'Career Changelog & Education',
        hint: '#experience',
        icon: Compass,
        keywords: 'experience jobs smart techlodge codentire kfueit education',
        run: () => (window.location.href = '/#experience'),
      },
      {
        id: 'nav-archive',
        group: 'Navigate',
        label: 'Complete Engineering Archive (17 Builds)',
        hint: '/archive',
        icon: FolderGit2,
        keywords: 'archive table all projects list',
        run: () => (window.location.href = '/archive'),
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        label: 'Contact Deck',
        hint: '#contact',
        icon: Sparkles,
        keywords: 'contact hire email phone',
        run: () => (window.location.href = '/#contact'),
      },
    ];

    const featuredCommands = featured.map((p) => ({
      id: `feat-${p.title}`,
      group: 'Flagship Systems',
      label: p.title,
      hint: p.domain || 'Flagship',
      icon: ArrowUpRight,
      keywords: `${p.title} ${(p.tech || []).join(' ')} ${p.description || ''}`,
      run: () => {
        if (window.location.pathname === '/') {
          window.location.hash = 'systems';
          window.dispatchEvent(new CustomEvent('inspect-system-arch', { detail: { title: p.title } }));
        } else {
          window.location.href = '/#systems';
        }
      },
    }));

    const archiveCommands = archive.map((p) => ({
      id: `arch-${p.title}`,
      group: 'Archive Systems',
      label: p.title,
      hint: `${p.year || ''} · ${p.domain || 'Build'}`.trim(),
      icon: FolderGit2,
      keywords: `${p.title} ${(p.tech || []).join(' ')} ${p.company || ''} ${p.description || ''}`,
      run: () => {
        if (p.external) {
          window.open(p.external, '_blank', 'noopener,noreferrer');
        } else if (p.android) {
          window.open(p.android, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = `/archive?q=${encodeURIComponent(p.title)}`;
        }
      },
    }));

    return [...baseActions, ...featuredCommands, ...archiveCommands];
  }, [featured, archive, email]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 14);
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.keywords.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const handleListKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
      setOpen(false);
    }
  };

  // Group filtered commands cleanly
  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((cmd) => {
      if (!map.has(cmd.group)) map.set(cmd.group, []);
      map.get(cmd.group).push(cmd);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <>
      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--accent-emerald-border)] bg-surface px-4 py-2.5 font-mono text-xs text-ink shadow-telemetry"
        >
          <Check className="h-3.5 w-3.5 text-emeraldAccent" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleListKeyDown}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-ink-dim" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a system, skill, section, or action..."
                className="w-full bg-transparent font-mono text-sm text-ink placeholder:text-ink-dim focus:outline-none"
                aria-label="Search commands and projects"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-elevated px-2 py-1 font-mono text-[11px] text-ink-muted hover:text-ink"
              >
                <span>ESC</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-xs text-ink-muted">
                  No matching commands or systems for "{query}"
                </div>
              ) : (
                grouped.map(([groupName, items]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-dim">
                      {groupName}
                    </div>
                    {items.map((item) => {
                      const idx = filtered.indexOf(item);
                      const isSelected = idx === selectedIndex;
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => {
                            item.run();
                            setOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isSelected ? 'bg-elevated text-ink' : 'text-ink-muted hover:bg-elevated/60 hover:text-ink'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <IconComp
                              className={`h-4 w-4 shrink-0 ${isSelected ? 'text-amberAccent' : 'text-ink-dim'}`}
                              aria-hidden="true"
                            />
                            <span className="truncate text-sm font-medium">{item.label}</span>
                          </span>
                          <span className="shrink-0 rounded-md border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                            {item.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-elevated/50 px-4 py-2 font-mono text-[11px] text-ink-dim">
              <span>↑↓ Navigate · ↵ Select · ESC Close</span>
              <span className="text-amberAccent">Systems Telemetry · Ctrl+K</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
