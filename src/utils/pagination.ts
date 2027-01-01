import { Book, BookPage, Chapter } from '../types/library';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function paginateChapters(
  chapters: Chapter[],
  maxWordsPerPage = 135
): BookPage[] {
  const rawPages: Omit<BookPage, 'pageNumber' | 'totalPages'>[] = [];

  chapters.forEach((chapter, chapterIndex) => {
    const paragraphs = chapter.paragraphs.length > 0 ? chapter.paragraphs : [chapter.summary];
    const chapterChunks: string[][] = [];
    let currentChunk: string[] = [];
    let currentWords = 0;

    paragraphs.forEach((paragraph) => {
      const words = countWords(paragraph);
      const limit = chapterChunks.length === 0 ? Math.max(85, maxWordsPerPage - 25) : maxWordsPerPage;
      if (currentChunk.length > 0 && currentWords + words > limit) {
        chapterChunks.push(currentChunk);
        currentChunk = [paragraph];
        currentWords = words;
      } else {
        currentChunk.push(paragraph);
        currentWords += words;
      }
    });

    if (currentChunk.length > 0) {
      chapterChunks.push(currentChunk);
    }

    // Ensure at least 2 pages per full chapter when takeaways exist and the first page is dense
    if (
      chapterChunks.length === 1 &&
      chapter.keyTakeaways.length > 0 &&
      countWords(chapterChunks[0].join(' ')) > 95 &&
      chapterChunks[0].length >= 2
    ) {
      const splitIdx = Math.ceil(chapterChunks[0].length / 2);
      const first = chapterChunks[0].slice(0, splitIdx);
      const second = chapterChunks[0].slice(splitIdx);
      chapterChunks.splice(0, 1, first, second);
    }

    chapterChunks.forEach((chunk, chunkIdx) => {
      const isFirst = chunkIdx === 0;
      const isLast = chunkIdx === chapterChunks.length - 1;
      rawPages.push({
        chapterIndex,
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        chapterSummary: chapter.summary,
        isChapterStart: isFirst,
        isChapterEnd: isLast,
        diagram: isFirst ? chapter.diagram : undefined,
        paragraphs: chunk,
        keyTakeaways: isLast ? chapter.keyTakeaways : [],
      });
    });
  });

  const totalPages = rawPages.length;
  return rawPages.map((p, idx) => ({
    ...p,
    pageNumber: idx + 1,
    totalPages,
  }));
}

export function paginateBook(book: Book, maxWordsPerPage = 135): BookPage[] {
  if (!book.chapters || book.chapters.length === 0) return [];
  return paginateChapters(book.chapters, maxWordsPerPage);
}

export function getBookSpread(
  pages: BookPage[],
  currentPageIndex: number
): { left: BookPage | null; right: BookPage | null; spreadStart: number } {
  if (pages.length === 0) {
    return { left: null, right: null, spreadStart: 0 };
  }
  const safe = Math.max(0, Math.min(currentPageIndex, pages.length - 1));
  const spreadStart = safe % 2 === 0 ? safe : safe - 1;
  return {
    left: pages[spreadStart] ?? null,
    right: pages[spreadStart + 1] ?? null,
    spreadStart,
  };
}

export function findPageIndexForChapter(
  pages: BookPage[],
  chapterIndex: number
): number {
  const idx = pages.findIndex(
    (p) => p.chapterIndex === chapterIndex && p.isChapterStart
  );
  return idx >= 0 ? idx : 0;
}

export function parseAdvertisedChapterCount(pagesOrChapters: string): number | null {
  const match = pagesOrChapters.match(/^(\d+)\s+chapters?$/i);
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
