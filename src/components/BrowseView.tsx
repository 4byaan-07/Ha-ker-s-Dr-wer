import { useEffect, useMemo, useState } from 'react';
import { BookPlus, ExternalLink, Filter, Loader2, Search, X } from 'lucide-react';
import { ALL_TOPICS } from '../data/books';
import {
  AccessType,
  Book,
  CatalogFilter,
  DifficultyLevel,
  GoogleBookMetadata,
  SortOption,
} from '../types/library';
import {
  DEFAULT_FILTER,
  filterBooks,
  formatBookYear,
} from '../utils/catalog';
import {
  discoverUnlimitedBooks,
  searchGoogleBooksCatalog,
} from '../utils/googleBooks';
import { BookCover } from './BookCover';

interface BrowseViewProps {
  title: string;
  books: Book[];
  filter: CatalogFilter;
  focusSearch?: boolean;
  onChangeFilter: (next: CatalogFilter) => void;
  onSelectBook: (book: Book) => void;
  onMergeDiscoveredBooks?: (books: Book[]) => void;
}

const DIFFICULTIES: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Unclassified',
];

const ACCESS_OPTIONS: AccessType[] = [
  'Read here',
  'Preview',
  'Free at source',
  'Catalog only',
];

const PAGE_BATCH = 48;

