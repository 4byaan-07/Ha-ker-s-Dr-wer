import { Book, ShelfState, SkillBadge, StudyNote } from '../types/library';
import { formatBookYear } from './catalog';

export function upsertStudyNote(
  notes: StudyNote[],
  input: {
    id?: string;
    bookId: string;
    chapterIndex: number;
    chapterTitle: string;
    content: string;
    highlightText?: string;
    now?: number;
  }
): StudyNote[] {
  const trimmed = input.content.trim();
  const highlight = input.highlightText?.trim();
  if (!trimmed && !highlight) return notes;

  const timestamp = input.now ?? Date.now();
  const existingIdx = input.id ? notes.findIndex((n) => n.id === input.id) : -1;

  if (existingIdx >= 0) {
    const next = [...notes];
    next[existingIdx] = {
      ...next[existingIdx],
      chapterIndex: input.chapterIndex,
      chapterTitle: input.chapterTitle,
      content: trimmed,
      highlightText: highlight,
      updatedAt: timestamp,
    };
    return next;
  }

  const created: StudyNote = {
    id: input.id || `note-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    bookId: input.bookId,
    chapterIndex: input.chapterIndex,
    chapterTitle: input.chapterTitle,
    content: trimmed,
    highlightText: highlight,
    updatedAt: timestamp,
  };

  return [created, ...notes];
}

export function deleteStudyNote(notes: StudyNote[], noteId: string): StudyNote[] {
  return notes.filter((n) => n.id !== noteId);
}

export function exportStudyMarkdown(
  book: Book,
  notes: StudyNote[],
  bookmarkedChapters: number[] = []
): string {
  const bookNotes = notes
    .filter((n) => n.bookId === book.id)
    .sort((a, b) => a.chapterIndex - b.chapterIndex || a.updatedAt - b.updatedAt);

  const lines: string[] = [
    `# ${book.title}`,
    '',
    `- **Authors:** ${book.authors.join(', ')}`,
    `- **Year:** ${formatBookYear(book)}`,
    `- **Category:** ${book.category} (${book.difficulty})`,
    `- **Source:** Ha¢ker's Dr@wer Cybersecurity Library`,
    '',
  ];

  if (bookmarkedChapters.length > 0) {
    lines.push(
      `## Bookmarked Chapters`,
      '',
      ...bookmarkedChapters.map((idx) => {
        const ch = book.chapters?.[idx];
        return ch ? `- Chapter ${ch.number}: ${ch.title}` : `- Page / Section ${idx + 1}`;
      }),
      ''
    );
  }

  lines.push(`## Study Notes & Highlights`, '');
  if (bookNotes.length === 0) {
    lines.push(`_No saved notes yet for this title._`, '');
  } else {
    for (const note of bookNotes) {
      lines.push(`### ${note.chapterTitle || `Section ${note.chapterIndex + 1}`}`);
      if (note.highlightText) {
        lines.push(`> ${note.highlightText}`, '');
      }
      if (note.content) {
        lines.push(note.content, '');
      }
    }
  }

  if (book.chapters && book.chapters.length > 0) {
    const takeaways = book.chapters.flatMap((c) => c.keyTakeaways || []).slice(0, 12);
    if (takeaways.length > 0) {
      lines.push(`## Key Takeaways`, '', ...takeaways.map((t) => `- ${t}`), '');
    }
  }

  return lines.join('\n');
}

export function getTodayIsoDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recordActivityDay(dates: string[], isoDate = getTodayIsoDate()): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return dates;
  if (dates.includes(isoDate)) return dates;
  return [...dates, isoDate].sort().slice(-90);
}

function dayDiffIso(later: string, earlier: string): number {
  const a = Date.parse(`${later}T00:00:00Z`);
  const b = Date.parse(`${earlier}T00:00:00Z`);
  return Math.round((a - b) / 86400000);
}

