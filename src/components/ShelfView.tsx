import { useMemo, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileText,
  Flame,
  FolderPlus,
  HardDriveDownload,
  NotebookPen,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CREATOR_PROFILE } from '../data/creator';
import { Book, LocalDocument, ShelfState } from '../types/library';
import { encodeSharedList, formatBookYear } from '../utils/catalog';
import {
  calculateReadingStreak,
  evaluateSkillBadges,
  exportStudyMarkdown,
} from '../utils/studyData';
import { BookCover } from './BookCover';
import { PdfBookViewer } from './PdfBookViewer';

interface ShelfViewProps {
  shelf: ShelfState;
  booksById: Map<string, Book>;
  onSelectBook: (book: Book) => void;
  onResumeBook: (bookId: string, chapterIndex: number) => void;
  onRemoveSavedBook: (bookId: string) => void;
  onToggleOffline: (book: Book) => void;
  onDeleteNote: (noteId: string) => void;
  onCreateList: (name: string) => void;
  onDeleteList: (listId: string) => void;
  onRemoveFromList: (listId: string, bookId: string) => void;
  onAddLocalDoc: (doc: LocalDocument) => void;
  onRemoveLocalDoc: (docId: string) => void;
  onBrowseBooks: () => void;
}

type DrawerTab = 'overview' | 'saved' | 'notes' | 'lists' | 'docs';

