import React, { useState } from 'react';
import {
  Film,
  Trash2,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  SunMedium,
  ArrowRight
} from 'lucide-react';
import type { DirectorsCutEntry, LevelInfo } from '../logic/moodBoardAndProgression';
import { MoodBoardPanel } from './MoodBoardPanel';

interface DirectorsCutGalleryProps {
  cuts: DirectorsCutEntry[];
  levelInfo: LevelInfo;
  finalizedCount: number;
  onLoadCut: (entry: DirectorsCutEntry) => void;
  onDeleteCut: (id: string) => void;
  onSwitchMode: (mode: 'storyDeck' | 'pickThree') => void;
}

export function DirectorsCutGallery({
  cuts,
  levelInfo,
  finalizedCount,
  onLoadCut,
  onDeleteCut,
  onSwitchMode
}: DirectorsCutGalleryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(cuts[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCut = cuts.find((c) => c.id === selectedId) ?? cuts[0] ?? null;

  const handleCopyCut = async (cut: DirectorsCutEntry) => {
    const lines = [
      `DIRECTOR'S CUT — ${cut.title}`,
      `Mode: ${cut.mode === 'pickThree' ? 'Pick Three' : 'Story Deck'}`,
      '',
      ...cut.prompts.map((p, i) => `${i + 1}. ${p.label}: ${p.value}`),
      '',
      `Lighting: ${cut.moodBoard.lightingTechnique} (${cut.moodBoard.lightingRatio})`,
      `Palette (${cut.moodBoard.paletteName}): ${cut.moodBoard.palette
        .map((s) => `${s.name} ${s.hex}`)
        .join(', ')}`,
      `Direction: ${cut.moodBoard.visualDirection}`
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(cut.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-6" data-testid="directors-cut-gallery">
      {/* Director's Cut Studio Header + Filmmaker Progression Card */}
      <section className="rounded-2xl bg-[#191B21] border border-zinc-800/90 px-6 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-amber-400">
            Saved Story Archive · {cuts.length} Cut{cuts.length === 1 ? '' : 's'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            Director’s Cut Gallery
          </h2>
          <p className="text-sm text-zinc-300 mt-1 max-w-2xl">
            Browse your saved story combinations and automated mood boards, or reload any cut back
            into the card table to continue editing.
          </p>
        </div>

        {/* Filmmaker XP & Rank Panel */}
        <div className="rounded-xl bg-[#121419] border border-zinc-800 px-4 py-3.5 min-w-[280px] sm:min-w-[340px]">
          <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Lvl {levelInfo.level} · {levelInfo.title}
            </span>
            <span className="font-mono text-amber-300 tabular-nums font-semibold">
              {levelInfo.totalXp} XP
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1.5">
            <span>{finalizedCount} finalized stories</span>
            <span className="font-mono tabular-nums">
              {levelInfo.nextTitle
                ? `${levelInfo.xpIntoLevel}/${levelInfo.xpForNextLevel} to ${levelInfo.nextTitle}`
                : 'Top Rank Achieved'}
            </span>
          </div>
        </div>
      </section>

      {cuts.length === 0 ? (
        <div className="rounded-2xl bg-[#191B21] border border-dashed border-zinc-700 py-14 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400 mx-auto mb-3">
            <Film className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            No Director’s Cuts Saved Yet
          </h3>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-md mx-auto">
            Finalize a story on the Story Deck or lock all 4 cards in Pick Three to generate your
            mood board, earn XP, and save a Director’s Cut here.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={() => onSwitchMode('storyDeck')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors"
            >
              Go to Story Deck
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('pickThree')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
            >
              Try Pick Three
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 columns: Saved Cut Cards List */}
          <div className="lg:col-span-5 space-y-3">
            {cuts.map((cut) => {
              const isSelected = activeCut?.id === cut.id;
              return (
                <article
                  key={cut.id}
                  data-testid={`directors-cut-item-${cut.id}`}
                  className={`rounded-xl border transition-all overflow-hidden ${
                    isSelected
                      ? 'bg-[#FCFBF7] text-stone-950 border-amber-400 ring-2 ring-amber-400/50'
                      : 'bg-[#1D2028] text-zinc-100 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(cut.id)}
                    className="w-full text-left p-4 block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div
                          className={`flex items-center gap-2 text-[11px] font-mono ${
                            isSelected ? 'text-stone-500' : 'text-zinc-400'
                          }`}
                        >
                          <span>{cut.mode === 'pickThree' ? 'Pick Three' : 'Story Deck'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{cut.prompts.length} elements</span>
                          <span aria-hidden="true">·</span>
                          <span>{new Date(cut.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h3 className="font-display font-bold text-base mt-1 truncate">
                          {cut.title}
                        </h3>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 ${
                          isSelected ? 'text-emerald-700' : 'text-amber-400'
                        }`}
                      >
                        {cut.xpEarned > 0 ? `+${cut.xpEarned} XP` : 'Saved'}
                      </span>
                    </div>

                    {/* Mini color palette bar + lighting clue */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex h-3 w-24 rounded overflow-hidden border border-black/15 shrink-0">
                        {cut.moodBoard.palette.map((s) => (
                          <span
                            key={`${cut.id}-${s.hex}`}
                            className="flex-1 h-full"
                            style={{ backgroundColor: s.hex }}
                          />
                        ))}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs truncate ${
                          isSelected ? 'text-stone-600' : 'text-zinc-400'
                        }`}
                      >
                        <SunMedium className="w-3 h-3 shrink-0" />
                        {cut.moodBoard.lightingTechnique}
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          {/* Right 7 columns: Selected Cut Detail + Mood Board + Reload */}
          {activeCut && (
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl bg-[#FCFBF7] text-stone-900 border border-stone-300 overflow-hidden shadow-sm">
                <div className="h-2 w-full slate-stripes" aria-hidden="true" />
                <div className="p-5 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                        {activeCut.mode === 'pickThree' ? 'Pick Three Cut' : 'Story Deck Cut'} ·{' '}
                        {new Date(activeCut.createdAt).toLocaleString()}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-stone-950 mt-0.5">
                        {activeCut.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadCut(activeCut)}
                        data-testid="load-directors-cut-btn"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Load Cards Into Editor
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyCut(activeCut)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedId === activeCut.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === activeCut.id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCut(activeCut.id);
                          setSelectedId(null);
                        }}
                        aria-label={`Delete ${activeCut.title}`}
                        className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Mood Board */}
                  <MoodBoardPanel moodBoard={activeCut.moodBoard} compact />

                  {/* Saved Prompts */}
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-stone-500 font-semibold mb-2.5">
                      Saved Card State ({activeCut.prompts.length} Elements)
                    </h4>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeCut.prompts.map((item) => (
                        <div
                          key={`${item.label}-${item.value}`}
                          className="rounded-lg bg-stone-50 border border-stone-200 p-3"
                        >
                          <dt className="text-[11px] font-medium text-stone-500">{item.label}</dt>
                          <dd className="font-display font-semibold text-sm text-stone-950 mt-0.5 leading-snug">
                            {item.value}
                          </dd>
                          {item.extraNote && (
                            <p className="text-xs text-stone-600 mt-1">
                              Approach: {item.extraNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
