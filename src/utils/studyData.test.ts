import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS } from '../data/books';
import { filterCves, findRelatedBooksForCve, getLabsForBook } from '../data/labsAndCves';
import { DEFAULT_SHELF_STATE } from './storage';
import {
  calculateReadingStreak,
  deleteStudyNote,
  evaluateSkillBadges,
  exportStudyMarkdown,
  recordActivityDay,
  upsertStudyNote,
} from './studyData';

test('upsertStudyNote adds, updates, and deleteStudyNote removes entries cleanly', () => {
  const step1 = upsertStudyNote([], {
    id: 'n1',
    bookId: 'network-security-guide',
    chapterIndex: 0,
    chapterTitle: 'Chapter 1: Packets',
    content: 'Capture TLS handshakes with tcpdump -nn',
    highlightText: 'SYN -> SYN/ACK -> ACK',
    now: 1000,
  });
  assert.equal(step1.length, 1);
  assert.equal(step1[0].highlightText, 'SYN -> SYN/ACK -> ACK');

  const step2 = upsertStudyNote(step1, {
    id: 'n1',
    bookId: 'network-security-guide',
    chapterIndex: 0,
    chapterTitle: 'Chapter 1: Packets',
    content: 'Updated note: verify DNS-over-HTTPS fallback',
    now: 2000,
  });
  assert.equal(step2.length, 1);
  assert.match(step2[0].content, /Updated note/);

  const step3 = deleteStudyNote(step2, 'n1');
  assert.equal(step3.length, 0);
});

test('exportStudyMarkdown generates valid markdown with highlights and notes', () => {
  const book = BOOKS[0];
  const notes = upsertStudyNote([], {
    id: 'n-md',
    bookId: book.id,
    chapterIndex: 0,
    chapterTitle: book.chapters?.[0]?.title || 'Overview',
    content: 'Check firewall egress rules.',
    highlightText: 'Egress filtering stops C2 callbacks.',
    now: 5000,
  });
  const md = exportStudyMarkdown(book, notes, [0]);
  assert.match(md, new RegExp(`# ${book.title}`));
  assert.match(md, /Ha¢ker's Dr@wer/);
  assert.match(md, /> Egress filtering stops C2 callbacks\./);
  assert.match(md, /Check firewall egress rules\./);
});

test('calculateReadingStreak counts active consecutive days accurately', () => {
  const dates = recordActivityDay(
    recordActivityDay(['2026-12-28', '2026-12-29'], '2026-12-30'),
    '2026-12-31'
  );
  const streak = calculateReadingStreak(dates, '2026-12-31');
  assert.equal(streak.currentStreak, 4);
  assert.equal(streak.longestStreak, 4);
  assert.equal(streak.totalDays, 4);

  const broken = calculateReadingStreak(['2026-12-20', '2026-12-21'], '2026-12-31');
  assert.equal(broken.currentStreak, 0);
  assert.equal(broken.longestStreak, 2);
});

test('evaluateSkillBadges unlocks domain, streak, offline, and note badges accurately', () => {
  const booksById = new Map(BOOKS.map((b) => [b.id, b]));
  const webBooks = BOOKS.filter((b) => b.category === 'Web security').slice(0, 2);
  const shelf = {
    ...DEFAULT_SHELF_STATE,
    exploredBookIds: [...webBooks.map((b) => b.id), BOOKS[0].id],
    offlineBookIds: [BOOKS[0].id],
    activityDates: ['2026-12-29', '2026-12-30', '2026-12-31'],
    notes: [
      { id: '1', bookId: BOOKS[0].id, chapterIndex: 0, chapterTitle: 'C1', content: 'A', updatedAt: 1 },
      { id: '2', bookId: BOOKS[0].id, chapterIndex: 0, chapterTitle: 'C1', content: 'B', updatedAt: 2 },
      { id: '3', bookId: BOOKS[0].id, chapterIndex: 0, chapterTitle: 'C1', content: 'C', updatedAt: 3 },
    ],
  };

  const badges = evaluateSkillBadges(shelf, booksById, '2026-12-31');
  const byId = new Map(badges.map((b) => [b.id, b]));
  assert.equal(byId.get('badge-first-read')?.unlocked, true);
  assert.equal(byId.get('badge-web')?.unlocked, true);
  assert.equal(byId.get('badge-notes')?.unlocked, true);
  assert.equal(byId.get('badge-offline')?.unlocked, true);
  assert.equal(byId.get('badge-streak')?.unlocked, true);
});

test('labs and CVE quick-lookup match cybersecurity books and MITRE tactics', () => {
  const webBook = BOOKS.find((b) => b.category === 'Web security') || BOOKS[0];
  const labs = getLabsForBook(webBook, 3);
  assert.ok(labs.length >= 1);

  const log4 = filterCves('log4j', '');
  assert.ok(log4.some((c) => c.cveId === 'CVE-2021-44228'));

  const related = findRelatedBooksForCve(log4[0], BOOKS, 3);
  assert.ok(related.length >= 1);
});
