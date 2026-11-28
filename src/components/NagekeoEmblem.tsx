import React from 'react';

interface NagekeoEmblemProps {
  className?: string;
}

export const NagekeoEmblem: React.FC<NagekeoEmblemProps> = ({ className = 'w-9 h-9' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Lambang Identitas SIPANGGAR BAPPERIDA Kabupaten Nagekeo"
    >
      <path
        d="M20 2L35 7.5V19.5C35 28.4 28.6 35.6 20 38C11.4 35.6 5 28.4 5 19.5V7.5L20 2Z"
        fill="#1D4ED8"
        stroke="#93C5FD"
        strokeWidth="1.5"
      />
      <path
        d="M20 5.5L31.5 9.8V19.4C31.5 26.5 26.6 32.3 20 34.4C13.4 32.3 8.5 26.5 8.5 19.4V9.8L20 5.5Z"
        fill="#0F2744"
      />
      <rect x="13" y="21" width="3.5" height="7" rx="0.75" fill="#F59E0B" />
      <rect x="18.25" y="16" width="3.5" height="12" rx="0.75" fill="#22C55E" />
      <rect x="23.5" y="12" width="3.5" height="16" rx="0.75" fill="#60A5FA" />
    </svg>
  );
};
