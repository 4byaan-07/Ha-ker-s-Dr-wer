import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Book } from '../types/library';
import { formatBookYear } from '../utils/catalog';
import { BookCover } from './BookCover';
import { brandText } from './BrandName';

interface BookCarouselProps {
  title: string;
  count?: number;
  books: Book[];
  viewAllHref?: string;
  onViewAll?: () => void;
  onSelectBook: (book: Book) => void;
}

export function BookCarousel({
  title,
  count,
  books,
  viewAllHref,
  onViewAll,
  onSelectBook,
}: BookCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (books.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section className="mb-10 sm:mb-12 relative group/row">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-[20px] sm:text-[25px] font-bold tracking-[-0.02em] text-[#faf9f6] tabular-nums">
          {brandText(title)}
          {typeof count === 'number' && (
            <span className="text-[#bdbdc3] font-semibold">
              {' '}
              · {count.toLocaleString()}
            </span>
          )}
        </h2>

        {onViewAll && (
          <a
            href={viewAllHref || '#browse'}
            onClick={(e) => {
              e.preventDefault();
              onViewAll();
            }}
            className="text-[14px] font-medium text-[#bdbdc3] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            View all ›
          </a>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label={`Previous books in ${title}`}
          className="hidden sm:flex items-center justify-center w-10 h-14 rounded-md bg-black/70 text-white hover:bg-black/90 border border-white/10 absolute left-1 top-[36%] -translate-y-1/2 z-20 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={trackRef}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2"
        >
          {books.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book)}
              title={`${book.title} — ${book.authors.join(', ')}`}
              aria-label={`${book.title} by ${book.authors.join(', ')}`}
              className="group/card shrink-0 w-[162px] sm:w-[196px] lg:w-[214px] text-left focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-[4px]"
            >
              <div className="transition-transform duration-200 group-hover/card:-translate-y-1">
                <BookCover book={book} />
              </div>
              <div className="mt-2.5 text-[14px] font-semibold text-[#faf9f6] line-clamp-2 leading-snug group-hover/card:text-white">
                {book.title}
              </div>
              <div className="mt-0.5 text-[12px] text-[#bdbdc3] tabular-nums">
                {formatBookYear(book)} · {book.access}
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label={`Next books in ${title}`}
          className="hidden sm:flex items-center justify-center w-10 h-14 rounded-md bg-black/70 text-white hover:bg-black/90 border border-white/10 absolute right-1 top-[36%] -translate-y-1/2 z-20 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
