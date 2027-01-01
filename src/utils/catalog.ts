import {
  AppView,
  Book,
  BugBountyReport,
  CatalogFilter,
} from '../types/library';

export const DEFAULT_FILTER: CatalogFilter = {
  query: '',
  topic: '',
  year: null,
  difficulty: '',
  access: '',
  bugBountyOnly: false,
  freeFullTextOnly: false,
  includeAnnounced: true,
  sort: 'relevance',
};

export function formatBookYear(book: Pick<Book, 'year' | 'announced'>): string {
  return book.announced ? `${book.year} announced` : String(book.year);
}

export function encodeSharedList(name: string, bookIds: string[]): string {
  const payload = JSON.stringify({ n: name.trim() || 'Shared list', b: bookIds });
  const bytes = new TextEncoder().encode(payload);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSharedList(token: string): { listName: string; bookIds: string[] } | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const bin = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as { n?: unknown; b?: unknown };
    if (typeof parsed.n === 'string' && Array.isArray(parsed.b)) {
      return {
        listName: parsed.n,
        bookIds: parsed.b.filter((id): id is string => typeof id === 'string'),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function parseHashRoute(rawHash: string): AppView {
  const cleaned = rawHash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === 'home' || cleaned === 'main') {
    return { page: 'home' };
  }
  if (cleaned === 'reports') return { page: 'reports' };
  if (cleaned === 'paths') return { page: 'paths' };
  if (cleaned === 'new') return { page: 'new' };
  if (cleaned === 'search') return { page: 'search' };
  if (cleaned === 'shelf') return { page: 'shelf' };
  if (cleaned === 'privacy') return { page: 'privacy' };

  if (cleaned === 'browse') return { page: 'browse' };
  if (cleaned.startsWith('browse/')) {
    const preset = decodeURIComponent(cleaned.slice('browse/'.length));
    return { page: 'browse', preset };
  }

  if (cleaned.startsWith('read/')) {
    const parts = cleaned.slice('read/'.length).split('/');
    const bookId = decodeURIComponent(parts[0] || '');
    const ch = parts[1] ? Number.parseInt(parts[1], 10) : undefined;
    if (bookId) {
      return {
        page: 'read',
        bookId,
        chapterIndex: Number.isFinite(ch) && ch! >= 0 ? ch : 0,
      };
    }
  }

  if (cleaned.startsWith('shared/')) {
    const token = cleaned.slice('shared/'.length);
    const decoded = decodeSharedList(token);
    if (decoded) {
      return { page: 'shared', ...decoded };
    }
  }

  return { page: 'home' };
}

export function buildHashRoute(view: AppView): string {
  switch (view.page) {
    case 'home':
      return '#home';
    case 'browse':
      return view.preset ? `#browse/${encodeURIComponent(view.preset)}` : '#browse';
    case 'reports':
      return '#reports';
    case 'paths':
      return '#paths';
    case 'new':
      return '#new';
    case 'search':
      return '#search';
    case 'shelf':
      return '#shelf';
    case 'privacy':
      return '#privacy';
    case 'read':
      return view.chapterIndex
        ? `#read/${encodeURIComponent(view.bookId)}/${view.chapterIndex}`
        : `#read/${encodeURIComponent(view.bookId)}`;
    case 'shared':
      return `#shared/${encodeSharedList(view.listName, view.bookIds)}`;
  }
}

export function filterBooks(books: Book[], filter: CatalogFilter): Book[] {
  const q = filter.query.trim().toLowerCase();

  const matched = books.filter((book) => {
    if (!filter.includeAnnounced && book.announced) {
      return false;
    }
    if (filter.bugBountyOnly && !book.isBugBounty) {
      return false;
    }
    if (filter.freeFullTextOnly && book.access !== 'Read here' && book.access !== 'Free at source') {
      return false;
    }
    if (filter.topic && book.category.toLowerCase() !== filter.topic.toLowerCase()) {
      return false;
    }
    if (filter.year !== null && book.year !== filter.year) {
      return false;
    }
    if (filter.difficulty && book.difficulty !== filter.difficulty) {
      return false;
    }
    if (filter.access && book.access !== filter.access) {
      return false;
    }
    if (q) {
      const haystack = [
        book.title,
        ...book.authors,
        book.category,
        ...book.topics,
        book.description,
        String(book.year),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...matched];
  if (filter.sort === 'newest') {
    sorted.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  } else if (filter.sort === 'oldest') {
    sorted.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
  } else if (filter.sort === 'title') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (q) {
    // Relevance boost: title match first, then Read here
    sorted.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 1 : 0;
      const bTitle = b.title.toLowerCase().includes(q) ? 1 : 0;
      if (aTitle !== bTitle) return bTitle - aTitle;
      const aRead = a.access === 'Read here' ? 1 : 0;
      const bRead = b.access === 'Read here' ? 1 : 0;
      return bRead - aRead || b.year - a.year;
    });
  }

  return sorted;
}

export function filterReports(
  reports: BugBountyReport[],
  opts: { query: string; vulnType: string; platform: string }
): BugBountyReport[] {
  const q = opts.query.trim().toLowerCase();
  const targetTag = opts.vulnType.trim().toLowerCase();
  const targetPlatform = opts.platform.trim().toLowerCase();

  return reports.filter((r) => {
    if (targetTag) {
      const matchesPrimary = r.vulnType.toLowerCase() === targetTag;
      const matchesTags = Boolean(
        r.tags?.some((t) => t.toLowerCase() === targetTag)
      );
      if (!matchesPrimary && !matchesTags) {
        return false;
      }
    }
    if (targetPlatform && r.platform.toLowerCase() !== targetPlatform) {
      return false;
    }
    if (q) {
      const haystack = [
        r.title,
        r.researcher,
        r.platform,
        r.vulnType,
        ...(r.tags || []),
        r.target,
        r.summary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateBookHtmlDownload(book: Book): string {
  const chapters = book.chapters || [];
  const chaptersHtml = chapters
    .map(
      (ch) => `
      <section style="margin-bottom: 2.5rem; padding-bottom: 2rem; border-bottom: 1px solid #2a2a2e;">
        <p style="color:#d01024;font-weight:600;margin-bottom:0.25rem;">Chapter ${ch.number}</p>
        <h2 style="margin-top:0;">${escapeHtml(ch.title)}</h2>
        <p style="color:#bdbdc3;"><em>${escapeHtml(ch.summary)}</em></p>
        ${ch.diagram ? `<pre style="background:#18181b;padding:1rem;border-radius:8px;overflow:auto;">${escapeHtml(ch.diagram)}</pre>` : ''}
        ${ch.paragraphs.map((p) => `<p style="line-height:1.7;">${escapeHtml(p)}</p>`).join('\n')}
      </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(book.title)} — Ha¢ker's Dr@wer</title>
</head>
<body style="background:#0e0e10;color:#faf9f6;font-family:system-ui,sans-serif;max-width:760px;margin:3rem auto;padding:0 1.5rem;">
  <h1>${escapeHtml(book.title)}</h1>
  <p style="color:#bdbdc3;">By ${escapeHtml(book.authors.join(', '))} · ${escapeHtml(formatBookYear(book))}</p>
  <hr style="border:0;border-top:1px solid #2a2a2e;margin:2rem 0;" />
  ${chaptersHtml || `<p>${escapeHtml(book.description)}</p>`}
</body>
</html>`;
}
