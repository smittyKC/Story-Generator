import {
  DECK_DEFINITIONS,
  DECK_MAP,
  NAME_ITEMS,
  type DeckCardId,
  type NameGender
} from '../data/resourceCatalog';
import type { ResourceItem } from '../data/storyStarters';
import { PICK_THREE_DECKS, type PickThreeCardItem } from '../data/pickThreeDecks';

export type CardStatus = 'idle' | 'drawn' | 'passed';

export interface CardSnapshot {
  status: CardStatus;
  value: string | null;
  itemId: string | null;
  source: 'random' | 'list' | 'writein' | 'passed' | null;
  gender?: NameGender;
  extraNote?: string | null;
}

export interface DeckCardState extends CardSnapshot {
  id: DeckCardId;
  isMinimized: boolean;
  history: CardSnapshot[];
}

export interface DeckSessionState {
  cards: Record<DeckCardId, DeckCardState>;
  cardOrder: DeckCardId[];
  promptOrder: DeckCardId[];
  seenIds: Record<string, string[]>; // key: cardId or `name:${gender}`
}

export type PickThreeCategory = 'protagonist' | 'setting' | 'plotObjective' | 'obstacle';

export interface PickThreeState {
  dealt: Record<PickThreeCategory, PickThreeCardItem[]>;
  selected: Record<PickThreeCategory, string | null>;
  seenIds: Record<PickThreeCategory, string[]>;
}

export function createInitialSnapshot(): CardSnapshot {
  return {
    status: 'idle',
    value: null,
    itemId: null,
    source: null,
    extraNote: null
  };
}

export function createInitialDeckSession(): DeckSessionState {
  const cards = {} as Record<DeckCardId, DeckCardState>;
  const defaultOrder = DECK_DEFINITIONS.map((d) => d.id);

  for (const def of DECK_DEFINITIONS) {
    cards[def.id] = {
      id: def.id,
      ...createInitialSnapshot(),
      isMinimized: false,
      history: []
    };
  }

  return {
    cards,
    cardOrder: [...defaultOrder],
    promptOrder: [...defaultOrder],
    seenIds: {}
  };
}

function getPoolForCard(cardId: DeckCardId, gender?: NameGender): { poolKey: string; items: ResourceItem[] } {
  if (cardId === 'nameGenerator') {
    const resolvedGender: NameGender = gender ?? 'neutral';
    return {
      poolKey: `name:${resolvedGender}`,
      items: NAME_ITEMS[resolvedGender]
    };
  }
  const def = DECK_MAP[cardId];
  return {
    poolKey: cardId,
    items: def.items
  };
}

export function getRemainingCount(
  session: DeckSessionState,
  cardId: DeckCardId,
  gender?: NameGender
): { remaining: number; total: number } {
  const { poolKey, items } = getPoolForCard(cardId, gender);
  const seen = new Set(session.seenIds[poolKey] ?? []);
  const remaining = items.filter((item) => !seen.has(item.id)).length;
  return { remaining, total: items.length };
}

function toSnapshot(card: DeckCardState): CardSnapshot {
  return {
    status: card.status,
    value: card.value,
    itemId: card.itemId,
    source: card.source,
    gender: card.gender,
    extraNote: card.extraNote
  };
}

export function drawRandomCard(
  session: DeckSessionState,
  cardId: DeckCardId,
  options?: { gender?: NameGender; rng?: () => number }
): { next: DeckSessionState; exhausted: boolean } {
  const rng = options?.rng ?? Math.random;
  const currentCard = session.cards[cardId];
  const resolvedGender =
    cardId === 'nameGenerator' ? options?.gender ?? currentCard.gender ?? 'neutral' : undefined;

  const { poolKey, items } = getPoolForCard(cardId, resolvedGender);
  const seenList = session.seenIds[poolKey] ?? [];
  const seenSet = new Set(seenList);

  const unseen = items.filter((item) => !seenSet.has(item.id));
  if (unseen.length === 0) {
    return { next: session, exhausted: true };
  }

  const pickIndex = Math.min(unseen.length - 1, Math.floor(rng() * unseen.length));
  const picked = unseen[pickIndex];

  let extraNote: string | null = null;
  if (cardId === 'emotion') {
    const approaches = DECK_MAP.emotion.extraApproaches ?? [];
    if (approaches.length > 0) {
      extraNote = approaches[Math.floor(rng() * approaches.length)];
    }
  }

  const nextHistory =
    currentCard.status !== 'idle'
      ? [...currentCard.history, toSnapshot(currentCard)]
      : currentCard.history;

  const nextCard: DeckCardState = {
    ...currentCard,
    status: 'drawn',
    value: picked.text,
    itemId: picked.id,
    source: 'random',
    gender: resolvedGender,
    extraNote,
    history: nextHistory
  };

  return {
    exhausted: false,
    next: {
      ...session,
      cards: {
        ...session.cards,
        [cardId]: nextCard
      },
      seenIds: {
        ...session.seenIds,
        [poolKey]: [...seenList, picked.id]
      }
    }
  };
}

