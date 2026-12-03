import test from 'node:test';
import assert from 'node:assert/strict';
import { MALE_NAMES, FEMALE_NAMES, NEUTRAL_NAMES } from '../data/names';
import { SPOKEN_LINES } from '../data/dialogueAndCharacters';
import { PICK_THREE_DECKS } from '../data/pickThreeDecks';
import { DECK_DEFINITIONS } from '../data/resourceCatalog';
import {
  createInitialDeckSession,
  drawRandomCard,
  passCard,
  goBackCard,
  writeInCard,
  selectFromListCard,
  toggleMinimizeCard,
  reorderIds,
  dealPickThreeGame,
  redrawPickThreeCategory,
  selectPickThreeCard,
  getSelectedPickThreeItems
} from './deckEngine';

test('name lists meet exact count and uniqueness requirements', () => {
  assert.equal(MALE_NAMES.length, 200, 'Expected 200 male names');
  assert.equal(FEMALE_NAMES.length, 200, 'Expected 200 female names');
  assert.equal(NEUTRAL_NAMES.length, 100, 'Expected 100 neutral names');

  assert.equal(new Set(MALE_NAMES).size, 200, 'Male names must be unique');
  assert.equal(new Set(FEMALE_NAMES).size, 200, 'Female names must be unique');
  assert.equal(new Set(NEUTRAL_NAMES).size, 100, 'Neutral names must be unique');
});

test('spoken lines contain 18 PDF lines plus 50 new lines', () => {
  const pdfLines = SPOKEN_LINES.filter((l) => l.source === 'pdf');
  const addedLines = SPOKEN_LINES.filter((l) => l.source === 'added');
  assert.equal(pdfLines.length, 18);
  assert.equal(addedLines.length, 50);
  assert.equal(SPOKEN_LINES.length, 68);
});

test('character trait card appears exactly once (not three)', () => {
  const traitDecks = DECK_DEFINITIONS.filter((d) => d.id === 'characterTrait');
  assert.equal(traitDecks.length, 1);
  assert.equal(DECK_DEFINITIONS[0].id, 'nameGenerator');
});

test('Pick Three decks each have exactly 250 unique possibilities', () => {
  assert.equal(PICK_THREE_DECKS.protagonist.length, 250);
  assert.equal(PICK_THREE_DECKS.setting.length, 250);
  assert.equal(PICK_THREE_DECKS.plotObjective.length, 250);
  assert.equal(PICK_THREE_DECKS.obstacle.length, 250);

  for (const [key, items] of Object.entries(PICK_THREE_DECKS)) {
    const texts = new Set(items.map((i) => i.text));
    assert.equal(texts.size, 250, `Expected 250 unique items in Pick Three ${key}`);
  }
});

test('rerolls never repeat items seen in the current session until pool is exhausted', () => {
  let session = createInitialDeckSession();
  const drawnIds = new Set<string>();
  const totalEmotions = DECK_DEFINITIONS.find((d) => d.id === 'emotion')!.items.length;

  for (let i = 0; i < totalEmotions; i += 1) {
    const res = drawRandomCard(session, 'emotion');
    assert.equal(res.exhausted, false);
    session = res.next;
    const itemId = session.cards.emotion.itemId!;
    assert.equal(drawnIds.has(itemId), false, `Repeated item ${itemId} before pool exhaustion`);
    drawnIds.add(itemId);
  }

  const extra = drawRandomCard(session, 'emotion');
  assert.equal(extra.exhausted, true);
});

test('name generator tracks non-repeating pools independently per gender', () => {
  let session = createInitialDeckSession();
  const seenNeutral = new Set<string>();

  for (let i = 0; i < 100; i += 1) {
    const res = drawRandomCard(session, 'nameGenerator', { gender: 'neutral' });
    assert.equal(res.exhausted, false);
    session = res.next;
    seenNeutral.add(session.cards.nameGenerator.value!);
  }
  assert.equal(seenNeutral.size, 100);

  // Neutral exhausted, but Male still has 200 fresh names
  assert.equal(drawRandomCard(session, 'nameGenerator', { gender: 'neutral' }).exhausted, true);
  assert.equal(drawRandomCard(session, 'nameGenerator', { gender: 'male' }).exhausted, false);
});

test('pass, write-in, list selection, minimize, and back history work reliably', () => {
  let session = createInitialDeckSession();

  // Draw a starter
  session = drawRandomCard(session, 'storyStarter').next;
  const firstValue = session.cards.storyStarter.value;
  assert.equal(session.cards.storyStarter.status, 'drawn');
  assert.ok(firstValue);

  // Pass on it
  session = passCard(session, 'storyStarter');
  assert.equal(session.cards.storyStarter.status, 'passed');
  assert.equal(session.cards.storyStarter.value, null);

  // Back restores the previous drawn card
  session = goBackCard(session, 'storyStarter');
  assert.equal(session.cards.storyStarter.status, 'drawn');
  assert.equal(session.cards.storyStarter.value, firstValue);

  // Write-in custom text
  session = writeInCard(session, 'location', 'Rooftop greenhouse in winter');
  assert.equal(session.cards.location.source, 'writein');
  assert.equal(session.cards.location.value, 'Rooftop greenhouse in winter');

  // List selection
  const firstProp = DECK_DEFINITIONS.find((d) => d.id === 'hotProp')!.items[0];
  session = selectFromListCard(session, 'hotProp', firstProp);
  assert.equal(session.cards.hotProp.value, firstProp.text);
  assert.equal(session.cards.hotProp.source, 'list');

  // Minimize toggle
  session = toggleMinimizeCard(session, 'fear');
  assert.equal(session.cards.fear.isMinimized, true);
  session = toggleMinimizeCard(session, 'fear');
  assert.equal(session.cards.fear.isMinimized, false);

  // Reordering
  const reordered = reorderIds(session.cardOrder, 'fear', 'nameGenerator');
  assert.equal(reordered[0], 'fear');
});

test('Pick Three deals 12 cards (3 per category), redraws without repeats, and tracks selections', () => {
  let p3 = dealPickThreeGame();
  assert.equal(p3.dealt.protagonist.length, 3);
  assert.equal(p3.dealt.setting.length, 3);
  assert.equal(p3.dealt.plotObjective.length, 3);
  assert.equal(p3.dealt.obstacle.length, 3);

  const firstThreeIds = new Set(p3.dealt.protagonist.map((c) => c.id));
  p3 = redrawPickThreeCategory(p3, 'protagonist');
  for (const card of p3.dealt.protagonist) {
    assert.equal(firstThreeIds.has(card.id), false, 'Redraw must not immediately repeat dealt cards');
  }

  p3 = selectPickThreeCard(p3, 'protagonist', p3.dealt.protagonist[0].id);
  p3 = selectPickThreeCard(p3, 'setting', p3.dealt.setting[1].id);
  p3 = selectPickThreeCard(p3, 'plotObjective', p3.dealt.plotObjective[2].id);
  p3 = selectPickThreeCard(p3, 'obstacle', p3.dealt.obstacle[0].id);

  const picked = getSelectedPickThreeItems(p3);
  assert.equal(picked.protagonist?.id, p3.dealt.protagonist[0].id);
  assert.equal(picked.setting?.id, p3.dealt.setting[1].id);
  assert.equal(picked.plotObjective?.id, p3.dealt.plotObjective[2].id);
  assert.equal(picked.obstacle?.id, p3.dealt.obstacle[0].id);
});
