import crypto from 'crypto';
import type { Book, CoverStyle, DifficultyLevel } from '../src/types/library.ts';

// SHA-256 of Google Books' 128x170 "image not available" placeholder PNG (1269 bytes)
const GOOGLE_MISSING_SHA256 =
  'e3f8c414b288cbdf4e6d1e00eb6d3826157d10a5b5628b9318f726ea490eca12';

// 1x1 transparent PNG returned with 200 OK when no upstream cover exists
// so BookCover falls back cleanly to vector artwork with zero 404 console errors.
export const EMPTY_COVER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

interface CachedCover {
  expiresAt: number;
  contentType: string;
  buffer: Buffer | null;
}

const coverCache = new Map<string, CachedCover>();
const COVER_HIT_TTL_MS = 24 * 60 * 60 * 1000;
const COVER_MISS_TTL_MS = 30 * 60 * 1000;
const MAX_COVER_CACHE = 2000;

export function parseImageDimensions(
  buf: Buffer
): { width: number; height: number } | null {
  if (buf.length < 24) return null;

  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }

  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return {
      width: buf.readUInt16LE(6),
      height: buf.readUInt16LE(8),
    };
  }

  // JPEG SOF0 / SOF1 / SOF2
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] === 0xff) {
        const marker = buf[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(i + 5),
            width: buf.readUInt16BE(i + 7),
          };
        }
        if (marker !== 0x00 && marker !== 0xff && marker !== 0xd9) {
          const segLen = buf.readUInt16BE(i + 2);
          if (segLen < 2) break;
          i += 2 + segLen;
          continue;
        }
      }
      i++;
    }
    return buf.length >= 1600 ? { width: 128, height: 180 } : null;
  }

  // WebP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return buf.length >= 1600 ? { width: 128, height: 180 } : null;
  }

  return null;
}

export function isUsableCoverBuffer(buf: Buffer, contentType: string): boolean {
  if (!contentType.toLowerCase().startsWith('image/')) return false;
  if (buf.length < 1500) return false;

  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (sha === GOOGLE_MISSING_SHA256) return false;

  const dims = parseImageDimensions(buf);
  if (!dims) return false;
  return dims.width >= 25 && dims.height >= 40;
}

export function buildCoverCandidateUrls(params: {
  ol?: string;
  gc?: string;
  isbn?: string;
  ia?: string;
}): string[] {
  const urls: string[] = [];

  const ol = (params.ol || '').trim();
  if (/^\d{1,12}$/.test(ol)) {
    urls.push(`https://covers.openlibrary.org/b/id/${ol}-M.jpg?default=false`);
  }

  const gc = (params.gc || '').trim();
  if (/^[a-zA-Z0-9_-]{4,40}$/.test(gc)) {
    urls.push(
      `https://books.google.com/books/content?id=${encodeURIComponent(
        gc
      )}&printsec=frontcover&img=1&zoom=1`
    );
  }

  const ia = (params.ia || '').trim();
  if (/^[a-zA-Z0-9._-]{3,120}$/.test(ia)) {
    urls.push(`https://archive.org/services/img/${encodeURIComponent(ia)}`);
  }

  const isbn = (params.isbn || '').replace(/[^0-9Xx]/g, '').trim();
  if (isbn.length === 10 || isbn.length === 13) {
    urls.push(
      `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(
        isbn
      )}-M.jpg?default=false`
    );
  }

  return urls;
}

function setCoverCache(key: string, entry: CachedCover) {
  if (coverCache.size >= MAX_COVER_CACHE) {
    const oldest = coverCache.keys().next().value;
    if (oldest) coverCache.delete(oldest);
  }
  coverCache.set(key, entry);
}

export async function resolveBookCover(params: {
  ol?: string;
  gc?: string;
  isbn?: string;
  ia?: string;
}): Promise<{ buffer: Buffer; contentType: string }> {
  const urls = buildCoverCandidateUrls(params);
  if (urls.length === 0) {
    return { buffer: EMPTY_COVER_PNG, contentType: 'image/png' };
  }

  const cacheKey = urls.join('|');
  const cached = coverCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.buffer
      ? { buffer: cached.buffer, contentType: cached.contentType }
      : { buffer: EMPTY_COVER_PNG, contentType: 'image/png' };
  }

  for (const url of urls) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      const upstream = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'image/jpeg,image/png,image/webp,*/*',
        },
      });
      if (!upstream.ok) continue;

      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      const buf = Buffer.from(await upstream.arrayBuffer());
      if (isUsableCoverBuffer(buf, contentType)) {
        setCoverCache(cacheKey, {
          expiresAt: Date.now() + COVER_HIT_TTL_MS,
          contentType: contentType.split(';')[0] || 'image/jpeg',
          buffer: buf,
        });
        return {
          buffer: buf,
          contentType: contentType.split(';')[0] || 'image/jpeg',
        };
      }
    } catch {
      // Try next fallback candidate cleanly
    } finally {
      clearTimeout(timer);
    }
  }

  setCoverCache(cacheKey, {
    expiresAt: Date.now() + COVER_MISS_TTL_MS,
    contentType: 'image/png',
    buffer: null,
  });
  return { buffer: EMPTY_COVER_PNG, contentType: 'image/png' };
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

