export interface OnboardingStep {
  key: string;
  title: string;
  body: string;
  brands: string[];
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    key: 'welcome',
    title: 'Welcome to Glimbo',
    body: 'Track every subscription in one calm place. See monthly totals, upcoming renewals, and what drains your budget.',
    brands: ['notion', 'google-one', 'figma', 'dropbox', 'netflix', 'spotify'],
  },
  {
    key: 'brands',
    title: 'Find subscriptions fast',
    body: 'Filter by category and pick a brand. Glimbo fills in the name, category, and brand icon for you.',
    brands: ['chatgpt', 'claude', 'gemini', 'copilot', 'amazon-prime', 'spotify'],
  },
  {
    key: 'renewals',
    title: 'Never miss a renewal',
    body: 'Sync renewal dates to your calendar, get local reminders, and keep all data on this device.',
    brands: [],
  },
] as const;
