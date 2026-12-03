import type { DeckCardId } from '../data/resourceCatalog';
import { DECK_MAP } from '../data/resourceCatalog';
import type { DeckSessionState, PickThreeState } from './deckEngine';
import { getSelectedPickThreeItems } from './deckEngine';

export interface ColorSwatch {
  name: string;
  hex: string;
  role: string;
}

export type LightingTechniqueId =
  | 'low-key-noir'
  | 'high-key-daylight'
  | 'neo-noir-practicals'
  | 'golden-hour-backlight'
  | 'fluorescent-realism'
  | 'tungsten-intimacy'
  | 'silhouette-rim';

export interface MoodBoardResult {
  lightingId: LightingTechniqueId;
  lightingTechnique: string;
  lightingRatio: string;
  lightingSummary: string;
  cameraNote: string;
  paletteName: string;
  palette: ColorSwatch[];
  visualDirection: string;
  referencedSetting: string | null;
  referencedTrait: string | null;
}

export interface ProgressionState {
  totalXp: number;
  finalizedCount: number;
  awardedSignatures: string[];
}

export interface LevelInfo {
  level: number;
  title: string;
  nextTitle: string | null;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
}

export interface SavedPromptItem {
  label: string;
  value: string;
  extraNote?: string | null;
}

export interface DirectorsCutEntry {
  id: string;
  title: string;
  mode: 'storyDeck' | 'pickThree';
  createdAt: string;
  xpEarned: number;
  prompts: SavedPromptItem[];
  moodBoard: MoodBoardResult;
  storyDeckSnapshot?: DeckSessionState;
  pickThreeSnapshot?: PickThreeState;
}

export interface FinalizeRewardSummary {
  entry: DirectorsCutEntry;
  xpEarned: number;
  alreadyAwarded: boolean;
  previousLevel: LevelInfo;
  newLevel: LevelInfo;
  leveledUp: boolean;
}

const LEVELS: { level: number; title: string; minXp: number }[] = [
  { level: 1, title: 'Production Assistant', minXp: 0 },
  { level: 2, title: 'Script Supervisor', minXp: 150 },
  { level: 3, title: 'Camera Operator', minXp: 350 },
  { level: 4, title: 'First Assistant Director', minXp: 650 },
  { level: 5, title: 'Director of Photography', minXp: 1050 },
  { level: 6, title: 'Indie Director', minXp: 1600 },
  { level: 7, title: 'Auteur Filmmaker', minXp: 2300 }
];

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.round(totalXp));
  let currentIdx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (safeXp >= LEVELS[i].minXp) {
      currentIdx = i;
    }
  }
  const current = LEVELS[currentIdx];
  const next = LEVELS[currentIdx + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      nextTitle: null,
      totalXp: safeXp,
      xpIntoLevel: safeXp - current.minXp,
      xpForNextLevel: 0,
      progressPct: 100
    };
  }

  const span = next.minXp - current.minXp;
  const into = safeXp - current.minXp;
  return {
    level: current.level,
    title: current.title,
    nextTitle: next.title,
    totalXp: safeXp,
    xpIntoLevel: into,
    xpForNextLevel: span,
    progressPct: Math.min(100, Math.max(0, Math.round((into / span) * 100)))
  };
}

export interface MoodBoardInput {
  setting?: string | null;
  characterTrait?: string | null;
  emotion?: string | null;
  fear?: string | null;
  genre?: string | null;
  protagonist?: string | null;
  obstacle?: string | null;
  plotObjective?: string | null;
  storyStarter?: string | null;
}

interface LightingPreset {
  id: LightingTechniqueId;
  technique: string;
  ratio: string;
  summary: string;
  cameraNote: string;
}

