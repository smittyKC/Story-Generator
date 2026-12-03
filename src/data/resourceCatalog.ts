import { MALE_NAMES, FEMALE_NAMES, NEUTRAL_NAMES } from './names';
import { STORY_STARTERS, type ResourceItem } from './storyStarters';
import {
  STORY_CONCEPTS,
  STORY_PREMISES,
  EMOTIONS,
  EMOTION_APPROACHES,
  GENRE_TONES,
  CAMERA_CONSTRAINTS
} from './conceptsAndPremises';
import { LOCATIONS, ACTIVITIES, HOT_PROPS } from './locationsAndActivities';
import { SPOKEN_LINES, CHARACTER_TRAITS, FEARS } from './dialogueAndCharacters';

export type DeckCardId =
  | 'nameGenerator'
  | 'storyStarter'
  | 'storyConcept'
  | 'storyPremise'
  | 'location'
  | 'activity'
  | 'spokenLine'
  | 'hotProp'
  | 'characterTrait'
  | 'emotion'
  | 'fear'
  | 'genreTone'
  | 'cameraConstraint';

export type NameGender = 'male' | 'female' | 'neutral';

export interface DeckDefinition {
  id: DeckCardId;
  title: string;
  promptQuestion: string;
  sheetLabel: string;
  helperText: string;
  isNameGenerator?: boolean;
  isOptionalAddition?: boolean;
  items: ResourceItem[];
  extraApproaches?: string[];
}

export const NAME_ITEMS: Record<NameGender, ResourceItem[]> = {
  male: MALE_NAMES.map((text, idx) => ({
    id: `name-male-${idx + 1}`,
    text,
    source: 'added' as const,
    subgroup: 'Male'
  })),
  female: FEMALE_NAMES.map((text, idx) => ({
    id: `name-female-${idx + 1}`,
    text,
    source: 'added' as const,
    subgroup: 'Female'
  })),
  neutral: NEUTRAL_NAMES.map((text, idx) => ({
    id: `name-neutral-${idx + 1}`,
    text,
    source: 'added' as const,
    subgroup: 'Neutral'
  }))
};

export const ALL_NAME_ITEMS: ResourceItem[] = [
  ...NAME_ITEMS.male,
  ...NAME_ITEMS.female,
  ...NAME_ITEMS.neutral
];

export const DECK_DEFINITIONS: DeckDefinition[] = [
  {
    id: 'nameGenerator',
    title: 'Name Generator',
    promptQuestion: 'What is your lead character’s name?',
    sheetLabel: 'Character Name',
    helperText: 'Draw a Male, Female, or Neutral name without repeats.',
    isNameGenerator: true,
    items: ALL_NAME_ITEMS
  },
  {
    id: 'storyStarter',
    title: 'Story Starter',
    promptQuestion: 'What if...',
    sheetLabel: 'What If Starter',
    helperText: 'A core "What if..." spark to launch the narrative.',
    items: STORY_STARTERS
  },
  {
    id: 'storyConcept',
    title: 'General Story Concept',
    promptQuestion: 'By the end, what does the protagonist accomplish?',
    sheetLabel: 'Protagonist Arc',
    helperText: 'The classic overarching outcome or resolution for your lead.',
    items: STORY_CONCEPTS
  },
  {
    id: 'storyPremise',
    title: 'Story Premise',
    promptQuestion: 'What central argument will your story prove?',
    sheetLabel: 'Story Premise',
    helperText: 'The thematic claim proven by your plot’s events.',
    items: STORY_PREMISES
  },
  {
    id: 'location',
    title: 'Location',
    promptQuestion: 'Where does a pivotal scene take place?',
    sheetLabel: 'Location',
    helperText: 'A concrete, filmable setting or environment.',
    items: LOCATIONS
  },
  {
    id: 'activity',
    title: 'Activity',
    promptQuestion: 'What activity must be seen or heard in the film?',
    sheetLabel: 'Required Activity',
    helperText: 'A physical action or background sound woven into a scene.',
    items: ACTIVITIES
  },
  {
    id: 'spokenLine',
    title: 'Spoken Line',
    promptQuestion: 'What mysterious line of dialogue must someone say?',
    sheetLabel: 'Required Spoken Line',
    helperText: 'A line implying something interesting happened or is about to happen.',
    items: SPOKEN_LINES
  },
  {
    id: 'hotProp',
    title: '“Hot” Prop',
    promptQuestion: 'Which tactile prop must a character interact with?',
    sheetLabel: '“Hot” Prop',
    helperText: 'An everyday object someone handles or reacts to on camera.',
    items: HOT_PROPS
  },
  {
    id: 'characterTrait',
    title: 'Character Trait',
    promptQuestion: 'What defining quirk or trait shapes a character?',
    sheetLabel: 'Character Trait',
    helperText: 'A behavioral habit, secret, or tension driver for your cast.',
    items: CHARACTER_TRAITS
  },
  {
    id: 'emotion',
    title: 'Emotions',
    promptQuestion: 'Which emotional contrast or shift drives the story?',
    sheetLabel: 'Emotional Shift',
    helperText: 'Pair an emotional contrast with how your characters carry it.',
    items: EMOTIONS,
    extraApproaches: EMOTION_APPROACHES
  },
  {
    id: 'fear',
    title: 'Fear / Phobia',
    promptQuestion: 'What specific fear creates conflict for a character?',
    sheetLabel: 'Character Fear',
    helperText: 'A phobia or vulnerability your story can test.',
    items: FEARS
  },
  {
    id: 'genreTone',
    title: 'Genre & Tone',
    promptQuestion: 'What genre lens and tone shape your film?',
    sheetLabel: 'Genre & Tone',
    helperText: 'Optional filmmaker addition to unify pacing, mood, and style.',
    isOptionalAddition: true,
    items: GENRE_TONES
  },
  {
    id: 'cameraConstraint',
    title: 'Camera & Visual Rule',
    promptQuestion: 'What directing or camera constraint guides your shoot?',
    sheetLabel: 'Camera / Visual Rule',
    helperText: 'Optional filmmaker addition to spark inventive visual storytelling.',
    isOptionalAddition: true,
    items: CAMERA_CONSTRAINTS
  }
];

