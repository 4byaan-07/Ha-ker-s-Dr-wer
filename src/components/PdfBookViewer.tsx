import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Download,
  ExternalLink,
  FileText,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfBookViewerProps {
  title: string;
  sourceUrl?: string;
  downloadUrl?: string;
  fileData?: Uint8Array;
  initialPage?: number;
  bookmarkedPages?: number[];
  onPageChange?: (pageNum: number, totalPages: number) => void;
  onToggleBookmarkPage?: (pageNum: number) => void;
  externalSourceLink?: string;
}

interface OutlineOption {
  label: string;
  pageNumber: number;
}

export function PdfBookViewer({
  title,
  sourceUrl,
  downloadUrl,
  fileData,
  initialPage = 1,
  bookmarkedPages = [],
  onPageChange,
  onToggleBookmarkPage,
  externalSourceLink,
}: PdfBookViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(initialPage);
  const [pageInput, setPageInput] = useState(String(initialPage));
  const [zoom, setZoom] = useState(1);
  const [plainTextMode, setPlainTextMode] = useState(false);
  const [pageText, setPageText] = useState('');
  const [outlines, setOutlines] = useState<OutlineOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setOutlines([]);

    const src = fileData ? { data: fileData } : { url: sourceUrl };
    if (!fileData && !sourceUrl) {
      setError('No PDF source was provided for this book.');
      setLoading(false);
      return;
    }

    const loadingTask = pdfjsLib.getDocument({
      ...src,
      enableXfa: false,
      stopAtErrors: false,
    });

    loadingTask.promise
      .then(async (pdfDoc) => {
        if (cancelled) {
          void pdfDoc.cleanup();
          return;
        }
        docRef.current = pdfDoc;
        const total = pdfDoc.numPages;
        setNumPages(total);
        const startPage = Math.max(1, Math.min(initialPage, total));
        setPageNumber(startPage);
        setPageInput(String(startPage));
        onPageChange?.(startPage, total);

        // Extract top-level PDF outline if available
        try {
          const rawOutline = await pdfDoc.getOutline();
          if (rawOutline && rawOutline.length > 0) {
            const parsed: OutlineOption[] = [];
            for (const item of rawOutline.slice(0, 60)) {
              try {
                let dest = item.dest;
                if (typeof dest === 'string') {
                  dest = await pdfDoc.getDestination(dest);
                }
                if (Array.isArray(dest) && dest[0] !== undefined) {
                  const idx =
                    typeof dest[0] === 'number'
                      ? dest[0]
                      : await pdfDoc.getPageIndex(dest[0]);
                  parsed.push({
                    label: item.title || `Section ${parsed.length + 1}`,
                    pageNumber: idx + 1,
                  });
                }
              } catch {
                // Skip unresolvable outline destination
              }
            }
            if (!cancelled && parsed.length > 0) {
              setOutlines(parsed);
            }
          }
        } catch {
          // Non-fatal outline parse error
        }

        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            'Unable to render this PDF right now. You can open or download the original edition using the link below.'
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
      if (docRef.current) {
        void docRef.current.cleanup();
        docRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl, fileData]);

  useEffect(() => {
    const doc = docRef.current;
    if (!doc || loading || numPages === 0) return;

    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;
    setRendering(true);

    doc
      .getPage(pageNumber)
      .then(async (page) => {
        if (cancelled) return;

        if (plainTextMode) {
          const textContent = await page.getTextContent();
          if (cancelled) return;
          const items = textContent.items as Array<{
            str?: string;
            hasEOL?: boolean;
          }>;
          const lines: string[] = [];
          let current = '';
          for (const item of items) {
            current += item.str || '';
            if (item.hasEOL) {
              lines.push(current.trim());
              current = '';
            } else {
              current += ' ';
            }
          }
          if (current.trim()) lines.push(current.trim());
          setPageText(lines.filter(Boolean).join('\n'));
          setRendering(false);
          return;
        }

        const canvas = canvasRef.current;
        const container = stageRef.current;
        if (!canvas || !container) {
          setRendering(false);
          return;
        }

        const unscaledViewport = page.getViewport({ scale: 1 });
        const containerWidth = Math.max(300, container.clientWidth - 16);
        const fitScale = Math.min(2.2, containerWidth / unscaledViewport.width);
        const scale = Math.max(0.5, fitScale * zoom);
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        const viewport = page.getViewport({ scale });
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setRendering(false);
          return;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
        if (!cancelled) setRendering(false);
      })
      .catch(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pageNumber, zoom, plainTextMode, loading, numPages]);

  const jumpToPage = (target: number) => {
    if (!Number.isFinite(target) || numPages === 0) return;
    const clamped = Math.max(1, Math.min(Math.floor(target), numPages));
    setPageNumber(clamped);
    setPageInput(String(clamped));
    onPageChange?.(clamped, numPages);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') jumpToPage(pageNumber + 1);
      if (e.key === 'ArrowLeft') jumpToPage(pageNumber - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isBookmarked = bookmarkedPages.includes(pageNumber);

  const pageRangeOptions =
    outlines.length > 0
      ? outlines
      : Array.from({ length: Math.ceil(numPages / 10) }, (_, i) => {
          const start = i * 10 + 1;
          const end = Math.min(start + 9, numPages);
          return { label: `Pages ${start}–${end}`, pageNumber: start };
        });

  if (loading) {
    return (
      <div className="p-10 rounded-lg bg-[#18181b] border border-white/10 text-center">
        <p className="text-base font-semibold text-[#faf9f6]">
          Loading complete PDF book ({title})...
        </p>
        <p className="mt-1.5 text-sm text-[#bdbdc3]">
          Preparing full page index and outline for interactive reading.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 rounded-lg bg-[#18181b] border border-white/10 text-center space-y-3">
        <p className="text-base font-semibold text-[#faf9f6]">{error}</p>
        {externalSourceLink && (
          <a
            href={externalSourceLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#d01024] text-white text-sm font-bold"
          >
            <span>Open original publication</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* PDF Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#18181b] border border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Contents and bookmarks"
            value=""
            onChange={(e) => {
              if (e.target.value) jumpToPage(Number(e.target.value));
            }}
            className="max-w-[230px] px-2.5 py-1.5 rounded bg-[#0e0e10] border border-white/15 text-xs text-[#faf9f6]"
          >
            <option value="">Contents &amp; bookmarks ({numPages}p)</option>
            {bookmarkedPages
              .slice()
              .sort((a, b) => a - b)
              .map((p) => (
                <option key={`bm-${p}`} value={p}>
                  ★ Bookmark · Page {p}
                </option>
              ))}
            {pageRangeOptions.map((item, idx) => (
              <option key={`out-${idx}`} value={item.pageNumber}>
                {item.label} (p. {item.pageNumber})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => jumpToPage(pageNumber - 1)}
            aria-label="Previous PDF page"
            className="p-2 rounded bg-[#232325] hover:bg-[#323236] disabled:opacity-40 text-[#faf9f6]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              jumpToPage(Number(pageInput));
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#bdbdc3] tabular-nums"
          >
            <label htmlFor="pdf-page-input" className="sr-only">
              Page number
            </label>
            <input
              id="pdf-page-input"
              type="number"
              min={1}
              max={numPages}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => jumpToPage(Number(pageInput))}
              className="w-16 px-2 py-1 rounded bg-[#0e0e10] border border-white/15 text-center text-xs text-[#faf9f6]"
            />
            <span>/ {numPages}</span>
          </form>

          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => jumpToPage(pageNumber + 1)}
            aria-label="Next PDF page"
            className="p-2 rounded bg-[#232325] hover:bg-[#323236] disabled:opacity-40 text-[#faf9f6]"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!plainTextMode && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="p-1.5 rounded bg-[#232325] hover:bg-[#323236] text-[#faf9f6]"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="p-1.5 rounded bg-[#232325] hover:bg-[#323236] text-[#faf9f6]"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setPlainTextMode((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{plainTextMode ? 'Page view' : 'Text view'}</span>
          </button>

          {onToggleBookmarkPage && (
            <button
              type="button"
              onClick={() => onToggleBookmarkPage(pageNumber)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                isBookmarked
                  ? 'bg-[#d01024] text-white'
                  : 'bg-[#232325] hover:bg-[#323236] text-[#faf9f6]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          )}

          {downloadUrl && (
            <a
              href={downloadUrl}
              download={`${title.replace(/[\\/:*?"<>|]/g, '-')}.pdf`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          )}
        </div>
      </div>

      {/* PDF Page Canvas / Extracted Text Surface */}
      <div
        ref={stageRef}
        className="w-full flex flex-col items-center justify-center rounded-lg bg-[#141417] border border-white/10 p-3 sm:p-5 overflow-x-auto min-h-[540px]"
        aria-busy={rendering}
      >
        {plainTextMode ? (
          <div className="w-full max-w-3xl text-left space-y-3 text-sm sm:text-base leading-relaxed text-[#e4e4e7] whitespace-pre-wrap">
            {pageText || 'No selectable text detected on this page. Switch to Page view to inspect scanned artwork.'}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="rounded shadow-xl bg-white max-w-full"
          />
        )}
      </div>

      {/* Bottom Prev/Next Navigation */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <button
          type="button"
          disabled={pageNumber <= 1}
          onClick={() => jumpToPage(pageNumber - 1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] disabled:opacity-40 text-sm font-semibold text-[#faf9f6]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous page</span>
        </button>
        <span className="text-xs font-semibold text-[#bdbdc3] tabular-nums">
          Page {pageNumber} of {numPages}
        </span>
        <button
          type="button"
          disabled={pageNumber >= numPages}
          onClick={() => jumpToPage(pageNumber + 1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#faf9f6] hover:bg-white disabled:opacity-40 text-sm font-bold text-[#111113]"
        >
          <span>Next page</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