const LIGHTING_PRESETS: Record<LightingTechniqueId, LightingPreset> = {
  'low-key-noir': {
    id: 'low-key-noir',
    technique: 'Low-Key Chiaroscuro (Noir)',
    ratio: '8:1 Key-to-Fill',
    summary:
      'Hard directional single-source key light carving sharp shadows across the frame, leaving 60%+ in deep falloff to heighten suspicion and psychological pressure.',
    cameraNote:
      'Flag spill off walls, shoot slightly below eye level, and let characters step in and out of shadow pockets.'
  },
  'neo-noir-practicals': {
    id: 'neo-noir-practicals',
    technique: 'Neo-Noir Practicals & Mixed Color',
    ratio: '5:1 Motivated Practicals',
    summary:
      'Motivate every light from on-set sources—neon signs, overhead tubes, car headlights, or glowing windows—mixing cool ambient spill with warm sodium highlights.',
    cameraNote:
      'Frame reflections in glass or wet pavement and keep a gentle backlight rim to separate actors from dark backgrounds.'
  },
  'high-key-daylight': {
    id: 'high-key-daylight',
    technique: 'High-Key Bright & Crisp',
    ratio: '2:1 Even Fill',
    summary:
      'Bright, open illumination with lifted shadows and clean highlights, ideal for comedic timing, vibrant ensemble blocking, and ironic contrast when things go sideways.',
    cameraNote:
      'Use wide-to-medium staging so physical comedy, awkward reactions, and prop interactions read cleanly.'
  },
  'golden-hour-backlight': {
    id: 'golden-hour-backlight',
    technique: 'Golden Hour Natural Backlight',
    ratio: '3:1 Soft Warm Rim',
    summary:
      'Warm low-angle sunlight skimming hair and shoulders with soft bounce fill, evoking nostalgia, fragile hope, and bittersweet turning points.',
    cameraNote:
      'Place the sun 3/4 behind the subject and catch subtle lens warmth on close-ups during emotional shifts.'
  },
  'fluorescent-realism': {
    id: 'fluorescent-realism',
    technique: 'Overhead Fluorescent Realism',
    ratio: '3:1 Top-Down Institutional',
    summary:
      'Diffused overhead cool-white wash casting slight under-eye shadows and sterile contrast, amplifying awkwardness, bureaucracy, or trapped tension.',
    cameraNote:
      'Use locked-off symmetrical frames and subtle slow push-ins when a character starts cracking under pressure.'
  },
  'tungsten-intimacy': {
    id: 'tungsten-intimacy',
    technique: 'Warm Tungsten & Practical Pools',
    ratio: '4:1 Soft Chiaroscuro',
    summary:
      'Intimate amber pools from table lamps or sconces surrounded by soft dark edges, pulling the audience close to unspoken secrets and quiet confessions.',
    cameraNote:
      'Favor 50mm–85mm shallow depth of field so background details melt into warm bokeh.'
  },
  'silhouette-rim': {
    id: 'silhouette-rim',
    technique: 'Silhouette & Fog Rim Lighting',
    ratio: '10:1 Backlit Edge',
    summary:
      'Strong backlighting through mist, doorways, or treelines that reduces figures to dramatic outlines while concealing facial cues until the reveal.',
    cameraNote:
      'Hold wide atmospheric frames and let sound design or small hand gestures carry tension before revealing faces.'
  }
};

function matchesAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw));
}