const KNOWN_TOPICS = [
  'Web security',
  'Cloud security',
  'Secure development',
  'Forensics',
  'Privacy & risk',
  'Systems',
  'Cryptography',
  'Security testing',
  'Network security',
  'Security operations',
  'Cybersecurity',
];

export function inferSecurityTopic(text: string, fallback = 'Cybersecurity'): string {
  const t = text.toLowerCase();
  if (/bug bounty|penetration|pentest|ethical hack|metasploit|burp|xss|sqli|web hack|api security|oauth|graphql/.test(t)) {
    return 'Web security';
  }
  if (/cloud|aws|azure|gcp|kubernetes|docker|container|devsecops|serverless/.test(t)) {
    return 'Cloud security';
  }
  if (/crypt|cipher|tls|ssl|pki|post-quantum|zero-knowledge|block cipher|key management/.test(t)) {
    return 'Cryptography';
  }
  if (/forensic|malware|reverse engineer|dfir|incident|memory|disassembl|ransomware/.test(t)) {
    return 'Forensics';
  }
  if (/network|firewall|tcp|dns|wireguard|wifi|wireless|protocol|routing|zero trust/.test(t)) {
    return 'Network security';
  }
  if (/privacy|gdpr|compliance|risk|governance|audit|iso 27001|nist/.test(t)) {
    return 'Privacy & risk';
  }
  if (/secure coding|secure software|threat model|appsec|ssdlc|sdlc|devsec/.test(t)) {
    return 'Secure development';
  }
  if (/soc|siem|threat hunt|threat intel|mitre|detection|blue team|splunk/.test(t)) {
    return 'Security operations';
  }
  if (/linux|kernel|hardware|embedded|iot|firmware|assembly|exploit/.test(t)) {
    return 'Systems';
  }
  if (/testing|fuzzing|red team|offensive|osint/.test(t)) {
    return 'Security testing';
  }
  return KNOWN_TOPICS.includes(fallback) ? fallback : 'Cybersecurity';
}

export interface DiscoverResult {
  ok: boolean;
  page: number;
  hasMore: boolean;
  totalEstimated: number;
  books: Book[];
}

