const TECH_DISPLAY_MAP = {
  postgressql: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  node: 'Node.js',
  'node.js': 'Node.js',
  express: 'Express.js',
  'express.js': 'Express.js',
  react: 'React.js',
  'react.js': 'React.js',
  'react native': 'React Native',
  'electron.js': 'Electron.js',
  'rest api': 'REST API',
  google_maps_api: 'Google Maps API',
  gemini_api: 'Gemini API',
  'tailwind css': 'Tailwind CSS',
  'material ui': 'Material UI',
  'supabase (postgresql)': 'Supabase (PostgreSQL)',
  'llm apis': 'LLM APIs',
  'aws ec2': 'AWS EC2',
  'google calendar api': 'Google Calendar API',
};

export function normalizeTechTag(tag) {
  if (!tag) return '';
  const key = String(tag).trim().toLowerCase();
  return TECH_DISPLAY_MAP[key] || String(tag).trim();
}

export function stripHtmlToText(html = '') {
  return String(html)
    .replace(/<[^>]*>/g, '')
    .replace(/&#x26;|&amp;/gi, '&')
    .replace(/&#x27;|&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

export function inferProjectDomain(title = '', tech = [], description = '') {
  const haystack = `${title} ${tech.join(' ')} ${description}`.toLowerCase();
  if (
    /\bgemini\b/.test(haystack) ||
    /\bllms?\b/.test(haystack) ||
    haystack.includes('ai-powered') ||
    haystack.includes('ai-driven')
  ) {
    return 'AI & LLM';
  }
  if (/\belectron\b/.test(haystack) || /\bpos\b/.test(haystack)) {
    return 'Desktop / Offline-First';
  }
  if (haystack.includes('react native') || /\bmobile\b/.test(haystack)) {
    return 'Mobile App';
  }
  if (/\bpython\b/.test(haystack) || /\bautomation\b/.test(haystack)) {
    return 'Python Automation';
  }
  if (
    /\bsap\b/.test(haystack) ||
    /\bstripe\b/.test(haystack) ||
    /\berpnext\b/.test(haystack) ||
    /\bevaluation\b/.test(haystack)
  ) {
    return 'Enterprise Integration';
  }
  if (haystack.includes('suitecrm') || haystack.includes('sugarcrm')) {
    return 'Enterprise CRM';
  }
  if (
    haystack.includes('shopify') ||
    haystack.includes('e-commerce') ||
    haystack.includes('grocery') ||
    /\bretail\b/.test(haystack)
  ) {
    return 'E-Commerce';
  }
  if (/\blegal\b/.test(haystack)) {
    return 'Legal Tech';
  }
  return 'Full-Stack Web';
}

export function extractYear(dateValue) {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() > 2000) {
    return String(parsed.getFullYear());
  }
  const match = String(dateValue).match(/\d{4}/);
  return match ? match[0] : '';
}

const ACRONYMS = new Set(['pos', 'crm', 'erp', 'ai', 'llm', 'api', 'rbac', 'ui', 'ux', 'sap', 'kpi']);

const IMAGE_LABEL_OVERRIDES = {
  'reports(profit)': 'Profit Reports',
  client_content_library: 'Content Library',
  pos_1: 'POS Terminal 1',
  pos_2: 'POS Terminal 2',
};

export function formatImageLabel(filename = '') {
  const stem = String(filename)
    .replace(/^.*\//, '')
    .replace(/\.[^.]+$/, '')
    .trim();

  if (IMAGE_LABEL_OVERRIDES[stem.toLowerCase()]) {
    return IMAGE_LABEL_OVERRIDES[stem.toLowerCase()];
  }

  const base = stem.replace(/[()_-]+/g, ' ').trim();

  if (!base) return 'Preview';

  return base
    .split(/\s+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export function mapArchiveProject(file) {
  const fm = file.frontmatter || {};
  const tech = (fm.tech || []).map(normalizeTechTag);
  const description = stripHtmlToText(file.compiledContent());
  const parsedTime = fm.date ? new Date(fm.date).getTime() : 0;

  return {
    title: fm.title,
    order: fm.order ?? 99,
    year: extractYear(fm.date),
    sortDate: Number.isNaN(parsedTime) ? 0 : parsedTime,
    company: fm.company || '',
    external: fm.external || '',
    github: fm.github || '',
    android: fm.android || '',
    tech,
    description,
    domain: inferProjectDomain(fm.title, tech, description),
    isFeatured: false,
  };
}
