import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccountSheet, avatarSrc } from './components/AccountSheet';
import { BookCarousel } from './components/BookCarousel';
import { BookCover } from './components/BookCover';
import { BookModal } from './components/BookModal';
import { BrowseView } from './components/BrowseView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LicenseGate, hasAcceptedLicense } from './components/LicenseGate';
import { MuseAssistant } from './components/MuseAssistant';
import { UpdateToast } from './components/PwaPrompts';
import { PathsView } from './components/PathsView';
import { PrivacyView } from './components/PrivacyView';
import { ReaderView } from './components/ReaderView';
import { ReportsView } from './components/ReportsView';
import { ShelfView } from './components/ShelfView';
import { SourcesModal } from './components/SourcesModal';
import { ALL_TOPICS, BOOKS } from './data/books';
import { BUG_BOUNTY_REPORTS } from './data/reports';
import {
  AppView,
  Book,
  BugBountyReport,
  CatalogFilter,
  LearningPath,
  LocalDocument,
  ReaderTheme,
  ReaderViewMode,
  ShelfState,
} from './types/library';
import {
  DEFAULT_FILTER,
  buildHashRoute,
  formatBookYear,
  parseHashRoute,
} from './utils/catalog';
import {
  loadFullBugBountyReports,
  loadFullCatalogBooks,
} from './utils/catalogLoader';
import {
  cacheBookOffline,
  clearShelfState,
  getStorageNamespace,
  loadOfflineCachedBooks,
  loadShelfState,
  removeOfflineBookCache,
  saveShelfState,
  setStorageNamespace,
} from './utils/storage';
import {
  AccountUser,
  ProfileState,
  clearSyncPending,
  getSupabaseClient,
  isSupabaseConfigured,
  loadProfile,
  markSyncPending,
  sanitizeProfile,
  saveProfile,
  userFromSession,
  cleanAuthReturnUrl,
} from './utils/account';
import {
  calculateReadingStreak,
  deleteStudyNote,
  recordActivityDay,
  upsertStudyNote,
} from './utils/studyData';

function presetToFilter(preset?: string): CatalogFilter {
  if (!preset) return DEFAULT_FILTER;
  if (preset === 'here') {
    return { ...DEFAULT_FILTER, access: 'Read here' };
  }
  if (preset === 'preview') {
    return { ...DEFAULT_FILTER, access: 'Preview' };
  }
  if (preset === 'bugbounty') {
    return { ...DEFAULT_FILTER, bugBountyOnly: true };
  }
  if (ALL_TOPICS.includes(preset)) {
    return { ...DEFAULT_FILTER, topic: preset };
  }
  return DEFAULT_FILTER;
}

const DISCOVERED_KEY = 'hackers_drawer_discovered_v1';
const LEGACY_DISCOVERED_KEY = 'hackflix_discovered_v1';
const HOME_RAIL_LIMIT = 20;

