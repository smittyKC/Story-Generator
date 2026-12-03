import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { RESOURCE_ADDITIONS_SUMMARY } from '../data/resourceCatalog';

interface AdditionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdditionsModal({ isOpen, onClose }: AdditionsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="additions-modal-title"
      data-testid="additions-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-[#FCFBF7] text-stone-900 shadow-2xl border border-stone-300 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 bg-[#1B1D23] text-[#F5F3EE] px-5 py-4 border-b border-stone-700 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
              Resource Expansion Notes
            </p>
            <h2 id="additions-modal-title" className="font-display text-xl font-bold text-white mt-0.5">
              What Was Added to Your Resource
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close additions guide"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="text-sm text-stone-700 leading-relaxed">
            Every section from your uploaded <em>Story Generators</em> PDF (skipping the Resource
            Assessment intro as requested) is preserved in full. Below are all the new entries and
            cards added to expand your filmmaking possibilities.
          </p>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl bg-white">
            {RESOURCE_ADDITIONS_SUMMARY.map((entry) => (
              <div key={entry.section} className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display font-bold text-base text-stone-900">
                    {entry.section}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums shrink-0">
                    +{entry.addedCount} added
                  </span>
                </div>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  {entry.description}
                </p>
                <p className="text-xs text-stone-500 mt-1.5">
                  <span className="font-semibold text-stone-700">Examples: </span>
                  {entry.examples.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
