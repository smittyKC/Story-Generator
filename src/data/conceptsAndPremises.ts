import type { ResourceItem } from './storyStarters';

const PDF_CONCEPTS: string[] = [
  "Wins the competition / battle / war",
  "Finds what's lost",
  "Escapes captivity / earns freedom",
  "Gets the prize",
  "Accomplishes the goal",
  "Brings peace or balance to a situation",
  "Gets the girl / guy",
  "Arrives at the destination",
  "Changes for the better",
  "Redeems themself",
  "Saves what is in jeopardy",
  "Sacrifices themself for a good reason",
  "Protects family / friends / group / country / world from the enemy",
  "Defeats the enemy",
  "Proves their point",
  "Proves their innocence",
  "Does what is right",
  "Discovers their purpose",
  "Helps others change",
  "Prevents the disaster",
  "Wins the part",
  "Gets the job"
];

const ADDED_CONCEPTS: string[] = [
  "Uncovers a long-buried truth",
  "Breaks a generational cycle",
  "Pulls off an impossible heist",
  "Rebuilds what was destroyed",
  "Wins over an unlikely ally",
  "Confronts the person they ran from",
  "Delivers a critical message before time runs out",
  "Exposes a powerful cover-up",
  "Creates something unforgettable under pressure",
  "Makes peace with an irreversible choice"
];

export const STORY_CONCEPTS: ResourceItem[] = [
  ...PDF_CONCEPTS.map((text, idx) => ({
    id: `concept-pdf-${idx + 1}`,
    text,
    source: 'pdf' as const
  })),
  ...ADDED_CONCEPTS.map((text, idx) => ({
    id: `concept-add-${idx + 1}`,
    text,
    source: 'added' as const
  }))
];

const PDF_POSITIVE_PREMISES: string[] = [
  "Love conquers all.",
  "Friends will always be there for you.",
  "Your family will rescue you no matter what the cost.",
  "Hard work brings victory.",
  "Following the real evidence will lead to capturing the criminal.",
  "The strength of the human spirit will always prevail.",
  "A good heart rights all wrongs.",
  "Faith always brings success.",
  "Underdogs will always win.",
  "Forgiveness brings healing.",
  "Crime doesn't pay.",
  "Life is what you make of it.",
  "Being the best version of yourself will bring out the best in others.",
  "Good things come to those who wait.",
  "People enrich each other's lives with love and kindness.",
  "Change will lead to progress.",
  "True love will always accept a person for who they are, flaws and all.",
  "Bad children are only products of their environments.",
  "Determination will get you where you want to go.",
  "The truth will always come out.",
  "Found family can be stronger than blood.",
  "Rebellion in the face of oppression brings better times."
];

const PDF_TRAGIC_PREMISES: string[] = [
  "Friends (or family) will betray.",
  "Hard work only leads to suffering.",
  "Talent is never enough.",
  "Standing up for what is right will cause suffering (or death).",
  "Pride leads to loss.",
  "Magic leads to destruction.",
  "Love leads to a bitter end.",
  "Choosing success over love will cause ruin.",
  "A person can never escape their past.",
  "Good deeds will be punished.",
  "Even the most brilliant person can be tricked.",
  "Sometimes a dream doesn't work out.",
  "Being kind leads to being manipulated.",
  "The wicked will always win.",
  "Relying on other people only leads to heartbreak and disappointment.",
  "Mistakes won't be forgiven.",
  "Being a good person isn't always enough.",
  "You can't redeem the past.",
  "Rebellion is human nature.",
  "No matter how hard you try, you can't change people.",
  "No matter what you do, you can't truly change anything.",
  "You'll never be special.",
  "Success will always be outlined with betrayal."
];

const ADDED_PREMISES: { text: string; subgroup: string }[] = [
  { text: "Getting what you wished for forces you to see what it cost.", subgroup: "Ironic / Bittersweet" },
  { text: "Secrets kept to protect someone eventually hurt them worse.", subgroup: "Ironic / Bittersweet" },
  { text: "Mercy changes both the giver and the guilty.", subgroup: "Positive" },
  { text: "A small act of honesty can topple a carefully built lie.", subgroup: "Positive" },
  { text: "Ambition without empathy leaves an empty throne.", subgroup: "Tragic" },
  { text: "Letting go is the only way to keep what matters.", subgroup: "Ironic / Bittersweet" },
  { text: "The stories we tell ourselves are harder to leave than real prisons.", subgroup: "Ironic / Bittersweet" },
  { text: "Courage doesn't erase fear—it just moves forward anyway.", subgroup: "Positive" }
];

