import { BOOKS } from '../data/books';
import { BUG_BOUNTY_REPORTS } from '../data/reports';
import {
  AccessType,
  Book,
  BugBountyReport,
  CoverStyle,
  DifficultyLevel,
} from '../types/library';

interface CompactCatalogBook {
  id: string;
  t: string;
  a: string[];
  y: number;
  an?: number;
  ac: AccessType;
  c: string;
  tp?: string[];
  d?: DifficultyLevel;
  pg?: string;
  is?: string;
  ol?: string | number;
  gc?: string;
  gb?: string;
  ci?: string;
  ia?: string;
  fv?: number;
  bb?: boolean;
  u?: string;
  art?: number;
}

interface CompactCatalogReport {
  id: string;
  title: string;
  platform: string;
  vulnType: string;
  tags: string[];
  year: number;
  sourceUrl: string;
}

const COVER_STYLES: CoverStyle[] = [
  'radial-burst',
  'concentric-rings',
  'angled-shards',
  'circuit-grid',
  'stacked-layers',
  'spiral-ellipse',
  'nested-squares',
];

const ART_PALETTES = [
  { bg: '#e3dccb', accent: '#202220', text: '#151415' },
  { bg: '#102940', accent: '#63bff4', text: '#c1eaff' },
  { bg: '#d44224', accent: '#ffe4bf', text: '#fff1dd' },
  { bg: '#212122', accent: '#ffe17d', text: '#ffe17d' },
  { bg: '#b3cfc7', accent: '#38726c', text: '#182528' },
  { bg: '#2f1a28', accent: '#f0b5ac', text: '#f5c4b6' },
  { bg: '#244194', accent: '#fff2dc', text: '#fff2dc' },
];

let cachedFullCatalog: Book[] | null = null;
let cachedFullReports: BugBountyReport[] | null = null;

export async function loadFullCatalogBooks(): Promise<Book[]> {
  if (cachedFullCatalog) return cachedFullCatalog;

  try {
    const res = await fetch('/data/catalog.json', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return BOOKS;

    const raw = (await res.json()) as CompactCatalogBook[];
    if (!Array.isArray(raw)) return BOOKS;

    const curatedIds = new Set(BOOKS.map((b) => b.id));
    const curatedTitleYear = new Set(
      BOOKS.map((b) => `${b.title.trim().toLowerCase()}::${b.year}`)
    );

    const mapped: Book[] = [];
    for (const item of raw) {
      if (!item || !item.id || !item.t) continue;
      const tyKey = `${item.t.trim().toLowerCase()}::${item.y}`;
      if (curatedIds.has(item.id) || curatedTitleYear.has(tyKey)) {
        continue;
      }

      const artIdx =
        typeof item.art === 'number' && item.art >= 0 && item.art < 7
          ? item.art
          : Math.abs(item.y) % 7;

      const access: AccessType = item.ac || 'Catalog only';
      const isFullGoogle = Boolean(item.fv && item.gb);
      const hasInternetArchive = Boolean(item.ia);

      mapped.push({
        id: item.id,
        title: item.t,
        authors: item.a?.length ? item.a : ['Unknown author'],
        year: item.y || 2024,
        announced: Boolean(item.an),
        access: hasInternetArchive ? 'Read here' : access,
        category: item.c || 'Cybersecurity',
        topics: item.tp?.length ? item.tp : [item.c || 'Cybersecurity'],
        difficulty: item.d || 'Unclassified',
        pagesOrChapters:
          item.pg ||
          (hasInternetArchive
            ? 'Full book (Open Library)'
            : isFullGoogle
            ? 'Full text'
            : access === 'Preview'
            ? 'Sample'
            : 'Catalog'),
        description: hasInternetArchive
          ? `Full open-access book hosted via Open Library / Internet Archive covering ${item.c || 'cybersecurity'}. Read the complete volume directly in Ha¢ker's Dr@wer Reader.`
          : isFullGoogle
          ? `Full open-access edition via Google Books covering ${item.c || 'cybersecurity'}. Open inside Ha¢ker's Dr@wer Reader or view source record.`
          : access === 'Preview'
          ? `Previewable edition in ${item.c || 'cybersecurity'} via Google Books (${item.y}).`
          : `Bibliographic catalog record in ${item.c || 'cybersecurity'}.`,
        isbn: item.is,
        olCoverId: item.ol,
        googleCoverId: item.gc,
        googleBooksId: item.gb,
        coverImage: item.ci,
        internetArchiveId: item.ia,
        googleFullView: isFullGoogle,
        isBugBounty: Boolean(item.bb),
        externalUrl: item.u,
        coverStyle: COVER_STYLES[artIdx],
        coverPalette: ART_PALETTES[artIdx],
      });
    }

    cachedFullCatalog = [...BOOKS, ...mapped];
    return cachedFullCatalog;
  } catch {
    return BOOKS;
  }
}

export async function loadFullBugBountyReports(): Promise<BugBountyReport[]> {
  if (cachedFullReports) return cachedFullReports;

  try {
    const res = await fetch('/data/reports.json', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return BUG_BOUNTY_REPORTS;

    const raw = (await res.json()) as CompactCatalogReport[];
    if (!Array.isArray(raw)) return BUG_BOUNTY_REPORTS;

    const seenIds = new Set(BUG_BOUNTY_REPORTS.map((r) => r.id));
    const seenUrls = new Set(BUG_BOUNTY_REPORTS.map((r) => r.sourceUrl));
    const seenTitles = new Set(
      BUG_BOUNTY_REPORTS.map((r) => r.title.trim().toLowerCase())
    );

    const mapped: BugBountyReport[] = [];
    for (const item of raw) {
      if (!item || !item.title || !item.sourceUrl) continue;
      if (
        seenUrls.has(item.sourceUrl) ||
        seenTitles.has(item.title.trim().toLowerCase())
      ) {
        continue;
      }

      const uniqueId = seenIds.has(item.id) ? `idx-${item.id}` : item.id;
      seenIds.add(uniqueId);

      const primaryTag = item.vulnType || item.tags?.[0] || 'Web security';
      mapped.push({
        id: uniqueId,
        title: item.title,
        researcher: item.platform,
        platform: item.platform,
        vulnType: primaryTag,
        tags: item.tags?.length ? item.tags : [primaryTag],
        severity:
          /critical|rce|account takeover|sql injection|ssrf/i.test(item.title)
            ? 'Critical'
            : /bypass|idor|xss|escalation|csrf/i.test(item.title)
            ? 'High'
            : 'Medium',
        year: item.year || 2025,
        target: `${item.platform} Public Disclosure`,
        summary: `Public researcher write-up indexed under ${item.tags?.join(', ') || primaryTag} on ${item.platform}.`,
        impact: `Demonstrates real-world exploitation and defensive remediation for ${primaryTag}.`,
        stepsToReproduce: [
          'Open the original disclosure link to review full proof-of-concept payloads and HTTP traces.',
          'Map vulnerable endpoint boundaries and missing server-side validation controls.',
        ],
        remediation:
          'Apply strict server-side authorization checks, contextual output encoding, and input schema validation.',
        sourceUrl: item.sourceUrl,
      });
    }

    cachedFullReports = [...BUG_BOUNTY_REPORTS, ...mapped];
    return cachedFullReports;
  } catch {
    return BUG_BOUNTY_REPORTS;
  }
}