export const DECK_MAP: Record<DeckCardId, DeckDefinition> = DECK_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<DeckCardId, DeckDefinition>
);

export interface AdditionSummaryEntry {
  section: string;
  addedCount: number;
  description: string;
  examples: string[];
}

export const RESOURCE_ADDITIONS_SUMMARY: AdditionSummaryEntry[] = [
  {
    section: 'Name Generator (New Card)',
    addedCount: 500,
    description: '200 Male names, 200 Female names, and 100 gender-neutral names with separate draw buttons.',
    examples: ['Arthur / Landon', 'Clara / Maren', 'Avery / Rowan']
  },
  {
    section: 'Spoken Line',
    addedCount: 50,
    description: '50 new lines crafted to imply an intriguing backstory or impending trouble, matching the 18 lines from your resource.',
    examples: [
      '"Tell me you didn\'t put it in the freezer."',
      '"Keep smiling until they turn the corner."',
      '"I can explain everything except the goat."'
    ]
  },
  {
    section: 'Story Starters ("What if...")',
    addedCount: 25,
    description: '25 low-budget friendly, visual "What if..." premises added alongside all 200 from your PDF.',
    examples: [
      'A wedding DJ accidentally played a secret confession tape instead of the first dance song?',
      'A locksmith was hired to open a safe that had their own childhood photo inside?'
    ]
  },
  {
    section: 'General Story Concepts',
    addedCount: 10,
    description: '10 dramatic arc resolutions added alongside all 22 from your PDF.',
    examples: ['Uncovers a long-buried truth', 'Pulls off an impossible heist']
  },
  {
    section: 'Story Premises',
    addedCount: 8,
    description: '8 new Positive, Tragic, and Ironic/Bittersweet premises added (and deduplicated one repeat from the PDF).',
    examples: ['Getting what you wished for forces you to see what it cost.']
  },
  {
    section: 'Locations & Activities',
    addedCount: 48,
    description: '28 accessible indie film locations (200 total) and 20 cinematic visual/audio activities (65 total).',
    examples: ['24-hour laundromat', 'Diner booth at 2 a.m.', 'Whispering in a quiet room']
  },
  {
    section: 'Hot Props, Character Traits & Fears',
    addedCount: 37,
    description: '16 tactile props, 15 behavioral traits, 8 emotional contrasts, and 6 phobias added.',
    examples: ['Disposable film camera', 'Never makes eye contact when telling the truth', 'Kenophobia']
  },
  {
    section: 'Genre & Tone + Camera Rules (2 New Optional Cards)',
    addedCount: 30,
    description: '16 Genre & Tone cards and 14 practical directing/camera constraints (minimizable or passable anytime).',
    examples: ['Bottle-Episode Chamber Piece', 'Open with 60 seconds of zero dialogue']
  },
  {
    section: 'Pick Three Game Mode (4 × 250 Cards)',
    addedCount: 1000,
    description: '250 Protagonists, 250 Settings, 250 Plot/Objectives, and 250 Obstacles grounded in your PDF resource.',
    examples: ['A night janitor at a school closed for 30 years', 'Stalled elevator between floors']
  }
];
