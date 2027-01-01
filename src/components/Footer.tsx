import { CREATOR_PROFILE } from '../data/creator';
import { BrandName } from './BrandName';

interface FooterProps {
  totalBooks: number;
  onOpenSources: () => void;
  onOpenPrivacy: () => void;
}

export function Footer({
  totalBooks,
  onOpenSources,
  onOpenPrivacy,
}: FooterProps) {
  return (
    <footer className="mt-14 border-t border-white/10 px-5 sm:px-[4.45vw] py-8 text-[14px] text-[#bdbdc3]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            Created by{' '}
            <a
              href={CREATOR_PROFILE.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#faf9f6] hover:text-white underline underline-offset-4 decoration-[#d01024]"
            >
              {CREATOR_PROFILE.name}
            </a>
          </div>

          <nav
            aria-label={`Connect with ${CREATOR_PROFILE.name}`}
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <a
              href={CREATOR_PROFILE.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Portfolio
            </a>
            <a
              href={CREATOR_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href={CREATOR_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              LinkedIn
            </a>
            <a
              href={CREATOR_PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              CV / Bio Data
            </a>
            <a
              href={`mailto:${CREATOR_PROFILE.email}`}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Email
            </a>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
          <span>
            <BrandName /> · © 2027 Abyaan Basit · All rights reserved · Do
            not copy or republish without permission
          </span>
          <span className="tabular-nums">
            {totalBooks.toLocaleString()} catalog records · Refreshed 31/12/2026
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenSources}
              className="text-[#faf9f6] hover:underline underline-offset-4"
            >
              Sources
            </button>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                onOpenPrivacy();
              }}
              className="text-[#faf9f6] hover:underline underline-offset-4"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