function chooseLightingTechnique(input: MoodBoardInput): LightingTechniqueId {
  const combined = [
    input.setting,
    input.characterTrait,
    input.emotion,
    input.fear,
    input.genre,
    input.obstacle,
    input.storyStarter
  ]
    .filter(Boolean)
    .join(' ');

  if (
    matchesAny(combined, [
      'noir',
      'morgue',
      'prison',
      'jail',
      'death row',
      'basement',
      'cellar',
      'abandoned',
      'paranoid',
      'stalking',
      'crime',
      'secret plan',
      'horror',
      'cemetery',
      'graveyard',
      'haunted',
      'darkness',
      'nyctophobia',
      'achluophobia',
      'shadow'
    ])
  ) {
    return 'low-key-noir';
  }

  if (
    matchesAny(combined, [
      'motel',
      'diner',
      'laundromat',
      'bowling',
      'karaoke',
      'neon',
      'bar',
      'pub',
      'subway',
      'gas station',
      '2 a.m.',
      '3 a.m.',
      'midnight',
      'night',
      'traffic jam',
      'taxi',
      'rideshare',
      'arcade',
      'dance club',
      'movie theater',
      'projection'
    ])
  ) {
    return 'neo-noir-practicals';
  }

  if (
    matchesAny(combined, [
      'forest',
      'woods',
      'fog',
      'cave',
      'bridge',
      'lighthouse',
      'rooftop',
      'shipwreck',
      'island',
      'tunnel',
      'crevasse',
      'blizzard',
      'invisible',
      'mystery'
    ])
  ) {
    return 'silhouette-rim';
  }

  if (
    matchesAny(combined, [
      'hospital',
      'dmv',
      'courtroom',
      'office',
      'classroom',
      'school',
      'laboratory',
      'supermarket',
      'dentist',
      'doctor',
      'psych',
      'waiting room',
      'airport',
      'bank',
      'criticized',
      'anxious',
      'anxiety'
    ])
  ) {
    return 'fluorescent-realism';
  }

  if (
    matchesAny(combined, [
      'birthday',
      'bounce house',
      'clown',
      'game show',
      'daycare',
      'comedy',
      'satire',
      'parade',
      'donut',
      'ice cream',
      'cookie factory',
      'cooking',
      'loves helping',
      'claps their hands',
      'mascot'
    ])
  ) {
    return 'high-key-daylight';
  }

  if (
    matchesAny(combined, [
      'attic',
      'library',
      'church',
      'cathedral',
      'bedroom',
      'living room',
      'bookstore',
      'book store',
      'antique',
      'piano',
      'bakery',
      'wedding',
      'funeral',
      'lies from time to time',
      'guilt'
    ])
  ) {
    return 'tungsten-intimacy';
  }

  if (
    matchesAny(combined, [
      'beach',
      'farm',
      'vineyard',
      'garden',
      'lake',
      'park',
      'porch',
      'mountain',
      'road trip',
      'orchard',
      'sunset',
      'forgiveness',
      'hope',
      'love'
    ])
  ) {
    return 'golden-hour-backlight';
  }

  // Deterministic tie-breaker across lighting techniques based on character trait / emotion
  if (matchesAny(combined, ['breakdown', 'anger', 'fear', 'malice', 'nervous'])) {
    return 'neo-noir-practicals';
  }
  return 'tungsten-intimacy';
}

interface PalettePreset {
  name: string;
  swatches: ColorSwatch[];
}

