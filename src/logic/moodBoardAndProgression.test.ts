import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateMoodBoard,
  getLevelInfo,
  calculateCombinationXp,
  finalizeStoryCombination,
  extractPromptsFromStoryDeck,
  buildMoodBoardFromStoryDeck,
  type ProgressionState
} from './moodBoardAndProgression';
import { createInitialDeckSession, drawRandomCard, writeInCard } from './deckEngine';

test('mood board generator selects appropriate lighting and palette for setting and character traits', () => {
  const noirBoard = generateMoodBoard({
    setting: 'Abandoned building at midnight',
    characterTrait: 'Is paranoid that someone is always watching'
  });

  assert.equal(noirBoard.lightingId, 'low-key-noir');
  assert.equal(noirBoard.palette.length, 5);
  assert.ok(noirBoard.visualDirection.includes('Abandoned building at midnight'));
  assert.ok(noirBoard.visualDirection.includes('Is paranoid that someone is always watching'));

  const daylightBoard = generateMoodBoard({
    setting: 'Backyard birthday party with a bounce house',
    characterTrait: 'Loves helping people'
  });
  assert.equal(daylightBoard.lightingId, 'high-key-daylight');
  assert.equal(daylightBoard.palette.length, 5);

  const neonBoard = generateMoodBoard({
    setting: '24-hour laundromat',
    characterTrait: 'Refuses to sit with their back to any door'
  });
  assert.equal(neonBoard.lightingId, 'neo-noir-practicals');
  assert.equal(neonBoard.palette.length, 5);
});

test('progression system computes levels and awards XP once per unique story combination', () => {
  const lvl1 = getLevelInfo(0);
  assert.equal(lvl1.level, 1);
  assert.equal(lvl1.title, 'Production Assistant');

  const lvl2 = getLevelInfo(150);
  assert.equal(lvl2.level, 2);
  assert.equal(lvl2.title, 'Script Supervisor');

  let session = createInitialDeckSession();
  session = drawRandomCard(session, 'nameGenerator', { gender: 'female' }).next;
  session = writeInCard(session, 'location', 'Deserted drive-in movie theater');
  session = writeInCard(session, 'characterTrait', 'Never makes eye contact when telling the truth');

  const prompts = extractPromptsFromStoryDeck(session);
  const moodBoard = buildMoodBoardFromStoryDeck(session);
  const expectedXp = calculateCombinationXp('storyDeck', prompts, true);
  assert.equal(expectedXp, 50 + 3 * 15 + 25); // 120 XP

  const initialProg: ProgressionState = {
    totalXp: 100,
    finalizedCount: 1,
    awardedSignatures: []
  };

  const firstFinalize = finalizeStoryCombination({
    mode: 'storyDeck',
    progression: initialProg,
    prompts,
    moodBoard,
    existingCutsCount: 0,
    storyDeckSnapshot: session
  });

  assert.equal(firstFinalize.reward.xpEarned, 120);
  assert.equal(firstFinalize.reward.alreadyAwarded, false);
  assert.equal(firstFinalize.reward.previousLevel.level, 1);
  assert.equal(firstFinalize.reward.newLevel.level, 2);
  assert.equal(firstFinalize.reward.leveledUp, true);
  assert.equal(firstFinalize.nextProgression.totalXp, 220);
  assert.ok(firstFinalize.reward.entry.storyDeckSnapshot);

  // Re-finalizing exact same combination should not double-award XP
  const repeatFinalize = finalizeStoryCombination({
    mode: 'storyDeck',
    progression: firstFinalize.nextProgression,
    prompts,
    moodBoard,
    existingCutsCount: 1,
    storyDeckSnapshot: session
  });

  assert.equal(repeatFinalize.reward.xpEarned, 0);
  assert.equal(repeatFinalize.reward.alreadyAwarded, true);
  assert.equal(repeatFinalize.nextProgression.totalXp, 220);
});
