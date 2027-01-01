import { Book, LocalDocument, ReaderTheme, ShelfState, StudyNote } from '../types/library';

const STORAGE_KEY = 'hackers_drawer_shelf_v1';
const LEGACY_STORAGE_KEY = 'hackflix_shelf_v1';
const OFFLINE_PREFIX = 'hackers_drawer_offline_';

export const DEFAULT_SHELF_STATE: ShelfState = {
  savedBookIds: [],
  lists: [],
  progress: {},
  bookmarks: {},
  fontSize: 17,
  localDocs: [],
  readerTheme: 'obsidian',
  notes: [],
  offlineBookIds: [],
  activityDates: [],
  exploredBookIds: [],
};

const VALID_THEMES = new Set<ReaderTheme>(['obsidian', 'sepia', 'eink', 'contrast']);

export function loadShelfState(): ShelfState {
  if (typeof window === 'undefined') {
    return DEFAULT_SHELF_STATE;
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_SHELF_STATE;
    const parsed = JSON.parse(raw) as Partial<ShelfState>;
    const theme = parsed.readerTheme && VALID_THEMES.has(parsed.readerTheme)
      ? parsed.readerTheme
      : 'obsidian';
    return {
      savedBookIds: Array.isArray(parsed.savedBookIds) ? parsed.savedBookIds : [],
      lists: Array.isArray(parsed.lists) ? parsed.lists : [],
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
      fontSize: typeof parsed.fontSize === 'number' ? parsed.fontSize : 17,
      localDocs: Array.isArray(parsed.localDocs) ? (parsed.localDocs as LocalDocument[]) : [],
      readerTheme: theme,
      notes: Array.isArray(parsed.notes) ? (parsed.notes as StudyNote[]) : [],
      offlineBookIds: Array.isArray(parsed.offlineBookIds) ? parsed.offlineBookIds : [],
      activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
      exploredBookIds: Array.isArray(parsed.exploredBookIds) ? parsed.exploredBookIds : [],
    };
  } catch {
    return DEFAULT_SHELF_STATE;
  }
}

export function saveShelfState(state: ShelfState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded; ignore gracefully
  }
}

export function clearShelfState(): ShelfState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    try {
      const toDelete: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(OFFLINE_PREFIX)) toDelete.push(key);
      }
      toDelete.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // ignore
    }
  }
  return DEFAULT_SHELF_STATE;
}

export function cacheBookOffline(book: Book): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${OFFLINE_PREFIX}${book.id}`, JSON.stringify(book));
  } catch {
    // ignore storage limits
  }
}

export function removeOfflineBookCache(bookId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(`${OFFLINE_PREFIX}${bookId}`);
  } catch {
    // ignore
  }
}

export function loadOfflineCachedBooks(): Book[] {
  if (typeof window === 'undefined') return [];
  const results: Book[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(OFFLINE_PREFIX)) {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw) as Book;
          if (parsed?.id) results.push(parsed);
        }
      }
    }
  } catch {
    // ignore
  }
  return results;
}
