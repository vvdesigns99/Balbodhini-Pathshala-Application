import React from 'react';

/**
 * Loading Skeleton component for the 'Continue Learning' section & user progress states.
 * Designed with the Warm Organic / Pushtimarg Cultural palette.
 */

export const HeroProgressSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse pt-1" aria-label="लोड हो रहा है...">
      {/* Progress bar skeleton */}
      <div className="max-w-md space-y-2">
        <div className="flex justify-between items-center">
          <div className="h-3.5 w-24 bg-[#1A535C]/15 rounded-full" />
          <div className="h-3.5 w-10 bg-[#D4AF37]/25 rounded-full" />
        </div>
        <div className="h-3 w-full bg-[#E4E3E0] rounded-full overflow-hidden relative">
          <div className="h-full w-2/5 bg-gradient-to-r from-[#1A535C]/30 via-[#D4AF37]/40 to-[#1A535C]/30 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Milestone stat chips & CTA button skeleton */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-28 bg-[#1A535C]/10 rounded-full border border-[#1A535C]/15" />
          <div className="h-7 w-28 bg-[#F2994A]/10 rounded-full border border-[#F2994A]/15" />
        </div>
        <div className="h-10 w-36 bg-[#0F3460]/15 rounded-full" />
      </div>
    </div>
  );
};

export const ContinueLearningCardSkeleton: React.FC = () => {
  return (
    <div className="p-5 sm:p-6 rounded-[28px] bg-white border border-[#D4AF37]/25 shadow-xs relative overflow-hidden animate-pulse">
      {/* Top subtle organic shimmer */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 bg-[#1A535C] rounded-bl-full pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Lesson Info Skeleton */}
        <div className="space-y-2.5 flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <div className="h-5 w-20 bg-[#D4AF37]/20 rounded-full" />
            <div className="h-5 w-24 bg-[#1A535C]/15 rounded-full" />
          </div>

          <div className="space-y-1.5 pt-0.5">
            <div className="h-6 w-3/4 sm:w-1/2 bg-[#0F3460]/15 rounded-lg" />
            <div className="h-4 w-2/3 sm:w-2/5 bg-[#2D3436]/10 rounded-md" />
          </div>

          {/* Progress bar inside card skeleton */}
          <div className="pt-2 max-w-sm space-y-1.5">
            <div className="flex justify-between items-center">
              <div className="h-3 w-16 bg-[#1A535C]/15 rounded-full" />
              <div className="h-3 w-12 bg-[#F2994A]/20 rounded-full" />
            </div>
            <div className="h-2 w-full bg-[#E4E3E0] rounded-full overflow-hidden">
              <div className="h-full w-1/2 bg-[#1A535C]/25 rounded-full" />
            </div>
          </div>
        </div>

        {/* Right CTA / Action Buttons Skeleton */}
        <div className="flex items-center space-x-2 pt-2 sm:pt-0 shrink-0">
          <div className="h-10 w-24 bg-[#1A535C]/15 rounded-full" />
          <div className="h-10 w-20 bg-[#D4AF37]/20 rounded-full" />
          <div className="h-10 w-28 bg-[#F2994A]/20 rounded-full" />
        </div>
      </div>
    </div>
  );
};
