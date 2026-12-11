import React from 'react';
import { OMNORA_LOGO_SRC, PUBLISHER_NAME } from '@/data/appsCatalog';

interface OmnoraBrandLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function OmnoraBrandLogo({
  size = 'md',
  showWordmark = true,
}: OmnoraBrandLogoProps) {
  const imgDimensions = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={OMNORA_LOGO_SRC}
        alt={`${PUBLISHER_NAME} logo`}
        className={`${imgDimensions} rounded-lg object-contain ring-1 ring-white/10 bg-white/[0.04] p-0.5`}
      />
      {showWordmark ? (
        <span className="text-sm font-semibold tracking-tight text-white">
          {PUBLISHER_NAME}
        </span>
      ) : null}
    </span>
  );
}
