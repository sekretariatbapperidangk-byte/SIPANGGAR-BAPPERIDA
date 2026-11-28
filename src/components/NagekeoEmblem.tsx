import React, { useState } from 'react';
import { APP_IDENTITY } from '../config/appConfig';

interface NagekeoEmblemProps {
  className?: string;
}

export const NagekeoEmblem: React.FC<NagekeoEmblemProps> = ({ className = 'w-10 h-10' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`${className} rounded-lg bg-blue-800/60 border border-blue-400/40 flex items-center justify-center text-white font-display font-bold text-xs`}
        aria-label="Lambang Kabupaten Nagekeo"
      >
        NGK
      </div>
    );
  }

  return (
    <img
      src={APP_IDENTITY.logoUrl}
      alt="Lambang Kabupaten Nagekeo"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${className} object-contain drop-shadow-sm select-none`}
    />
  );
};
