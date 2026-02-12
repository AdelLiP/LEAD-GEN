export type LeadSignal =
  | 'EMAIL_VERIFIED'
  | 'PHONE_VERIFIED'
  | 'MORTGAGE_CALCULATOR'
  | 'MULTI_LISTING_VIEWS'
  | 'SAVED_SEARCH'
  | 'VIEWING_REQUEST'
  | 'BUDGET_CONFIRMED'
  | 'TIMELINE_UNDER_3_MONTHS';

const WEIGHTS: Record<LeadSignal, number> = {
  EMAIL_VERIFIED: 10,
  PHONE_VERIFIED: 15,
  MORTGAGE_CALCULATOR: 20,
  MULTI_LISTING_VIEWS: 15,
  SAVED_SEARCH: 25,
  VIEWING_REQUEST: 30,
  BUDGET_CONFIRMED: 20,
  TIMELINE_UNDER_3_MONTHS: 20,
};

export function calculateLeadScore(signals: LeadSignal[]): number {
  const baseScore = signals.reduce((acc, signal) => acc + WEIGHTS[signal], 0);
  return Math.min(baseScore, 100);
}
