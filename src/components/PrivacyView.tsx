import { useState } from 'react';
import { CREATOR_PROFILE } from '../data/creator';
import { BrandName } from './BrandName';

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
        <BrandName /> · Updated 1 January 2027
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
        maintains this <BrandName /> cybersecurity library edition. You can browse without an account. All catalog searches and filters run directly in your browser without tracking profiles or advertising cookies.
      </p>

      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        Your reading data
      </h2>
      <p className="mb-4">
        <BrandName /> uses browser local storage on your device to remember your shelf, custom lists, notes, reading streak, offline-cached guides, and text size. When you open your own PDF or text document, the reader renders it locally in your browser without uploading it to any server.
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
        Google login &amp; sync (optional)
      </h2>
      <p className="mb-4">
        Guest mode is the default and needs no account: everything stays in
        your browser on this device. If you choose &ldquo;Continue with
        Google&rdquo;, login is handled by Supabase Auth with Google. We
        receive only your name, email address, and Google profile picture.
        Your My Drawer data (saved books, lists, notes, progress, streak,
        badges, settings, and any profile picture you upload) is then synced
        to a private Supabase database row that only your account can read or
        change (row-level security). We never see or store your Google
        password. We do not sell your data, and we do not use it for ads.
        Signing out returns you to guest mode; guest data and account data
        are kept separate on the device.
      </p>
      <p className="mb-6">
        Book covers, discovery, and book details may be fetched from Open
        Library, Internet Archive, and Google Books when you use those
        features. Those services receive only the book search or identifier
        needed for the request.
      </p>

      <h2 className="text-xl font-bold text-[#faf9f6] mb-2">
        License — please do not copy
      </h2>
      <p className="mb-4">
        © 2027 Abyaan Basit. All rights reserved. <BrandName /> — its
        code, design, name, mascots, and original curation — may not be
        copied, republished, redistributed, or sold, in whole or in part,
        without written permission from Abyaan Basit. Please do not copy this
        app and paste it as your own.
      </p>
      <p className="mb-8">
        Books, reports, and other third-party content indexed here belong to
        their respective owners. This app is an index and curation layer; it
        does not claim ownership of third-party books or reports, and links
        point to their original sources where applicable.
      </p>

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