export function ShelfView({
  shelf,
  booksById,
  onSelectBook,
  onResumeBook,
  onRemoveSavedBook,
  onToggleOffline,
  onDeleteNote,
  onCreateList,
  onDeleteList,
  onRemoveFromList,
  onAddLocalDoc,
  onRemoveLocalDoc,
  onBrowseBooks,
}: ShelfViewProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('overview');
  const [creatingList, setCreatingList] = useState(false);
  const [listName, setListName] = useState('');
  const [copiedListId, setCopiedListId] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<LocalDocument | null>(null);
  const [localPdfBytes, setLocalPdfBytes] = useState<Uint8Array | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const savedBooks = useMemo(
    () =>
      shelf.savedBookIds
        .map((id) => booksById.get(id))
        .filter((b): b is Book => Boolean(b)),
    [shelf.savedBookIds, booksById]
  );

  const offlineBooks = useMemo(
    () =>
      shelf.offlineBookIds
        .map((id) => booksById.get(id))
        .filter((b): b is Book => Boolean(b)),
    [shelf.offlineBookIds, booksById]
  );

  const progressEntries = useMemo(
    () =>
      Object.values(shelf.progress)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((p) => ({
          progress: p,
          book: booksById.get(p.bookId),
        }))
        .filter((entry): entry is { progress: typeof entry.progress; book: Book } =>
          Boolean(entry.book)
        ),
    [shelf.progress, booksById]
  );

  const streak = useMemo(
    () => calculateReadingStreak(shelf.activityDates),
    [shelf.activityDates]
  );

  const badges = useMemo(
    () => evaluateSkillBadges(shelf, booksById),
    [shelf, booksById]
  );

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const notesByBook = useMemo(() => {
    const groups = new Map<string, { book: Book | undefined; notes: typeof shelf.notes }>();
    shelf.notes.forEach((n) => {
      const existing = groups.get(n.bookId);
      if (existing) {
        existing.notes.push(n);
      } else {
        groups.set(n.bookId, { book: booksById.get(n.bookId), notes: [n] });
      }
    });
    return Array.from(groups.entries());
  }, [shelf.notes, booksById]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = listName.trim();
    if (!trimmed) return;
    onCreateList(trimmed);
    setListName('');
    setCreatingList(false);
    setActiveTab('lists');
  };

  const handleShareList = async (id: string, name: string, bookIds: string[]) => {
    const token = encodeSharedList(name, bookIds);
    const url = `${window.location.origin}${window.location.pathname}#shared/${token}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedListId(id);
      window.setTimeout(() => setCopiedListId(null), 2400);
    } catch {
      setCopiedListId(id);
    }
  };

  const handleExportBookNotes = (book: Book) => {
    const md = exportStudyMarkdown(
      book,
      shelf.notes,
      shelf.bookmarks[book.id] || []
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const ext = file.name.toLowerCase();
    if (ext.endsWith('.pdf')) {
      const buffer = await file.arrayBuffer();
      setLocalPdfBytes(new Uint8Array(buffer));
      const doc: LocalDocument = {
        id: `local-${Date.now()}`,
        name: file.name,
        sizeBytes: file.size,
        type: 'pdf',
        content: `Local PDF opened in-browser (${Math.round(file.size / 1024)} KB).`,
        addedAt: Date.now(),
      };
      setActiveDoc(doc);
      onAddLocalDoc(doc);
      setActiveTab('docs');
      return;
    }

    if (ext.endsWith('.txt') || ext.endsWith('.md')) {
      const text = await file.text();
      setLocalPdfBytes(null);
      const doc: LocalDocument = {
        id: `local-${Date.now()}`,
        name: file.name,
        sizeBytes: file.size,
        type: 'text',
        content: text.slice(0, 60000),
        addedAt: Date.now(),
      };
      setActiveDoc(doc);
      onAddLocalDoc(doc);
      setActiveTab('docs');
      return;
    }

    setUploadError('Please choose a .pdf, .txt, or .md file.');
  };

  const tabs: { id: DrawerTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview & Badges', count: unlockedCount },
    { id: 'saved', label: 'Saved Books', count: savedBooks.length },
    { id: 'notes', label: 'Study Notes', count: shelf.notes.length },
    { id: 'lists', label: 'Lists', count: shelf.lists.length },
    { id: 'docs', label: 'Local Docs', count: shelf.localDocs.length },
  ];

  return (
    <section className="py-8 sm:py-10 space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#faf9f6]">
            My Drawer
          </h1>
          <p className="mt-1.5 text-sm text-[#bdbdc3] flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Saved locally in your browser.</span>
            <span aria-hidden="true">·</span>
            <a
              href={CREATOR_PROFILE.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#ff7886] hover:underline font-medium"
            >
              <span>Curated by {CREATOR_PROFILE.name}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCreatingList((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6] whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span>New list</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Open local PDF or text document"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-[#faf9f6] hover:bg-white text-xs font-bold text-[#111113] whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Open my PDF</span>
          </button>
        </div>
      </div>

      {/* Compact Study Telemetry Strip (tabular-nums, hairline borders) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-md bg-[#141417] border border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#8e8e98]">
            <Flame className="w-3.5 h-3.5 text-[#fa2542]" aria-hidden="true" />
            <span>Reading Streak</span>
          </div>
          <div className="mt-1 text-xl font-extrabold text-[#faf9f6] tabular-nums">
            {streak.currentStreak}d
            <span className="ml-1.5 text-xs font-normal text-[#8e8e98]">
              (best {streak.longestStreak}d)
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#141417] border border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#8e8e98]">
            <Bookmark className="w-3.5 h-3.5 text-[#bdbdc3]" aria-hidden="true" />
            <span>Saved Books</span>
          </div>
          <div className="mt-1 text-xl font-extrabold text-[#faf9f6] tabular-nums">
            {savedBooks.length}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#141417] border border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#8e8e98]">
            <NotebookPen className="w-3.5 h-3.5 text-[#bdbdc3]" aria-hidden="true" />
            <span>Study Notes</span>
          </div>
          <div className="mt-1 text-xl font-extrabold text-[#faf9f6] tabular-nums">
            {shelf.notes.length}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#141417] border border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#8e8e98]">
            <HardDriveDownload className="w-3.5 h-3.5 text-[#00a597]" aria-hidden="true" />
            <span>Offline Cached</span>
          </div>
          <div className="mt-1 text-xl font-extrabold text-[#faf9f6] tabular-nums">
            {offlineBooks.length}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#141417] border border-white/10 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#8e8e98]">
            <Award className="w-3.5 h-3.5 text-[#ffd25a]" aria-hidden="true" />
            <span>Skill Badges</span>
          </div>
          <div className="mt-1 text-xl font-extrabold text-[#faf9f6] tabular-nums">
            {unlockedCount} / {badges.length}
          </div>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="p-3 rounded bg-[#d01024]/15 border border-[#d01024]/40 text-sm text-[#ff8d99]"
        >
          {uploadError}
        </div>
      )}

      {creatingList && (
        <form
          onSubmit={handleCreateList}
          className="p-4 rounded-lg bg-[#18181b] border border-white/10 flex flex-col sm:flex-row gap-3 max-w-lg"
        >
          <label htmlFor="new-shelf-list" className="sr-only">
            List name
          </label>
          <input
            id="new-shelf-list"
            type="text"
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="e.g. Weekend Bug Bounty Reading"
            autoFocus
            className="flex-1 px-3 py-2 rounded bg-[#0e0e10] border border-white/15 text-sm text-[#faf9f6] placeholder:text-[#8e8e98]"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setCreatingList(false)}
              className="px-3 py-2 rounded bg-[#232325] text-sm text-[#bdbdc3] hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Compressed Drawer Sub-Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Drawer sections"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-white/10"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-[4px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                active
                  ? 'bg-[#d01024] text-white'
                  : 'bg-[#18181b] text-[#bdbdc3] hover:text-white hover:bg-[#232325]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' && (
                <span className={active ? 'ml-1.5 text-white/85' : 'ml-1.5 text-[#8e8e98]'}>
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview & Badges */}
      {activeTab === 'overview' && (
        <div className="space-y-8 hd-drawer-reveal">
          {progressEntries.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-[#faf9f6] mb-3">
                Continue reading
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {progressEntries.map(({ progress, book }) => {
                  const total = book.chapters?.length || 1;
                  const cached = shelf.offlineBookIds.includes(book.id);
                  return (
                    <div
                      key={book.id}
                      className="p-4 rounded-lg bg-[#18181b] border border-white/10 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#faf9f6] truncate">
                          {book.title}
                        </div>
                        <div className="text-xs text-[#bdbdc3] mt-1 tabular-nums">
                          Chapter {progress.chapterIndex + 1} of {total}
                          {cached ? ' · Cached offline' : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onResumeBook(book.id, progress.chapterIndex)}
                        className="px-3.5 py-2 rounded bg-[#d01024] hover:bg-[#e5192d] text-white text-xs font-bold whitespace-nowrap shrink-0"
                      >
                        Resume
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {offlineBooks.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-[#faf9f6] mb-3">
                Cached for offline reading ({offlineBooks.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {offlineBooks.map((book) => (
                  <div
                    key={book.id}
                    className="p-3.5 rounded-lg bg-[#141417] border border-[#00a597]/30 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-sm font-bold text-[#faf9f6] truncate hover:underline">
                        {book.title}
                      </div>
                      <div className="text-xs text-[#8e8e98] mt-0.5 truncate">
                        {book.category} · {formatBookYear(book)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleOffline(book)}
                      aria-label={`Remove ${book.title} from offline cache`}
                      className="p-1.5 rounded bg-[#232325] text-[#bdbdc3] hover:text-white shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h2 className="text-lg font-bold text-[#faf9f6]">
                Security Research Skill Badges ({unlockedCount}/{badges.length})
              </h2>
              <span className="text-xs text-[#8e8e98]">
                Earn by reading, saving, caching, and writing chapter notes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {badges.map((badge) => {
                const pct = Math.min(
                  100,
                  Math.round((badge.progress / badge.target) * 100)
                );
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-lg border transition-colors ${
                      badge.unlocked
                        ? 'bg-[#18181b] border-[#ffd25a]/45'
                        : 'bg-[#121215] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          badge.unlocked ? 'text-[#ffd25a]' : 'text-[#8e8e98]'
                        }`}
                      >
                        {badge.unlocked ? 'Unlocked' : 'In progress'}
                      </span>
                      <span className="text-xs font-semibold text-[#bdbdc3] tabular-nums">
                        {badge.progress}/{badge.target}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-[#faf9f6]">
                      {badge.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#bdbdc3] leading-relaxed">
                      {badge.description}
                    </p>
                    <div className="mt-3 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          badge.unlocked ? 'bg-[#ffd25a]' : 'bg-[#d01024]'
                        }`}
                        style={{ transform: `scaleX(${Math.max(0.03, pct / 100)})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Saved Books */}
      {activeTab === 'saved' && (
        <div className="hd-drawer-reveal">
          {savedBooks.length === 0 ? (
            <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-[#faf9f6]">
                  No books saved in your drawer yet.
                </p>
                <p className="mt-1 text-sm text-[#bdbdc3]">
                  Open any book and choose Save to keep it ready here.
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowseBooks}
                className="px-4 py-2.5 rounded-[4px] bg-[#faf9f6] text-[#111113] text-sm font-bold hover:bg-white whitespace-nowrap shrink-0"
              >
                Browse books
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
              {savedBooks.map((book) => {
                const cached = shelf.offlineBookIds.includes(book.id);
                return (
                  <div key={book.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="w-full text-left focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-[4px]"
                    >
                      <BookCover book={book} />
                      <div className="mt-2.5 text-[14px] font-semibold text-[#faf9f6] line-clamp-2 leading-snug">
                        {book.title}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#bdbdc3] tabular-nums">
                        {formatBookYear(book)} · {book.access}
                      </div>
                    </button>
                    <div className="mt-1.5 flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => onToggleOffline(book)}
                        className={`inline-flex items-center gap-1 font-medium ${
                          cached
                            ? 'text-[#00a597]'
                            : 'text-[#8e8e98] hover:text-[#faf9f6]'
                        }`}
                      >
                        {cached ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Download className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{cached ? 'Cached' : 'Cache'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSavedBook(book.id)}
                        aria-label={`Remove ${book.title} from drawer`}
                        className="text-[#8e8e98] hover:text-[#ff7886]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Study Notes & Markdown Export */}
      {activeTab === 'notes' && (
        <div className="space-y-5 hd-drawer-reveal">
          {notesByBook.length === 0 ? (
            <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-[#faf9f6]">
                  No chapter notes recorded yet.
                </p>
                <p className="mt-1 text-sm text-[#bdbdc3]">
                  Open any book in the reader and click Notes &amp; Labs to save highlights or export Markdown sheets.
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowseBooks}
                className="px-4 py-2.5 rounded-[4px] bg-[#faf9f6] text-[#111113] text-sm font-bold hover:bg-white whitespace-nowrap shrink-0"
              >
                Explore books
              </button>
            </div>
          ) : (
            notesByBook.map(([bookId, group]) => (
              <div
                key={bookId}
                className="p-5 rounded-lg bg-[#141417] border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#faf9f6]">
                      {group.book ? group.book.title : bookId}
                    </h3>
                    <p className="text-xs text-[#8e8e98] tabular-nums">
                      {group.notes.length}{' '}
                      {group.notes.length === 1 ? 'note' : 'notes'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {group.book && (
                      <>
                        <button
                          type="button"
                          onClick={() => onResumeBook(group.book!.id, 0)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open reader</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportBookNotes(group.book!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#d01024] hover:bg-[#e5192d] text-xs font-bold text-white"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Export .md</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.notes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3.5 rounded bg-[#18181b] border border-white/10 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="text-xs font-semibold text-[#ff7886]">
                          {n.chapterTitle}
                        </div>
                        {n.highlightText && (
                          <blockquote className="text-xs italic text-[#bdbdc3] pl-2.5 border-l border-white/25">
                            {n.highlightText}
                          </blockquote>
                        )}
                        {n.content && (
                          <p className="text-sm text-[#e4e4e7] whitespace-pre-wrap leading-relaxed">
                            {n.content}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        aria-label="Delete study note"
                        className="text-[#8e8e98] hover:text-[#ff7886] shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Custom Lists */}
      {activeTab === 'lists' && (
        <div className="space-y-5 hd-drawer-reveal">
          {shelf.lists.length === 0 ? (
            <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-[#faf9f6]">
                  No reading lists created yet.
                </p>
                <p className="mt-1 text-sm text-[#bdbdc3]">
                  Create custom lists to organize books for exams, engagements, or domain tracks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreatingList(true)}
                className="px-4 py-2.5 rounded-[4px] bg-[#faf9f6] text-[#111113] text-sm font-bold hover:bg-white whitespace-nowrap shrink-0"
              >
                Create list
              </button>
            </div>
          ) : (
            shelf.lists.map((list) => {
              const listBooks = list.bookIds
                .map((id) => booksById.get(id))
                .filter((b): b is Book => Boolean(b));

              return (
                <div
                  key={list.id}
                  className="p-5 rounded-lg bg-[#141417] border border-white/10"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#faf9f6]">
                        {list.name}
                      </h3>
                      <p className="text-xs text-[#bdbdc3] tabular-nums">
                        {listBooks.length} {listBooks.length === 1 ? 'book' : 'books'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleShareList(list.id, list.name, list.bookIds)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {copiedListId === list.id ? 'Share link copied' : 'Share'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteList(list.id)}
                        aria-label={`Delete list ${list.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#d01024] text-xs font-semibold text-[#bdbdc3] hover:text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {listBooks.length === 0 ? (
                    <p className="text-sm text-[#8e8e98]">
                      Empty list. Open any book and choose My list to add titles here.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                      {listBooks.map((book) => (
                        <div key={book.id}>
                          <button
                            type="button"
                            onClick={() => onSelectBook(book)}
                            className="w-full text-left"
                          >
                            <BookCover book={book} size="sm" />
                            <div className="mt-2 text-xs font-semibold text-[#faf9f6] line-clamp-2">
                              {book.title}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromList(list.id, book.id)}
                            className="mt-1 text-[11px] text-[#8e8e98] hover:text-[#ff7886]"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: Local In-Browser Documents */}
      {activeTab === 'docs' && (
        <div className="space-y-5 hd-drawer-reveal">
          {activeDoc && (
            <div className="p-5 rounded-lg bg-[#18181b] border border-white/10 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-[#ff7886] shrink-0" aria-hidden="true" />
                  <span className="font-bold text-[#faf9f6] truncate">{activeDoc.name}</span>
                  <span className="text-xs text-[#bdbdc3] shrink-0">
                    Processed locally in-browser
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveDoc(null);
                    setLocalPdfBytes(null);
                  }}
                  aria-label="Close local document"
                  className="p-1.5 rounded bg-[#232325] text-[#bdbdc3] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeDoc.type === 'pdf' && localPdfBytes ? (
                <PdfBookViewer title={activeDoc.name} fileData={localPdfBytes} />
              ) : (
                <pre className="max-h-[420px] overflow-auto p-4 rounded bg-[#0e0e10] text-sm text-[#e4e4e7] whitespace-pre-wrap leading-relaxed font-sans">
                  {activeDoc.content}
                </pre>
              )}
            </div>
          )}

          {shelf.localDocs.length === 0 && !activeDoc ? (
            <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-[#faf9f6]">
                  No local PDFs or Markdown files opened yet.
                </p>
                <p className="mt-1 text-sm text-[#bdbdc3]">
                  Open any local `.pdf`, `.md`, or `.txt` file — files never leave your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-[4px] bg-[#faf9f6] text-[#111113] text-sm font-bold hover:bg-white whitespace-nowrap shrink-0"
              >
                Open my PDF
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {shelf.localDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 px-4 py-2.5 rounded bg-[#18181b] border border-white/10 text-sm"
                >
                  <FileText className="w-4 h-4 text-[#bdbdc3]" aria-hidden="true" />
                  <span className="text-[#faf9f6] font-medium">{doc.name}</span>
                  {doc.type === 'text' && (
                    <button
                      type="button"
                      onClick={() => setActiveDoc(doc)}
                      className="text-xs text-[#ff7886] hover:underline"
                    >
                      Read
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${doc.name}`}
                    onClick={() => onRemoveLocalDoc(doc.id)}
                    className="text-[#8e8e98] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