export function BrowseView({
  title,
  books,
  filter,
  focusSearch,
  onChangeFilter,
  onSelectBook,
  onMergeDiscoveredBooks,
}: BrowseViewProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH);
  const [gbResults, setGbResults] = useState<GoogleBookMetadata[]>([]);
  const [gbSearching, setGbSearching] = useState(false);
  const [gbStatus, setGbStatus] = useState<string | null>(null);
  const [discoveredBooks, setDiscoveredBooks] = useState<Book[]>([]);
  const [discoverPage, setDiscoverPage] = useState(0);
  const [discoverHasMore, setDiscoverHasMore] = useState(true);
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverTotalEstimated, setDiscoverTotalEstimated] = useState(0);
  const [discoverStatus, setDiscoverStatus] = useState<string | null>(null);

  useEffect(() => {
    setVisibleCount(PAGE_BATCH);
  }, [filter]);

  const handleDiscoverUnlimited = async (nextPage?: number) => {
    const targetPage = nextPage ?? discoverPage + 1;
    setDiscoverLoading(true);
    setDiscoverStatus(null);
    const activeQuery = filter.query.trim() || filter.topic.trim() || '';
    const res = await discoverUnlimitedBooks(activeQuery, targetPage, 24);
    setDiscoverLoading(false);

    if (res.books.length === 0) {
      setDiscoverHasMore(false);
      setDiscoverStatus(
        targetPage === 1
          ? 'No extra open-access editions matched right now. Try another cybersecurity keyword.'
          : 'Reached end of current result stream — enter any topic keyword to discover more.'
      );
      return;
    }

    setDiscoverPage(targetPage);
    setDiscoverHasMore(res.hasMore);
    setDiscoverTotalEstimated(res.totalEstimated);

    setDiscoveredBooks((prev) => {
      if (targetPage === 1) return res.books;
      const seen = new Set(prev.map((b) => b.id));
      return [...prev, ...res.books.filter((b) => !seen.has(b.id))];
    });

    if (onMergeDiscoveredBooks) {
      onMergeDiscoveredBooks(res.books);
    }
  };

  const handleGoogleBooksSearch = async () => {
    const q = filter.query.trim();
    if (!q) return;
    setGbSearching(true);
    setGbStatus(null);
    const res = await searchGoogleBooksCatalog(q);
    setGbSearching(false);
    setGbResults(res.items);
    if (res.rateLimited) {
      setGbStatus('Google Books search is temporarily rate-limited; try "Discover unlimited books" below for instant open-access editions.');
    } else if (res.items.length === 0) {
      setGbStatus('No additional Google Books editions matched that query.');
    }
  };

  const years = useMemo(() => {
    const set = new Set<number>();
    books.forEach((b) => set.add(b.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [books]);

  const bugBountyCount = useMemo(
    () => books.filter((b) => b.isBugBounty).length,
    [books]
  );

  const results = useMemo(() => filterBooks(books, filter), [books, filter]);
  const displayedResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount]
  );

  const hasActiveFilters =
    Boolean(filter.query) ||
    Boolean(filter.topic) ||
    filter.year !== null ||
    Boolean(filter.difficulty) ||
    Boolean(filter.access) ||
    filter.bugBountyOnly ||
    filter.freeFullTextOnly ||
    !filter.includeAnnounced;

  const filterPanel = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#faf9f6]">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChangeFilter(DEFAULT_FILTER)}
            className="text-xs font-medium text-[#ff7886] hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={() =>
            onChangeFilter({
              ...filter,
              bugBountyOnly: !filter.bugBountyOnly,
            })
          }
          className={`w-full text-left px-3 py-2 rounded-[4px] font-medium transition-colors ${
            filter.bugBountyOnly
              ? 'bg-[#d01024] text-white'
              : 'bg-[#18181b] text-[#faf9f6] hover:bg-[#232325]'
          }`}
        >
          Bug Bounty Books ({bugBountyCount.toLocaleString()})
        </button>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2.5">
          Topic
        </h3>
        <div className="flex flex-col gap-1">
          {ALL_TOPICS.map((topic) => {
            const active = filter.topic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    ...filter,
                    topic: active ? '' : topic,
                  })
                }
                className={`text-left px-2.5 py-1.5 rounded-[4px] transition-colors ${
                  active
                    ? 'bg-[#232325] text-white font-semibold'
                    : 'text-[#bdbdc3] hover:text-white hover:bg-[#18181b]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="filter-year"
          className="block text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2"
        >
          Publication year
        </label>
        <select
          id="filter-year"
          value={filter.year ?? ''}
          onChange={(e) =>
            onChangeFilter({
              ...filter,
              year: e.target.value ? Number(e.target.value) : null,
            })
          }
          className="w-full px-3 py-2 rounded-[4px] bg-[#18181b] border border-white/10 text-[#faf9f6] text-sm"
        >
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2.5">
          Difficulty
        </h3>
        <div className="flex flex-col gap-1">
          {DIFFICULTIES.map((lvl) => {
            const active = filter.difficulty === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    ...filter,
                    difficulty: active ? '' : lvl,
                  })
                }
                className={`text-left px-2.5 py-1.5 rounded-[4px] transition-colors ${
                  active
                    ? 'bg-[#232325] text-white font-semibold'
                    : 'text-[#bdbdc3] hover:text-white hover:bg-[#18181b]'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-2.5">
          Access
        </h3>
        <div className="flex flex-col gap-1">
          {ACCESS_OPTIONS.map((acc) => {
            const active = filter.access === acc;
            return (
              <button
                key={acc}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    ...filter,
                    access: active ? '' : acc,
                  })
                }
                className={`text-left px-2.5 py-1.5 rounded-[4px] transition-colors ${
                  active
                    ? 'bg-[#232325] text-white font-semibold'
                    : 'text-[#bdbdc3] hover:text-white hover:bg-[#18181b]'
                }`}
              >
                {acc}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-white/10">
        <label className="flex items-center gap-2.5 cursor-pointer text-[#d4d4d8]">
          <input
            type="checkbox"
            checked={filter.freeFullTextOnly}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                freeFullTextOnly: e.target.checked,
              })
            }
            className="w-4 h-4 accent-[#d01024]"
          />
          <span>Free full text only</span>
        </label>

        <label className="flex items-center gap-2.5 cursor-pointer text-[#d4d4d8]">
          <input
            type="checkbox"
            checked={filter.includeAnnounced}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                includeAnnounced: e.target.checked,
              })
            }
            className="w-4 h-4 accent-[#d01024]"
          />
          <span>Include announced titles</span>
        </label>
      </div>
    </div>
  );

  return (
    <section className="py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#faf9f6]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#bdbdc3] tabular-nums">
            {results.length.toLocaleString()} {results.length === 1 ? 'result' : 'results'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="w-4 h-4 text-[#bdbdc3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search books, authors, or topics
            </label>
            <input
              id="catalog-search"
              type="search"
              autoFocus={focusSearch}
              value={filter.query}
              onChange={(e) =>
                onChangeFilter({ ...filter, query: e.target.value })
              }
              placeholder="Search title, author, topic..."
              className="w-full pl-9 pr-8 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6] placeholder:text-[#8e8e98]"
            />
            {filter.query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => onChangeFilter({ ...filter, query: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#bdbdc3] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <label htmlFor="catalog-sort" className="sr-only">
            Sort books
          </label>
          <select
            id="catalog-sort"
            value={filter.sort}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                sort: e.target.value as SortOption,
              })
            }
            className="px-3 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6]"
          >
            <option value="relevance">Sort by relevance</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>

          <button
            type="button"
            disabled={discoverLoading}
            onClick={() => handleDiscoverUnlimited(1)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] disabled:opacity-55 text-sm font-bold text-white whitespace-nowrap transition-colors"
          >
            {discoverLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <BookPlus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{discoverLoading ? 'Fetching books...' : 'Discover unlimited books'}</span>
          </button>

          <button
            type="button"
            disabled={!filter.query.trim() || gbSearching}
            onClick={handleGoogleBooksSearch}
            className="px-3.5 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] disabled:opacity-45 disabled:pointer-events-none text-sm font-semibold text-[#faf9f6] whitespace-nowrap"
          >
            {gbSearching ? 'Searching Google Books...' : 'Search Google Books'}
          </button>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[4px] bg-[#232325] text-sm font-medium text-[#faf9f6]"
          >
            <Filter className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="lg:hidden mb-6 p-4 rounded-lg bg-[#141417] border border-white/10">
          {filterPanel}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 pr-2">
          {filterPanel}
        </aside>

        <div className="lg:col-span-9 xl:col-span-10">
          {results.length === 0 ? (
            <div className="p-10 rounded-lg bg-[#18181b] border border-white/10 text-center">
              <p className="text-lg font-semibold text-[#faf9f6]">
                No books match those filters.
              </p>
              <p className="mt-1 text-sm text-[#bdbdc3]">
                Try clearing a filter or searching with broader security keywords.
              </p>
              <button
                type="button"
                onClick={() => onChangeFilter(DEFAULT_FILTER)}
                className="mt-4 px-4 py-2 rounded-[4px] bg-[#faf9f6] text-[#111113] text-sm font-bold hover:bg-white"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
                {displayedResults.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="group text-left focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-[4px]"
                  >
                    <div className="transition-transform duration-200 group-hover:-translate-y-1">
                      <BookCover book={book} />
                    </div>
                    <div className="mt-2.5 text-[14px] font-semibold text-[#faf9f6] line-clamp-2 leading-snug">
                      {book.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#bdbdc3] tabular-nums">
                      {formatBookYear(book)} · {book.access}
                    </div>
                  </button>
                ))}
              </div>

              {visibleCount < results.length && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH)}
                    className="px-6 py-3 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-bold text-[#faf9f6] tabular-nums transition-colors"
                  >
                    Show more ({(results.length - visibleCount).toLocaleString()} remaining)
                  </button>
                  <button
                    type="button"
                    disabled={discoverLoading}
                    onClick={() => handleDiscoverUnlimited()}
                    className="px-6 py-3 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-sm font-bold text-white transition-colors"
                  >
                    {discoverLoading
                      ? 'Fetching open-access books...'
                      : '+ Load more readable books'}
                  </button>
                </div>
              )}
            </>
          )}

          {(discoverStatus || discoveredBooks.length > 0) && (
            <div className="mt-10 pt-8 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#faf9f6]">
                    Live Open-Access Books (Open Library &amp; Internet Archive)
                  </h2>
                  <p className="text-xs text-[#bdbdc3] mt-0.5 tabular-nums">
                    Showing {discoveredBooks.length} imported readable titles
                    {discoverTotalEstimated > 0
                      ? ` · ${discoverTotalEstimated.toLocaleString()}+ cybersecurity editions available`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDiscoveredBooks([]);
                    setDiscoverPage(0);
                    setDiscoverHasMore(true);
                    setDiscoverStatus(null);
                  }}
                  className="text-xs text-[#bdbdc3] hover:text-white"
                >
                  Clear panel
                </button>
              </div>

              {discoverStatus && (
                <p className="text-sm text-[#bdbdc3] mb-4">{discoverStatus}</p>
              )}

              {discoveredBooks.length > 0 && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
                    {discoveredBooks.map((book) => (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="group text-left focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-[4px]"
                      >
                        <div className="transition-transform duration-200 group-hover:-translate-y-1">
                          <BookCover book={book} />
                        </div>
                        <div className="mt-2.5 text-[14px] font-semibold text-[#faf9f6] line-clamp-2 leading-snug">
                          {book.title}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#bdbdc3] tabular-nums">
                          {formatBookYear(book)} · {book.access}
                        </div>
                      </button>
                    ))}
                  </div>

                  {discoverHasMore && (
                    <div className="mt-7 flex justify-center">
                      <button
                        type="button"
                        disabled={discoverLoading}
                        onClick={() => handleDiscoverUnlimited(discoverPage + 1)}
                        className="px-6 py-3 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] disabled:opacity-55 text-sm font-bold text-white transition-colors"
                      >
                        {discoverLoading
                          ? 'Loading next batch...'
                          : `Load 24 more readable books (page ${discoverPage + 1})`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {(gbStatus || gbResults.length > 0) && (
            <div className="mt-10 pt-8 border-t border-white/10">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-lg font-bold text-[#faf9f6]">
                  Google Books catalog results
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setGbResults([]);
                    setGbStatus(null);
                  }}
                  className="text-xs text-[#bdbdc3] hover:text-white"
                >
                  Clear
                </button>
              </div>
              {gbStatus && (
                <p className="text-sm text-[#bdbdc3] mb-4">{gbStatus}</p>
              )}
              {gbResults.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {gbResults.map((vol) => (
                    <div
                      key={vol.volumeId}
                      className="p-4 rounded-lg bg-[#18181b] border border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-[#faf9f6] line-clamp-2">
                          {vol.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#bdbdc3] line-clamp-1">
                          {vol.authors.join(', ') || 'Unknown author'}
                          {vol.publishedDate ? ` · ${vol.publishedDate.slice(0, 4)}` : ''}
                        </p>
                        {vol.description && (
                          <p className="mt-2 text-xs text-[#8e8e98] line-clamp-3">
                            {vol.description}
                          </p>
                        )}
                      </div>
                      {(vol.previewLink || vol.infoLink) && (
                        <a
                          href={vol.previewLink || vol.infoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff7886] hover:underline"
                        >
                          <span>Open Google Books</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
