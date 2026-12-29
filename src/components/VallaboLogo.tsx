import React, { useState } from 'react';

export interface VallaboLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export const VallaboLogo: React.FC<VallaboLogoProps> = ({
  compact = false,
  inverted = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

  if (!imgFailed) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`}>
        <img
          src={logoSrc}
          alt="Vallabo"
          onError={() => setImgFailed(true)}
          className="h-8 w-auto object-contain"
        />
        {!compact && (
          <span
            className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
              inverted ? 'text-[#FAF6EE]' : 'text-royal dark:text-[#FAF6EE]'
            }`}
          >
            Vallabo
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
        inverted ? 'text-[#FAF6EE]' : 'text-royal dark:text-[#FAF6EE]'
      } ${className}`}
    >
      Vallabo
    </span>
  );
};

export default VallaboLogo;
