import React, { useState } from 'react';
import {
  Shuffle,
  List,
  Undo2,
  SkipForward,
  PenLine,
  Minimize2,
  Maximize2,
  GripVertical,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Check,
  X
} from 'lucide-react';
import type { DeckDefinition, NameGender } from '../data/resourceCatalog';
import type { DeckCardState } from '../logic/deckEngine';

interface StoryDeckCardProps {
  definition: DeckDefinition;
  card: DeckCardState;
  sceneNumber: number;
  remainingInfo: {
    default?: { remaining: number; total: number };
    male?: { remaining: number; total: number };
    female?: { remaining: number; total: number };
    neutral?: { remaining: number; total: number };
  };
  isDragging: boolean;
  isDragOver: boolean;
  onDraw: (gender?: NameGender) => void;
  onOpenList: () => void;
  onPass: () => void;
  onBack: () => void;
  onWriteIn: (text: string) => void;
  onToggleMinimize: () => void;
  onResetPool: (gender?: NameGender) => void;
  onMoveStep: (delta: -1 | 1) => void;
  canMovePrev: boolean;
  canMoveNext: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

export function StoryDeckCard({
  definition,
  card,
  sceneNumber,
  remainingInfo,
  isDragging,
  isDragOver,
  onDraw,
  onOpenList,
  onPass,
  onBack,
  onWriteIn,
  onToggleMinimize,
  onResetPool,
  onMoveStep,
  canMovePrev,
  canMoveNext,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd
}: StoryDeckCardProps) {
  const [isWritingIn, setIsWritingIn] = useState(false);
  const [draftText, setDraftText] = useState('');

  const isIdle = card.status === 'idle';
  const isDrawn = card.status === 'drawn';
  const isPassed = card.status === 'passed';
  const canGoBack = card.history.length > 0;

  const activeGender: NameGender = card.gender ?? 'neutral';
  const activePool = definition.isNameGenerator
    ? remainingInfo[activeGender]
    : remainingInfo.default;
  const isExhausted = activePool ? activePool.remaining === 0 : false;

  const handleSaveWriteIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftText.trim()) return;
    onWriteIn(draftText.trim());
    setDraftText('');
    setIsWritingIn(false);
  };

  if (card.isMinimized) {
    return (
      <article
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
        data-testid={`deck-card-${definition.id}`}
        data-minimized="true"
        className={`group rounded-xl bg-[#FAF8F3] text-stone-900 border transition-all duration-150 ${
          isDragOver
            ? 'border-amber-500 ring-2 ring-amber-400/50'
            : 'border-stone-300/90 hover:border-stone-400'
        } ${isDragging ? 'opacity-50 scale-[0.99]' : 'opacity-100'}`}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="cursor-grab active:cursor-grabbing text-stone-400 hover:text-stone-700 shrink-0"
              title="Drag to reorder card"
            >
              <GripVertical className="w-4 h-4" />
            </span>
            <span className="font-mono text-[11px] font-semibold text-stone-500 tabular-nums shrink-0">
              {String(sceneNumber).padStart(2, '0')}
            </span>
            <h3 className="font-display font-semibold text-sm text-stone-900 whitespace-nowrap shrink-0">
              {definition.title}
            </h3>
            <span className="text-stone-300 shrink-0" aria-hidden="true">
              ·
            </span>
            {isIdle && (
              <span className="text-xs font-semibold text-emerald-700 truncate">
                {definition.promptQuestion}
              </span>
            )}
            {isDrawn && card.value && (
              <span className="text-xs font-medium text-stone-700 truncate">
                {card.value}
              </span>
            )}
            {isPassed && (
              <span className="text-xs italic text-stone-500 truncate">Passed</span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleMinimize}
              aria-label={`Expand ${definition.title}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-stone-200/70 hover:bg-stone-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Expand
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      data-testid={`deck-card-${definition.id}`}
      data-status={card.status}
      className={`group flex flex-col rounded-xl bg-[#FCFBF7] text-stone-900 overflow-hidden shadow-sm border transition-all duration-150 ${
        isDragOver
          ? 'border-amber-500 ring-2 ring-amber-400/50'
          : isIdle
          ? 'border-emerald-600/40'
          : 'border-stone-300/90'
      } ${isDragging ? 'opacity-50 scale-[0.98]' : 'opacity-100'}`}
    >
      {/* Clapperboard top slate strip */}
      <div className="h-2 w-full slate-stripes opacity-90" aria-hidden="true" />

      {/* Card header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2 border-b border-stone-200/80">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="cursor-grab active:cursor-grabbing text-stone-400 hover:text-stone-700 p-0.5 -ml-1 shrink-0"
            title="Drag card to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </span>
          <span className="font-mono text-[11px] font-semibold text-stone-500 tabular-nums shrink-0">
            SCENE {String(sceneNumber).padStart(2, '0')}
          </span>
          <span className="text-stone-300 shrink-0" aria-hidden="true">
            ·
          </span>
          <h3 className="font-display font-bold text-base text-stone-900 truncate">
            {definition.title}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onMoveStep(-1)}
            disabled={!canMovePrev}
            aria-label={`Move ${definition.title} earlier`}
            title="Move card earlier"
            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMoveStep(1)}
            disabled={!canMoveNext}
            aria-label={`Move ${definition.title} later`}
            title="Move card later"
            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label={`Minimize ${definition.title}`}
            title="Minimize card"
            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 rounded transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Prompting Question & Content Zone */}
      <div className="flex-1 px-4 py-4 flex flex-col justify-between gap-3">
        <div>
          {/* Prompting Question: GREEN when undrawn so it's immediately obvious */}
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <p
              data-testid={`prompt-question-${definition.id}`}
              className={
                isIdle
                  ? 'text-base font-bold text-emerald-700 leading-snug'
                  : 'text-xs font-medium text-stone-500 leading-snug'
              }
            >
              {definition.promptQuestion}
            </p>
            {isIdle && (
              <span className="text-[11px] font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                Ready{!definition.isNameGenerator && activePool ? ` · ${activePool.remaining}/${activePool.total}` : ''}
              </span>
            )}
            {isDrawn && (
              <span className="text-[11px] font-medium text-stone-500 whitespace-nowrap shrink-0">
                {card.source === 'writein'
                  ? 'Custom'
                  : card.source === 'list'
                  ? 'Picked'
                  : 'Drawn'}
                {definition.isNameGenerator && card.gender
                  ? ` · ${card.gender.charAt(0).toUpperCase() + card.gender.slice(1)}`
                  : ''}
                {!definition.isNameGenerator && activePool
                  ? ` · ${activePool.remaining} left`
                  : ''}
              </span>
            )}
            {isPassed && (
              <span className="text-[11px] font-medium text-stone-500 whitespace-nowrap shrink-0">
                Passed
              </span>
            )}
          </div>

          {/* Idle state */}
          {isIdle && !isWritingIn && (
            <p className="text-xs text-stone-600 leading-relaxed">
              {definition.helperText}
            </p>
          )}

          {/* Drawn result */}
          {isDrawn && card.value && !isWritingIn && (
            <div className="mt-1 space-y-2">
              <p
                data-testid={`drawn-value-${definition.id}`}
                className="font-display text-lg font-semibold text-stone-950 leading-snug"
              >
                {card.value}
              </p>
              {card.extraNote && (
                <p className="text-xs text-stone-600 leading-relaxed pt-1 border-t border-stone-200/80">
                  <span className="font-semibold text-stone-800">Suggested approach: </span>
                  {card.extraNote}
                </p>
              )}
            </div>
          )}

          {/* Passed state */}
          {isPassed && !isWritingIn && (
            <p className="text-sm italic text-stone-500 py-1">
              Skipped for this story. Click Back to restore your previous choice, or Draw anytime.
            </p>
          )}

          {/* Inline Write-In form */}
          {isWritingIn && (
            <form onSubmit={handleSaveWriteIn} className="mt-2 space-y-2">
              <label className="sr-only" htmlFor={`writein-${definition.id}`}>
                Write your own {definition.title}
              </label>
              <textarea
                id={`writein-${definition.id}`}
                rows={2}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder={`Type your own ${definition.title.toLowerCase()}...`}
                autoFocus
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Write-In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsWritingIn(false);
                    setDraftText('');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Name Generator gender buttons */}
        {definition.isNameGenerator && (
          <div className="space-y-1.5 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['male', 'female', 'neutral'] as NameGender[]).map((g) => {
                const label = g.charAt(0).toUpperCase() + g.slice(1);
                const pool = remainingInfo[g];
                const active = card.gender === g && isDrawn;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onDraw(g)}
                    disabled={pool?.remaining === 0}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-400'
                    }`}
                  >
                    <Shuffle className="w-3 h-3" />
                    {label}
                    {pool && (
                      <span className="font-mono text-[10px] opacity-80 tabular-nums">
                        ({pool.remaining})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {(['male', 'female', 'neutral'] as NameGender[]).some(
              (g) => remainingInfo[g]?.remaining === 0
            ) && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-800">
                <span>Pool finished:</span>
                {(['male', 'female', 'neutral'] as NameGender[]).map((g) =>
                  remainingInfo[g]?.remaining === 0 ? (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onResetPool(g)}
                      className="inline-flex items-center gap-1 underline font-medium hover:text-stone-900"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset {g}
                    </button>
                  ) : null
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card action bar */}
      <div className="px-4 py-2.5 bg-stone-100/90 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {!definition.isNameGenerator && (
            <>
              {isExhausted ? (
                <button
                  type="button"
                  onClick={() => onResetPool()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-200/80 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onDraw()}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isIdle
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-stone-900 text-white hover:bg-stone-800'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  {isIdle ? 'Draw' : 'Reroll'}
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onOpenList}
            aria-label={`Browse ${definition.title} list`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>

          <button
            type="button"
            onClick={() => {
              setDraftText(card.value ?? '');
              setIsWritingIn((prev) => !prev);
            }}
            aria-label={`Write in ${definition.title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <PenLine className="w-3.5 h-3.5" />
            Write In
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            aria-label={`Back on ${definition.title}`}
            title="Restore previous result or undo Pass"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/70 rounded-lg disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Back
          </button>

          <button
            type="button"
            onClick={onPass}
            disabled={isPassed}
            aria-label={`Pass ${definition.title}`}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-200/70 rounded-lg disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Pass
          </button>
        </div>
      </div>
    </article>
  );
}