function chooseBasePalette(input: MoodBoardInput, lightingId: LightingTechniqueId): PalettePreset {
  const settingText = (input.setting ?? '').toLowerCase();
  const traitText = [input.characterTrait, input.emotion, input.fear, input.obstacle]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Setting-grounded palettes
  if (matchesAny(settingText, ['ocean', 'beach', 'lake', 'ferry', 'boat', 'island', 'pool', 'ship', 'pier'])) {
    return {
      name: 'Coastal Mist & Driftwood',
      swatches: [
        { name: 'Pelagic Slate', hex: '#18303E', role: 'Shadow Anchor' },
        { name: 'Seafoam Fog', hex: '#7FA3A6', role: 'Atmosphere' },
        { name: 'Salt Sand', hex: '#DDD3C2', role: 'Dominant Set' },
        { name: 'Beacon Brass', hex: '#D99B38', role: 'Practical Light' },
        { name: 'Buoy Rust', hex: '#B44B37', role: 'Prop Accent' }
      ]
    };
  }

  if (matchesAny(settingText, ['forest', 'woods', 'campsite', 'park', 'garden', 'farm', 'vineyard', 'orchard', 'treehouse'])) {
    return {
      name: 'Woodland Ochre & Pine',
      swatches: [
        { name: 'Deep Bark', hex: '#1E241E', role: 'Shadow Anchor' },
        { name: 'Pine Canopy', hex: '#2E4A3B', role: 'Dominant Set' },
        { name: 'Lichen Sage', hex: '#8A9D86', role: 'Midtone Foliage' },
        { name: 'Harvest Ochre', hex: '#D49A42', role: 'Sunlight / Rim' },
        { name: 'Linen Mist', hex: '#ECE6D8', role: 'Wardrobe Highlight' }
      ]
    };
  }

  if (matchesAny(settingText, ['hospital', 'dmv', 'laboratory', 'courtroom', 'office', 'school', 'classroom', 'dentist', 'doctor', 'bank', 'airport'])) {
    return {
      name: 'Clinical Steel & Tungsten',
      swatches: [
        { name: 'Charcoal Ink', hex: '#1E242B', role: 'Shadow Anchor' },
        { name: 'Institutional Blue', hex: '#4C6478', role: 'Dominant Set' },
        { name: 'Fluorescent Mint', hex: '#C7D8D1', role: 'Wall Wash' },
        { name: 'File Manila', hex: '#E6D6B8', role: 'Paper / Props' },
        { name: 'Alert Amber', hex: '#D97724', role: 'Focal Accent' }
      ]
    };
  }

  if (matchesAny(settingText, ['motel', 'diner', 'laundromat', 'bowling', 'karaoke', 'arcade', 'bar', 'pub', 'dance club', 'gas station', 'subway'])) {
    return {
      name: 'Sodium Night & Neon',
      swatches: [
        { name: 'Asphalt Midnight', hex: '#12151E', role: 'Shadow Anchor' },
        { name: 'Cobalt Spill', hex: '#284B7E', role: 'Ambient Fill' },
        { name: 'Sodium Vapor', hex: '#E8A838', role: 'Streetlight Key' },
        { name: 'Marquee Crimson', hex: '#C93B4B', role: 'Neon Accent' },
        { name: 'Vinyl Chrome', hex: '#D8DDE3', role: 'Specular Edge' }
      ]
    };
  }

  if (matchesAny(settingText, ['bakery', 'birthday', 'wedding', 'restaurant', 'kitchen', 'coffee', 'donut', 'ice cream', 'festival', 'circus'])) {
    return {
      name: 'Warm Bistro & Saffron',
      swatches: [
        { name: 'Espresso Roast', hex: '#2B1F1B', role: 'Shadow Anchor' },
        { name: 'Terracotta Clay', hex: '#B85D43', role: 'Warm Accent' },
        { name: 'Saffron Glaze', hex: '#E4AE45', role: 'Practical Glow' },
        { name: 'Porcelain Cream', hex: '#F4EDE0', role: 'Dominant Set' },
        { name: 'Olive Sprig', hex: '#6F7D5C', role: 'Secondary Balance' }
      ]
    };
  }

  if (matchesAny(settingText, ['prison', 'jail', 'morgue', 'basement', 'cellar', 'abandoned', 'cemetery', 'graveyard', 'tunnel', 'attic'])) {
    return {
      name: 'Silver Nitrate Noir',
      swatches: [
        { name: 'Pitch Shadow', hex: '#111215', role: 'Shadow Anchor' },
        { name: 'Cold Concrete', hex: '#4B5059', role: 'Dominant Set' },
        { name: 'Moonlit Silver', hex: '#A8B1BC', role: 'Edge Rim' },
        { name: 'Tungsten Filament', hex: '#C98A3B', role: 'Single Key Source' },
        { name: 'Oxblood Velvet', hex: '#7A282D', role: 'Tension Accent' }
      ]
    };
  }

  // Fallback aligned to lighting technique & trait mood
  if (lightingId === 'high-key-daylight') {
    return {
      name: 'Matinee Daylight',
      swatches: [
        { name: 'Slate Ink', hex: '#22262E', role: 'Contrast Anchor' },
        { name: 'Sky Cerulean', hex: '#5C93BD', role: 'Backdrop' },
        { name: 'Warm Ivory', hex: '#F6F2E7', role: 'Dominant Bounce' },
        { name: 'Sunburst Marigold', hex: '#EAB308', role: 'Focal Accent' },
        { name: 'Terracotta', hex: '#C86048', role: 'Wardrobe Pop' }
      ]
    };
  }

  if (matchesAny(traitText, ['paranoid', 'secret', 'lies', 'breakdown', 'anger', 'afraid'])) {
    return {
      name: 'Amber Tension & Slate',
      swatches: [
        { name: 'Obsidian Slate', hex: '#14171C', role: 'Shadow Anchor' },
        { name: 'Storm Pewter', hex: '#485260', role: 'Midtone Set' },
        { name: 'Parchment Fog', hex: '#E5E0D5', role: 'Highlight' },
        { name: 'Signal Crimson', hex: '#B93838', role: 'Psychological Cue' },
        { name: 'Amber Lamp', hex: '#DDA032', role: 'Key Practical' }
      ]
    };
  }

  return {
    name: '35mm Warm Celluloid',
    swatches: [
      { name: 'Theater Charcoal', hex: '#191B20', role: 'Shadow Anchor' },
      { name: 'Walnut Wood', hex: '#594235', role: 'Production Design' },
      { name: 'Script Cream', hex: '#F2ECE1', role: 'Soft Bounce' },
      { name: 'Tungsten Gold', hex: '#DF9F38', role: 'Key Light' },
      { name: 'Eucalyptus Teal', hex: '#3B6E6C', role: 'Complementary Cool' }
    ]
  };
}