export function selectFromListCard(
  session: DeckSessionState,
  cardId: DeckCardId,
  item: ResourceItem,
  gender?: NameGender
): DeckSessionState {
  const currentCard = session.cards[cardId];
  const resolvedGender =
    cardId === 'nameGenerator'
      ? gender ??
        (item.subgroup?.toLowerCase() as NameGender | undefined) ??
        currentCard.gender ??
        'neutral'
      : undefined;

  const poolKey = cardId === 'nameGenerator' ? `name:${resolvedGender}` : cardId;
  const seenList = session.seenIds[poolKey] ?? [];
  const nextSeen = seenList.includes(item.id) ? seenList : [...seenList, item.id];

  const nextHistory =
    currentCard.status !== 'idle'
      ? [...currentCard.history, toSnapshot(currentCard)]
      : currentCard.history;

  return {
    ...session,
    cards: {
      ...session.cards,
      [cardId]: {
        ...currentCard,
        status: 'drawn',
        value: item.text,
        itemId: item.id,
        source: 'list',
        gender: resolvedGender,
        extraNote: currentCard.extraNote ?? null,
        history: nextHistory
      }
    },
    seenIds: {
      ...session.seenIds,
      [poolKey]: nextSeen
    }
  };
}

export function writeInCard(
  session: DeckSessionState,
  cardId: DeckCardId,
  customText: string
): DeckSessionState {
  const trimmed = customText.trim();
  if (!trimmed) return session;

  const currentCard = session.cards[cardId];
  const nextHistory =
    currentCard.status !== 'idle'
      ? [...currentCard.history, toSnapshot(currentCard)]
      : currentCard.history;

  return {
    ...session,
    cards: {
      ...session.cards,
      [cardId]: {
        ...currentCard,
        status: 'drawn',
        value: trimmed,
        itemId: null,
        source: 'writein',
        extraNote: null,
        history: nextHistory
      }
    }
  };
}

export function passCard(session: DeckSessionState, cardId: DeckCardId): DeckSessionState {
  const currentCard = session.cards[cardId];
  if (currentCard.status === 'passed') return session;

  const nextHistory = [...currentCard.history, toSnapshot(currentCard)];

  return {
    ...session,
    cards: {
      ...session.cards,
      [cardId]: {
        ...currentCard,
        status: 'passed',
        value: null,
        itemId: null,
        source: 'passed',
        extraNote: null,
        history: nextHistory
      }
    }
  };
}

export function goBackCard(session: DeckSessionState, cardId: DeckCardId): DeckSessionState {
  const currentCard = session.cards[cardId];
  if (currentCard.history.length === 0) {
    return session;
  }

  const prev = currentCard.history[currentCard.history.length - 1];
  const nextHistory = currentCard.history.slice(0, -1);

  return {
    ...session,
    cards: {
      ...session.cards,
      [cardId]: {
        ...currentCard,
        ...prev,
        history: nextHistory
      }
    }
  };
}

export function toggleMinimizeCard(session: DeckSessionState, cardId: DeckCardId): DeckSessionState {
  const currentCard = session.cards[cardId];
  return {
    ...session,
    cards: {
      ...session.cards,
      [cardId]: {
        ...currentCard,
        isMinimized: !currentCard.isMinimized
      }
    }
  };
}

export function resetCardSeenPool(
  session: DeckSessionState,
  cardId: DeckCardId,
  gender?: NameGender
): DeckSessionState {
  const { poolKey } = getPoolForCard(cardId, gender);
  return {
    ...session,
    seenIds: {
      ...session.seenIds,
      [poolKey]: []
    }
  };
}

