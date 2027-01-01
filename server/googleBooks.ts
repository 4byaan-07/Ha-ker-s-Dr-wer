export interface SanitizedGoogleVolume {
  volumeId: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  pageCount?: number;
  categories: string[];
  isbn10?: string;
  isbn13?: string;
  previewLink?: string;
  infoLink?: string;
  embeddable: boolean;
  viewability: 'NO_PAGES' | 'PARTIAL' | 'ALL_PAGES' | 'UNKNOWN';
  publicDomain: boolean;
  thumbnail?: string;
}

export interface GoogleBooksLookupResult {
  ok: boolean;
  source: 'google-books' | 'cache' | 'fallback';
  rateLimited?: boolean;
  volume: SanitizedGoogleVolume | null;
}

export interface GoogleBooksSearchResult {
  ok: boolean;
  source: 'google-books' | 'cache' | 'fallback';
  rateLimited?: boolean;
  totalItems: number;
  items: SanitizedGoogleVolume[];
}

export function redactSecrets(input: string, secret?: string): string {
  let output = input.replace(/([?&]key=)[^&\s"']+/gi, '$1[REDACTED]');
  if (secret && secret.trim().length > 0) {
    output = output.split(secret.trim()).join('[REDACTED]');
  }
  return output;
}

function toHttpsCleanUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:') {
      parsed.protocol = 'https:';
    }
    if (parsed.protocol !== 'https:') return undefined;
    parsed.searchParams.delete('key');
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function sanitizeVolumeItem(raw: unknown): SanitizedGoogleVolume | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const id = typeof item.id === 'string' ? item.id.trim() : '';
  const info =
    item.volumeInfo && typeof item.volumeInfo === 'object'
      ? (item.volumeInfo as Record<string, unknown>)
      : null;
  if (!id || !info) return null;

  const title = typeof info.title === 'string' ? info.title.trim() : '';
  if (!title) return null;

  const identifiers = Array.isArray(info.industryIdentifiers)
    ? (info.industryIdentifiers as Array<Record<string, unknown>>)
    : [];
  const isbn13Obj = identifiers.find((x) => x?.type === 'ISBN_13');
  const isbn10Obj = identifiers.find((x) => x?.type === 'ISBN_10');

  const access =
    item.accessInfo && typeof item.accessInfo === 'object'
      ? (item.accessInfo as Record<string, unknown>)
      : {};

  const imageLinks =
    info.imageLinks && typeof info.imageLinks === 'object'
      ? (info.imageLinks as Record<string, unknown>)
      : {};

  const rawViewability =
    typeof access.viewability === 'string' ? access.viewability : 'UNKNOWN';
  const viewability =
    rawViewability === 'NO_PAGES' ||
    rawViewability === 'PARTIAL' ||
    rawViewability === 'ALL_PAGES'
      ? rawViewability
      : 'UNKNOWN';

  return {
    volumeId: id,
    title,
    subtitle: typeof info.subtitle === 'string' ? info.subtitle.trim() : undefined,
    authors: Array.isArray(info.authors)
      ? info.authors.filter((a): a is string => typeof a === 'string')
      : [],
    publisher:
      typeof info.publisher === 'string' ? info.publisher.trim() : undefined,
    publishedDate:
      typeof info.publishedDate === 'string'
        ? info.publishedDate.trim()
        : undefined,
    description:
      typeof info.description === 'string'
        ? info.description.trim()
        : undefined,
    pageCount:
      typeof info.pageCount === 'number' && info.pageCount > 0
        ? info.pageCount
        : undefined,
    categories: Array.isArray(info.categories)
      ? info.categories.filter((c): c is string => typeof c === 'string')
      : [],
    isbn10:
      typeof isbn10Obj?.identifier === 'string'
        ? isbn10Obj.identifier
        : undefined,
    isbn13:
      typeof isbn13Obj?.identifier === 'string'
        ? isbn13Obj.identifier
        : undefined,
    previewLink: toHttpsCleanUrl(info.previewLink),
    infoLink: toHttpsCleanUrl(info.infoLink),
    embeddable: Boolean(access.embeddable),
    viewability,
    publicDomain: Boolean(access.publicDomain),
    thumbnail: toHttpsCleanUrl(
      imageLinks.thumbnail || imageLinks.smallThumbnail
    ),
  };
}

