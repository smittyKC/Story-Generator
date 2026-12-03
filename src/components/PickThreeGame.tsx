import React, { useState } from 'react';
import { RefreshCw, Check, Copy, Sparkles, User, MapPin, Target, AlertTriangle, Palette } from 'lucide-react';
import type { PickThreeCategory, PickThreeState } from '../logic/deckEngine';
import { getSelectedPickThreeItems } from '../logic/deckEngine';
import { PICK_THREE_DECKS } from '../data/pickThreeDecks';

interface PickThreeGameProps {
  gameState: PickThreeState;
  onSelectCard: (category: PickThreeCategory, cardId: string) => void;
  onRedrawCategory: (category: PickThreeCategory) => void;
  onDealNewHand: () => void;
  onFinalizePitch: () => void;
}

const CATEGORY_META: {
  key: PickThreeCategory;
  label: string;
  instruction: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: 'protagonist',
    label: 'Protagonist',
    instruction: 'Choose 1 of 3 character descriptions (250 possibilities)',
    icon: User
  },
  {
    key: 'setting',
    label: 'Setting',
    instruction: 'Choose 1 of 3 film locations (250 possibilities)',
    icon: MapPin
  },
  {
    key: 'plotObjective',
    label: 'Plot / Objective',
    instruction: 'Choose 1 of 3 dramatic goals (250 possibilities)',
    icon: Target
  },
  {
    key: 'obstacle',
    label: 'Obstacle',
    instruction: 'Choose 1 of 3 complications or fears (250 possibilities)',
    icon: AlertTriangle
  }
];

export function PickThreeGame({
  gameState,
  onSelectCard,
  onRedrawCategory,
  onDealNewHand,
  onFinalizePitch
}: PickThreeGameProps) {
  const [copiedPitch, setCopiedPitch] = useState(false);

  const selectedItems = getSelectedPickThreeItems(gameState);
  const chosenCount = Object.values(selectedItems).filter(Boolean).length;
  const isComplete = chosenCount === 4;

  const handleCopyPitch = async () => {
    const lines = [
      'STORY GENERATOR — PICK THREE PITCH',
      '',
      `Protagonist: ${selectedItems.protagonist?.text ?? 'Not chosen'}`,
      `Setting: ${selectedItems.setting?.text ?? 'Not chosen'}`,
      `Plot / Objective: ${selectedItems.plotObjective?.text ?? 'Not chosen'}`,
      `Obstacle: ${selectedItems.obstacle?.text ?? 'Not chosen'}`
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 1800);
    } catch {
      setCopiedPitch(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="pick-three-board">
      {/* Top Game Banner */}
      <div className="rounded-2xl bg-[#1C1E25] border border-zinc-800 px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-amber-400">
            12-Card Deal · 4 Categories
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            Pick Three
          </h2>
          <p className="text-sm text-zinc-300 mt-1 max-w-2xl">
            Twelve cards are dealt from 1,000 possibilities (250 per category). Pick one card in each
            category to lock your film premise, or redraw any row for fresh options.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {chosenCount} / 4
            </span>
            <p className="text-xs text-zinc-400">Categories Chosen</p>
          </div>
          <button
            type="button"
            onClick={onDealNewHand}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            Deal New 12 Cards
          </button>
        </div>
      </div>

      {/* 4 Category Rows × 3 Cards = 12 Cards Total */}
      <div className="space-y-6">
        {CATEGORY_META.map((meta, rowIdx) => {
          const Icon = meta.icon;
          const cards = gameState.dealt[meta.key];
          const selectedId = gameState.selected[meta.key];
          const totalInDeck = PICK_THREE_DECKS[meta.key].length;
          const seenCount = gameState.seenIds[meta.key].length;

          return (
            <section
              key={meta.key}
              aria-label={meta.label}
              data-testid={`pick-three-row-${meta.key}`}
              className="rounded-2xl bg-[#191B21] border border-zinc-800/90 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        0{rowIdx + 1}.
                      </span>
                      <h3 className="font-display text-lg font-bold text-white">
                        {meta.label}
                      </h3>
                      <span className="text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          selectedId ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {selectedId ? '1 Selected' : 'Pick 1 of 3'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {meta.instruction} · Seen {seenCount}/{totalInDeck}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRedrawCategory(meta.key)}
                  data-testid={`redraw-${meta.key}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-100 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Redraw {meta.label}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cards.map((card, cardIdx) => {
                  const isSelected = selectedId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onSelectCard(meta.key, card.id)}
                      aria-pressed={isSelected}
                      data-testid={`pick-three-card-${card.id}`}
                      className={`text-left rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-150 border ${
                        isSelected
                          ? 'bg-[#FFFDF5] text-stone-950 border-amber-400 ring-2 ring-amber-400 shadow-lg -translate-y-0.5'
                          : 'bg-[#FCFBF7] text-stone-900 border-stone-300 hover:border-amber-400/80 hover:-translate-y-0.5'
                      }`}
                    >
                      <div
                        className={`h-1.5 w-full ${
                          isSelected ? 'bg-amber-400' : 'slate-stripes opacity-85'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="font-mono text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                            Option {cardIdx + 1}
                          </span>
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <Check className="w-3.5 h-3.5" />
                              Chosen
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-emerald-700">
                              Select
                            </span>
                          )}
                        </div>

                        <p className="font-display text-base font-semibold text-stone-900 leading-snug">
                          {card.text}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Selected Story Pitch Summary */}
      <section
        aria-label="Your Pick Three Pitch"
        data-testid="pick-three-summary"
        className={`rounded-2xl border p-6 transition-colors ${
          isComplete
            ? 'bg-[#FCFBF7] text-stone-900 border-amber-400 shadow-lg'
            : 'bg-[#191B21] text-zinc-200 border-zinc-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className={`w-5 h-5 ${isComplete ? 'text-amber-600' : 'text-amber-400'}`} />
            <div>
              <h3 className="font-display text-xl font-bold">
                {isComplete ? 'Locked Story Pitch' : `Your Pick Three Lineup (${chosenCount}/4)`}
              </h3>
              <p className={`text-xs ${isComplete ? 'text-stone-600' : 'text-zinc-400'}`}>
                {isComplete
                  ? 'All four elements chosen — ready to write or pitch.'
                  : 'Select one card in each of the four categories above to complete your pitch.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyPitch}
              disabled={chosenCount === 0}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isComplete
                  ? 'bg-white text-stone-900 border border-stone-300 hover:bg-stone-50'
                  : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 disabled:opacity-40'
              }`}
            >
              {copiedPitch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPitch ? 'Copied Pitch' : 'Copy Pitch'}
            </button>

            <button
              type="button"
              onClick={onFinalizePitch}
              disabled={!isComplete}
              data-testid="finalize-pick-three-btn"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
              Finalize & Mood Board
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORY_META.map((meta) => {
            const item = selectedItems[meta.key];
            return (
              <div
                key={meta.key}
                className={`rounded-xl p-3.5 border ${
                  isComplete
                    ? 'bg-white border-stone-200'
                    : 'bg-zinc-900/70 border-zinc-800'
                }`}
              >
                <p
                  className={`font-mono text-[11px] uppercase tracking-wider ${
                    isComplete ? 'text-stone-500' : 'text-zinc-400'
                  }`}
                >
                  {meta.label}
                </p>
                {item ? (
                  <p
                    className={`font-display font-semibold text-sm mt-1 leading-snug ${
                      isComplete ? 'text-stone-950' : 'text-white'
                    }`}
                  >
                    {item.text}
                  </p>
                ) : (
                  <p className="text-xs italic text-emerald-400 mt-1">
                    Waiting for selection...
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
