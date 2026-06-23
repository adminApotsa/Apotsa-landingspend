// Plain data shared between admin server actions and client form components.
// Deliberately NOT in actions.ts: a "use server" file may only export async
// functions, so these const arrays must live in their own ordinary module.
export const INDUSTRIES = [
  'technology', 'finance', 'manufacturing', 'retail', 'healthcare', 'education', 'other',
] as const
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Singapore', 'UAE'] as const
export const TIMEZONES = [
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Europe/London', 'America/New_York',
] as const
export const CURRENCIES = ['INR', 'USD', 'GBP', 'AED', 'SGD'] as const
