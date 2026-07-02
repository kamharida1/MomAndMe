export const COACH_FEATURES = [
  { emoji: '🌙', title: 'Sleep & routines', body: 'Evidence-based guidance for naps and night waking.' },
  { emoji: '🥣', title: 'Feeding & nutrition', body: 'Breastfeeding, bottles, and starting solids.' },
  { emoji: '💗', title: 'Postpartum support', body: 'Recovery, mood, and self-care tailored to you.' },
] as const;

export const SAMPLE_QUESTIONS = [
  'Is this sleep regression normal?',
  'When can we start solids?',
  'How do I manage postpartum anxiety?',
  'Tummy time tips for my baby',
] as const;

export const SUGGESTED_REPLIES = [
  'Tell me more',
  'What should I try tonight?',
  'Is this urgent?',
] as const;

export const MOCK_COACH_REPLY = (message: string): string => {
  const lower = message.toLowerCase();
  if (lower.includes('sleep')) {
    return 'Sleep patterns change often in the first year. A consistent bedtime routine, watching wake windows, and a safe sleep environment can help. If your baby is feeding well and gaining weight, short regressions are usually temporary.';
  }
  if (lower.includes('solid') || lower.includes('food') || lower.includes('feed')) {
    return 'Most babies are ready for solids around 6 months when they can sit with support and show interest in food. Start with iron-rich single-ingredient foods and offer one new food every few days.';
  }
  if (lower.includes('anxiety') || lower.includes('mood') || lower.includes('postpartum')) {
    return 'Feeling overwhelmed postpartum is common and valid. Rest when you can, accept help, and reach out to your provider if low mood lasts more than two weeks or you have thoughts of harming yourself or baby.';
  }
  return "That's a great question. Every baby and parent journey is unique — I can help you think through next steps based on your child's age and what you're seeing day to day.";
};