export const STORY_PREMISES: ResourceItem[] = [
  ...PDF_POSITIVE_PREMISES.map((text, idx) => ({
    id: `premise-pos-${idx + 1}`,
    text,
    source: 'pdf' as const,
    subgroup: 'Positive'
  })),
  ...PDF_TRAGIC_PREMISES.map((text, idx) => ({
    id: `premise-trag-${idx + 1}`,
    text,
    source: 'pdf' as const,
    subgroup: 'Tragic'
  })),
  ...ADDED_PREMISES.map((item, idx) => ({
    id: `premise-add-${idx + 1}`,
    text: item.text,
    source: 'added' as const,
    subgroup: item.subgroup
  }))
];

const PDF_EMOTIONS: string[] = [
  "Anger and Calm",
  "Frustration and Joy",
  "Fear and Strength",
  "Love and Anger",
  "Sadness and Happiness",
  "Patience and Anxiousness",
  "Kindness and Rudeness",
  "Jealousy and Gentleness",
  "Generosity and Greed",
  "Confusion and Peace",
  "Malice to Forgiveness",
  "Pride to Humility",
  "Depression to Purpose",
  "Anxiety to Peace"
];

const ADDED_EMOTIONS: string[] = [
  "Cynicism to Wonder",
  "Resentment to Empathy",
  "Guilt to Confession",
  "Apathy to Urgency",
  "Suspicion to Trust",
  "Grief to Acceptance",
  "Shame to Self-Respect",
  "Doubt to Conviction"
];

export const EMOTION_APPROACHES: string[] = [
  "Have a person change from one emotion to the other by the end of the film",
  "Have Person 1 characterize one emotion, and Person 2 characterize the other",
  "Have Person 1 start with one emotion and Person 2 start with the other, then they \"swap\"",
  "Have a person change from one emotion to the other and then back to the first one"
];

export const EMOTIONS: ResourceItem[] = [
  ...PDF_EMOTIONS.map((text, idx) => ({
    id: `emotion-pdf-${idx + 1}`,
    text,
    source: 'pdf' as const
  })),
  ...ADDED_EMOTIONS.map((text, idx) => ({
    id: `emotion-add-${idx + 1}`,
    text,
    source: 'added' as const
  }))
];

export const GENRE_TONES: ResourceItem[] = [
  "Grounded Indie Drama",
  "Dry Comedy / Deadpan",
  "Hitchcockian Suspense Thriller",
  "Low-Budget Sci-Fi Mystery",
  "Heartfelt Coming-of-Age",
  "Bottle-Episode Chamber Piece",
  "Modern Film Noir",
  "Mockumentary / Found Footage",
  "Magical Realism",
  "Heist Caper",
  "Psychological Horror",
  "Two-Hander Romantic Dramedy",
  "Small-Town Mystery",
  "Workplace Satire",
  "Cozy Whodunit",
  "High-Stakes Tick-Tock Thriller"
].map((text, idx) => ({
  id: `genre-add-${idx + 1}`,
  text,
  source: 'added' as const
}));

export const CAMERA_CONSTRAINTS: ResourceItem[] = [
  "Open with 60 seconds of zero dialogue — tell the story purely visually",
  "Shoot an entire key scene in one unbroken continuous take (oner)",
  "Use natural or practical on-set lighting only (lamps, windows, headlights)",
  "Keep the main source of tension off-screen until the final beat",
  "Frame a pivotal conversation through reflections, doorways, or glass",
  "Tell a critical backstory beat through sound design before showing it",
  "Set the entire story in real time across a single 10-minute span",
  "Use a tight 4:3 Academy frame to amplify claustrophobia or intimacy",
  "Include a visual motif that repeats three times with changing meaning",
  "Let a piece of background audio (radio, intercom, ticking) pace the scene",
  "Shoot one scene strictly from a character's physical POV",
  "Contrast static locked-off tripod frames with sudden handheld urgency",
  "Reveal a major character secret using only an insert shot of their hands",
  "End the film on a visual echo of the opening frame"
].map((text, idx) => ({
  id: `camera-add-${idx + 1}`,
  text,
  source: 'added' as const
}));