export function calculateReadingStreak(
  dates: string[],
  todayIso = getTodayIsoDate()
): { currentStreak: number; longestStreak: number; totalDays: number } {
  const unique = Array.from(
    new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();

  if (unique.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    if (dayDiffIso(unique[i], unique[i - 1]) === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  let current = 0;
  const lastDay = unique[unique.length - 1];
  const gapToToday = dayDiffIso(todayIso, lastDay);
  if (gapToToday === 0 || gapToToday === 1) {
    current = 1;
    for (let i = unique.length - 1; i > 0; i--) {
      if (dayDiffIso(unique[i], unique[i - 1]) === 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak: current, longestStreak: longest, totalDays: unique.length };
}

export function evaluateSkillBadges(
  shelf: ShelfState,
  booksById: Map<string, Book>,
  todayIso = getTodayIsoDate()
): SkillBadge[] {
  const exploredIds = Array.from(
    new Set([
      ...shelf.exploredBookIds,
      ...Object.keys(shelf.progress),
      ...shelf.savedBookIds,
    ])
  );
  const exploredBooks = exploredIds
    .map((id) => booksById.get(id))
    .filter((b): b is Book => Boolean(b));

  const streak = calculateReadingStreak(shelf.activityDates, todayIso);
  const webCount = exploredBooks.filter(
    (b) => b.category === 'Web security' || b.isBugBounty
  ).length;
  const cloudInfraCount = exploredBooks.filter(
    (b) => b.category === 'Cloud security' || b.category === 'Network security' || b.category === 'Systems'
  ).length;
  const cryptoForensicsCount = exploredBooks.filter(
    (b) => b.category === 'Cryptography' || b.category === 'Forensics'
  ).length;

  return [
    {
      id: 'badge-first-read',
      title: 'Drawer Initiated',
      description: 'Open or save your first cybersecurity book.',
      unlocked: exploredIds.length >= 1,
      progress: Math.min(1, exploredIds.length),
      target: 1,
    },
    {
      id: 'badge-five-books',
      title: 'Red/Blue Polymath',
      description: 'Explore 5 unique books across the catalog.',
      unlocked: exploredIds.length >= 5,
      progress: Math.min(5, exploredIds.length),
      target: 5,
    },
    {
      id: 'badge-notes',
      title: 'Field Researcher',
      description: 'Record 3 chapter notes or highlights.',
      unlocked: shelf.notes.length >= 3,
      progress: Math.min(3, shelf.notes.length),
      target: 3,
    },
    {
      id: 'badge-web',
      title: 'Web & Bug Bounty Apprentice',
      description: 'Save or read 2 Web Security or Bug Bounty titles.',
      unlocked: webCount >= 2,
      progress: Math.min(2, webCount),
      target: 2,
    },
    {
      id: 'badge-infra',
      title: 'Infrastructure Sentinel',
      description: 'Explore 2 Cloud, Network, or Systems manuals.',
      unlocked: cloudInfraCount >= 2,
      progress: Math.min(2, cloudInfraCount),
      target: 2,
    },
    {
      id: 'badge-crypto',
      title: 'Cipher & Forensics Analyst',
      description: 'Explore 2 Cryptography or Forensics guides.',
      unlocked: cryptoForensicsCount >= 2,
      progress: Math.min(2, cryptoForensicsCount),
      target: 2,
    },
    {
      id: 'badge-offline',
      title: 'Air-Gap Archivist',
      description: 'Cache at least 1 guide or book for offline reading.',
      unlocked: shelf.offlineBookIds.length >= 1,
      progress: Math.min(1, shelf.offlineBookIds.length),
      target: 1,
    },
    {
      id: 'badge-streak',
      title: '3-Day Research Streak',
      description: 'Read or study on 3 consecutive days.',
      unlocked: streak.longestStreak >= 3,
      progress: Math.min(3, streak.currentStreak),
      target: 3,
    },
  ];
}