export default function App() {
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(() => {
    const merged = [...BOOKS];
    const seenIds = new Set(merged.map((b) => b.id));
    try {
      const raw =
        window.sessionStorage.getItem(DISCOVERED_KEY) ||
        window.sessionStorage.getItem(LEGACY_DISCOVERED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Book[];
        if (Array.isArray(parsed)) {
          parsed.forEach((b) => {
            if (b?.id && !seenIds.has(b.id)) {
              seenIds.add(b.id);
              merged.push(b);
            }
          });
        }
      }
      loadOfflineCachedBooks().forEach((b) => {
        if (b?.id && !seenIds.has(b.id)) {
          seenIds.add(b.id);
          merged.push(b);
        }
      });
    } catch {
      // ignore storage errors
    }
    return merged;
  });

  const [reports, setReports] = useState<BugBountyReport[]>(BUG_BOUNTY_REPORTS);
  const [activeDrawerCategory, setActiveDrawerCategory] =
    useState<string>('All Readables');

  const [view, setView] = useState<AppView>(() =>
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { page: 'home' }
  );
  const [browseFilter, setBrowseFilter] = useState<CatalogFilter>(() =>
    view.page === 'browse'
      ? presetToFilter(view.preset)
      : view.page === 'new'
      ? { ...DEFAULT_FILTER, sort: 'newest' }
      : DEFAULT_FILTER
  );
  const [shelf, setShelf] = useState<ShelfState>(() => loadShelfState());
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [readerFallbackBook, setReaderFallbackBook] = useState<Book | null>(null);
  const [readerMode, setReaderMode] = useState<ReaderViewMode | undefined>(undefined);
  const [licenseAccepted, setLicenseAccepted] = useState<boolean>(() =>
    hasAcceptedLicense()
  );
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountUser, setAccountUser] = useState<AccountUser | null>(null);
  const [profile, setProfile] = useState<ProfileState>(() => loadProfile('guest'));
  const [syncStatus, setSyncStatus] = useState(
    isSupabaseConfigured() ? 'Guest mode' : 'Guest mode · Google login setup pending'
  );
  const shelfRef = useRef(shelf);
  shelfRef.current = shelf;
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const userRef = useRef<AccountUser | null>(null);

  useEffect(() => {
    let active = true;
    loadFullCatalogBooks().then((loaded) => {
      if (!active) return;
      setCatalogBooks((prev) => {
        const cachedOffline = loadOfflineCachedBooks();
        const liveExtras = [
          ...prev.filter(
            (b) => b.id.startsWith('ol-live-') || b.id.startsWith('ia-live-')
          ),
          ...cachedOffline,
        ];
        if (liveExtras.length === 0) return loaded;
        const loadedIds = new Set(loaded.map((b) => b.id));
        const loadedIa = new Set(
          loaded.map((b) => b.internetArchiveId).filter(Boolean)
        );
        const uniqueExtras: Book[] = [];
        const seenExtraIds = new Set<string>();
        liveExtras.forEach((b) => {
          if (
            b?.id &&
            !loadedIds.has(b.id) &&
            !seenExtraIds.has(b.id) &&
            (!b.internetArchiveId || !loadedIa.has(b.internetArchiveId))
          ) {
            seenExtraIds.add(b.id);
            uniqueExtras.push(b);
          }
        });
        return uniqueExtras.length > 0 ? [...loaded, ...uniqueExtras] : loaded;
      });
    });
    loadFullBugBountyReports().then((loaded) => {
      if (active) setReports(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const booksById = useMemo(() => {
    const map = new Map<string, Book>();
    catalogBooks.forEach((b) => map.set(b.id, b));
    return map;
  }, [catalogBooks]);

  const streak = useMemo(
    () => calculateReadingStreak(shelf.activityDates),
    [shelf.activityDates]
  );

  useEffect(() => {
    saveShelfState(shelf);
  }, [shelf]);

  const pushSync = useCallback(async () => {
    const user = userRef.current;
    if (!user || !isSupabaseConfigured()) return;
    if (!navigator.onLine) {
      markSyncPending();
      setSyncStatus('Offline · changes are queued');
      return;
    }
    try {
      setSyncStatus('Syncing…');
      const client = await getSupabaseClient();
      const { error } = await client.from('drawer_state').upsert({
        user_id: user.id,
        shelf: shelfRef.current,
        profile: sanitizeProfile(profileRef.current),
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      clearSyncPending();
      setSyncStatus('Synced ✅');
    } catch {
      markSyncPending();
      setSyncStatus('Sync pending · will retry');
    }
  }, []);

  // Debounced cloud push when signed in
  useEffect(() => {
    if (!accountUser) return;
    const t = setTimeout(() => void pushSync(), 1500);
    return () => clearTimeout(t);
  }, [shelf, profile, accountUser, pushSync]);

  useEffect(() => {
    const onOnline = () => void pushSync();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [pushSync]);

  const applyUser = useCallback(async (user: AccountUser | null) => {
    userRef.current = user;
    setAccountUser(user);
    const ns = user ? `google:${user.id}` : 'guest';
    setStorageNamespace(ns);
    setShelf(loadShelfState());
    setProfile(loadProfile(ns));
    if (!user) {
      setSyncStatus(
        isSupabaseConfigured() ? 'Guest mode' : 'Guest mode · Google login setup pending'
      );
      return;
    }
    setSyncStatus('Syncing…');
    try {
      const client = await getSupabaseClient();
      const { data, error } = await client
        .from('drawer_state')
        .select('shelf,profile')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      const row = data as { shelf?: ShelfState; profile?: unknown } | null;
      if (row?.shelf) {
        // Cloud copy wins on sign-in; it is saved into this user's namespace.
        setShelf(row.shelf);
        saveShelfState(row.shelf);
      }
      if (row?.profile) {
        const p = sanitizeProfile(row.profile);
        setProfile(p);
        saveProfile(ns, p);
      }
      setSyncStatus('Synced ✅');
    } catch {
      setSyncStatus('Offline · local data is safe');
    }
  }, []);

  // Session restore (only when Supabase is configured; guest = zero network)
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let unsubscribe: (() => void) | undefined;
    getSupabaseClient()
      .then(async (client) => {
        const { data } = await client.auth.getSession();
        cleanAuthReturnUrl();
        await applyUser(userFromSession(data.session));
        const sub = client.auth.onAuthStateChange((_e, session) => {
          void applyUser(userFromSession(session));
        });
        unsubscribe = () => sub.data.subscription.unsubscribe();
      })
      .catch(() => setSyncStatus('Guest mode'));
    return () => unsubscribe?.();
  }, [applyUser]);

  const handleGoogleLogin = async (): Promise<string | null> => {
    if (!isSupabaseConfigured()) {
      return 'Google login setup is still pending. All features work in Guest mode, and your data stays safe on this device.';
    }
    try {
      const client = await getSupabaseClient();
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/?auth=google` },
      });
      return error ? 'Google login could not start. Please try again.' : null;
    } catch {
      return 'Google login could not start. Please try again.';
    }
  };

  const handleSignOut = async () => {
    try {
      if (isSupabaseConfigured()) {
        const client = await getSupabaseClient();
        await client.auth.signOut();
      }
    } catch {
      // local sign-out below still applies
    }
    await applyUser(null);
    setAccountOpen(false);
  };

  const handleProfileChange = (p: ProfileState) => {
    const clean = sanitizeProfile(p);
    setProfile(clean);
    saveProfile(getStorageNamespace(), clean);
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setView(next);
      if (next.page === 'browse') {
        setBrowseFilter(presetToFilter(next.preset));
      } else if (next.page === 'new') {
        setBrowseFilter({ ...DEFAULT_FILTER, sort: 'newest' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: AppView, customFilter?: CatalogFilter) => {
    setActiveBook(null);
    setView(next);
    if (customFilter) {
      setBrowseFilter(customFilter);
    } else if (next.page === 'browse') {
      setBrowseFilter(presetToFilter(next.preset));
    } else if (next.page === 'new') {
      setBrowseFilter({ ...DEFAULT_FILTER, sort: 'newest' });
    } else if (next.page === 'search') {
      setBrowseFilter({ ...DEFAULT_FILTER });
    }

    const hash = buildHashRoute(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSaveBook = (bookId: string) => {
    setShelf((prev) => {
      const exists = prev.savedBookIds.includes(bookId);
      return {
        ...prev,
        savedBookIds: exists
          ? prev.savedBookIds.filter((id) => id !== bookId)
          : [bookId, ...prev.savedBookIds],
        exploredBookIds: exists || prev.exploredBookIds.includes(bookId)
          ? prev.exploredBookIds
          : [...prev.exploredBookIds, bookId],
        activityDates: exists ? prev.activityDates : recordActivityDay(prev.activityDates),
      };
    });
  };

  const toggleOfflineBook = (book: Book) => {
    setShelf((prev) => {
      const exists = prev.offlineBookIds.includes(book.id);
      if (exists) {
        removeOfflineBookCache(book.id);
      } else {
        cacheBookOffline(book);
      }
      return {
        ...prev,
        offlineBookIds: exists
          ? prev.offlineBookIds.filter((id) => id !== book.id)
          : [book.id, ...prev.offlineBookIds],
        exploredBookIds: prev.exploredBookIds.includes(book.id)
          ? prev.exploredBookIds
          : [...prev.exploredBookIds, book.id],
        activityDates: exists ? prev.activityDates : recordActivityDay(prev.activityDates),
      };
    });
  };

  const upsertNote = (input: {
    id?: string;
    bookId: string;
    chapterIndex: number;
    chapterTitle: string;
    content: string;
    highlightText?: string;
  }) => {
    setShelf((prev) => ({
      ...prev,
      notes: upsertStudyNote(prev.notes, input),
      activityDates: recordActivityDay(prev.activityDates),
    }));
  };

  const deleteNote = (noteId: string) => {
    setShelf((prev) => ({
      ...prev,
      notes: deleteStudyNote(prev.notes, noteId),
    }));
  };

  const createList = (name: string, initialBookIds: string[] = []) => {
    setShelf((prev) => ({
      ...prev,
      lists: [
        {
          id: `list-${Date.now()}`,
          name,
          createdAt: Date.now(),
          bookIds: initialBookIds,
        },
        ...prev.lists,
      ],
    }));
  };

  const toggleBookInList = (listId: string, bookId: string) => {
    setShelf((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => {
        if (l.id !== listId) return l;
        const exists = l.bookIds.includes(bookId);
        return {
          ...l,
          bookIds: exists
            ? l.bookIds.filter((id) => id !== bookId)
            : [...l.bookIds, bookId],
        };
      }),
    }));
  };

  const deleteList = (listId: string) => {
    setShelf((prev) => ({
      ...prev,
      lists: prev.lists.filter((l) => l.id !== listId),
    }));
  };

  const saveLearningPath = (path: LearningPath) => {
    setShelf((prev) => {
      const existing = prev.lists.find((l) => l.name === path.title);
      if (existing) return prev;
      return {
        ...prev,
        lists: [
          {
            id: `path-${path.id}-${Date.now()}`,
            name: path.title,
            createdAt: Date.now(),
            bookIds: path.bookIds,
          },
          ...prev.lists,
        ],
      };
    });
  };

  const updateReadingProgress = (bookId: string, chapterIndex: number) => {
    setShelf((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [bookId]: {
          bookId,
          chapterIndex,
          updatedAt: Date.now(),
        },
      },
      exploredBookIds: prev.exploredBookIds.includes(bookId)
        ? prev.exploredBookIds
        : [...prev.exploredBookIds, bookId],
      activityDates: recordActivityDay(prev.activityDates),
    }));
  };

  const toggleChapterBookmark = (bookId: string, chapterIndex: number) => {
    setShelf((prev) => {
      const current = prev.bookmarks[bookId] || [];
      const exists = current.includes(chapterIndex);
      return {
        ...prev,
        bookmarks: {
          ...prev.bookmarks,
          [bookId]: exists
            ? current.filter((i) => i !== chapterIndex)
            : [...current, chapterIndex].sort((a, b) => a - b),
        },
      };
    });
  };

  const addLocalDoc = (doc: LocalDocument) => {
    setShelf((prev) => ({
      ...prev,
      localDocs: [
        doc,
        ...prev.localDocs.filter((d) => d.name !== doc.name),
      ].slice(0, 12),
    }));
  };

  const removeLocalDoc = (docId: string) => {
    setShelf((prev) => ({
      ...prev,
      localDocs: prev.localDocs.filter((d) => d.id !== docId),
    }));
  };

  const handleClearData = () => {
    setShelf(clearShelfState());
  };

  const mergeDiscoveredBooks = (incoming: Book[]) => {
    setCatalogBooks((prev) => {
      const existingIds = new Set(prev.map((b) => b.id));
      const existingArchive = new Set(
        prev.map((b) => b.internetArchiveId).filter(Boolean)
      );
      const uniqueNew = incoming.filter(
        (b) =>
          !existingIds.has(b.id) &&
          (!b.internetArchiveId || !existingArchive.has(b.internetArchiveId))
      );
      if (uniqueNew.length === 0) return prev;
      const next = [...prev, ...uniqueNew];
      try {
        const liveOnly = next
          .filter((b) => b.id.startsWith('ol-live-') || b.id.startsWith('ia-live-'))
          .slice(-240);
        window.sessionStorage.setItem(DISCOVERED_KEY, JSON.stringify(liveOnly));
      } catch {
        // ignore storage limits
      }
      return next;
    });
  };

  const openReader = (
    book: Book,
    chapterIndex?: number,
    mode?: ReaderViewMode
  ) => {
    const savedProgress = shelf.progress[book.id]?.chapterIndex ?? 0;
    const targetChapter = chapterIndex ?? savedProgress;
    setReaderFallbackBook(book);
    setReaderMode(mode);
    updateReadingProgress(book.id, targetChapter);
    navigate({ page: 'read', bookId: book.id, chapterIndex: targetChapter });
  };

  // Compressed Home Category Drawer Slices
  const readHereBooks = useMemo(
    () => catalogBooks.filter((b) => b.access === 'Read here'),
    [catalogBooks]
  );
  const previewBooks = useMemo(
    () => catalogBooks.filter((b) => b.access === 'Preview'),
    [catalogBooks]
  );
  const bugBountyBooks = useMemo(
    () => catalogBooks.filter((b) => b.isBugBounty),
    [catalogBooks]
  );
  const newReleases = useMemo(
    () =>
      [...catalogBooks]
        .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
        .slice(0, HOME_RAIL_LIMIT),
    [catalogBooks]
  );

  const categoryDirectory = useMemo(() => {
    const dirs: {
      key: string;
      label: string;
      preset: string;
      count: number;
      sample: string;
    }[] = [
      {
        key: 'Bug Bounty',
        label: 'Bug Bounty',
        preset: 'bugbounty',
        count: bugBountyBooks.length,
        sample: bugBountyBooks[0]?.title || 'Web Hacking & Recon',
      },
      ...ALL_TOPICS.map((topic) => {
        const list = catalogBooks.filter((b) => b.category === topic);
        return {
          key: topic,
          label: topic,
          preset: topic,
          count: list.length,
          sample: list[0]?.title || topic,
        };
      }),
    ];
    return dirs;
  }, [catalogBooks, bugBountyBooks]);

  const activeDrawerShelves = useMemo(() => {
    if (activeDrawerCategory === 'All Readables') {
      return {
        primaryTitle: "Read now in Ha¢ker's Dr@wer",
        primaryCount: readHereBooks.length,
        primaryBooks: readHereBooks.slice(0, HOME_RAIL_LIMIT),
        primaryHref: '#browse/here',
        primaryViewAll: () => navigate({ page: 'browse', preset: 'here' }),
        secondaryTitle: 'Read a preview & new releases',
        secondaryCount: previewBooks.length,
        secondaryBooks: previewBooks.length > 0
          ? previewBooks.slice(0, HOME_RAIL_LIMIT)
          : newReleases,
        secondaryHref: '#browse/preview',
        secondaryViewAll: () => navigate({ page: 'browse', preset: 'preview' }),
      };
    }

    if (activeDrawerCategory === 'Bug Bounty') {
      const sortedNew = [...bugBountyBooks].sort(
        (a, b) => b.year - a.year || a.title.localeCompare(b.title)
      );
      return {
        primaryTitle: 'Bug Bounty Books',
        primaryCount: bugBountyBooks.length,
        primaryBooks: bugBountyBooks.slice(0, HOME_RAIL_LIMIT),
        primaryHref: '#browse/bugbounty',
        primaryViewAll: () => navigate({ page: 'browse', preset: 'bugbounty' }),
        secondaryTitle: 'Latest Bug Bounty & Recon Guides',
        secondaryCount: sortedNew.length,
        secondaryBooks: sortedNew.slice(0, HOME_RAIL_LIMIT),
        secondaryHref: '#browse/bugbounty',
        secondaryViewAll: () => navigate({ page: 'browse', preset: 'bugbounty' }),
      };
    }

    const topicBooks = catalogBooks.filter(
      (b) => b.category === activeDrawerCategory
    );
    const readableFirst = [...topicBooks].sort((a, b) => {
      const rank = (acc: Book['access']) =>
        acc === 'Read here' ? 0 : acc === 'Free at source' ? 1 : acc === 'Preview' ? 2 : 3;
      return rank(a.access) - rank(b.access) || b.year - a.year;
    });
    const newestFirst = [...topicBooks].sort(
      (a, b) => b.year - a.year || a.title.localeCompare(b.title)
    );
    const primarySlice = readableFirst.slice(0, HOME_RAIL_LIMIT);
    const primaryIdSet = new Set(primarySlice.map((b) => b.id));
    const secondaryCandidates = newestFirst.filter((b) => !primaryIdSet.has(b.id));
    const secondarySlice =
      secondaryCandidates.length >= 6
        ? secondaryCandidates.slice(0, HOME_RAIL_LIMIT)
        : newestFirst.slice(0, HOME_RAIL_LIMIT);

    return {
      primaryTitle: `${activeDrawerCategory} · Top Editions`,
      primaryCount: topicBooks.length,
      primaryBooks: primarySlice,
      primaryHref: `#browse/${encodeURIComponent(activeDrawerCategory)}`,
      primaryViewAll: () =>
        navigate({ page: 'browse', preset: activeDrawerCategory }),
      secondaryTitle: `${activeDrawerCategory} · Newest & Archive`,
      secondaryCount: topicBooks.length,
      secondaryBooks: secondarySlice,
      secondaryHref: `#browse/${encodeURIComponent(activeDrawerCategory)}`,
      secondaryViewAll: () =>
        navigate({ page: 'browse', preset: activeDrawerCategory }),
    };
  }, [
    activeDrawerCategory,
    catalogBooks,
    readHereBooks,
    previewBooks,
    bugBountyBooks,
    newReleases,
  ]);

  const isReaderView = view.page === 'read';
  const readerBook =
    view.page === 'read'
      ? booksById.get(view.bookId) ||
        (readerFallbackBook?.id === view.bookId ? readerFallbackBook : null)
      : null;

  if (!licenseAccepted) {
    return <LicenseGate onAccept={() => setLicenseAccepted(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0e0e10] text-[#faf9f6]">
      {!isReaderView && (
        <Header
          view={view}
          shelfCount={shelf.savedBookIds.length}
          streakCount={streak.currentStreak}
          onNavigate={(v) => navigate(v)}
          accountAvatarUrl={avatarSrc(accountUser, profile)}
          accountName={accountUser ? accountUser.name : 'Guest'}
          onOpenAccount={() => setAccountOpen(true)}
        />
      )}

      <main id="main" className="flex-1 w-full px-5 sm:px-[4.45vw]">
        {view.page === 'home' && (
          <>
            <Hero
              totalBooks={catalogBooks.length}
              onNavigate={(v) => navigate(v)}
            />

            {/* Compressed Smart Category Drawer */}
            <section
              aria-label="Category drawer"
              className="mt-2 pt-6 border-t border-white/10"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#8e8e98]">
                    Select a drawer category
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'browse' })}
                  className="text-xs font-semibold text-[#ff7886] hover:underline self-start sm:self-auto whitespace-nowrap"
                >
                  Search all {catalogBooks.length.toLocaleString()} books ›
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Library category drawers"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDrawerCategory === 'All Readables'}
                  onClick={() => setActiveDrawerCategory('All Readables')}
                  className={`px-3.5 py-2 rounded-[4px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                    activeDrawerCategory === 'All Readables'
                      ? 'bg-[#d01024] text-white'
                      : 'bg-[#18181b] text-[#bdbdc3] hover:text-white hover:bg-[#232325]'
                  }`}
                >
                  All Readables ({catalogBooks.length.toLocaleString()})
                </button>

                {categoryDirectory.map((cat) => {
                  const active = activeDrawerCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveDrawerCategory(cat.key)}
                      className={`px-3.5 py-2 rounded-[4px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                        active
                          ? 'bg-[#d01024] text-white'
                          : 'bg-[#18181b] text-[#bdbdc3] hover:text-white hover:bg-[#232325]'
                      }`}
                    >
                      {cat.label} ({cat.count.toLocaleString()})
                    </button>
                  );
                })}
              </div>

              {/* Active Category Drawer Shelves (2 focused carousels, full BookCover integrity) */}
              <div key={activeDrawerCategory} className="hd-drawer-reveal">
                <BookCarousel
                  title={activeDrawerShelves.primaryTitle}
                  count={activeDrawerShelves.primaryCount}
                  books={activeDrawerShelves.primaryBooks}
                  viewAllHref={activeDrawerShelves.primaryHref}
                  onViewAll={activeDrawerShelves.primaryViewAll}
                  onSelectBook={setActiveBook}
                />

                <BookCarousel
                  title={activeDrawerShelves.secondaryTitle}
                  count={activeDrawerShelves.secondaryCount}
                  books={activeDrawerShelves.secondaryBooks}
                  viewAllHref={activeDrawerShelves.secondaryHref}
                  onViewAll={activeDrawerShelves.secondaryViewAll}
                  onSelectBook={setActiveBook}
                />
              </div>

              {/* Compact Category Vault Directory Grid */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#faf9f6]">
                    Domain Drawers
                  </h2>
                  <span className="text-xs text-[#8e8e98] tabular-nums">
                    {categoryDirectory.length} specialized tracks
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {categoryDirectory.map((cat) => {
                    const isActive = activeDrawerCategory === cat.key;
                    return (
                      <div
                        key={cat.key}
                        className={`p-4 rounded-lg border transition-colors flex flex-col justify-between gap-3 ${
                          isActive
                            ? 'bg-[#1e161a] border-[#d01024]/70'
                            : 'bg-[#141417] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveDrawerCategory(cat.key);
                            window.scrollTo({ top: 380, behavior: 'smooth' });
                          }}
                          className="text-left focus-visible:outline-2 focus-visible:outline-[#ff6573]"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-bold text-[#faf9f6]">
                              {cat.label}
                            </span>
                            <span className="text-xs font-semibold text-[#ff7886] tabular-nums">
                              {cat.count.toLocaleString()} books
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#8e8e98] truncate">
                            {cat.sample}
                          </p>
                        </button>
                        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDrawerCategory(cat.key);
                              window.scrollTo({ top: 380, behavior: 'smooth' });
                            }}
                            className="font-semibold text-[#bdbdc3] hover:text-white"
                          >
                            {isActive ? 'Viewing drawer' : 'Preview drawer'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate({ page: 'browse', preset: cat.preset })
                            }
                            className="font-semibold text-[#ff7886] hover:underline"
                          >
                            Browse all ›
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {(view.page === 'browse' ||
          view.page === 'new' ||
          view.page === 'search') && (
          <BrowseView
            title={
              view.page === 'new'
                ? 'New releases'
                : view.page === 'search'
                ? 'Search catalog'
                : 'Browse books'
            }
            books={catalogBooks}
            filter={browseFilter}
            focusSearch={view.page === 'search'}
            onChangeFilter={setBrowseFilter}
            onSelectBook={setActiveBook}
            onMergeDiscoveredBooks={mergeDiscoveredBooks}
          />
        )}

        {view.page === 'reports' && (
          <ReportsView
            reports={reports}
            books={catalogBooks}
            onBrowseBugBountyBooks={() =>
              navigate({ page: 'browse', preset: 'bugbounty' })
            }
            onSelectBook={setActiveBook}
          />
        )}

        {view.page === 'paths' && (
          <PathsView
            booksById={booksById}
            savedListNames={shelf.lists.map((l) => l.name)}
            onSavePath={saveLearningPath}
            onSelectBook={setActiveBook}
          />
        )}

        {view.page === 'shelf' && (
          <ShelfView
            shelf={shelf}
            booksById={booksById}
            onSelectBook={setActiveBook}
            onResumeBook={(bookId, ch) => {
              const b = booksById.get(bookId);
              if (b) openReader(b, ch);
            }}
            onRemoveSavedBook={toggleSaveBook}
            onToggleOffline={toggleOfflineBook}
            onDeleteNote={deleteNote}
            onCreateList={(name) => createList(name)}
            onDeleteList={deleteList}
            onRemoveFromList={toggleBookInList}
            onAddLocalDoc={addLocalDoc}
            onRemoveLocalDoc={removeLocalDoc}
            onBrowseBooks={() => navigate({ page: 'browse' })}
          />
        )}

        {view.page === 'shared' && (
          <section className="py-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#ff7886] font-semibold">
                  Shared reading list
                </div>
                <h1 className="text-3xl font-extrabold text-[#faf9f6] mt-1">
                  {view.listName}
                </h1>
                <p className="text-sm text-[#bdbdc3] mt-1 tabular-nums">
                  {view.bookIds.length} books
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  createList(view.listName, view.bookIds);
                  navigate({ page: 'shelf' });
                }}
                className="px-4 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold whitespace-nowrap shrink-0"
              >
                Save list to My Drawer
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {view.bookIds
                .map((id) => booksById.get(id))
                .filter((b): b is Book => Boolean(b))
                .map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => setActiveBook(book)}
                    className="group text-left"
                  >
                    <BookCover book={book} />
                    <div className="mt-2.5 text-sm font-semibold text-[#faf9f6] line-clamp-2">
                      {book.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#bdbdc3] tabular-nums">
                      {formatBookYear(book)} · {book.access}
                    </div>
                  </button>
                ))}
            </div>
          </section>
        )}

        {view.page === 'read' && readerBook && (
          <ReaderView
            book={readerBook}
            chapterIndex={view.chapterIndex ?? 0}
            initialMode={readerMode}
            fontSize={shelf.fontSize}
            readerTheme={shelf.readerTheme}
            isOffline={shelf.offlineBookIds.includes(readerBook.id)}
            notes={shelf.notes}
            bookmarkedChapters={shelf.bookmarks[readerBook.id] || []}
            onChangeChapter={(idx) => {
              updateReadingProgress(readerBook.id, idx);
              const nextHash = buildHashRoute({
                page: 'read',
                bookId: readerBook.id,
                chapterIndex: idx,
              });
              if (window.location.hash !== nextHash) {
                window.history.replaceState(null, '', nextHash);
              }
            }}
            onChangeFontSize={(size) =>
              setShelf((prev) => ({ ...prev, fontSize: size }))
            }
            onChangeReaderTheme={(theme: ReaderTheme) =>
              setShelf((prev) => ({ ...prev, readerTheme: theme }))
            }
            onToggleOffline={toggleOfflineBook}
            onUpsertNote={upsertNote}
            onDeleteNote={deleteNote}
            onToggleBookmark={toggleChapterBookmark}
            onBackToLibrary={() => navigate({ page: 'home' })}
          />
        )}

        {view.page === 'read' && !readerBook && (
          <section className="py-16 text-center">
            <h1 className="text-2xl font-bold text-[#faf9f6]">
              Book not found
            </h1>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="mt-4 px-4 py-2 rounded bg-[#faf9f6] text-[#111113] text-sm font-bold"
            >
              Return to library
            </button>
          </section>
        )}

        {view.page === 'privacy' && (
          <PrivacyView onClearData={handleClearData} />
        )}
      </main>

      {!isReaderView && (
        <Footer
          totalBooks={catalogBooks.length}
          onOpenSources={() => setSourcesOpen(true)}
          onOpenPrivacy={() => navigate({ page: 'privacy' })}
        />
      )}

      <BookModal
        book={activeBook}
        isSaved={activeBook ? shelf.savedBookIds.includes(activeBook.id) : false}
        isOffline={activeBook ? shelf.offlineBookIds.includes(activeBook.id) : false}
        lists={shelf.lists}
        onClose={() => setActiveBook(null)}
        onReadBook={(book, mode) => openReader(book, undefined, mode)}
        onToggleSave={toggleSaveBook}
        onToggleOffline={toggleOfflineBook}
        onAddToList={toggleBookInList}
        onCreateListAndAdd={(name, bookId) => createList(name, [bookId])}
        onOpenShelf={() => navigate({ page: 'shelf' })}
      />

      <AccountSheet
        open={accountOpen}
        user={accountUser}
        profile={profile}
        syncStatus={syncStatus}
        onClose={() => setAccountOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onSignOut={() => void handleSignOut()}
        onProfileChange={handleProfileChange}
        onOpenPrivacy={() => navigate({ page: 'privacy' })}
      />

      <SourcesModal
        open={sourcesOpen}
        onClose={() => setSourcesOpen(false)}
        onClearData={handleClearData}
      />

      {!isReaderView && (
        <MuseAssistant
          books={catalogBooks}
          shelf={shelf}
          currentStreak={streak.currentStreak}
          onSelectBook={setActiveBook}
          onOpenShelf={() => navigate({ page: 'shelf' })}
        />
      )}
      <UpdateToast />
    </div>
  );
}
