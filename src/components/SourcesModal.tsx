import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CREATOR_PROFILE } from '../data/creator';
import { BrandName } from './BrandName';

interface SourcesModalProps {
  open: boolean;
  onClose: () => void;
  onClearData: () => void;
}

export function SourcesModal({ open, onClose, onClearData }: SourcesModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    else if (!open && dlg.open) dlg.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sources-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(560px,92vw)] rounded-lg bg-[#18181b] text-[#faf9f6] border border-white/10 p-6 sm:p-7 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 id="sources-title" className="text-xl font-bold text-[#faf9f6]">
          About <BrandName />
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close About Ha¢ker's Dr@wer"
          className="w-8 h-8 rounded inline-flex items-center justify-center bg-[#232325] text-[#faf9f6] hover:bg-[#323236]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3.5 text-sm leading-relaxed text-[#d4d4d8]">
        <p>
          Curated by{' '}
          <a
            href={CREATOR_PROFILE.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#ff7886] underline underline-offset-4"
          >
            {CREATOR_PROFILE.name}
          </a>{' '}
          ({CREATOR_PROFILE.role}). Catalog covers core cybersecurity disciplines including network security, OWASP standards, NIST guidelines, cryptography, forensics, and bug bounty research.
        </p>
        <p>
          <strong>Read here</strong> opens a complete interactive guide directly inside Ha¢ker's Dr@wer. <strong>Preview</strong> offers structured chapter summaries. <strong>Free at source</strong> links directly to the official free publication.
        </p>
        <p>
          Saves, lists, bookmarks, and reading progress stay in your browser. Sharing a list generates a snapshot link containing only the list name and book IDs.
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            onClearData();
            onClose();
          }}
          className="px-4 py-2 rounded bg-[#232325] hover:bg-[#d01024] text-xs font-semibold text-[#faf9f6] transition-colors"
        >
          Clear local reading data
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded bg-[#faf9f6] hover:bg-white text-xs font-bold text-[#111113]"
        >
          Done
        </button>
      </div>
    </dialog>
  );
}
