import { useState } from 'react';
import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { LEARNING_PATHS } from '../data/paths';
import { Book, LearningPath } from '../types/library';
import { formatBookYear } from '../utils/catalog';
import { BookCover } from './BookCover';

interface PathsViewProps {
  booksById: Map<string, Book>;
  savedListNames: string[];
  onSavePath: (path: LearningPath) => void;
  onSelectBook: (book: Book) => void;
}

export function PathsView({
  booksById,
  savedListNames,
  onSavePath,
  onSelectBook,
}: PathsViewProps) {
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const handleSave = (path: LearningPath) => {
    onSavePath(path);
    setJustSavedId(path.id);
    window.setTimeout(() => setJustSavedId(null), 2400);
  };

  return (
    <section className="py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#faf9f6]">
          Learning paths
        </h1>
        <p className="mt-2 text-[15px] text-[#bdbdc3]">
          Follow a reading order or save it as a list to customize on your shelf.
        </p>
      </div>

      <div className="space-y-12">
        {LEARNING_PATHS.map((path) => {
          const pathBooks = path.bookIds
            .map((id) => booksById.get(id))
            .filter((b): b is Book => Boolean(b));
          const alreadySaved =
            savedListNames.includes(path.title) || justSavedId === path.id;

          return (
            <div
              key={path.id}
              className="pb-10 border-b border-white/10 last:border-b-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <div className="text-xs text-[#bdbdc3] mb-1 tabular-nums">
                    {path.level} · {path.estimatedHours} · {pathBooks.length} books
                  </div>
                  <h2 className="text-2xl font-bold text-[#faf9f6]">
                    {path.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#bdbdc3] max-w-2xl">
                    {path.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSave(path)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    alreadySaved
                      ? 'bg-[#faf9f6] text-[#111113]'
                      : 'bg-[#232325] text-[#faf9f6] hover:bg-[#323236]'
                  }`}
                >
                  {alreadySaved ? (
                    <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{alreadySaved ? 'Saved to shelf' : 'Save path'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {pathBooks.map((book, idx) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="group text-left focus-visible:outline-2 focus-visible:outline-[#ff6573] rounded-[4px]"
                  >
                    <div className="relative transition-transform duration-200 group-hover:-translate-y-1">
                      <BookCover book={book} />
                    </div>
                    <div className="mt-2.5 text-[12px] text-[#ff7886] font-semibold tabular-nums">
                      Step {idx + 1}
                    </div>
                    <div className="text-[14px] font-semibold text-[#faf9f6] line-clamp-2 leading-snug">
                      {book.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[#bdbdc3] tabular-nums">
                      {formatBookYear(book)} · {book.access}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
