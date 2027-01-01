import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  List,
  NotebookPen,
  Palette,
  ScrollText,
  Trash2,
  X,
} from 'lucide-react';
import { getLabsForBook } from '../data/labsAndCves';
import {
  Book,
  BookPage,
  GoogleBookMetadata,
  ReaderTheme,
  ReaderViewMode,
  StudyNote,
} from '../types/library';
import { formatBookYear, generateBookHtmlDownload } from '../utils/catalog';
import {
  buildGoogleBooksEmbedUrl,
  fetchGoogleBookMetadata,
} from '../utils/googleBooks';
import {
  findPageIndexForChapter,
  getBookSpread,
  paginateBook,
} from '../utils/pagination';
import { exportStudyMarkdown } from '../utils/studyData';
import { PdfBookViewer } from './PdfBookViewer';

interface ReaderViewProps {
  book: Book;
  chapterIndex: number;
  initialMode?: ReaderViewMode;
  fontSize: number;
  readerTheme: ReaderTheme;
  isOffline: boolean;
  notes: StudyNote[];
  bookmarkedChapters: number[];
  onChangeChapter: (index: number, pageIndex?: number) => void;
  onChangeFontSize: (nextSize: number) => void;
  onChangeReaderTheme: (theme: ReaderTheme) => void;
  onToggleOffline: (book: Book) => void;
  onUpsertNote: (input: {
    id?: string;
    bookId: string;
    chapterIndex: number;
    chapterTitle: string;
    content: string;
    highlightText?: string;
  }) => void;
  onDeleteNote: (noteId: string) => void;
  onToggleBookmark: (bookId: string, chapterIndex: number) => void;
  onBackToLibrary: () => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    label: string;
    sheet: string;
    muted: string;
    text: string;
    heading: string;
    border: string;
    takeawayBg: string;
    diagramBg: string;
  }
> = {
  obsidian: {
    label: 'Obsidian',
    sheet: 'bg-[#141417]',
    muted: 'text-[#bdbdc3]',
    text: 'text-[#e4e4e7]',
    heading: 'text-[#faf9f6]',
    border: 'border-white/10',
    takeawayBg: 'bg-[#18181b]',
    diagramBg: 'bg-[#0e0e10] text-[#faf9f6]',
  },
  sepia: {
    label: 'Sepia',
    sheet: 'bg-[#f4ecd8]',
    muted: 'text-[#6c5842]',
    text: 'text-[#2c241b]',
    heading: 'text-[#1b140e]',
    border: 'border-[#d6c6aa]',
    takeawayBg: 'bg-[#ebe0c6]',
    diagramBg: 'bg-[#e6d8b8] text-[#1b140e]',
  },
  eink: {
    label: 'E-Ink',
    sheet: 'bg-[#faf9f5]',
    muted: 'text-[#52525b]',
    text: 'text-[#18181b]',
    heading: 'text-[#09090b]',
    border: 'border-[#d4d4d8]',
    takeawayBg: 'bg-[#f1efe9]',
    diagramBg: 'bg-[#eceae3] text-[#09090b]',
  },
  contrast: {
    label: 'Contrast',
    sheet: 'bg-[#000000]',
    muted: 'text-[#d4d4d8]',
    text: 'text-[#ffffff]',
    heading: 'text-[#ffffff]',
    border: 'border-white/30',
    takeawayBg: 'bg-[#111111]',
    diagramBg: 'bg-[#0a0a0a] text-[#78ffdb]',
  },
};

function resolveInitialMode(
  book: Book,
  requested?: ReaderViewMode
): ReaderViewMode {
  const hasPdf = Boolean(book.pdfId);
  const hasArchive = Boolean(book.internetArchiveId);
  const hasChapters = Boolean(book.chapters && book.chapters.length > 0);
  const hasGoogle = Boolean(book.googleBooksId);

  if (requested === 'pdf' && hasPdf) return 'pdf';
  if (requested === 'archive' && hasArchive) return 'archive';
  if (requested === 'google' && hasGoogle) return 'google';
  if (requested === 'scroll' && hasChapters) return 'scroll';
  if (requested === 'pages' && hasChapters) return 'pages';

  if (hasPdf) return 'pdf';
  if (hasArchive && !hasChapters) return 'archive';
  if (hasChapters) return 'pages';
  if (hasArchive) return 'archive';
  if (hasGoogle) return 'google';
  return 'pages';
}

