import { Book, GoogleBookMetadata } from '../types/library';

interface LookupResponse {
  ok: boolean;
  source: 'google-books' | 'cache' | 'fallback';
  rateLimited?: boolean;
  volume: GoogleBookMetadata | null;
}

interface SearchResponse {
  ok: boolean;
  source: 'google-books' | 'cache' | 'fallback';
  rateLimited?: boolean;
  totalItems: number;
  items: GoogleBookMetadata[];
}

const clientLookupCache = new Map<string, LookupResponse>();

export async function fetchGoogleBookMetadata(
  book: Pick<Book, 'id' | 'title' | 'authors' | 'isbn' | 'googleBooksId'>,
  signal?: AbortSignal
): Promise<LookupResponse> {
  const cached = clientLookupCache.get(book.id);
  if (cached) return cached;

  const params = new URLSearchParams();
  if (book.googleBooksId) params.set('volumeId', book.googleBooksId);
  if (book.isbn) params.set('isbn', book.isbn);
  params.set('title', book.title);
  if (book.authors[0]) params.set('author', book.authors[0]);

  try {
    const res = await fetch(`/api/books/lookup?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { ok: false, source: 'fallback', volume: null };
    }
    const data = (await res.json()) as LookupResponse;
    if (data.volume) {
      clientLookupCache.set(book.id, data);
    }
    return data;
  } catch {
    return { ok: false, source: 'fallback', volume: null };
  }
}

export async function searchGoogleBooksCatalog(
  query: string,
  signal?: AbortSignal
): Promise<SearchResponse> {
  const clean = query.trim();
  if (!clean) {
    return { ok: true, source: 'fallback', totalItems: 0, items: [] };
  }
  try {
    const params = new URLSearchParams({ q: clean, maxResults: '8' });
    const res = await fetch(`/api/books/search?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { ok: false, source: 'fallback', totalItems: 0, items: [] };
    }
    return (await res.json()) as SearchResponse;
  } catch {
    return { ok: false, source: 'fallback', totalItems: 0, items: [] };
  }
}

export function buildGoogleBooksEmbedUrl(volumeId: string): string {
  const cleanId = volumeId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `https://books.google.com/books?id=${encodeURIComponent(cleanId)}&printsec=frontcover&output=embed`;
}

export interface DiscoverBooksResponse {
  ok: boolean;
  page: number;
  hasMore: boolean;
  totalEstimated: number;
  books: Book[];
}

export async function discoverUnlimitedBooks(
  query: string,
  page = 1,
  limit = 24,
  signal?: AbortSignal
): Promise<DiscoverBooksResponse> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (query.trim()) {
      params.set('q', query.trim());
    }
    const res = await fetch(`/api/books/discover?${params.toString()}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { ok: false, page, hasMore: false, totalEstimated: 0, books: [] };
    }
    return (await res.json()) as DiscoverBooksResponse;
  } catch {
    return { ok: false, page, hasMore: false, totalEstimated: 0, books: [] };
  }
}
