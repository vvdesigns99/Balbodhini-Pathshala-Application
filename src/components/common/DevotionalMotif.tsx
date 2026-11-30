import React from 'react';

export const TilakIcon: React.FC<{ className?: string; size?: number }> = ({ className = 'text-[#F2994A]', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* U-shaped Chandan Tilak */}
    <path
      d="M7 4V13C7 16 9.2 18 12 18C14.8 18 17 13 17 13V4"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Center Red Kumkum Kesar Bindi/Rekha */}
    <path
      d="M12 6V14"
      stroke="#D32F2F"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="16" r="1.2" fill="#D32F2F" />
  </svg>
);

export const MorPankhIcon: React.FC<{ className?: string; size?: number }> = ({ className = 'text-[#1A535C]', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Feather Stem */}
    <path d="M4 21C7 17 11 12 20 4" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" />
    {/* Outer Eye */}
    <path
      d="M19 5C16 4 13 7 13 10C13 13 16 16 19 14C21 12 21 8 19 5Z"
      fill="#1A535C"
      stroke="#D4AF37"
      strokeWidth="1.2"
    />
    {/* Inner Blue Eye */}
    <circle cx="16.5" cy="9.5" r="2.8" fill="#0F3460" />
    {/* Core Gold Bindi */}
    <circle cx="16.5" cy="9.5" r="1.2" fill="#F2994A" />
  </svg>
);

export const LotusIcon: React.FC<{ className?: string; size?: number }> = ({ className = 'text-[#F78FB3]', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Center Petal */}
    <path d="M12 4C10 8 10 14 12 17C14 14 14 8 12 4Z" fill="currentColor" opacity="0.9" />
    {/* Left Petal */}
    <path d="M11 7C8 9 5 13 7 17C10 17 11 14 11 7Z" fill="currentColor" opacity="0.7" />
    {/* Right Petal */}
    <path d="M13 7C16 9 19 13 17 17C14 17 13 14 13 7Z" fill="currentColor" opacity="0.7" />
    {/* Base Leaves */}
    <path d="M4 18C8 20 16 20 20 18C17 16 7 16 4 18Z" fill="#1A535C" opacity="0.6" />
  </svg>
);

export const PichwaiBorderDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center space-x-2 my-4 text-[#D4AF37]/60 ${className}`}>
    <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]/40" />
    <LotusIcon size={16} className="text-[#F78FB3]" />
    <div className="w-1.5 h-1.5 rounded-full bg-[#F2994A]" />
    <MorPankhIcon size={16} className="text-[#1A535C]" />
    <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]/40" />
  </div>
);