export async function discoverOpenCyberBooks(params: {
  query?: string;
  page?: number;
  limit?: number;
}): Promise<DiscoverResult> {
  const rawQuery = (params.query || '').trim().slice(0, 120);
  const page = Math.max(1, Math.min(200, Math.floor(params.page || 1)));
  const limit = Math.max(6, Math.min(30, Math.floor(params.limit || 24)));

  const effectiveQuery = rawQuery
    ? `${rawQuery} (cybersecurity OR "computer security" OR "network security" OR cryptography OR hacking OR "information security" OR malware)`
    : '(cybersecurity OR "computer security" OR "network security" OR cryptography OR "web security" OR "penetration testing" OR malware OR forensics)';

  const half = Math.ceil(limit / 2);
  const olUrl = new URL('https://openlibrary.org/search.json');
  olUrl.searchParams.set(
    'q',
    rawQuery
      ? `${rawQuery} (cybersecurity OR "computer security" OR cryptography OR network OR hacking OR linux)`
      : 'cybersecurity OR "computer security" OR "network security" OR cryptography OR "penetration testing" OR "computer hacking"'
  );
  olUrl.searchParams.set('has_fulltext', 'true');
  olUrl.searchParams.set('page', String(page));
  olUrl.searchParams.set('limit', String(half));

  const iaUrl = new URL('https://archive.org/advancedsearch.php');
  iaUrl.searchParams.set(
    'q',
    `${effectiveQuery} AND mediatype:texts AND NOT access-restricted-item:true`
  );
  iaUrl.searchParams.append('fl[]', 'identifier');
  iaUrl.searchParams.append('fl[]', 'title');
  iaUrl.searchParams.append('fl[]', 'creator');
  iaUrl.searchParams.append('fl[]', 'year');
  iaUrl.searchParams.append('fl[]', 'subject');
  iaUrl.searchParams.append('fl[]', 'description');
  iaUrl.searchParams.set('rows', String(half));
  iaUrl.searchParams.set('page', String(page));
  iaUrl.searchParams.set('output', 'json');

  const [olRes, iaRes] = await Promise.allSettled([
    fetch(olUrl.toString(), { signal: AbortSignal.timeout(6500) }).then((r) =>
      r.ok ? r.json() : null
    ),
    fetch(iaUrl.toString(), { signal: AbortSignal.timeout(6500) }).then((r) =>
      r.ok ? r.json() : null
    ),
  ]);

  const discovered: Book[] = [];
  const seenKeys = new Set<string>();
  let totalEstimated = 0;

  if (olRes.status === 'fulfilled' && olRes.value && typeof olRes.value === 'object') {
    const olData = olRes.value as {
      numFound?: number;
      docs?: Array<Record<string, unknown>>;
    };
    totalEstimated += typeof olData.numFound === 'number' ? olData.numFound : 0;

    for (const d of olData.docs || []) {
      const title = typeof d.title === 'string' ? d.title.trim() : '';
      const iaList = Array.isArray(d.ia) ? (d.ia as string[]) : [];
      const iaId = typeof iaList[0] === 'string' ? iaList[0].trim() : '';
      if (!title || !iaId) continue;

      const dedupeKey = `${title.toLowerCase()}::${iaId}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const year =
        typeof d.first_publish_year === 'number' && d.first_publish_year > 1950
          ? d.first_publish_year
          : 2020;
      const artIdx = Math.abs(year) % 7;
      const category = inferSecurityTopic(title, 'Cybersecurity');
      const authors = Array.isArray(d.author_name)
        ? (d.author_name as string[]).slice(0, 3)
        : ['Open Library Contributor'];
      const isbns = Array.isArray(d.isbn) ? (d.isbn as string[]) : [];
      const olCoverId = typeof d.cover_i === 'number' ? d.cover_i : undefined;
      const workKey = typeof d.key === 'string' ? d.key.replace('/works/', '') : iaId;

      discovered.push({
        id: `ol-live-${workKey}`,
        title,
        authors: authors.length ? authors : ['Open Library Author'],
        year,
        access: 'Read here',
        category,
        topics: [category, 'Open Library', 'Full Text'],
        difficulty: 'Intermediate' as DifficultyLevel,
        pagesOrChapters: 'Full book (Open Library)',
        description: `Full open-access edition from Open Library & Internet Archive (${year}). Click Read full book to browse every page directly inside HackFlix.`,
        isbn: isbns[0],
        olCoverId,
        internetArchiveId: iaId,
        isBugBounty: /bug bounty|web security|penetration|api security|hacking/i.test(title),
        externalUrl: `https://archive.org/details/${encodeURIComponent(iaId)}`,
        coverStyle: COVER_STYLES[artIdx],
        coverPalette: ART_PALETTES[artIdx],
      });
    }
  }

  if (iaRes.status === 'fulfilled' && iaRes.value && typeof iaRes.value === 'object') {
    const iaData = iaRes.value as {
      response?: {
        numFound?: number;
        docs?: Array<Record<string, unknown>>;
      };
    };
    totalEstimated +=
      typeof iaData.response?.numFound === 'number'
        ? iaData.response.numFound
        : 0;

    for (const d of iaData.response?.docs || []) {
      const identifier = typeof d.identifier === 'string' ? d.identifier.trim() : '';
      const rawTitle = Array.isArray(d.title)
        ? String(d.title[0] || '')
        : typeof d.title === 'string'
        ? d.title
        : '';
      const title = rawTitle.trim();
      if (!identifier || !title) continue;

      const dedupeKey = `${title.toLowerCase()}::${identifier}`;
      if (seenKeys.has(dedupeKey) || discovered.some((b) => b.internetArchiveId === identifier)) {
        continue;
      }
      seenKeys.add(dedupeKey);

      const yearRaw = Number.parseInt(String(d.year || '2020'), 10);
      const year = Number.isFinite(yearRaw) && yearRaw > 1950 ? yearRaw : 2020;
      const artIdx = Math.abs(year) % 7;
      const subjectText = Array.isArray(d.subject)
        ? d.subject.join(' ')
        : typeof d.subject === 'string'
        ? d.subject
        : '';
      const category = inferSecurityTopic(`${title} ${subjectText}`, 'Cybersecurity');
      const creatorRaw = Array.isArray(d.creator)
        ? (d.creator as string[]).slice(0, 3)
        : typeof d.creator === 'string'
        ? [d.creator]
        : ['Internet Archive Contributor'];
      const rawDesc = Array.isArray(d.description)
        ? String(d.description[0] || '')
        : typeof d.description === 'string'
        ? d.description
        : '';
      const cleanDesc = rawDesc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

      discovered.push({
        id: `ia-live-${identifier}`,
        title,
        authors: creatorRaw.filter(Boolean).length ? creatorRaw : ['Open Access Author'],
        year,
        access: 'Read here',
        category,
        topics: [category, 'Internet Archive', 'Full Text'],
        difficulty: 'Intermediate' as DifficultyLevel,
        pagesOrChapters: 'Full book (Archive.org)',
        description:
          cleanDesc.slice(0, 320) ||
          `Unrestricted open-access cybersecurity text (${year}) hosted on Internet Archive. Read inside HackFlix Reader.`,
        internetArchiveId: identifier,
        isBugBounty: /bug bounty|web security|penetration|api security|hacking/i.test(title),
        externalUrl: `https://archive.org/details/${encodeURIComponent(identifier)}`,
        coverStyle: COVER_STYLES[artIdx],
        coverPalette: ART_PALETTES[artIdx],
      });
    }
  }

  return {
    ok: true,
    page,
    hasMore: discovered.length >= 4 && page * limit < Math.max(totalEstimated, 500),
    totalEstimated,
    books: discovered,
  };
}
