export const COMMUNITY_CATEGORIES = [
  { id: 'all', label: 'All', emoji: '✨' },
  { id: 'newborn', label: 'Newborn', emoji: '🍼' },
  { id: 'health', label: 'Health', emoji: '💗' },
  { id: 'nutrition', label: 'Nutrition', emoji: '🥗' },
  { id: 'mental_health', label: 'Wellbeing', emoji: '🧘' },
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number]['id'];

export const CREATE_PROMPTS = [
  'What helped you in the first weeks home?',
  'Ask a question other moms might relate to…',
  'Share a win — big or small!',
] as const;