export function buildGoogleBooksSearchQuery(params: {
  title?: string;
  author?: string;
  isbn?: string;
  q?: string;
}): string {
  const isbn = (params.isbn || '').replace(/[^0-9Xx]/g, '').trim();
  if (isbn.length === 10 || isbn.length === 13) {
    return `isbn:${isbn}`;
  }

  const title = (params.title || '').trim();
  const author = (params.author || '').trim();
  if (title) {
    const cleanTitle = title.replace(/["]/g, '').slice(0, 120);
    const cleanAuthor = author.replace(/["]/g, '').slice(0, 60);
    if (cleanAuthor && cleanAuthor.toLowerCase() !== 'hackflix guides') {
      return `intitle:"${cleanTitle}" inauthor:"${cleanAuthor}"`;
    }
    return `intitle:"${cleanTitle}"`;
  }

  return (params.q || '').trim().slice(0, 120);
}

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHE_SIZE = 250;

export class GoogleBooksService {
  private readonly apiKey?: string;
  private readonly cache = new Map<string, CacheEntry<unknown>>();

  constructor(apiKey?: string) {
    const trimmed = apiKey?.trim();
    this.apiKey = trimmed && trimmed !== 'MY_GOOGLE_BOOKS_API_KEY' ? trimmed : undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  private setCached<T>(key: string, value: T): void {
    if (this.cache.size >= MAX_CACHE_SIZE) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    this.cache.set(key, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      value,
    });
  }

  private async fetchJson(url: URL): Promise<{ status: number; data: Record<string, unknown> | null }> {
    if (this.apiKey) {
      url.searchParams.set('key', this.apiKey);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(url.toString(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        return { status: res.status, data: null };
      }
      const data = (await res.json()) as Record<string, unknown>;
      return { status: res.status, data };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[GoogleBooksProxy]', redactSecrets(msg, this.apiKey));
      return { status: 503, data: null };
    } finally {
      clearTimeout(timer);
    }
  }

  async lookupBook(params: {
    volumeId?: string;
    title?: string;
    author?: string;
    isbn?: string;
  }): Promise<GoogleBooksLookupResult> {
    const volumeId = (params.volumeId || '').trim();
    if (/^[a-zA-Z0-9_-]{4,40}$/.test(volumeId)) {
      const vol = await this.getVolumeById(volumeId);
      if (vol.volume) return vol;
    }

    const query = buildGoogleBooksSearchQuery({
      title: params.title,
      author: params.author,
      isbn: params.isbn,
    });

    if (!query) {
      return { ok: true, source: 'fallback', volume: null };
    }

    const cacheKey = `lookup:${query.toLowerCase()}`;
    const cached = this.getCached<SanitizedGoogleVolume | null>(cacheKey);
    if (cached !== null) {
      return { ok: true, source: 'cache', volume: cached };
    }

    const url = new URL('https://www.googleapis.com/books/v1/volumes');
    url.searchParams.set('q', query);
    url.searchParams.set('maxResults', '5');
    url.searchParams.set('printType', 'books');

    const { status, data } = await this.fetchJson(url);
    if (!data) {
      return {
        ok: true,
        source: 'fallback',
        rateLimited: status === 429,
        volume: null,
      };
    }

    const rawItems = Array.isArray(data.items) ? data.items : [];
    const sanitized = rawItems
      .map((item) => sanitizeVolumeItem(item))
      .filter((v): v is SanitizedGoogleVolume => v !== null);

    // Prefer embeddable match or exact title match
    const targetTitle = (params.title || '').trim().toLowerCase();
    const best =
      sanitized.find(
        (v) => v.title.toLowerCase() === targetTitle && v.embeddable
      ) ||
      sanitized.find((v) => v.title.toLowerCase() === targetTitle) ||
      sanitized[0] ||
      null;

    if (best) {
      this.setCached(cacheKey, best);
    }

    return { ok: true, source: 'google-books', volume: best };
  }

  async getVolumeById(volumeId: string): Promise<GoogleBooksLookupResult> {
    if (!/^[a-zA-Z0-9_-]{4,40}$/.test(volumeId)) {
      return { ok: false, source: 'fallback', volume: null };
    }

    const cacheKey = `vol:${volumeId}`;
    const cached = this.getCached<SanitizedGoogleVolume | null>(cacheKey);
    if (cached) {
      return { ok: true, source: 'cache', volume: cached };
    }

    const url = new URL(
      `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(volumeId)}`
    );
    const { status, data } = await this.fetchJson(url);
    if (!data) {
      return {
        ok: true,
        source: 'fallback',
        rateLimited: status === 429,
        volume: null,
      };
    }

    const sanitized = sanitizeVolumeItem(data);
    if (sanitized) {
      this.setCached(cacheKey, sanitized);
    }
    return { ok: true, source: 'google-books', volume: sanitized };
  }

  async searchBooks(q: string, maxResults = 12): Promise<GoogleBooksSearchResult> {
    const cleanQ = q.trim().slice(0, 120);
    if (!cleanQ) {
      return { ok: true, source: 'fallback', totalItems: 0, items: [] };
    }

    const limit = Math.max(1, Math.min(20, Math.floor(maxResults)));
    const cacheKey = `search:${limit}:${cleanQ.toLowerCase()}`;
    const cached = this.getCached<GoogleBooksSearchResult>(cacheKey);
    if (cached) {
      return { ...cached, source: 'cache' };
    }

    const url = new URL('https://www.googleapis.com/books/v1/volumes');
    url.searchParams.set('q', cleanQ);
    url.searchParams.set('maxResults', String(limit));
    url.searchParams.set('printType', 'books');

    const { status, data } = await this.fetchJson(url);
    if (!data) {
      return {
        ok: true,
        source: 'fallback',
        rateLimited: status === 429,
        totalItems: 0,
        items: [],
      };
    }

    const rawItems = Array.isArray(data.items) ? data.items : [];
    const items = rawItems
      .map((item) => sanitizeVolumeItem(item))
      .filter((v): v is SanitizedGoogleVolume => v !== null);
    const totalItems =
      typeof data.totalItems === 'number' ? data.totalItems : items.length;

    const result: GoogleBooksSearchResult = {
      ok: true,
      source: 'google-books',
      totalItems,
      items,
    };
    this.setCached(cacheKey, result);
    return result;
  }
}
