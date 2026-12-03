import React, { useEffect, useState } from 'react';
import { Award, BookmarkPlus, Check, Copy, FolderHeart, Sparkles, X } from 'lucide-react';
import type { DirectorsCutEntry, FinalizeRewardSummary } from '../logic/moodBoardAndProgression';
import { MoodBoardPanel } from './MoodBoardPanel';

interface FinalRewardModalProps {
  reward: FinalizeRewardSummary | null;
  isSavedToGallery: boolean;
  onSaveCut: (entry: DirectorsCutEntry, customTitle: string) => void;
  onOpenGallery: () => void;
  onClose: () => void;
}

export function FinalRewardModal({
  reward,
  isSavedToGallery,
  onSaveCut,
  onOpenGallery,
  onClose
}: FinalRewardModalProps) {
  const [titleDraft, setTitleDraft] = useState('');
  const [copiedAll, setCopiedAll] = useState(false);

  useEffect(() => {
    if (reward) {
      setTitleDraft(reward.entry.title);
      setCopiedAll(false);
    }
  }, [reward]);

  useEffect(() => {
    if (!reward) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reward, onClose]);

  if (!reward) return null;

  const { entry, xpEarned, alreadyAwarded, newLevel, leveledUp } = reward;

  const handleCopyFullPackage = async () => {
    const lines = [
      `STORY GENERATOR — ${titleDraft.trim() || entry.title}`,
      `Mode: ${entry.mode === 'pickThree' ? 'Pick Three' : 'Story Deck'}`,
      '',
      'STORY ELEMENTS:',
      ...entry.prompts.map((p, idx) => `${idx + 1}. ${p.label}: ${p.value}`),
      '',
      'MOOD BOARD:',
      `Lighting Technique: ${entry.moodBoard.lightingTechnique} (${entry.moodBoard.lightingRatio})`,
      `Color Palette (${entry.moodBoard.paletteName}): ${entry.moodBoard.palette
        .map((s) => `${s.name} ${s.hex}`)
        .join(', ')}`,
      `Visual Direction: ${entry.moodBoard.visualDirection}`
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      setCopiedAll(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-modal-title"
      data-testid="final-reward-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#FCFBF7] text-stone-900 shadow-2xl border border-amber-400/70 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Reward Header ("Scene Wrapped / Level Complete") */}
        <div className="shrink-0 bg-[#171920] text-white border-b border-zinc-800">
          <div className="h-2 w-full slate-stripes" aria-hidden="true" />
          <div className="px-5 py-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-amber-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono uppercase tracking-wider text-amber-400 font-semibold">
                    Scene Wrapped · Production Complete
                  </span>
                  <span className="text-zinc-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-emerald-400 font-semibold tabular-nums">
                    {alreadyAwarded ? 'Combination Already Scored' : `+${xpEarned} XP Earned`}
                  </span>
                </div>
                <h2 id="reward-modal-title" className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                  {leveledUp
                    ? `Level Up! Rank ${newLevel.level}: ${newLevel.title}`
                    : 'Your Final Story & Mood Board'}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reward screen"
              data-testid="close-reward-modal"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progression XP Bar */}
          <div className="px-5 pb-4">
            <div className="rounded-xl bg-[#111318] border border-zinc-800 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-semibold text-white">
                    Level {newLevel.level}: {newLevel.title}
                  </span>
                  {leveledUp && (
                    <span className="text-emerald-400 font-semibold">Rank Promoted!</span>
                  )}
                </div>
                <span className="font-mono text-zinc-400 tabular-nums">
                  {newLevel.nextTitle
                    ? `${newLevel.xpIntoLevel} / ${newLevel.xpForNextLevel} XP to ${newLevel.nextTitle}`
                    : `${newLevel.totalXp} Total XP (Max Rank)`}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${newLevel.progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Body: Mood Board + Finalized Story Elements + Save to Director's Cut */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Save to Director's Cut Bar */}
          <div className="rounded-xl bg-stone-100 border border-stone-300 p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="directors-cut-title"
                className="block font-mono text-[11px] uppercase tracking-wider text-stone-600 font-semibold mb-1"
              >
                Title for Director’s Cut Gallery
              </label>
              <input
                id="directors-cut-title"
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="Name your story concept..."
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isSavedToGallery ? (
                <button
                  type="button"
                  onClick={onOpenGallery}
                  data-testid="open-gallery-from-reward"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <FolderHeart className="w-4 h-4" />
                  Saved! View Gallery
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSaveCut(entry, titleDraft.trim() || entry.title)}
                  data-testid="save-directors-cut-btn"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  Save to Director’s Cut
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyFullPackage}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAll ? 'Copied All' : 'Copy Package'}
              </button>
            </div>
          </div>

          {/* Automated Mood Board */}
          <MoodBoardPanel moodBoard={entry.moodBoard} />

          {/* Finalized Story Elements Summary */}
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-stone-500 font-semibold mb-3">
              Locked Story Elements ({entry.prompts.length})
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {entry.prompts.map((item) => (
                <div
                  key={`${item.label}-${item.value}`}
                  className="rounded-lg bg-stone-50 border border-stone-200/80 p-3"
                >
                  <dt className="text-[11px] font-medium text-stone-500">{item.label}</dt>
                  <dd className="font-display font-semibold text-sm text-stone-950 mt-0.5 leading-snug">
                    {item.value}
                  </dd>
                  {item.extraNote && (
                    <p className="text-xs text-stone-600 mt-1">Approach: {item.extraNote}</p>
                  )}
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3 bg-stone-100 border-t border-stone-200 flex items-center justify-between gap-3">
          <span className="text-xs text-stone-600">
            Keep refining your cards or start a fresh deal to earn more XP.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Back to Board
          </button>
        </div>
      </div>
    </div>
  );
}