function PageSheet({
  page,
  bookTitle,
  fontSize,
  side,
  theme,
}: {
  page: BookPage;
  bookTitle: string;
  fontSize: number;
  side: 'left' | 'right' | 'single';
  theme: ReaderTheme;
}) {
  const t = THEME_STYLES[theme];
  return (
    <div
      className={`flex flex-col justify-between p-6 sm:p-8 rounded-md ${t.sheet} border ${t.border} min-h-[470px] transition-colors ${
        side === 'left'
          ? 'lg:rounded-r-none shadow-[inset_-14px_0_24px_-18px_rgba(0,0,0,0.45)]'
          : side === 'right'
          ? 'lg:rounded-l-none shadow-[inset_14px_0_24px_-18px_rgba(0,0,0,0.45)]'
          : ''
      }`}
    >
      <div>
        <div className={`flex items-center justify-between gap-3 text-[11px] uppercase tracking-wider ${t.muted} pb-3 mb-5 border-b ${t.border}`}>
          <span className="truncate">{bookTitle}</span>
          <span className="text-[#d01024] font-semibold shrink-0 tabular-nums">
            Ch. {page.chapterNumber}
          </span>
        </div>

        {page.isChapterStart && (
          <header className="mb-5">
            <h2 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${t.heading} leading-snug`}>
              {page.chapterTitle}
            </h2>
            <p className={`mt-1.5 text-sm ${t.muted}`}>{page.chapterSummary}</p>
          </header>
        )}

        {page.diagram && (
          <div className={`mb-5 p-3.5 rounded ${t.diagramBg} border ${t.border} font-mono-code text-xs overflow-x-auto`}>
            {page.diagram}
          </div>
        )}

        <div
          className={`space-y-4 ${t.text} leading-[1.72]`}
          style={{ fontSize: `${fontSize}px` }}
        >
          {page.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {page.keyTakeaways.length > 0 && (
          <div className={`mt-6 p-4 rounded-md ${t.takeawayBg} border ${t.border}`}>
            <h3 className={`text-[11px] font-semibold uppercase tracking-wider ${t.muted} mb-2`}>
              Key takeaways
            </h3>
            <ul className={`space-y-1.5 text-[13px] ${t.text} list-disc pl-4`}>
              {page.keyTakeaways.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className={`mt-6 pt-3 border-t ${t.border} flex items-center justify-between gap-3 text-xs ${t.muted} tabular-nums`}>
        <span className="truncate">{page.chapterTitle}</span>
        <span className={`font-semibold ${t.heading} whitespace-nowrap shrink-0`}>
          Page {page.pageNumber} of {page.totalPages}
        </span>
      </div>
    </div>
  );
}

export function ReaderView({
  book,
  chapterIndex,
  initialMode,
  fontSize,
  readerTheme,
  isOffline,
  notes,
  bookmarkedChapters,
  onChangeChapter,
  onChangeFontSize,
  onChangeReaderTheme,
  onToggleOffline,
  onUpsertNote,
  onDeleteNote,
  onToggleBookmark,
  onBackToLibrary,
}: ReaderViewProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [highlightInput, setHighlightInput] = useState('');
  const [viewMode, setViewMode] = useState<ReaderViewMode>(() =>
    resolveInitialMode(book, initialMode)
  );
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const [turnTick, setTurnTick] = useState(0);
  const [googleMeta, setGoogleMeta] = useState<GoogleBookMetadata | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ page: number; total: number } | null>(null);

  const hasPdf = Boolean(book.pdfId);
  const hasArchive = Boolean(book.internetArchiveId);
  const chapters = book.chapters || [];
  const hasChapters = chapters.length > 0;
  const pages = useMemo(() => paginateBook(book), [book]);
  const bookNotes = useMemo(
    () => notes.filter((n) => n.bookId === book.id),
    [notes, book.id]
  );
  const matchingLabs = useMemo(() => getLabsForBook(book, 3), [book]);
  const activeTheme = THEME_STYLES[readerTheme];

  const safeChapterIndex = Math.max(
    0,
    Math.min(chapterIndex, Math.max(0, chapters.length - 1))
  );

  const [pageIndex, setPageIndex] = useState<number>(() =>
    findPageIndexForChapter(pages, safeChapterIndex)
  );

  useEffect(() => {
    setPageIndex(findPageIndexForChapter(pages, safeChapterIndex));
  }, [book.id, safeChapterIndex, pages]);

  useEffect(() => {
    setViewMode(resolveInitialMode(book, initialMode));
    setPdfProgress(null);
  }, [book.id, initialMode]);

  useEffect(() => {
    if (book.pdfId || book.googleBooksId) {
      setGoogleLoading(false);
      setGoogleMeta(null);
      return;
    }

    const controller = new AbortController();
    setGoogleLoading(true);
    fetchGoogleBookMetadata(book, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setGoogleMeta(res.volume);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGoogleLoading(false);
        }
      });
    return () => controller.abort();
  }, [book]);

  const effectiveGoogleId = book.googleBooksId || googleMeta?.volumeId || null;
  const canShowGoogleTab = Boolean(
    effectiveGoogleId || googleMeta?.embeddable || googleLoading
  );

  const currentChapter = chapters[safeChapterIndex];
  const isBookmarked = bookmarkedChapters.includes(safeChapterIndex);

  const spread = useMemo(
    () => getBookSpread(pages, pageIndex),
    [pages, pageIndex]
  );

  const activePage = pages[pageIndex] || pages[0];
  const progressPercent =
    viewMode === 'pdf' && pdfProgress && pdfProgress.total > 0
      ? Math.round((pdfProgress.page / pdfProgress.total) * 100)
      : pages.length > 0
      ? Math.round((Math.min(pageIndex + 2, pages.length) / pages.length) * 100)
      : 100;

  const chapterPageRanges = useMemo(() => {
    const map = new Map<number, { start: number; end: number }>();
    pages.forEach((p) => {
      const existing = map.get(p.chapterIndex);
      if (!existing) {
        map.set(p.chapterIndex, { start: p.pageNumber, end: p.pageNumber });
      } else {
        existing.end = p.pageNumber;
      }
    });
    return map;
  }, [pages]);

  const goToPage = (targetIdx: number, dir: 'next' | 'prev') => {
    if (pages.length === 0) return;
    const clamped = Math.max(0, Math.min(targetIdx, pages.length - 1));
    setTurnDirection(dir);
    setTurnTick((t) => t + 1);
    setPageIndex(clamped);
    const targetChapter = pages[clamped]?.chapterIndex ?? 0;
    if (targetChapter !== safeChapterIndex) {
      onChangeChapter(targetChapter, clamped);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepSpread = (dir: -1 | 1) => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const step = isDesktop ? 2 : 1;
    const base = isDesktop ? spread.spreadStart : pageIndex;
    const nextIdx = base + dir * step;
    if (nextIdx >= 0 && nextIdx < pages.length) {
      goToPage(nextIdx, dir > 0 ? 'next' : 'prev');
    }
  };

  useEffect(() => {
    if (viewMode !== 'pages' || !hasChapters) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        stepSpread(1);
      } else if (e.key === 'ArrowLeft') {
        stepSpread(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDownloadHtml = () => {
    const html = generateBookHtmlDownload(book);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    const md = exportStudyMarkdown(book, bookNotes, bookmarkedChapters);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveStudyNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim() && !highlightInput.trim()) return;
    onUpsertNote({
      bookId: book.id,
      chapterIndex: safeChapterIndex,
      chapterTitle:
        currentChapter?.title ||
        `Section ${safeChapterIndex + 1}`,
      content: noteInput,
      highlightText: highlightInput,
    });
    setNoteInput('');
    setHighlightInput('');
  };

  return (
    <section className="py-4 sm:py-8">
      {/* Reader Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#bdbdc3] hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Library</span>
          </button>
          <span className="text-white/20" aria-hidden="true">
            /
          </span>
          <span className="text-sm sm:text-base font-bold text-[#faf9f6] truncate">
            {book.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Reading Mode Tabs */}
          <div
            className="inline-flex flex-wrap items-center p-0.5 rounded bg-[#18181b] border border-white/10 max-w-full"
            role="tablist"
            aria-label="Reader view mode"
          >
            {hasPdf && (
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pdf'}
                onClick={() => setViewMode('pdf')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'pdf'
                    ? 'bg-[#d01024] text-white'
                    : 'text-[#bdbdc3] hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Full PDF</span>
              </button>
            )}

            {hasArchive && (
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'archive'}
                onClick={() => setViewMode('archive')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'archive'
                    ? 'bg-[#d01024] text-white'
                    : 'text-[#bdbdc3] hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Full Open-Access Reader</span>
              </button>
            )}

            {hasChapters && (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'pages'}
                  onClick={() => setViewMode('pages')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'pages'
                      ? 'bg-[#d01024] text-white'
                      : 'text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{hasPdf ? 'Summary pages' : 'Book pages'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'scroll'}
                  onClick={() => setViewMode('scroll')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'scroll'
                      ? 'bg-[#d01024] text-white'
                      : 'text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chapter view</span>
                </button>
              </>
            )}

            {canShowGoogleTab && (
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'google'}
                onClick={() => setViewMode('google')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'google'
                    ? 'bg-[#d01024] text-white'
                    : 'text-[#bdbdc3] hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {book.googleFullView ? 'Full Google Edition' : 'Google Books'}
                </span>
              </button>
            )}
          </div>

          {(viewMode === 'pages' || viewMode === 'scroll') && hasChapters && (
            <>
              <button
                type="button"
                onClick={() => onChangeFontSize(Math.max(14, fontSize - 2))}
                aria-label="Decrease text size"
                className="px-2.5 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-bold text-[#faf9f6]"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => onChangeFontSize(Math.min(24, fontSize + 2))}
                aria-label="Increase text size"
                className="px-2.5 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-bold text-[#faf9f6]"
              >
                A+
              </button>

              <label htmlFor="reader-theme-select" className="sr-only">
                Reader theme
              </label>
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#232325] text-xs text-[#faf9f6]">
                <Palette className="w-3.5 h-3.5 text-[#bdbdc3]" aria-hidden="true" />
                <select
                  id="reader-theme-select"
                  value={readerTheme}
                  onChange={(e) => onChangeReaderTheme(e.target.value as ReaderTheme)}
                  className="bg-transparent text-xs font-semibold text-[#faf9f6] focus:outline-none"
                >
                  {(Object.keys(THEME_STYLES) as ReaderTheme[]).map((key) => (
                    <option key={key} value={key} className="bg-[#18181b] text-[#faf9f6]">
                      {THEME_STYLES[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => onToggleBookmark(book.id, safeChapterIndex)}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  isBookmarked
                    ? 'bg-[#d01024] text-white'
                    : 'bg-[#232325] text-[#faf9f6] hover:bg-[#323236]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadHtml}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>HTML</span>
              </button>

              <button
                type="button"
                onClick={() => setTocOpen((prev) => !prev)}
                aria-expanded={tocOpen}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] text-xs font-semibold text-[#faf9f6]"
              >
                {tocOpen ? <X className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                <span>Contents</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onToggleOffline(book)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              isOffline
                ? 'bg-[#00a597] text-[#081211]'
                : 'bg-[#232325] text-[#faf9f6] hover:bg-[#323236]'
            }`}
          >
            {isOffline ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isOffline ? 'Offline ready' : 'Cache offline'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStudyOpen((prev) => !prev)}
            aria-expanded={studyOpen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
              studyOpen
                ? 'bg-[#faf9f6] text-[#111113]'
                : 'bg-[#232325] text-[#faf9f6] hover:bg-[#323236]'
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Notes &amp; Labs{bookNotes.length > 0 ? ` (${bookNotes.length})` : ''}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Study Notes, Markdown Export & Matching Practice Labs Drawer */}
      {studyOpen && (
        <div className="mt-4 p-5 rounded-lg bg-[#141417] border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 hd-drawer-reveal">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#faf9f6]">
                  Study Notes &amp; Highlights
                </h2>
                <p className="text-xs text-[#8e8e98]">
                  Saved locally for {currentChapter ? `Chapter ${currentChapter.number}` : 'this volume'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export .md</span>
              </button>
            </div>

            <form onSubmit={handleSaveStudyNote} className="space-y-2.5">
              <label htmlFor="reader-highlight-input" className="sr-only">
                Quote or highlight snippet
              </label>
              <input
                id="reader-highlight-input"
                type="text"
                value={highlightInput}
                onChange={(e) => setHighlightInput(e.target.value)}
                placeholder="Highlight quote or key command (optional)..."
                className="w-full px-3 py-2 rounded bg-[#0e0e10] border border-white/15 text-xs text-[#faf9f6] placeholder:text-[#8e8e98]"
              />
              <label htmlFor="reader-note-input" className="sr-only">
                Chapter note
              </label>
              <div className="flex gap-2">
                <textarea
                  id="reader-note-input"
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write takeaway or exploitation/defense note..."
                  className="flex-1 px-3 py-2 rounded bg-[#0e0e10] border border-white/15 text-xs text-[#faf9f6] placeholder:text-[#8e8e98]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#d01024] hover:bg-[#e5192d] text-white text-xs font-bold self-end whitespace-nowrap"
                >
                  Save note
                </button>
              </div>
            </form>

            {bookNotes.length > 0 && (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {bookNotes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded bg-[#18181b] border border-white/10 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-[11px] font-semibold text-[#ff7886]">
                        {n.chapterTitle}
                      </div>
                      {n.highlightText && (
                        <blockquote className="text-xs italic text-[#bdbdc3] pl-2.5 border-l border-white/25">
                          {n.highlightText}
                        </blockquote>
                      )}
                      {n.content && (
                        <p className="text-xs text-[#faf9f6] whitespace-pre-wrap">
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
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#bdbdc3]">
              <FlaskConical className="w-3.5 h-3.5 text-[#ff7886]" aria-hidden="true" />
              <span>Practice Labs</span>
            </div>
            <div className="space-y-2">
              {matchingLabs.map((lab) => (
                <a
                  key={lab.id}
                  href={lab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 rounded bg-[#18181b] hover:bg-[#202025] border border-white/10 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#faf9f6]">{lab.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#bdbdc3] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="text-[11px] text-[#8e8e98] mt-0.5">
                    {lab.provider} · {lab.difficulty}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Book Completion Progress Strip */}
      {((viewMode === 'pdf' && pdfProgress) ||
        ((viewMode === 'pages' || viewMode === 'scroll') && hasChapters)) && (
        <>
          <div className="pt-3 pb-2 flex items-center justify-between gap-4 text-xs text-[#bdbdc3] tabular-nums">
            <span>
              {viewMode === 'pdf' && pdfProgress
                ? `Complete PDF · Page ${pdfProgress.page} of ${pdfProgress.total}`
                : currentChapter
                ? `Chapter ${currentChapter.number} of ${chapters.length} · ${pages.length} complete pages`
                : book.pagesOrChapters}
            </span>
            <span>{progressPercent}% read</span>
          </div>
          <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#d01024] transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${Math.max(0.02, progressPercent / 100)})`,
              }}
            />
          </div>
        </>
      )}

      {/* Full PDF Reader Surface */}
      {viewMode === 'pdf' && book.pdfId && (
        <div className="pt-5">
          <PdfBookViewer
            title={book.title}
            sourceUrl={`/api/books/pdf/${encodeURIComponent(book.pdfId)}`}
            downloadUrl={`/api/books/pdf/${encodeURIComponent(book.pdfId)}`}
            initialPage={Math.max(1, chapterIndex + 1)}
            bookmarkedPages={bookmarkedChapters}
            onPageChange={(pageNum, total) => {
              setPdfProgress({ page: pageNum, total });
              onChangeChapter(pageNum - 1);
            }}
            onToggleBookmarkPage={(pageNum) => onToggleBookmark(book.id, pageNum)}
            externalSourceLink={book.externalUrl}
          />
        </div>
      )}

      {/* Full Open-Access BookReader (Open Library / Internet Archive) */}
      {viewMode === 'archive' && book.internetArchiveId && (
        <div className="pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#bdbdc3]">
            <span>
              {book.authors.join(', ')} · {formatBookYear(book)} · {book.category}
            </span>
            <a
              href={`https://archive.org/details/${encodeURIComponent(
                book.internetArchiveId
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#ff7886] hover:underline font-medium"
            >
              <span>Open on Internet Archive</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#121215]">
            <iframe
              src={`https://archive.org/embed/${encodeURIComponent(
                book.internetArchiveId
              )}?ui=embed`}
              title={`Open-Access BookReader for ${book.title}`}
              className="w-full h-[720px]"
              allowFullScreen
              loading="eager"
            />
          </div>
        </div>
      )}

      {/* Google Books Embedded Reader Surface */}
      {viewMode === 'google' && (
        <div className="pt-6 space-y-4">
          {effectiveGoogleId ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#bdbdc3]">
                <span>
                  {book.authors.join(', ')} · {formatBookYear(book)} · {book.category}
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href={`https://books.google.com/books?id=${encodeURIComponent(effectiveGoogleId)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#ff7886] hover:underline font-medium"
                  >
                    <span>Open directly on Google Books</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  {book.externalUrl && (
                    <a
                      href={book.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#faf9f6] hover:underline font-medium"
                    >
                      <span>Publisher link</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-white/10 bg-white">
                <iframe
                  src={buildGoogleBooksEmbedUrl(effectiveGoogleId)}
                  title={`Google Books reader for ${book.title}`}
                  className="w-full h-[700px]"
                  loading="eager"
                />
              </div>
            </>
          ) : (
            <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center">
              <p className="text-base font-semibold text-[#faf9f6]">
                {googleLoading
                  ? 'Loading Google Books edition...'
                  : 'Interactive embed preview is restricted by the publisher for this edition.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {book.externalUrl && (
                  <a
                    href={book.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#d01024] text-white text-sm font-bold"
                  >
                    <span>Open at source</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onBackToLibrary}
                  className="px-4 py-2 rounded-[4px] bg-[#232325] text-[#faf9f6] text-sm font-semibold"
                >
                  Return to library
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fallback Bibliographic Record when a Catalog-only book is opened via #read/:id */}
      {(viewMode === 'pages' || viewMode === 'scroll') && !hasChapters && (
        <div className="pt-10 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#ff7886] mb-2">
            {book.category} · {formatBookYear(book)} · {book.access}
          </div>
          <h1 className="text-3xl font-extrabold text-[#faf9f6]">{book.title}</h1>
          <p className="mt-2 text-sm text-[#bdbdc3]">by {book.authors.join(', ')}</p>
          <p className="mt-5 text-[15px] leading-relaxed text-[#e4e4e7]">
            {book.description}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {book.externalUrl && (
              <a
                href={book.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold"
              >
                <span>Open at source</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onBackToLibrary}
              className="px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-semibold text-[#faf9f6]"
            >
              Return to library
            </button>
          </div>
        </div>
      )}

      {/* HTML Paginated / Chapter Reader Surface */}
      {(viewMode === 'pages' || viewMode === 'scroll') && hasChapters && currentChapter && (
        <>
          {tocOpen && (
            <nav
              aria-label="Table of contents"
              className="lg:hidden mt-4 p-4 rounded-lg bg-[#18181b] border border-white/10"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2">
                Contents ({chapters.length} chapters · {pages.length} pages)
              </p>
              <div className="space-y-1">
                {chapters.map((ch, idx) => {
                  const range = chapterPageRanges.get(idx);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        const pIdx = findPageIndexForChapter(pages, idx);
                        setPageIndex(pIdx);
                        onChangeChapter(idx, pIdx);
                        setTocOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between gap-3 ${
                        idx === safeChapterIndex
                          ? 'bg-[#232325] text-white font-bold'
                          : 'text-[#bdbdc3] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-code text-xs text-[#ff7886] tabular-nums">
                          {String(ch.number).padStart(2, '0')}
                        </span>
                        <span className="truncate">{ch.title}</span>
                      </span>
                      {range && (
                        <span className="text-[11px] text-[#8e8e98] tabular-nums shrink-0">
                          p. {range.start === range.end ? range.start : `${range.start}–${range.end}`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
            {/* Desktop TOC Sidebar */}
            <aside className="hidden lg:block lg:col-span-3">
              <div className="sticky top-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-3">
                  Contents ({chapters.length} chapters)
                </h2>
                <nav aria-label="Chapters" className="space-y-1">
                  {chapters.map((ch, idx) => {
                    const marked = bookmarkedChapters.includes(idx);
                    const range = chapterPageRanges.get(idx);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          const pIdx = findPageIndexForChapter(pages, idx);
                          setTurnDirection(pIdx >= pageIndex ? 'next' : 'prev');
                          setTurnTick((t) => t + 1);
                          setPageIndex(pIdx);
                          onChangeChapter(idx, pIdx);
                        }}
                        className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between gap-2 transition-colors ${
                          idx === safeChapterIndex
                            ? 'bg-[#232325] text-white font-bold'
                            : 'text-[#bdbdc3] hover:text-white hover:bg-[#18181b]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono-code text-xs text-[#ff7886] tabular-nums shrink-0">
                            {String(ch.number).padStart(2, '0')}
                          </span>
                          <span className="truncate">{ch.title}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {range && (
                            <span className="text-[11px] text-[#8e8e98] tabular-nums">
                              p.{range.start}
                            </span>
                          )}
                          {marked && (
                            <Bookmark
                              className="w-3.5 h-3.5 text-[#d01024]"
                              aria-label="Bookmarked"
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </nav>

                {book.externalUrl && (
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <a
                      href={book.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#bdbdc3] hover:text-white"
                    >
                      <span>Open original publication</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            </aside>

            {/* Main Reading Surface */}
            <div className="lg:col-span-9">
              {viewMode === 'pages' && activePage && (
                <div>
                  {/* Desktop 2-Page Book Spread */}
                  <div
                    key={`spread-${turnTick}`}
                    className={`hidden lg:grid lg:grid-cols-2 gap-0 ${
                      turnDirection === 'next' ? 'hf-page-turn-next' : 'hf-page-turn-prev'
                    }`}
                  >
                    {spread.left && (
                      <PageSheet
                        page={spread.left}
                        bookTitle={book.title}
                        fontSize={fontSize}
                        side="left"
                        theme={readerTheme}
                      />
                    )}
                    {spread.right ? (
                      <PageSheet
                        page={spread.right}
                        bookTitle={book.title}
                        fontSize={fontSize}
                        side="right"
                        theme={readerTheme}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 rounded-md rounded-l-none bg-[#121215] border border-white/10 min-h-[470px] text-center">
                        <div className="text-xs uppercase tracking-wider text-[#ff7886] font-semibold">
                          End of edition
                        </div>
                        <h3 className="mt-2 text-2xl font-bold text-[#faf9f6]">
                          {book.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#bdbdc3] max-w-xs">
                          You have reached the final page of this {pages.length}-page edition.
                        </p>
                        <button
                          type="button"
                          onClick={onBackToLibrary}
                          className="mt-5 px-5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold"
                        >
                          Return to library
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Mobile / Tablet Single Page View */}
                  <div
                    key={`single-${turnTick}`}
                    className={`lg:hidden ${
                      turnDirection === 'next' ? 'hf-page-turn-next' : 'hf-page-turn-prev'
                    }`}
                  >
                    <PageSheet
                      page={activePage}
                      bookTitle={book.title}
                      fontSize={fontSize}
                      side="single"
                      theme={readerTheme}
                    />
                  </div>

                  {/* Page Pagination Controls */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={pageIndex === 0}
                      onClick={() => stepSpread(-1)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-[#faf9f6]"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Previous page</span>
                    </button>

                    {/* Direct Page Jump Strip */}
                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
                      {pages.map((p, idx) => {
                        const isDesktopActive =
                          idx === spread.spreadStart || idx === spread.spreadStart + 1;
                        return (
                          <button
                            key={p.pageNumber}
                            type="button"
                            onClick={() =>
                              goToPage(idx, idx >= pageIndex ? 'next' : 'prev')
                            }
                            aria-label={`Go to page ${p.pageNumber}`}
                            aria-current={idx === pageIndex ? 'page' : undefined}
                            className={`min-w-8 h-8 px-2 rounded text-xs font-semibold tabular-nums transition-colors ${
                              idx === pageIndex
                                ? 'bg-[#d01024] text-white'
                                : isDesktopActive
                                ? 'lg:bg-white/15 bg-[#18181b] text-[#faf9f6]'
                                : 'bg-[#18181b] text-[#bdbdc3] hover:text-white'
                            }`}
                          >
                            {p.pageNumber}
                          </button>
                        );
                      })}
                    </div>

                    {pageIndex < pages.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => stepSpread(1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#faf9f6] hover:bg-white text-sm font-bold text-[#111113]"
                      >
                        <span>Next page</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onBackToLibrary}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-sm font-bold text-white"
                      >
                        <span>Finish &amp; return</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {viewMode === 'scroll' && (
                <article
                  className={`max-w-[780px] p-6 sm:p-8 rounded-lg ${activeTheme.sheet} border ${activeTheme.border} transition-colors`}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#d01024] mb-2 tabular-nums">
                    Chapter {currentChapter.number} of {chapters.length}
                  </div>

                  <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${activeTheme.heading} mb-3`}>
                    {currentChapter.title}
                  </h1>

                  <p className={`text-base sm:text-lg ${activeTheme.muted} mb-6`}>
                    {currentChapter.summary}
                  </p>

                  {currentChapter.diagram && (
                    <div className={`my-6 p-4 rounded-md ${activeTheme.diagramBg} border ${activeTheme.border} font-mono-code text-xs sm:text-sm overflow-x-auto`}>
                      {currentChapter.diagram}
                    </div>
                  )}

                  <div
                    className={`space-y-5 ${activeTheme.text} leading-[1.72]`}
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {currentChapter.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  {currentChapter.keyTakeaways.length > 0 && (
                    <div className={`mt-8 p-5 rounded-lg ${activeTheme.takeawayBg} border ${activeTheme.border}`}>
                      <h2 className={`text-xs font-semibold uppercase tracking-wider ${activeTheme.muted} mb-3`}>
                        Key takeaways
                      </h2>
                      <ul className={`space-y-2 text-sm ${activeTheme.text} list-disc pl-5`}>
                        {currentChapter.keyTakeaways.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                    {safeChapterIndex > 0 ? (
                      <button
                        type="button"
                        onClick={() => onChangeChapter(safeChapterIndex - 1)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-semibold text-[#faf9f6]"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Previous chapter</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onBackToLibrary}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-semibold text-[#faf9f6]"
                      >
                        <span>Library</span>
                      </button>
                    )}

                    {safeChapterIndex < chapters.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => onChangeChapter(safeChapterIndex + 1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#faf9f6] hover:bg-white text-sm font-bold text-[#111113]"
                      >
                        <span>Next chapter</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onBackToLibrary}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-sm font-bold text-white"
                      >
                        <span>Finish &amp; return to library</span>
                      </button>
                    )}
                  </div>
                </article>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
