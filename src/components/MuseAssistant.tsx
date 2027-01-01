import { useMemo, useState } from 'react';
import { BookOpen, Flame, Medal, ShieldAlert, Sparkles, X } from 'lucide-react';
import { ALL_TOPICS } from '../data/books';
import { CVE_INDEX, findRelatedBooksForCve } from '../data/labsAndCves';
import { Book, CveEntry, ShelfState } from '../types/library';
import { evaluateSkillBadges } from '../utils/studyData';
import { BrandName } from './BrandName';

interface MuseAssistantProps {
  books: Book[];
  shelf: ShelfState;
  currentStreak: number;
  onSelectBook: (book: Book) => void;
  onOpenShelf: () => void;
}

/* Built-in helper: everything below is computed locally from the
   catalog and My Drawer data. No API key, no network, works offline.
   It is not a live AI chat — it says so in the panel. */

function daySeed(): number {
  const now = new Date();
  return now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
}

function pickDaily<T>(items: T[], salt = 0): T | null {
  if (items.length === 0) return null;
  return items[(daySeed() + salt * 7919) % items.length];
}

const SIMPLE_CVE: Record<string, string> = {
  'CVE-2024-6387':
    'In simple words: the SSH login door of many Linux servers could be forced open by an attacker who never had a password, giving them full control of the server. Updating OpenSSH closes the door.',
  'CVE-2024-3094':
    'In simple words: a trusted compression library was secretly poisoned by a fake maintainer, so servers using it could let attackers in through SSH. It is the classic lesson that open-source supply chains must be watched.',
  'CVE-2024-21762':
    'In simple words: a Fortinet VPN gateway could be crashed and taken over by one specially crafted request from the internet, with no login needed. Patching the gateway firmware is the fix.',
  'CVE-2023-4966':
    'In simple words: a Citrix gateway leaked other users’ session tokens in its replies, so an attacker could copy a token and walk in as that user, skipping even multi-factor login.',
};

function simpleCveText(cve: CveEntry): string {
  return (
    SIMPLE_CVE[cve.cveId] ||
    `In simple words: ${cve.summary} Affected: ${cve.affectedProduct}. Severity ${cve.severity} (CVSS ${cve.cvss.toFixed(1)}/10). Keeping the affected product updated is the main defense.`
  );
}