export function reorderIds(
  order: DeckCardId[],
  fromId: DeckCardId,
  toId: DeckCardId
): DeckCardId[] {
  if (fromId === toId) return order;
  const fromIdx = order.indexOf(fromId);
  const toIdx = order.indexOf(toId);
  if (fromIdx === -1 || toIdx === -1) return order;
  const copy = [...order];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

export function moveIdByStep(
  order: DeckCardId[],
  id: DeckCardId,
  delta: -1 | 1
): DeckCardId[] {
  const idx = order.indexOf(id);
  if (idx === -1) return order;
  const targetIdx = idx + delta;
  if (targetIdx < 0 || targetIdx >= order.length) return order;
  return reorderIds(order, id, order[targetIdx]);
}

export function drawAllUndrawn(
  session: DeckSessionState,
  rng: () => number = Math.random
): DeckSessionState {
  let next = session;
  for (const cardId of session.cardOrder) {
    const card = next.cards[cardId];
    if (card.status === 'idle' && !card.isMinimized) {
      const gender: NameGender | undefined =
        cardId === 'nameGenerator'
          ? (['male', 'female', 'neutral'] as NameGender[])[Math.floor(rng() * 3)]
          : undefined;
      next = drawRandomCard(next, cardId, { gender, rng }).next;
    }
  }
  return next;
}

export function formatStoryPromptSheetText(session: DeckSessionState): string {
  const lines: string[] = ['STORY GENERATOR — PRODUCTION PROMPT SHEET', ''];
  let index = 1;
  for (const cardId of session.promptOrder) {
    const card = session.cards[cardId];
    if (card.status === 'drawn' && card.value) {
      const def = DECK_MAP[cardId];
      const genderLabel =
        card.id === 'nameGenerator' && card.gender
          ? ` (${card.gender.charAt(0).toUpperCase() + card.gender.slice(1)})`
          : '';
      lines.push(`${index}. ${def.sheetLabel}${genderLabel}: ${card.value}`);
      if (card.extraNote) {
        lines.push(`   Approach: ${card.extraNote}`);
      }
      index += 1;
    }
  }
  if (index === 1) {
    lines.push('No prompts drawn yet. Draw cards from the Story Deck to build your sheet.');
  }
  return lines.join('\n');
}

// --- PICK THREE GAME ENGINE ---

const PICK_THREE_CATEGORIES: PickThreeCategory[] = [
  'protagonist',
  'setting',
  'plotObjective',
  'obstacle'
];

function drawThreeForCategory(
  category: PickThreeCategory,
  alreadySeen: string[],
  rng: () => number
): { cards: PickThreeCardItem[]; nextSeen: string[] } {
  const deck = PICK_THREE_DECKS[category];
  const seenSet = new Set(alreadySeen);
  let available = deck.filter((item) => !seenSet.has(item.id));
  let updatedSeen = [...alreadySeen];

  if (available.length < 3) {
    // Take any remaining unseen cards first, then reset pool excluding those picked this round
    const firstBatch = [...available];
    const pickedIds = new Set(firstBatch.map((c) => c.id));
    const resetPool = deck.filter((item) => !pickedIds.has(item.id));
    const needed = 3 - firstBatch.length;
    const extra: PickThreeCardItem[] = [];
    const poolCopy = [...resetPool];
    for (let i = 0; i < needed && poolCopy.length > 0; i += 1) {
      const idx = Math.floor(rng() * poolCopy.length);
      extra.push(poolCopy.splice(idx, 1)[0]);
    }
    const cards = [...firstBatch, ...extra];
    updatedSeen = cards.map((c) => c.id);
    return { cards, nextSeen: updatedSeen };
  }

  const chosen: PickThreeCardItem[] = [];
  const poolCopy = [...available];
  for (let i = 0; i < 3; i += 1) {
    const idx = Math.floor(rng() * poolCopy.length);
    const picked = poolCopy.splice(idx, 1)[0];
    chosen.push(picked);
    updatedSeen.push(picked.id);
  }
  return { cards: chosen, nextSeen: updatedSeen };
}

export function dealPickThreeGame(rng: () => number = Math.random): PickThreeState {
  const dealt = {} as Record<PickThreeCategory, PickThreeCardItem[]>;
  const seenIds = {} as Record<PickThreeCategory, string[]>;

  for (const cat of PICK_THREE_CATEGORIES) {
    const res = drawThreeForCategory(cat, [], rng);
    dealt[cat] = res.cards;
    seenIds[cat] = res.nextSeen;
  }

  return {
    dealt,
    selected: {
      protagonist: null,
      setting: null,
      plotObjective: null,
      obstacle: null
    },
    seenIds
  };
}

export function redrawPickThreeCategory(
  state: PickThreeState,
  category: PickThreeCategory,
  rng: () => number = Math.random
): PickThreeState {
  const { cards, nextSeen } = drawThreeForCategory(category, state.seenIds[category], rng);
  return {
    ...state,
    dealt: {
      ...state.dealt,
      [category]: cards
    },
    selected: {
      ...state.selected,
      [category]: null
    },
    seenIds: {
      ...state.seenIds,
      [category]: nextSeen
    }
  };
}

export function selectPickThreeCard(
  state: PickThreeState,
  category: PickThreeCategory,
  cardId: string
): PickThreeState {
  return {
    ...state,
    selected: {
      ...state.selected,
      [category]: state.selected[category] === cardId ? null : cardId
    }
  };
}

export function getSelectedPickThreeItems(
  state: PickThreeState
): Record<PickThreeCategory, PickThreeCardItem | null> {
  return {
    protagonist:
      state.dealt.protagonist.find((c) => c.id === state.selected.protagonist) ?? null,
    setting: state.dealt.setting.find((c) => c.id === state.selected.setting) ?? null,
    plotObjective:
      state.dealt.plotObjective.find((c) => c.id === state.selected.plotObjective) ?? null,
    obstacle: state.dealt.obstacle.find((c) => c.id === state.selected.obstacle) ?? null
  };
}