export function generateMoodBoard(input: MoodBoardInput): MoodBoardResult {
  const lightingId = chooseLightingTechnique(input);
  const preset = LIGHTING_PRESETS[lightingId];
  const basePalette = chooseBasePalette(input, lightingId);

  const settingLabel = input.setting?.trim() || null;
  const traitLabel = input.characterTrait?.trim() || input.obstacle?.trim() || null;

  let visualDirection = '';
  if (settingLabel && traitLabel) {
    visualDirection = `Anchor "${settingLabel}" with ${preset.technique.toLowerCase()} (${basePalette.name}) so the framing physically pressures the character trait "${traitLabel}".`;
  } else if (settingLabel) {
    visualDirection = `Shape "${settingLabel}" with ${preset.technique.toLowerCase()} and the ${basePalette.name} palette to establish instant atmosphere before the first line of dialogue.`;
  } else if (traitLabel) {
    visualDirection = `Use ${preset.technique.toLowerCase()} and ${basePalette.name} tones to mirror the internal tension of "${traitLabel}".`;
  } else {
    visualDirection = `Stage the scene using ${preset.technique.toLowerCase()} paired with the ${basePalette.name} palette for cohesive visual contrast.`;
  }

  return {
    lightingId,
    lightingTechnique: preset.technique,
    lightingRatio: preset.ratio,
    lightingSummary: preset.summary,
    cameraNote: preset.cameraNote,
    paletteName: basePalette.name,
    palette: basePalette.swatches,
    visualDirection,
    referencedSetting: settingLabel,
    referencedTrait: traitLabel
  };
}

export function buildMoodBoardFromStoryDeck(session: DeckSessionState): MoodBoardResult {
  const getVal = (id: DeckCardId) =>
    session.cards[id].status === 'drawn' ? session.cards[id].value : null;

  return generateMoodBoard({
    setting: getVal('location'),
    characterTrait: getVal('characterTrait'),
    emotion: getVal('emotion'),
    fear: getVal('fear'),
    genre: getVal('genreTone'),
    storyStarter: getVal('storyStarter')
  });
}

export function buildMoodBoardFromPickThree(state: PickThreeState): MoodBoardResult {
  const picked = getSelectedPickThreeItems(state);
  return generateMoodBoard({
    setting: picked.setting?.text ?? null,
    characterTrait: picked.obstacle?.text ?? null,
    protagonist: picked.protagonist?.text ?? null,
    plotObjective: picked.plotObjective?.text ?? null,
    obstacle: picked.obstacle?.text ?? null
  });
}

export function extractPromptsFromStoryDeck(session: DeckSessionState): SavedPromptItem[] {
  const items: SavedPromptItem[] = [];
  for (const cardId of session.promptOrder) {
    const card = session.cards[cardId];
    if (card.status === 'drawn' && card.value) {
      const def = DECK_MAP[cardId];
      const genderSuffix =
        cardId === 'nameGenerator' && card.gender
          ? ` (${card.gender.charAt(0).toUpperCase() + card.gender.slice(1)})`
          : '';
      items.push({
        label: `${def.sheetLabel}${genderSuffix}`,
        value: card.value,
        extraNote: card.extraNote ?? null
      });
    }
  }
  return items;
}

export function extractPromptsFromPickThree(state: PickThreeState): SavedPromptItem[] {
  const picked = getSelectedPickThreeItems(state);
  const items: SavedPromptItem[] = [];
  if (picked.protagonist) {
    items.push({ label: 'Protagonist', value: picked.protagonist.text });
  }
  if (picked.setting) {
    items.push({ label: 'Setting', value: picked.setting.text });
  }
  if (picked.plotObjective) {
    items.push({ label: 'Plot / Objective', value: picked.plotObjective.text });
  }
  if (picked.obstacle) {
    items.push({ label: 'Obstacle', value: picked.obstacle.text });
  }
  return items;
}

