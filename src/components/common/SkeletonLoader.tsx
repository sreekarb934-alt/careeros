import React from 'react';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`animate-pulse rounded-lg bg-slate-800/70 ${className}`} />
);

export const CardsSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-5 w-24" />
          <SkeletonBlock className="h-6 w-16 rounded-full" />
        </div>
        <SkeletonBlock className="h-7 w-4/5" />
        <SkeletonBlock className="h-14 w-full" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-6 w-16 rounded-full" />
          <SkeletonBlock className="h-6 w-20 rounded-full" />
          <SkeletonBlock className="h-6 w-14 rounded-full" />
        </div>
        <SkeletonBlock className="h-10 w-full rounded-xl" />
      </div>
    ))}
  </div>
);
