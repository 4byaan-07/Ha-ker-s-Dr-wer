import { Fragment, ReactNode } from 'react';

/* App name is exactly Ha¢ker's Dr@wer. Wherever it is rendered in the
   UI, the ¢ and @ are red (#d01024, the internal theme red) and the
   rest of the name keeps the surrounding theme colour. */
export const BRAND_NAME = "Ha¢ker's Dr@wer";

export function BrandName() {
  return (
    <>
      Ha<span className="text-[#d01024]">¢</span>ker&apos;s Dr
      <span className="text-[#d01024]">@</span>wer
    </>
  );
}

/** Render a plain string, styling any brand-name occurrence inside it. */
export function brandText(text: string): ReactNode {
  if (!text.includes(BRAND_NAME)) return text;
  const parts = text.split(BRAND_NAME);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && <BrandName />}
    </Fragment>
  ));
}
