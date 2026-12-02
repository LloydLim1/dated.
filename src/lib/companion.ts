export const companionGoals = {
  save: {
    title: "Save a place",
    detail: "Find somewhere you’d like to go and save it for later.",
    xp: 15,
  },
  plan: {
    title: "Plan an outing",
    detail: "Create an outing or add a new place to one you’ve started.",
    xp: 25,
  },
  memory: {
    title: "Keep a memory",
    detail: "Post a journal photo or mark one of your outings visited.",
    xp: 30,
  },
} as const;

export type CompanionActivity = keyof typeof companionGoals;

export const companionStages = [
  { name: "First light", xp: 0 },
  { name: "Little lantern", xp: 40 },
  { name: "Trail finder", xp: 120 },
  { name: "City guide", xp: 240 },
  { name: "Brightest glow", xp: 420 },
] as const;

export type CompanionSummary = {
  nickname: string;
  animate: boolean;
  xp: number;
  today: string;
  goal: CompanionActivity;
  goalComplete: boolean;
  week: { date: string; xp: number }[];
};
