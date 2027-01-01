import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS } from '../data/books';
import { LEARNING_PATHS } from '../data/paths';
import { BUG_BOUNTY_REPORTS } from '../data/reports';
import {
  DEFAULT_FILTER,
  decodeSharedList,
  encodeSharedList,
  filterBooks,
  filterReports,
  formatBookYear,
  parseHashRoute,
} from './catalog';
import {
  findPageIndexForChapter,
  getBookSpread,
  paginateBook,
  parseAdvertisedChapterCount,
} from './pagination';

test('filterBooks narrows by search query, topic, and access level', () => {
  const networkBooks = filterBooks(BOOKS, {
    ...DEFAULT_FILTER,
    query: 'Network Security',
  });
  assert.ok(networkBooks.length >= 1);
  assert.equal(networkBooks[0].id, 'network-security-guide');

  const bugBounty = filterBooks(BOOKS, {
    ...DEFAULT_FILTER,
    bugBountyOnly: true,
  });
  assert.ok(bugBounty.length >= 5);
  assert.ok(bugBounty.every((b) => b.isBugBounty === true));

  const readHere = filterBooks(BOOKS, {
    ...DEFAULT_FILTER,
    access: 'Read here',
  });
  assert.equal(readHere.length, 12);
});

test('every book in catalog has unique id and complete readable chapters & pages', () => {
  const seenIds = new Set<string>();
  for (const book of BOOKS) {
    assert.equal(seenIds.has(book.id), false, `Duplicate book id: ${book.id}`);
    seenIds.add(book.id);

    assert.ok(
      book.chapters && book.chapters.length >= 2,
      `Book ${book.id} should have at least 2 complete chapters`
    );

    const pages = paginateBook(book);
    assert.ok(
      pages.length >= 2,
      `Book ${book.id} should paginate into at least 2 pages`
    );
    assert.equal(pages[0].pageNumber, 1);
    assert.equal(pages[pages.length - 1].pageNumber, pages.length);

    if (book.access === 'Read here') {
      if (book.pdfId) {
        assert.ok(
          book.pdfId.length > 0,
          `PDF book ${book.id} should define a non-empty pdfId`
        );
      } else {
        const advertised = parseAdvertisedChapterCount(book.pagesOrChapters);
        assert.ok(
          advertised !== null,
          `Read here book ${book.id} should advertise exact chapter count`
        );
        assert.equal(
          book.chapters.length,
          advertised,
          `Book ${book.id} advertised ${advertised} chapters but has ${book.chapters.length}`
        );
      }
    }
  }
});

test('all learning path book references resolve cleanly in BOOKS', () => {
  const ids = new Set(BOOKS.map((b) => b.id));
  for (const path of LEARNING_PATHS) {
    assert.ok(path.bookIds.length >= 3);
    for (const id of path.bookIds) {
      assert.equal(ids.has(id), true, `Missing book id ${id} in path ${path.id}`);
    }
  }
});

test('pagination spreads pair pages accurately and find chapter start pages', () => {
  const book = BOOKS[0];
  const pages = paginateBook(book);
  const firstSpread = getBookSpread(pages, 0);
  assert.equal(firstSpread.left?.pageNumber, 1);
  assert.equal(firstSpread.right?.pageNumber, 2);
  assert.equal(firstSpread.spreadStart, 0);

  const oddTargetSpread = getBookSpread(pages, 3);
  assert.equal(oddTargetSpread.left?.pageNumber, 3);
  assert.equal(oddTargetSpread.right?.pageNumber, 4);

  const ch2Start = findPageIndexForChapter(pages, 1);
  assert.equal(pages[ch2Start].chapterNumber, 2);
  assert.equal(pages[ch2Start].isChapterStart, true);
});

test('filterBooks excludes announced titles when includeAnnounced is false', () => {
  const withoutAnnounced = filterBooks(BOOKS, {
    ...DEFAULT_FILTER,
    includeAnnounced: false,
  });
  assert.ok(withoutAnnounced.every((b) => !b.announced));
});

test('filterReports matches vulnerability type and platform accurately', () => {
  const idorReports = filterReports(BUG_BOUNTY_REPORTS, {
    query: '',
    vulnType: 'IDOR',
    platform: '',
  });
  assert.ok(idorReports.length >= 1);
  assert.ok(idorReports.every((r) => r.vulnType === 'IDOR'));

  const h1Reports = filterReports(BUG_BOUNTY_REPORTS, {
    query: '',
    vulnType: '',
    platform: 'HackerOne',
  });
  assert.ok(h1Reports.length >= 2);
});

test('shared list encode and decode round-trips faithfully', () => {
  const token = encodeSharedList('Security Essentials', ['network-security-guide', 'nist-zero-trust']);
  const decoded = decodeSharedList(token);
  assert.deepEqual(decoded, {
    listName: 'Security Essentials',
    bookIds: ['network-security-guide', 'nist-zero-trust'],
  });
});

test('parseHashRoute handles standard routes and reader chapters', () => {
  assert.deepEqual(parseHashRoute('#reports'), { page: 'reports' });
  assert.deepEqual(parseHashRoute('#browse/here'), { page: 'browse', preset: 'here' });
  assert.deepEqual(parseHashRoute('#read/network-security-guide/2'), {
    page: 'read',
    bookId: 'network-security-guide',
    chapterIndex: 2,
  });
});

test('formatBookYear appends announced for upcoming books', () => {
  assert.equal(formatBookYear({ year: 2026 }), '2026');
  assert.equal(formatBookYear({ year: 2027, announced: true }), '2027 announced');
});
