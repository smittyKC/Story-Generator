import React, { useCallback, useEffect, useState } from 'react';
import {
  Shuffle,
  RotateCcw,
  FileText,
  Layers,
  Info,
  Minimize2,
  Maximize2
} from 'lucide-react';
import {
  DECK_MAP,
  type DeckCardId,
  type NameGender
} from './data/resourceCatalog';
import type { ResourceItem } from './data/storyStarters';
import {
  createInitialDeckSession,
  dealPickThreeGame,
  drawAllUndrawn,
  drawRandomCard,
  getRemainingCount,
  goBackCard,
  moveIdByStep,
  passCard,
  redrawPickThreeCategory,
  reorderIds,
  resetCardSeenPool,
  selectFromListCard,
  selectPickThreeCard,
  toggleMinimizeCard,
  writeInCard,
  type DeckSessionState,
  type PickThreeCategory,
  type PickThreeState
} from './logic/deckEngine';
import {
  CinemaCameraSVG,
  FilmSlateIcon,
  FilmStripDivider,
  StudioLightSVG
} from './components/CinemaMotifs';
import { StoryDeckCard } from './components/StoryDeckCard';
import { StoryPromptSheet } from './components/StoryPromptSheet';
import { MasterListModal } from './components/MasterListModal';
import { PickThreeGame } from './components/PickThreeGame';
import { AdditionsModal } from './components/AdditionsModal';
import { DirectorsCutGallery } from './components/DirectorsCutGallery';
import { FinalRewardModal } from './components/FinalRewardModal';
import {
  buildMoodBoardFromPickThree,
  buildMoodBoardFromStoryDeck,
  extractPromptsFromPickThree,
  extractPromptsFromStoryDeck,
  finalizeStoryCombination,
  getLevelInfo,
  type DirectorsCutEntry,
  type FinalizeRewardSummary,
  type ProgressionState
} from './logic/moodBoardAndProgression';

type ActiveTab = 'storyDeck' | 'pickThree' | 'directorsCut';

const PROGRESSION_STORAGE_KEY = 'story-generator:progression-v1';
const DIRECTORS_CUTS_STORAGE_KEY = 'story-generator:directors-cuts-v1';

const DEFAULT_PROGRESSION: ProgressionState = {
  totalXp: 0,
  finalizedCount: 0,
  awardedSignatures: []
};

function loadStoredProgression(): ProgressionState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESSION;
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESSION;
    const parsed = JSON.parse(raw) as Partial<ProgressionState>;
    return {
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      finalizedCount: typeof parsed.finalizedCount === 'number' ? parsed.finalizedCount : 0,
      awardedSignatures: Array.isArray(parsed.awardedSignatures)
        ? parsed.awardedSignatures.filter((s): s is string => typeof s === 'string')
        : []
    };
  } catch {
    return DEFAULT_PROGRESSION;
  }
}

