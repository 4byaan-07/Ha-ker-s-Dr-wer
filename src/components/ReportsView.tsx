import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ExternalLink, Search, ShieldAlert, X } from 'lucide-react';
import { CVE_INDEX, filterCves, findRelatedBooksForCve } from '../data/labsAndCves';
import { REPORT_PLATFORMS, REPORT_VULN_TYPES } from '../data/reports';
import { Book, BugBountyReport } from '../types/library';
import { filterReports } from '../utils/catalog';
import { BrandName } from './BrandName';

interface ReportsViewProps {
  reports: BugBountyReport[];
  books: Book[];
  onBrowseBugBountyBooks: () => void;
  onSelectBook: (book: Book) => void;
}

const QUICK_VULN_FILTERS = [
  'IDOR',
  'OAuth',
  'SSRF',
  'XSS',
  'CSRF',
  'Access control',
  'SQL injection',
  'Prompt injection',
  '2FA',
  'Privilege Escalation',
  'Android',
  'Cache poisoning',
  'Open redirect',
  'Information disclosure',
];

const MITRE_QUICK_FILTERS = [
  { label: 'All Tactics', value: '' },
  { label: 'Initial Access (T1190/T1195)', value: 'Initial Access' },
  { label: 'Execution (T1059/T1610)', value: 'Execution' },
  { label: 'Credential Access', value: 'Credential Access' },
  { label: 'Persistence / Web Shell', value: 'Persistence' },
];

const REPORT_BATCH = 40;

