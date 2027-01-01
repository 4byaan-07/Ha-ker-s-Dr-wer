import { useState } from 'react';
import { CREATOR_PROFILE } from '../data/creator';

interface PrivacyViewProps {
  onClearData: () => void;
}

export function PrivacyView({ onClearData }: PrivacyViewProps) {
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    onClearData();
    setCleared(true);
  };

  return (
    <article className="max-w-[760px] py-10 sm:py-16 text-[16px] sm:text-[17px] leading-[1.65] text-[#ceced3]">
      <div className="text-sm text-[#bdbdc3] mb-2">
        Ha¢ker's Dr@wer · Updated 31 December 2026
      </div>
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#faf9f6] mb-6">
        Privacy Policy
      </h1>

      <p className="mb-8">
        <a
          href={CREATOR_PROFILE.portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ff7886] underline underline-offset-4"
        >
          {CREATOR_PROFILE.name}
        </a>{' '}
        maintains this Ha¢ker's Dr@wer cybersecurity library edition. You can browse without an account. All catalog searches and filters run directly in your browser without tracking profiles or advertising cookies.
      </p>

      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        Your reading data
      </h2>
      <p className="mb-4">
        Ha¢ker's Dr@wer uses browser local storage on your device to remember your shelf, custom lists, notes, reading streak, offline-cached guides, and text size. When you open your own PDF or text document, the reader renders it locally in your browser without uploading it to any server.
      </p>
      <p className="mb-6">
        These records have no automatic expiry. Anyone using the same browser profile may view them. You can clear all locally stored reading data at any time below.
      </p>

      <div className="mb-10 flex items-center gap-4">
        <button
          type="button"
          onClick={handleClear}
          className="px-4 py-2.5 rounded-[4px] bg-[#d01024] hover:bg-[#e5192d] text-white text-sm font-bold transition-colors"
        >
          Clear local reading data
        </button>
        {cleared && (
          <span className="text-sm text-emerald-400 font-medium">
            Local shelf, lists, and progress cleared.
          </span>
        )}
      </div>

      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        Lists you share
      </h2>
      <p className="mb-8">
        A shared link encodes only a copy of the list name and book IDs inside the URL hash. Avoid placing personal details in list names before sharing.
      </p>

      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        Contact & Portfolio
      </h2>
      <p>
        For questions about this catalog, reach out to{' '}
        <a
          href={`mailto:${CREATOR_PROFILE.email}`}
          className="text-[#ff7886] underline underline-offset-4"
        >
          {CREATOR_PROFILE.email}
        </a>{' '}
        or visit{' '}
        <a
          href={CREATOR_PROFILE.portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ff7886] underline underline-offset-4"
        >
          {CREATOR_PROFILE.portfolioUrl}
        </a>
        .
      </p>
    </article>
  );
}