function loadStoredDirectorsCuts(): DirectorsCutEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DIRECTORS_CUTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DirectorsCutEntry[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('storyDeck');
  const [session, setSession] = useState<DeckSessionState>(() => createInitialDeckSession());
  const [pickThree, setPickThree] = useState<PickThreeState>(() => dealPickThreeGame());

  const [progression, setProgression] = useState<ProgressionState>(() => loadStoredProgression());
  const [directorsCuts, setDirectorsCuts] = useState<DirectorsCutEntry[]>(() =>
    loadStoredDirectorsCuts()
  );
  const [activeReward, setActiveReward] = useState<FinalizeRewardSummary | null>(null);
  const [savedRewardCutId, setSavedRewardCutId] = useState<string | null>(null);

  const [listCardId, setListCardId] = useState<DeckCardId | null>(null);
  const [isAdditionsOpen, setIsAdditionsOpen] = useState(false);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  const [draggedCardId, setDraggedCardId] = useState<DeckCardId | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<DeckCardId | null>(null);

  useEffect(() => {
    document.body.dataset.state = activeTab;
  }, [activeTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(progression));
    } catch {
      // Ignore storage quota errors
    }
  }, [progression]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DIRECTORS_CUTS_STORAGE_KEY, JSON.stringify(directorsCuts));
    } catch {
      // Ignore storage quota errors
    }
  }, [directorsCuts]);

  const levelInfo = getLevelInfo(progression.totalXp);

  const drawnCount = session.cardOrder.filter(
    (id) => session.cards[id].status === 'drawn'
  ).length;
  const undrawnCount = session.cardOrder.filter(
    (id) => session.cards[id].status === 'idle' && !session.cards[id].isMinimized
  ).length;
  const allMinimized = session.cardOrder.every((id) => session.cards[id].isMinimized);

  const handleDrawCard = useCallback(
    (cardId: DeckCardId, gender?: NameGender) => {
      setSession((prev) => drawRandomCard(prev, cardId, { gender }).next);
    },
    []
  );

  const handleDrawAllUndrawn = () => {
    setSession((prev) => drawAllUndrawn(prev));
  };

  const handleResetAll = () => {
    setSession(createInitialDeckSession());
  };

  const handleToggleAllMinimized = () => {
    setSession((prev) => {
      const targetMinimized = !allMinimized;
      const nextCards = { ...prev.cards };
      for (const id of prev.cardOrder) {
        nextCards[id] = { ...nextCards[id], isMinimized: targetMinimized };
      }
      return { ...prev, cards: nextCards };
    });
  };

  const handleFinalizeStoryDeck = () => {
    const prompts = extractPromptsFromStoryDeck(session);
    if (prompts.length === 0) return;
    const moodBoard = buildMoodBoardFromStoryDeck(session);
    const { nextProgression, reward } = finalizeStoryCombination({
      mode: 'storyDeck',
      progression,
      prompts,
      moodBoard,
      existingCutsCount: directorsCuts.length,
      storyDeckSnapshot: session
    });
    setProgression(nextProgression);
    setSavedRewardCutId(null);
    setActiveReward(reward);
  };

  const handleFinalizePickThree = () => {
    const prompts = extractPromptsFromPickThree(pickThree);
    if (prompts.length < 4) return;
    const moodBoard = buildMoodBoardFromPickThree(pickThree);
    const { nextProgression, reward } = finalizeStoryCombination({
      mode: 'pickThree',
      progression,
      prompts,
      moodBoard,
      existingCutsCount: directorsCuts.length,
      pickThreeSnapshot: pickThree
    });
    setProgression(nextProgression);
    setSavedRewardCutId(null);
    setActiveReward(reward);
  };

  const handleSaveCut = (entry: DirectorsCutEntry, customTitle: string) => {
    const savedEntry: DirectorsCutEntry = {
      ...entry,
      title: customTitle.trim() || entry.title
    };
    setDirectorsCuts((prev) => [savedEntry, ...prev.filter((c) => c.id !== savedEntry.id)]);
    setSavedRewardCutId(savedEntry.id);
  };

  const handleLoadCut = (entry: DirectorsCutEntry) => {
    if (entry.mode === 'storyDeck' && entry.storyDeckSnapshot) {
      setSession(structuredClone(entry.storyDeckSnapshot));
      setIsSheetExpanded(false);
      setActiveTab('storyDeck');
    } else if (entry.mode === 'pickThree' && entry.pickThreeSnapshot) {
      setPickThree(structuredClone(entry.pickThreeSnapshot));
      setActiveTab('pickThree');
    }
  };

  const handleDeleteCut = (id: string) => {
    setDirectorsCuts((prev) => prev.filter((c) => c.id !== id));
    if (savedRewardCutId === id) {
      setSavedRewardCutId(null);
    }
  };

  const activeListDefinition = listCardId ? DECK_MAP[listCardId] : null;
  const activeListCard = listCardId ? session.cards[listCardId] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#131417] text-[#F5F3EE] relative overflow-x-hidden">
      {/* Ambient Fresnel Studio Spotlight Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-35 no-print"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(245, 158, 11, 0.14), rgba(16, 185, 129, 0.04) 48%, transparent 75%)'
        }}
        aria-hidden="true"
      />

      {/* Top Bar Contract: 3 zones (Brand wordmark — clean single-line nav links — 1 primary CTA) */}
      <header className="relative z-20 border-b border-zinc-800/90 bg-[#15171C]/95 backdrop-blur-sm no-print">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand with Film Slate emblem */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('storyDeck');
              setIsSheetExpanded(false);
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <FilmSlateIcon className="w-7 h-7 transition-transform group-hover:-rotate-3" />
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
              Story Generator
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links (Desktop) */}
          <nav
            aria-label="Primary game modes"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => {
                setActiveTab('storyDeck');
                setIsSheetExpanded(false);
              }}
              aria-current={activeTab === 'storyDeck' && !isSheetExpanded ? 'page' : undefined}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'storyDeck' && !isSheetExpanded
                  ? 'border-amber-400 text-white font-semibold'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Story Deck
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('storyDeck');
                setIsSheetExpanded(true);
              }}
              aria-current={activeTab === 'storyDeck' && isSheetExpanded ? 'page' : undefined}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'storyDeck' && isSheetExpanded
                  ? 'border-amber-400 text-white font-semibold'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Prompt Sheet ({drawnCount})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pickThree')}
              aria-current={activeTab === 'pickThree' ? 'page' : undefined}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'pickThree'
                  ? 'border-amber-400 text-white font-semibold'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Pick Three
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('directorsCut')}
              aria-current={activeTab === 'directorsCut' ? 'page' : undefined}
              data-testid="nav-directors-cut"
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'directorsCut'
                  ? 'border-amber-400 text-white font-semibold'
                  : 'border-transparent text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Director’s Cut ({directorsCuts.length})
            </button>

            <button
              type="button"
              onClick={() => setIsAdditionsOpen(true)}
              className="py-1 border-b-2 border-transparent text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              What Was Added
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            {activeTab === 'storyDeck' && (
              <button
                type="button"
                onClick={handleDrawAllUndrawn}
                disabled={undrawnCount === 0}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5" />
                {undrawnCount > 0 ? `Draw All (${undrawnCount})` : 'All Drawn'}
              </button>
            )}
            {activeTab === 'pickThree' && (
              <button
                type="button"
                onClick={() => {
                  setPickThree(dealPickThreeGame());
                }}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Deal New 12
              </button>
            )}
            {activeTab === 'directorsCut' && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('storyDeck');
                  setIsSheetExpanded(false);
                }}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                Open Story Deck
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation row (<md) so all tabs remain unclipped and tappable */}
        <nav
          aria-label="Mobile game modes"
          className="md:hidden border-t border-zinc-800/80 px-4 py-2 flex items-center justify-between gap-2 text-xs font-medium"
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('storyDeck');
              setIsSheetExpanded(false);
            }}
            className={`px-2 py-1.5 rounded-md whitespace-nowrap shrink-0 ${
              activeTab === 'storyDeck' && !isSheetExpanded
                ? 'bg-amber-400/15 text-amber-300 font-semibold'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Story Deck
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('storyDeck');
              setIsSheetExpanded(true);
            }}
            className={`px-2 py-1.5 rounded-md whitespace-nowrap shrink-0 ${
              activeTab === 'storyDeck' && isSheetExpanded
                ? 'bg-amber-400/15 text-amber-300 font-semibold'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Sheet ({drawnCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pickThree')}
            className={`px-2 py-1.5 rounded-md whitespace-nowrap shrink-0 ${
              activeTab === 'pickThree'
                ? 'bg-amber-400/15 text-amber-300 font-semibold'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Pick Three
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directorsCut')}
            data-testid="mobile-nav-directors-cut"
            className={`px-2 py-1.5 rounded-md whitespace-nowrap shrink-0 ${
              activeTab === 'directorsCut'
                ? 'bg-amber-400/15 text-amber-300 font-semibold'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            Cuts ({directorsCuts.length})
          </button>
          <button
            type="button"
            onClick={() => setIsAdditionsOpen(true)}
            className="px-2 py-1.5 rounded-md text-zinc-400 hover:text-zinc-100 whitespace-nowrap shrink-0"
          >
            Added
          </button>
        </nav>
      </header>

      {/* Main Studio Stage */}
      <main id="top" className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'storyDeck' && (
          <>
            {/* Filmmaking Studio Banner & Game Controls Toolbar */}
            <section className="rounded-2xl bg-[#191B21] border border-zinc-800/90 px-5 py-4 sm:px-6 sm:py-5 mb-6 no-print">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="hidden sm:flex items-center gap-1 pt-0.5 shrink-0">
                    <StudioLightSVG className="w-10 h-10" />
                    <CinemaCameraSVG className="w-12 h-10" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="font-mono text-amber-400 uppercase tracking-wider">
                        Screenwriter’s Soundstage
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-medium">
                        Green questions = ready to draw
                      </span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('directorsCut')}
                        data-testid="banner-xp-status"
                        className="font-mono text-amber-300 hover:text-amber-200 transition-colors tabular-nums"
                      >
                        Lvl {levelInfo.level} · {levelInfo.title} · {levelInfo.totalXp} XP
                      </button>
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1 text-balance">
                      Build Your Film Premise Card by Card
                    </h1>
                    <p className="text-sm text-zinc-300 mt-1 max-w-2xl">
                      Draw random prompts, pick from any Master List, write in your own ideas, pass
                      what you don’t need, or drag cards into your preferred order.
                    </p>
                  </div>
                </div>

                {/* Workspace Toolbar Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDrawAllUndrawn}
                    disabled={undrawnCount === 0}
                    className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Draw All ({undrawnCount})
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsSheetExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {isSheetExpanded ? (
                      <>
                        <Layers className="w-3.5 h-3.5" />
                        Show Deck Cards
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        Full Prompt Sheet ({drawnCount})
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAllMinimized}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {allMinimized ? (
                      <>
                        <Maximize2 className="w-3.5 h-3.5" />
                        Expand All
                      </>
                    ) : (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" />
                        Minimize All
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAdditionsOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Added Extras
                  </button>

                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    New Session
                  </button>
                </div>
              </div>
            </section>

            {/* Either Full-Page Prompt Sheet or Split Studio Board (Deck + Live Prompt Sheet) */}
            {isSheetExpanded ? (
              <div className="max-w-3xl mx-auto">
                <StoryPromptSheet
                  session={session}
                  onReorderPrompt={(fromId, toId) =>
                    setSession((prev) => ({
                      ...prev,
                      promptOrder: reorderIds(prev.promptOrder, fromId, toId)
                    }))
                  }
                  onMovePromptStep={(id, delta) =>
                    setSession((prev) => ({
                      ...prev,
                      promptOrder: moveIdByStep(prev.promptOrder, id, delta)
                    }))
                  }
                  onPassFromSheet={(id) => setSession((prev) => passCard(prev, id))}
                  isExpandedView={isSheetExpanded}
                  onToggleExpandedView={() => setIsSheetExpanded(false)}
                  onFinalizeStory={handleFinalizeStoryDeck}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 8 columns: Interactive Story Deck */}
                <div className="lg:col-span-8 space-y-4 no-print">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-zinc-400 px-1">
                    <span>
                      <strong className="font-mono text-zinc-200 tabular-nums">
                        {session.cardOrder.length}
                      </strong>{' '}
                      Deck Cards · Drag or use arrows to reorder
                    </span>
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {drawnCount} drawn · {undrawnCount} ready
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="story-deck-grid">
                    {session.cardOrder.map((cardId, idx) => {
                      const def = DECK_MAP[cardId];
                      const card = session.cards[cardId];
                      const remainingInfo = def.isNameGenerator
                        ? {
                            male: getRemainingCount(session, cardId, 'male'),
                            female: getRemainingCount(session, cardId, 'female'),
                            neutral: getRemainingCount(session, cardId, 'neutral')
                          }
                        : {
                            default: getRemainingCount(session, cardId)
                          };

                      return (
                        <div
                          key={cardId}
                          className={card.isMinimized ? 'md:col-span-2' : undefined}
                        >
                          <StoryDeckCard
                            definition={def}
                            card={card}
                            sceneNumber={idx + 1}
                            remainingInfo={remainingInfo}
                            isDragging={draggedCardId === cardId}
                            isDragOver={dragOverCardId === cardId && draggedCardId !== cardId}
                            onDraw={(gender) => handleDrawCard(cardId, gender)}
                            onOpenList={() => setListCardId(cardId)}
                            onPass={() => {
                              setSession((prev) => passCard(prev, cardId));
                            }}
                            onBack={() => {
                              setSession((prev) => goBackCard(prev, cardId));
                            }}
                            onWriteIn={(text) => {
                              setSession((prev) => writeInCard(prev, cardId, text));
                            }}
                            onToggleMinimize={() =>
                              setSession((prev) => toggleMinimizeCard(prev, cardId))
                            }
                            onResetPool={(gender) =>
                              setSession((prev) => resetCardSeenPool(prev, cardId, gender))
                            }
                            onMoveStep={(delta) =>
                              setSession((prev) => ({
                                ...prev,
                                cardOrder: moveIdByStep(prev.cardOrder, cardId, delta)
                              }))
                            }
                            canMovePrev={idx > 0}
                            canMoveNext={idx < session.cardOrder.length - 1}
                            onDragStart={() => setDraggedCardId(cardId)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverCardId(cardId);
                            }}
                            onDrop={() => {
                              if (draggedCardId && draggedCardId !== cardId) {
                                setSession((prev) => ({
                                  ...prev,
                                  cardOrder: reorderIds(prev.cardOrder, draggedCardId, cardId)
                                }));
                              }
                              setDraggedCardId(null);
                              setDragOverCardId(null);
                            }}
                            onDragEnd={() => {
                              setDraggedCardId(null);
                              setDragOverCardId(null);
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right 4 columns: Live Story Prompt Sheet */}
                <aside className="lg:col-span-4 lg:sticky lg:top-6">
                  <StoryPromptSheet
                    session={session}
                    onReorderPrompt={(fromId, toId) =>
                      setSession((prev) => ({
                        ...prev,
                        promptOrder: reorderIds(prev.promptOrder, fromId, toId)
                      }))
                    }
                    onMovePromptStep={(id, delta) =>
                      setSession((prev) => ({
                        ...prev,
                        promptOrder: moveIdByStep(prev.promptOrder, id, delta)
                      }))
                    }
                    onPassFromSheet={(id) => setSession((prev) => passCard(prev, id))}
                    isExpandedView={false}
                    onToggleExpandedView={() => setIsSheetExpanded(true)}
                    onFinalizeStory={handleFinalizeStoryDeck}
                  />
                </aside>
              </div>
            )}
          </>
        )}

        {activeTab === 'pickThree' && (
          <PickThreeGame
            gameState={pickThree}
            onSelectCard={(category: PickThreeCategory, cardId: string) => {
              setPickThree((prev) => selectPickThreeCard(prev, category, cardId));
            }}
            onRedrawCategory={(category: PickThreeCategory) => {
              setPickThree((prev) => redrawPickThreeCategory(prev, category));
            }}
            onDealNewHand={() => {
              setPickThree(dealPickThreeGame());
            }}
            onFinalizePitch={handleFinalizePickThree}
          />
        )}

        {activeTab === 'directorsCut' && (
          <DirectorsCutGallery
            cuts={directorsCuts}
            levelInfo={levelInfo}
            finalizedCount={progression.finalizedCount}
            onLoadCut={handleLoadCut}
            onDeleteCut={handleDeleteCut}
            onSwitchMode={(mode) => {
              setActiveTab(mode);
              setIsSheetExpanded(false);
            }}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-zinc-800/80 py-5 px-4 sm:px-6 text-xs text-zinc-500 no-print">
        <div className="max-w-[1400px] mx-auto space-y-3">
          <FilmStripDivider />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span>Story Generator</span>
              <span aria-hidden="true">·</span>
              <span>Filmmaking & Screenwriting Deck</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsAdditionsOpen(true)}
                className="hover:text-zinc-300 transition-colors"
              >
                Resource Additions
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('directorsCut')}
                className="hover:text-zinc-300 transition-colors"
              >
                Director’s Cut ({directorsCuts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'storyDeck' ? 'pickThree' : 'storyDeck')}
                className="hover:text-zinc-300 transition-colors"
              >
                {activeTab === 'storyDeck' ? 'Switch to Pick Three' : 'Switch to Story Deck'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Master List Modal */}
      <MasterListModal
        definition={activeListDefinition}
        currentItemId={activeListCard?.itemId ?? null}
        currentValue={activeListCard?.value ?? null}
        onSelect={(item: ResourceItem, gender?: NameGender) => {
          if (!listCardId) return;
          setSession((prev) => selectFromListCard(prev, listCardId, item, gender));
        }}
        onClose={() => setListCardId(null)}
      />

      {/* What Was Added Modal */}
      <AdditionsModal isOpen={isAdditionsOpen} onClose={() => setIsAdditionsOpen(false)} />

      {/* Finalize Story Reward & Automated Mood Board Modal */}
      <FinalRewardModal
        reward={activeReward}
        isSavedToGallery={
          Boolean(activeReward && savedRewardCutId === activeReward.entry.id)
        }
        onSaveCut={handleSaveCut}
        onOpenGallery={() => {
          setActiveReward(null);
          setActiveTab('directorsCut');
        }}
        onClose={() => setActiveReward(null)}
      />
    </div>
  );
}