export function ReportsView({
  reports,
  books,
  onBrowseBugBountyBooks,
  onSelectBook,
}: ReportsViewProps) {
  const [subTab, setSubTab] = useState<'disclosures' | 'cve'>('disclosures');
  const [query, setQuery] = useState('');
  const [vulnType, setVulnType] = useState('');
  const [platform, setPlatform] = useState('');
  const [cveQuery, setCveQuery] = useState('');
  const [mitreFilter, setMitreFilter] = useState('');
  const [visibleCount, setVisibleCount] = useState(REPORT_BATCH);
  const [selectedReport, setSelectedReport] = useState<BugBountyReport | null>(
    null
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (selectedReport && !dlg.open) dlg.showModal();
    else if (!selectedReport && dlg.open) dlg.close();
  }, [selectedReport]);

  useEffect(() => {
    setVisibleCount(REPORT_BATCH);
  }, [query, vulnType, platform, reports]);

  const allVulnTypes = useMemo(() => {
    const set = new Set<string>(REPORT_VULN_TYPES);
    reports.forEach((r) => {
      if (r.vulnType) set.add(r.vulnType);
      r.tags?.forEach((t) => set.add(t));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [reports]);

  const allPlatforms = useMemo(() => {
    const set = new Set<string>(REPORT_PLATFORMS);
    reports.forEach((r) => {
      if (r.platform) set.add(r.platform);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [reports]);

  const filtered = useMemo(
    () => filterReports(reports, { query, vulnType, platform }),
    [reports, query, vulnType, platform]
  );

  const displayed = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const filteredCves = useMemo(
    () => filterCves(cveQuery, mitreFilter),
    [cveQuery, mitreFilter]
  );

  return (
    <section className="py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#faf9f6]">
            Reports &amp; CVE Lookup
          </h1>
          <p className="mt-1.5 text-[15px] text-[#bdbdc3] max-w-2xl tabular-nums">
            {reports.length.toLocaleString()} public bug bounty write-ups and {CVE_INDEX.length} critical CVEs cross-linked with MITRE ATT&amp;CK and matching books.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Reports and CVE mode"
            className="inline-flex p-1 rounded-[4px] bg-[#18181b] border border-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'disclosures'}
              onClick={() => setSubTab('disclosures')}
              className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap transition-colors ${
                subTab === 'disclosures'
                  ? 'bg-[#d01024] text-white'
                  : 'text-[#bdbdc3] hover:text-white'
              }`}
            >
              Disclosures ({reports.length.toLocaleString()})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'cve'}
              onClick={() => setSubTab('cve')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap transition-colors ${
                subTab === 'cve'
                  ? 'bg-[#d01024] text-white'
                  : 'text-[#bdbdc3] hover:text-white'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CVE &amp; MITRE ATT&amp;CK ({CVE_INDEX.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBrowseBugBountyBooks}
            className="px-4 py-2 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6] whitespace-nowrap shrink-0"
          >
            Bug Bounty Books
          </button>
        </div>
      </div>

      {subTab === 'cve' ? (
        <div className="space-y-6 hd-drawer-reveal">
          <div className="flex flex-col sm:flex-row gap-3 pb-5 border-b border-white/10">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#bdbdc3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="cve-search" className="sr-only">
                Search CVEs, payloads, or MITRE IDs
              </label>
              <input
                id="cve-search"
                type="search"
                value={cveQuery}
                onChange={(e) => setCveQuery(e.target.value)}
                placeholder="Search CVE-2024, Log4j, SSRF, T1190, Kubernetes..."
                className="w-full pl-9 pr-3 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6] placeholder:text-[#8e8e98]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="MITRE ATT&CK Tactics">
              {MITRE_QUICK_FILTERS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setMitreFilter(t.value)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                    mitreFilter === t.value
                      ? 'bg-[#d01024] text-white'
                      : 'bg-[#18181b] text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCves.map((cve) => {
              const related = findRelatedBooksForCve(cve, books, 2);
              return (
                <div
                  key={cve.id}
                  className="p-5 rounded-lg bg-[#18181b] border border-white/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#bdbdc3] mb-1.5 tabular-nums">
                      <span className="font-mono-code font-bold text-[#ff7886]">
                        {cve.cveId} · {cve.mitreId}
                      </span>
                      <span className="font-semibold text-[#faf9f6]">
                        CVSS {cve.cvss.toFixed(1)} · {cve.severity}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#faf9f6] leading-snug">
                      {cve.title}
                    </h2>
                    <div className="text-xs text-[#8e8e98] mt-1">
                      {cve.affectedProduct} · {cve.mitreTactic}
                    </div>
                    <p className="mt-2.5 text-sm text-[#d4d4d8] leading-relaxed">
                      {cve.summary}
                    </p>
                    <div className="mt-3 p-2.5 rounded bg-[#0e0e10] border border-white/10 font-mono-code text-xs text-[#a2f16f] overflow-x-auto">
                      {cve.payloadCue}
                    </div>
                  </div>

                  {related.length > 0 && (
                    <div className="pt-3 border-t border-white/10">
                      <div className="text-[11px] uppercase tracking-wider text-[#8e8e98] mb-2">
                        Related books in <BrandName />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {related.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => onSelectBook(b)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#232325] hover:bg-[#323236] text-xs font-semibold text-[#faf9f6] max-w-full"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#ff7886] shrink-0" aria-hidden="true" />
                            <span className="truncate">{b.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="space-y-4 mb-8 pb-6 border-b border-white/10">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#bdbdc3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="report-search" className="sr-only">
                  Search bug bounty reports
                </label>
                <input
                  id="report-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search vulnerability, target, researcher..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6] placeholder:text-[#8e8e98]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="report-vuln-select" className="sr-only">
                  Filter by vulnerability type
                </label>
                <select
                  id="report-vuln-select"
                  value={vulnType}
                  onChange={(e) => setVulnType(e.target.value)}
                  className="px-3 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6]"
                >
                  <option value="">All vulnerability types</option>
                  {allVulnTypes.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>

                <label htmlFor="report-platform-select" className="sr-only">
                  Filter by platform
                </label>
                <select
                  id="report-platform-select"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="px-3 py-2.5 rounded-[4px] bg-[#18181b] border border-white/10 text-sm text-[#faf9f6]"
                >
                  <option value="">All platforms</option>
                  {allPlatforms.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Quick vulnerability filters"
            >
              <button
                type="button"
                onClick={() => setVulnType('')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors tabular-nums ${
                  vulnType === ''
                    ? 'bg-[#d01024] text-white'
                    : 'bg-[#18181b] text-[#bdbdc3] hover:text-white'
                }`}
              >
                All ({reports.length.toLocaleString()})
              </button>
              {QUICK_VULN_FILTERS.map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVulnType(vulnType === vt ? '' : vt)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    vulnType === vt
                      ? 'bg-[#d01024] text-white'
                      : 'bg-[#18181b] text-[#bdbdc3] hover:text-white'
                  }`}
                >
                  {vt}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 rounded-lg bg-[#18181b] border border-white/10 text-center">
              <p className="text-base font-semibold text-[#faf9f6]">
                No matching write-ups found.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setVulnType('');
                  setPlatform('');
                }}
                className="mt-3 px-4 py-2 rounded bg-[#faf9f6] text-[#111113] text-sm font-bold"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayed.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => setSelectedReport(rep)}
                    className="text-left p-5 rounded-lg bg-[#18181b] hover:bg-[#202024] border border-white/10 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs text-[#bdbdc3] mb-2">
                        <span>
                          {(rep.tags && rep.tags.length > 0
                            ? rep.tags.join(' · ')
                            : rep.vulnType) +
                            ` · ${rep.platform} · ${rep.year}`}
                        </span>
                        <span className="font-semibold text-[#faf9f6] tabular-nums shrink-0">
                          {rep.severity}
                          {rep.bounty ? ` · ${rep.bounty}` : ''}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#faf9f6] leading-snug">
                        {rep.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#bdbdc3] line-clamp-2 leading-relaxed">
                        {rep.summary}
                      </p>
                    </div>
                    <div className="text-xs text-[#8e8e98]">
                      Researcher:{' '}
                      <span className="text-[#d4d4d8]">{rep.researcher}</span> · Target:{' '}
                      {rep.target}
                    </div>
                  </button>
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + REPORT_BATCH)}
                    className="px-6 py-3 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-bold text-[#faf9f6] tabular-nums transition-colors"
                  >
                    Show more ({(filtered.length - visibleCount).toLocaleString()} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="report-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          setSelectedReport(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedReport(null);
        }}
        className="m-auto w-[min(700px,94vw)] max-h-[90vh] overflow-y-auto rounded-lg bg-[#18181b] text-[#faf9f6] border border-white/10 p-0 shadow-2xl"
      >
        {selectedReport && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <span className="text-xs text-[#bdbdc3]">
                {(selectedReport.tags && selectedReport.tags.length > 0
                  ? selectedReport.tags.join(' · ')
                  : selectedReport.vulnType) +
                  ` · ${selectedReport.platform} · ${selectedReport.severity}`}
                {selectedReport.bounty ? ` · ${selectedReport.bounty}` : ''}
              </span>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report details"
                className="w-9 h-9 rounded inline-flex items-center justify-center bg-[#232325] text-[#faf9f6] hover:bg-[#323236]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2
              id="report-dialog-title"
              className="text-2xl font-bold text-[#faf9f6] leading-tight"
            >
              {selectedReport.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#bdbdc3]">
              By {selectedReport.researcher} · Target: {selectedReport.target} ·{' '}
              {selectedReport.year}
            </p>

            <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#d4d4d8]">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-1">
                  Summary
                </h3>
                <p>{selectedReport.summary}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-1">
                  Impact
                </h3>
                <p>{selectedReport.impact}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-1.5">
                  Reproduction Flow
                </h3>
                <ol className="list-decimal pl-5 space-y-1.5">
                  {selectedReport.stepsToReproduce.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#bdbdc3] mb-1">
                  Remediation
                </h3>
                <p>{selectedReport.remediation}</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <a
                href={selectedReport.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold"
              >
                <span>Open original write-up ({selectedReport.platform})</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2.5 rounded-[4px] bg-[#232325] hover:bg-[#323236] text-sm font-semibold text-[#faf9f6]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