export function MuseAssistant({
  books,
  shelf,
  currentStreak,
  onSelectBook,
  onOpenShelf,
}: MuseAssistantProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>('');
  const [cveId, setCveId] = useState<string>('');

  const booksById = useMemo(() => {
    const map = new Map<string, Book>();
    books.forEach((b) => map.set(b.id, b));
    return map;
  }, [books]);

  const bookOfDay = useMemo(() => {
    const readable = books.filter(
      (b) => b.access === 'Read here' || b.access === 'Free at source'
    );
    return pickDaily(readable.length > 0 ? readable : books);
  }, [books]);

  const badges = useMemo(
    () => evaluateSkillBadges(shelf, booksById),
    [shelf, booksById]
  );
  const unlocked = badges.filter((b) => b.unlocked);
  const nextBadge = badges
    .filter((b) => !b.unlocked)
    .sort((a, b) => b.progress / b.target - a.progress / a.target)[0];

  const recommendation = useMemo(() => {
    if (!category) return null;
    const inCategory = books.filter(
      (b) => b.category === category || b.topics.includes(category)
    );
    const beginner = inCategory.filter((b) => b.difficulty === 'Beginner');
    return pickDaily(beginner.length > 0 ? beginner : inCategory, category.length);
  }, [books, category]);

  const cve = CVE_INDEX.find((c) => c.id === cveId) || null;
  const relatedBooks = useMemo(
    () => (cve ? findRelatedBooksForCve(cve, books, 2) : []),
    [cve, books]
  );

  const openBook = (book: Book) => {
    setOpen(false);
    onSelectBook(book);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close Null ∅ assistant' : 'Open Null ∅ assistant'}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border-2 border-[#d01024] bg-[#141416]/95 py-1.5 pl-1.5 pr-4 shadow-2xl shadow-black/60 backdrop-blur transition-transform hover:scale-105"
      >
        <img
          src="/muse-avatar.svg"
          alt=""
          className="h-10 w-10 rounded-full object-cover"
          loading="lazy"
        />
        <span className="text-sm font-bold text-[#faf9f6]">Null <span className="text-[#d01024]">∅</span></span>
      </button>

      {open && (
        <section
          aria-label="Null ∅ assistant"
          className="fixed bottom-20 right-4 sm:right-5 z-40 w-[calc(100%-2rem)] max-w-[360px] max-h-[72vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#141416] p-5 shadow-2xl shadow-black/70"
        >
          <div className="flex items-start gap-3">
            <img
              src="/muse-avatar.svg"
              alt="Null ∅"
              className="h-12 w-12 rounded-full object-cover border-2 border-[#d01024]"
            />
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold tracking-tight text-[#faf9f6]">
                Hey buddy, Null <span className="text-[#d01024]">∅</span> here 🎩
              </h2>
              <p className="text-xs leading-relaxed text-[#8e8e95]">
                Built-in helper for <BrandName /> — picks from your library and drawer, works
                offline, no AI key needed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Null ∅ assistant"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-[#232325]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-4 rounded-lg bg-[#1a1a1d] px-3.5 py-3 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#faf9f6]">
              <Flame className="h-4 w-4 text-[#ff7886]" aria-hidden="true" />
              {currentStreak}-day streak
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#faf9f6]">
              <Medal className="h-4 w-4 text-[#ff7886]" aria-hidden="true" />
              {unlocked.length}/{badges.length} badges
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenShelf();
              }}
              className="ml-auto text-xs font-bold text-[#ff7886] hover:underline"
            >
              My Drawer
            </button>
          </div>
          {nextBadge && (
            <p className="mt-2 text-xs text-[#8e8e95]">
              Next badge: {nextBadge.title} — {nextBadge.progress}/
              {nextBadge.target}. {nextBadge.description}
            </p>
          )}

          {bookOfDay && (
            <div className="mt-5">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#bdbdc3]">
                <Sparkles className="h-3.5 w-3.5 text-[#ff7886]" aria-hidden="true" />
                Book of the day
              </h3>
              <p className="mt-1.5 font-bold leading-snug text-[#faf9f6]">
                {bookOfDay.title}
              </p>
              <p className="mt-0.5 text-xs text-[#8e8e95]">
                {bookOfDay.authors.join(', ')} · {bookOfDay.category} ·{' '}
                {bookOfDay.difficulty}
              </p>
              <button
                type="button"
                onClick={() => openBook(bookOfDay)}
                className="mt-2.5 inline-flex items-center gap-2 rounded-[4px] bg-[#d01024] px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#e5192d]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Open this book
              </button>
            </div>
          )}

          <div className="mt-5 border-t border-white/10 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#bdbdc3]">
              Recommend a book
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ALL_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setCategory(topic)}
                  aria-pressed={category === topic}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                    category === topic
                      ? 'bg-[#d01024] text-white'
                      : 'bg-[#232325] text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
            {category &&
              (recommendation ? (
                <div className="mt-3">
                  <p className="text-sm leading-relaxed text-[#ceced3]">
                    For {category}, start with{' '}
                    <button
                      type="button"
                      onClick={() => openBook(recommendation)}
                      className="font-bold text-[#ff7886] hover:underline"
                    >
                      {recommendation.title}
                    </button>{' '}
                    ({recommendation.difficulty}). {recommendation.description}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#bdbdc3]">
                  No book found in {category} yet — try another drawer.
                </p>
              ))}
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#bdbdc3]">
              <ShieldAlert className="h-3.5 w-3.5 text-[#ff7886]" aria-hidden="true" />
              Explain a CVE simply
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CVE_INDEX.slice(0, 6).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setCveId(entry.id)}
                  aria-pressed={cveId === entry.id}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                    cveId === entry.id
                      ? 'bg-[#d01024] text-white'
                      : 'bg-[#232325] text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  {entry.cveId}
                </button>
              ))}
            </div>
            {cve && (
              <div className="mt-3">
                <p className="text-sm font-bold text-[#faf9f6]">{cve.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#ceced3]">
                  {simpleCveText(cve)}
                </p>
                {relatedBooks.length > 0 && (
                  <p className="mt-2 text-sm text-[#bdbdc3]">
                    Learn more:{' '}
                    {relatedBooks.map((book, i) => (
                      <span key={book.id}>
                        {i > 0 && ' · '}
                        <button
                          type="button"
                          onClick={() => openBook(book)}
                          className="font-bold text-[#ff7886] hover:underline"
                        >
                          {book.title}
                        </button>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
