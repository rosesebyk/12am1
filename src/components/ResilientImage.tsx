import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  ariaHidden?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'castle',
  fallbackLabel = 'Blackwood Estate',
  ariaHidden = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden={ariaHidden}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-container-lowest via-surface-container to-tertiary-container/25 text-outline ${className}`}
      >
        <span className="material-symbols-outlined text-4xl text-primary/60 mb-1" aria-hidden="true">
          {fallbackIcon}
        </span>
        {!ariaHidden && (
          <span className="font-mono text-mono-sm text-on-surface-variant/70 px-2 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={ariaHidden}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
