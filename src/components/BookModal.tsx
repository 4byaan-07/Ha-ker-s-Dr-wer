import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  ListPlus,
  Share2,
  X,
} from 'lucide-react';
import { getLabsForBook } from '../data/labsAndCves';
import { Book, CustomList, GoogleBookMetadata, ReaderViewMode } from '../types/library';
import { formatBookYear } from '../utils/catalog';
import { fetchGoogleBookMetadata } from '../utils/googleBooks';
import { paginateBook } from '../utils/pagination';
import { BookCover, getBookCoverSrc } from './BookCover';

interface BookModalProps {
  book: Book | null;
  isSaved: boolean;
  isOffline?: boolean;
  lists: CustomList[];
  onClose: () => void;
  onReadBook: (book: Book, mode?: ReaderViewMode) => void;
  onToggleSave: (bookId: string) => void;
  onToggleOffline?: (book: Book) => void;
  onAddToList: (listId: string, bookId: string) => void;
  onCreateListAndAdd: (name: string, bookId: string) => void;
  onOpenShelf: () => void;
}

export function BookModal({
  book,
  isSaved,
  isOffline = false,
  lists,
  onClose,
  onReadBook,
  onToggleSave,
  onToggleOffline,
  onAddToList,
  onCreateListAndAdd,
  onOpenShelf,
}: BookModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [copied, setCopied] = useState(false);
  const [googleMeta, setGoogleMeta] = useState<GoogleBookMetadata | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (book && !dlg.open) {
      dlg.showModal();
      setListMenuOpen(false);
      setCopied(false);
    } else if (!book && dlg.open) {
      dlg.close();
    }
  }, [book]);

  useEffect(() => {
    if (!book || book.pdfId || book.googleBooksId) {
      setGoogleMeta(null);
      setGoogleLoading(false);
      return;
    }

    const controller = new AbortController();
    setGoogleLoading(true);
    setGoogleMeta(null);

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

  const totalReadablePages = useMemo(
    () => (book ? paginateBook(book).length : 0),
    [book]
  );

  const matchingLabs = useMemo(
    () => (book ? getLabsForBook(book, 2) : []),
    [book]
  );

  if (!book) return null;

  const hasPdf = Boolean(book.pdfId);
  const hasArchive = Boolean(book.internetArchiveId);
  const hasReadableChapters = Boolean(book.chapters && book.chapters.length > 0);
  const googleVolId = book.googleBooksId || googleMeta?.volumeId;
  const canEmbedGoogle = Boolean(googleVolId || googleMeta?.embeddable);
  const displayPublisher = googleMeta?.publisher || book.publisher;
  const displayIsbn = googleMeta?.isbn13 || googleMeta?.isbn10 || book.isbn;
  const backdropCover = getBookCoverSrc(book);
  const googlePreviewUrl =
    googleMeta?.previewLink ||
    googleMeta?.infoLink ||
    (googleVolId
      ? `https://books.google.com/books?id=${encodeURIComponent(googleVolId)}`
      : undefined);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#read/${encodeURIComponent(book.id)}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
    }
  };

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onCreateListAndAdd(trimmed, book.id);
    setNewListName('');
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="book-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="hf-modal-in m-auto w-[min(820px,94vw)] max-h-[90vh] overflow-y-auto rounded-lg bg-[#18181b] text-[#faf9f6] border border-white/10 p-0 shadow-2xl"
    >
      <div className="p-5 sm:p-8 relative overflow-hidden">
        {backdropCover && (
          <img
            src={backdropCover}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 w-full object-cover opacity-15 blur-2xl scale-110 select-none"
          />
        )}
        <div className="relative z-10 flex items-center justify-between gap-4 mb-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3]">
            Book details
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book details"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center bg-[#232325] text-[#faf9f6] hover:bg-[#323236]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 relative z-10">
          <div className="sm:col-span-4 max-w-[220px] sm:max-w-none mx-auto w-full">
            <BookCover book={book} size="lg" />
          </div>

          <div className="sm:col-span-8 flex flex-col justify-between">
            <div>
              <h2
                id="book-dialog-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#faf9f6] leading-tight"
              >
                {book.title}
              </h2>
              <p className="mt-1.5 text-[15px] text-[#bdbdc3]">
                by {book.authors.join(', ')}
              </p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 py-4 border-y border-white/10 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#bdbdc3]">
                    Published
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#faf9f6] tabular-nums">
                    {formatBookYear(book)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#bdbdc3]">
                    Level
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#faf9f6]">
                    {book.difficulty}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#bdbdc3]">
                    Edition
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#faf9f6] tabular-nums">
                    {book.pagesOrChapters}
                    {hasPdf
                      ? ' · Complete PDF'
                      : totalReadablePages > 0
                      ? ` · ${totalReadablePages} reader pages`
                      : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#bdbdc3]">
                    Access
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#faf9f6]">
                    {book.access}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-[15px] leading-relaxed text-[#d4d4d8]">
                {book.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#bdbdc3]">
                <div>
                  <span className="uppercase tracking-wider mr-2 text-[#8e8e98]">
                    Category
                  </span>
                  <span className="text-[#faf9f6] font-medium">{book.category}</span>
                </div>
                <div>
                  <span className="uppercase tracking-wider mr-2 text-[#8e8e98]">
                    Topics
                  </span>
                  <span className="text-[#faf9f6] font-medium">
                    {book.topics.join(' · ')}
                  </span>
                </div>
                {displayPublisher && (
                  <div>
                    <span className="uppercase tracking-wider mr-2 text-[#8e8e98]">
                      Publisher
                    </span>
                    <span className="text-[#faf9f6] font-medium">
                      {displayPublisher}
                    </span>
                  </div>
                )}
                {displayIsbn && (
                  <div>
                    <span className="uppercase tracking-wider mr-2 text-[#8e8e98]">
                      ISBN
                    </span>
                    <span className="text-[#faf9f6] font-medium tabular-nums">
                      {displayIsbn}
                    </span>
                  </div>
                )}
                {googleMeta?.pageCount && (
                  <div>
                    <span className="uppercase tracking-wider mr-2 text-[#8e8e98]">
                      Print length
                    </span>
                    <span className="text-[#faf9f6] font-medium tabular-nums">
                      {googleMeta.pageCount} pages
                    </span>
                  </div>
                )}
              </div>

              {googleLoading && (
                <p className="mt-3 text-xs text-[#8e8e98]">
                  Checking Google Books catalog metadata...
                </p>
              )}

              {/* Hands-On Practice Labs matched to this book */}
              {matchingLabs.length > 0 && (
                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2">
                    <FlaskConical className="w-3.5 h-3.5 text-[#ff7886]" aria-hidden="true" />
                    <span>Hands-on labs for this topic</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingLabs.map((lab) => (
                      <a
                        key={lab.id}
                        href={lab.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group p-2.5 rounded bg-[#121215] border border-white/10 hover:border-white/25 transition-colors flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#faf9f6] group-hover:text-white truncate">
                            {lab.title}
                          </div>
                          <div className="text-[11px] text-[#8e8e98] mt-0.5">
                            {lab.provider} · {lab.difficulty}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#bdbdc3] shrink-0 mt-0.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {hasPdf && (
                <button
                  type="button"
                  onClick={() => onReadBook(book, 'pdf')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white font-bold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Read full PDF</span>
                </button>
              )}

              {hasArchive && (
                <button
                  type="button"
                  onClick={() => onReadBook(book, 'archive')}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] font-bold text-sm transition-colors whitespace-nowrap shrink-0 ${
                    hasPdf
                      ? 'bg-[#232325] hover:bg-[#2f2f34] text-[#faf9f6]'
                      : 'bg-[#d01024] hover:bg-[#e5192d] text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Read full book</span>
                </button>
              )}

              {hasReadableChapters && (
                <button
                  type="button"
                  onClick={() => onReadBook(book, 'pages')}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] font-bold text-sm transition-colors whitespace-nowrap shrink-0 ${
                    hasPdf || hasArchive
                      ? 'bg-[#232325] hover:bg-[#2f2f34] text-[#faf9f6]'
                      : 'bg-[#d01024] hover:bg-[#e5192d] text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {hasPdf
                      ? 'Summary pages'
                      : hasArchive
                      ? 'Reading guide'
                      : book.access === 'Read here'
                      ? 'Open book'
                      : 'Open reader'}
                  </span>
                </button>
              )}

              {canEmbedGoogle && (
                <button
                  type="button"
                  onClick={() => onReadBook(book, 'google')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm transition-colors whitespace-nowrap shrink-0 ${
                    !hasPdf && !hasArchive && !hasReadableChapters
                      ? 'bg-[#d01024] hover:bg-[#e5192d] text-white font-bold'
                      : 'bg-[#232325] hover:bg-[#2f2f34] text-[#faf9f6] font-semibold'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {book.googleFullView
                      ? 'Read full edition'
                      : 'Read preview'}
                  </span>
                </button>
              )}

              {book.externalUrl && (
                <a
                  href={book.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#faf9f6] hover:bg-white text-[#111113] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open at source</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}

              {!book.externalUrl && googlePreviewUrl && (
                <a
                  href={googlePreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#2f2f34] text-[#faf9f6] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Google Books</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() => onToggleSave(book.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'bg-white text-[#111113]'
                    : 'bg-[#232325] text-[#faf9f6] hover:bg-[#2f2f34]'
                }`}
              >
                {isSaved ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isSaved ? 'In Drawer' : 'Save'}</span>
              </button>

              {onToggleOffline && (
                <button
                  type="button"
                  onClick={() => onToggleOffline(book)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isOffline
                      ? 'bg-[#00a597] text-[#081211]'
                      : 'bg-[#232325] text-[#faf9f6] hover:bg-[#2f2f34]'
                  }`}
                >
                  {isOffline ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isOffline ? 'Cached' : 'Cache offline'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setListMenuOpen((prev) => !prev)}
                aria-expanded={listMenuOpen}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] text-[#faf9f6] hover:bg-[#2f2f34] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <ListPlus className="w-4 h-4" aria-hidden="true" />
                <span>My list</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] text-[#faf9f6] hover:bg-[#2f2f34] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>{copied ? 'Link copied' : 'Share'}</span>
              </button>
            </div>

            {listMenuOpen && (
              <div className="mt-4 p-4 rounded-md bg-[#111113] border border-white/10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3]">
                    Add to custom list
                  </span>
                  <button
                    type="button"
                    onClick={onOpenShelf}
                    className="text-xs text-[#ff7886] hover:underline"
                  >
                    Manage drawer ›
                  </button>
                </div>

                {lists.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {lists.map((list) => {
                      const inList = list.bookIds.includes(book.id);
                      return (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() => onAddToList(list.id, book.id)}
                          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                            inList
                              ? 'bg-[#d01024] text-white'
                              : 'bg-[#232325] text-[#faf9f6] hover:bg-[#323236]'
                          }`}
                        >
                          {inList ? `✓ ${list.name}` : `+ ${list.name}`}
                        </button>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleCreateList} className="flex gap-2">
                  <label htmlFor="modal-new-list" className="sr-only">
                    New list name
                  </label>
                  <input
                    id="modal-new-list"
                    type="text"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Create a new list..."
                    className="flex-1 min-w-0 px-3 py-2 rounded bg-[#18181b] border border-white/15 text-sm text-[#faf9f6] placeholder:text-[#8e8e98]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-[#faf9f6] text-[#111113] text-xs font-bold hover:bg-white whitespace-nowrap"
                  >
                    Create &amp; add
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
