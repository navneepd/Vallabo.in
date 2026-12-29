import React, { useState } from 'react';

export interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  aspectRatio?: string;
  placeholderColor?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  aspectRatio = '4 / 3',
  placeholderColor = '#1738B8',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-cream-200 dark:bg-slate-800 ${wrapperClassName}`}
      style={{ aspectRatio }}
    >
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse"
          style={{ backgroundColor: placeholderColor, opacity: 0.18 }}
        />
      )}

      {errored ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center p-4 text-center text-sm font-medium text-royal/70 dark:text-cream-200/70"
        >
          {alt}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
};
