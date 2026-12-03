import React, { useState } from 'react';
import {
  Copy,
  Check,
  Printer,
  GripVertical,
  ArrowUp,
  ArrowDown,
  X,
  Maximize2,
  Minimize2,
  Palette
} from 'lucide-react';
import { DECK_MAP, type DeckCardId } from '../data/resourceCatalog';
import { formatStoryPromptSheetText, type DeckSessionState } from '../logic/deckEngine';

interface StoryPromptSheetProps {
  session: DeckSessionState;
  onReorderPrompt: (fromId: DeckCardId, toId: DeckCardId) => void;
  onMovePromptStep: (id: DeckCardId, delta: -1 | 1) => void;
  onPassFromSheet: (id: DeckCardId) => void;
  isExpandedView: boolean;
  onToggleExpandedView: () => void;
  onFinalizeStory: () => void;
}

export function StoryPromptSheet({
  session,
  onReorderPrompt,
  onMovePromptStep,
  onPassFromSheet,
  isExpandedView,
  onToggleExpandedView,
  onFinalizeStory
}: StoryPromptSheetProps) {
  const [copied, setCopied] = useState(false);
  const [draggedId, setDraggedId] = useState<DeckCardId | null>(null);
  const [dragOverId, setDragOverId] = useState<DeckCardId | null>(null);

  const drawnIds = session.promptOrder.filter(
    (id) => session.cards[id].status === 'drawn' && session.cards[id].value
  );

  const handleCopy = async () => {
    const text = formatStoryPromptSheetText(session);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      aria-label="Story Prompt Sheet"
      data-testid="story-prompt-sheet"
      className="print-sheet rounded-xl bg-[#FCFBF7] text-stone-900 border border-stone-300 shadow-sm overflow-hidden flex flex-col"
    >
      {/* Production Call Sheet Header */}
      <div className="px-5 py-4 bg-[#1B1D23] text-[#F5F3EE] border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
            Production Call Sheet
          </p>
          <h2 className="font-display text-lg font-bold text-white">
            Story Prompt Sheet
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleExpandedView}
            title={isExpandedView ? 'Dock Sheet beside Deck' : 'Expand Full-Page Sheet'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isExpandedView ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Dock View
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Full Sheet
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={drawnIds.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={drawnIds.length === 0}
            aria-label="Print Story Prompt Sheet"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block px-6 pt-4 pb-3 border-b border-stone-300">
        <h1 className="font-display text-2xl font-bold text-stone-900">
          Story Generator — Story Prompt Sheet
        </h1>
        <p className="text-xs text-stone-600 mt-1">
          {drawnIds.length} active story prompt{drawnIds.length === 1 ? '' : 's'}
        </p>
      </div>

      {/* Subheader metadata */}
      <div className="px-5 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center justify-between text-xs text-stone-600 no-print">
        <span>
          <strong className="font-mono tabular-nums text-stone-900">{drawnIds.length}</strong>{' '}
          prompt{drawnIds.length === 1 ? '' : 's'} active
        </span>
        <span>Drag or use arrows to reorder prompts</span>
      </div>

      {/* Sheet Body */}
      <div className="p-4 sm:p-5 flex-1">
        {drawnIds.length === 0 ? (
          <div className="py-10 px-4 text-center border border-dashed border-stone-300 rounded-lg bg-stone-50/70">
            <p className="font-display text-base font-semibold text-stone-800">
              Your Story Prompt Sheet is empty
            </p>
            <p className="text-xs text-stone-600 mt-1.5 max-w-xs mx-auto leading-relaxed">
              Draw cards from the Story Deck, pick from any Master List, or write in your own ideas.
              Each choice appears here automatically.
            </p>
          </div>
        ) : (
          <ol className="space-y-2.5">
            {drawnIds.map((cardId, idx) => {
              const card = session.cards[cardId];
              const def = DECK_MAP[cardId];
              const isOver = dragOverId === cardId && draggedId !== cardId;

              return (
                <li
                  key={cardId}
                  draggable
                  onDragStart={() => setDraggedId(cardId)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverId(cardId);
                  }}
                  onDrop={() => {
                    if (draggedId && draggedId !== cardId) {
                      onReorderPrompt(draggedId, cardId);
                    }
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  data-testid={`sheet-item-${cardId}`}
                  className={`rounded-lg border p-3 bg-white transition-all ${
                    isOver
                      ? 'border-amber-500 ring-2 ring-amber-400/40'
                      : 'border-stone-200 hover:border-stone-300'
                  } ${draggedId === cardId ? 'opacity-50' : 'opacity-100'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="cursor-grab active:cursor-grabbing text-stone-400 hover:text-stone-700 mt-0.5 shrink-0 no-print"
                        title="Drag to reorder prompt"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-stone-500">
                          <span className="font-mono tabular-nums font-semibold text-stone-700">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{def.sheetLabel}</span>
                          {card.id === 'nameGenerator' && card.gender && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{card.gender}</span>
                            </>
                          )}
                        </div>
                        <p className="font-display font-semibold text-sm text-stone-950 mt-0.5 leading-snug">
                          {card.value}
                        </p>
                        {card.extraNote && (
                          <p className="text-xs text-stone-600 mt-1">
                            Approach: {card.extraNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0 no-print">
                      <button
                        type="button"
                        onClick={() => onMovePromptStep(cardId, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${def.sheetLabel} up on sheet`}
                        className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-25 rounded"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMovePromptStep(cardId, 1)}
                        disabled={idx === drawnIds.length - 1}
                        aria-label={`Move ${def.sheetLabel} down on sheet`}
                        className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-25 rounded"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onPassFromSheet(cardId)}
                        aria-label={`Remove ${def.sheetLabel} from sheet`}
                        title="Remove from sheet (Pass)"
                        className="p-1 text-stone-400 hover:text-red-600 rounded"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Finalize Story CTA */}
      <div className="px-4 sm:px-5 py-3.5 bg-stone-100 border-t border-stone-200 flex items-center justify-between gap-3 no-print">
        <span className="text-xs text-stone-600">
          {drawnIds.length > 0
            ? 'Ready to wrap? Generate lighting, palette & earn XP.'
            : 'Draw at least 1 card to finalize.'}
        </span>
        <button
          type="button"
          onClick={onFinalizeStory}
          disabled={drawnIds.length === 0}
          data-testid="finalize-story-btn"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Palette className="w-3.5 h-3.5" />
          Finalize & Mood Board
        </button>
      </div>
    </section>
  );
}
