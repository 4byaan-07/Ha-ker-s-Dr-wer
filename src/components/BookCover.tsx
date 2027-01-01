import { useEffect, useMemo, useState } from 'react';
import { Book } from '../types/library';

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
}

export function getBookCoverSrc(book: Book): string | null {
  if (book.coverImage) return book.coverImage;

  const params = new URLSearchParams();
  if (book.olCoverId) params.set('ol', String(book.olCoverId));
  const gc = book.googleCoverId || book.googleBooksId;
  if (gc) params.set('gc', gc);
  if (book.internetArchiveId) params.set('ia', book.internetArchiveId);
  if (book.isbn) params.set('isbn', book.isbn);

  const qs = params.toString();
  return qs ? `/api/books/cover?${qs}` : null;
}

function CoverPattern({ book }: { book: Book }) {
  const { accent } = book.coverPalette;
  switch (book.coverStyle) {
    case 'concentric-rings':
      return (
        <svg viewBox="0 0 180 180" className="w-[78%] h-auto" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => {
            const angle = (i * Math.PI * 2) / 18;
            const cx = 90 + Math.cos(angle) * 28;
            const cy = 90 + Math.sin(angle) * 28;
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="38"
                fill="none"
                stroke={accent}
                strokeWidth="1.2"
                strokeOpacity="0.85"
              />
            );
          })}
        </svg>
      );

    case 'spiral-ellipse':
      return (
        <svg viewBox="0 0 180 180" className="w-[76%] h-auto" aria-hidden="true">
          {Array.from({ length: 15 }).map((_, i) => {
            const scale = 1 - i * 0.055;
            const offset = i * 2.1;
            return (
              <ellipse
                key={i}
                cx={90 + offset * 0.55}
                cy={90 + offset * 0.7}
                rx={64 * scale}
                ry={74 * scale}
                transform={`rotate(-18 ${90 + offset * 0.55} ${90 + offset * 0.7})`}
                fill="none"
                stroke={accent}
                strokeWidth="1.3"
                strokeOpacity="0.9"
              />
            );
          })}
        </svg>
      );

    case 'stacked-layers':
      return (
        <svg viewBox="0 0 180 180" className="w-[76%] h-auto" aria-hidden="true">
          {[5, 4, 3, 2, 1, 0].map((layer) => {
            const y = 38 + layer * 16;
            const isTop = layer === 0;
            return (
              <polygon
                key={layer}
                points={`90,${y} 152,${y + 28} 90,${y + 56} 28,${y + 28}`}
                fill={isTop ? '#e6e8d5' : '#4a7a76'}
                fillOpacity={isTop ? 0.95 : 0.65 - layer * 0.06}
                stroke="#111c1b"
                strokeWidth="1.4"
              />
            );
          })}
        </svg>
      );

    case 'nested-squares':
      return (
        <svg viewBox="0 0 180 180" className="w-[74%] h-auto" aria-hidden="true">
          {Array.from({ length: 11 }).map((_, i) => {
            const s = 128 - i * 10;
            const pos = (180 - s) / 2;
            const rot = i * 6.5;
            return (
              <rect
                key={i}
                x={pos}
                y={pos}
                width={s}
                height={s}
                transform={`rotate(${rot} 90 90)`}
                fill="none"
                stroke={accent}
                strokeWidth="1.25"
                strokeOpacity="0.88"
              />
            );
          })}
        </svg>
      );

    case 'angled-shards':
      return (
        <svg viewBox="0 0 180 180" className="w-[82%] h-auto" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 18 + i * 24;
            return (
              <polygon
                key={i}
                points={`${x},148 ${x + 14},32 ${x + 28},32 ${x + 12},148`}
                fill={i % 2 === 0 ? accent : '#1e1612'}
                fillOpacity={i % 2 === 0 ? 0.92 : 0.72}
              />
            );
          })}
        </svg>
      );

    case 'radial-burst':
      return (
        <svg viewBox="0 0 180 180" className="w-[76%] h-auto" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i * Math.PI * 2) / 24;
            const x2 = 90 + Math.cos(a) * 68;
            const y2 = 90 + Math.sin(a) * 68;
            return (
              <line
                key={i}
                x1="90"
                y1="90"
                x2={x2}
                y2={y2}
                stroke={accent}
                strokeWidth="1.5"
                strokeOpacity="0.85"
              />
            );
          })}
          <circle cx="90" cy="90" r="22" fill={book.coverPalette.bg} stroke={accent} strokeWidth="2" />
        </svg>
      );

    case 'circuit-grid':
      return (
        <svg viewBox="0 0 180 180" className="w-[76%] h-auto" aria-hidden="true">
          {[36, 66, 96, 126, 150].map((pos) => (
            <g key={pos}>
              <line x1="24" y1={pos} x2="156" y2={pos} stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
              <line x1={pos} y1="24" x2={pos} y2="156" stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
            </g>
          ))}
          <path
            d="M36 126H66V66H126V96H150"
            fill="none"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="36" cy="126" r="4" fill={accent} />
          <circle cx="66" cy="66" r="4" fill={accent} />
          <circle cx="126" cy="96" r="4" fill={accent} />
          <circle cx="150" cy="96" r="4" fill={accent} />
        </svg>
      );

    case 'wave-horizon':
      return (
        <svg viewBox="0 0 180 180" className="w-[82%] h-auto" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => {
            const y = 36 + i * 11;
            return (
              <path
                key={i}
                d={`M16 ${y} Q 54 ${y - 16}, 90 ${y} T 164 ${y}`}
                fill="none"
                stroke={accent}
                strokeWidth="1.5"
                strokeOpacity={0.95 - i * 0.06}
              />
            );
          })}
        </svg>
      );
  }
}

export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const coverSrc = useMemo(() => getBookCoverSrc(book), [book]);
  const [photoState, setPhotoState] = useState<'loading' | 'ready' | 'fallback'>(() =>
    coverSrc ? 'loading' : 'fallback'
  );

  useEffect(() => {
    setPhotoState(coverSrc ? 'loading' : 'fallback');
  }, [coverSrc, book.id]);

  const titleSize =
    size === 'lg'
      ? 'text-[17px] leading-[1.22]'
      : size === 'sm'
      ? 'text-[13px] leading-[1.2]'
      : 'text-[15px] leading-[1.22]';

  const showPhoto = Boolean(coverSrc) && photoState !== 'fallback';

  return (
    <div
      className="relative w-full aspect-[3/4] rounded-[4px] overflow-hidden flex flex-col justify-between p-3.5 sm:p-4 select-none shadow-md"
      style={{
        backgroundColor: book.coverPalette.bg,
        color: book.coverPalette.text,
      }}
    >
      <div className="relative z-10">
        <strong className={`block font-bold line-clamp-3 tracking-[-0.015em] ${titleSize}`}>
          {book.title}
        </strong>
      </div>

      <div className="flex items-center justify-center my-auto py-1">
        <CoverPattern book={book} />
      </div>

      <div className="relative z-10 text-[12px] font-medium opacity-85 truncate">
        {book.authors[0] || book.category}
      </div>

      {showPhoto && coverSrc && (
        <img
          src={coverSrc}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth < 25 || img.naturalHeight < 40) {
              setPhotoState('fallback');
            } else {
              setPhotoState('ready');
            }
          }}
          onError={() => setPhotoState('fallback')}
          className={`absolute inset-0 w-full h-full object-cover z-20 transition-opacity duration-200 bg-[#141417] ${
            photoState === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