export function calculateCombinationXp(
  mode: 'storyDeck' | 'pickThree',
  prompts: SavedPromptItem[],
  hasMoodBoardSync: boolean
): number {
  if (prompts.length === 0) return 0;
  const perCardXp = mode === 'pickThree' ? 25 : 15;
  const baseBonus = 50;
  const synergyBonus = hasMoodBoardSync ? 25 : 0;
  return baseBonus + prompts.length * perCardXp + synergyBonus;
}

export function computeCombinationSignature(
  mode: 'storyDeck' | 'pickThree',
  prompts: SavedPromptItem[]
): string {
  return `${mode}::${prompts.map((p) => `${p.label}=${p.value}`).join('|')}`;
}

export function createDefaultCutTitle(
  mode: 'storyDeck' | 'pickThree',
  prompts: SavedPromptItem[],
  cutNumber: number
): string {
  const locationOrSetting = prompts.find(
    (p) => p.label === 'Location' || p.label === 'Setting'
  )?.value;
  const nameOrProtag = prompts.find(
    (p) => p.label.startsWith('Character Name') || p.label === 'Protagonist'
  )?.value;

  if (nameOrProtag && locationOrSetting) {
    const shortLoc = locationOrSetting.replace(/^(An?|The)\s+/i, '').slice(0, 28);
    return `${nameOrProtag.split(' ')[0]} · ${shortLoc}`;
  }
  if (locationOrSetting) {
    return `${locationOrSetting.slice(0, 36)}`;
  }
  return `${mode === 'pickThree' ? 'Pick Three' : 'Story Deck'} Take #${cutNumber}`;
}

export function finalizeStoryCombination(params: {
  mode: 'storyDeck' | 'pickThree';
  progression: ProgressionState;
  prompts: SavedPromptItem[];
  moodBoard: MoodBoardResult;
  customTitle?: string;
  existingCutsCount: number;
  storyDeckSnapshot?: DeckSessionState;
  pickThreeSnapshot?: PickThreeState;
  now?: Date;
}): {
  nextProgression: ProgressionState;
  reward: FinalizeRewardSummary;
} {
  const {
    mode,
    progression,
    prompts,
    moodBoard,
    customTitle,
    existingCutsCount,
    storyDeckSnapshot,
    pickThreeSnapshot,
    now = new Date()
  } = params;

  const signature = computeCombinationSignature(mode, prompts);
  const alreadyAwarded = progression.awardedSignatures.includes(signature);
  const hasSync = Boolean(moodBoard.referencedSetting && moodBoard.referencedTrait);
  const rawXp = calculateCombinationXp(mode, prompts, hasSync);
  const xpEarned = alreadyAwarded ? 0 : rawXp;

  const previousLevel = getLevelInfo(progression.totalXp);
  const nextTotalXp = progression.totalXp + xpEarned;
  const newLevel = getLevelInfo(nextTotalXp);

  const entry: DirectorsCutEntry = {
    id: `cut-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    title:
      customTitle?.trim() ||
      createDefaultCutTitle(mode, prompts, existingCutsCount + 1),
    mode,
    createdAt: now.toISOString(),
    xpEarned,
    prompts,
    moodBoard,
    storyDeckSnapshot: storyDeckSnapshot
      ? structuredClone(storyDeckSnapshot)
      : undefined,
    pickThreeSnapshot: pickThreeSnapshot
      ? structuredClone(pickThreeSnapshot)
      : undefined
  };

  const nextProgression: ProgressionState = {
    totalXp: nextTotalXp,
    finalizedCount: alreadyAwarded
      ? progression.finalizedCount
      : progression.finalizedCount + 1,
    awardedSignatures: alreadyAwarded
      ? progression.awardedSignatures
      : [...progression.awardedSignatures, signature]
  };

  return {
    nextProgression,
    reward: {
      entry,
      xpEarned,
      alreadyAwarded,
      previousLevel,
      newLevel,
      leveledUp: newLevel.level > previousLevel.level
    }
  };
}
