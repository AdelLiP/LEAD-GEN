export type RouteFactors = {
  budgetFit: number;
  geoFit: number;
  specializationFit: number;
  historicalConversion: number;
};

export function computeRouteScore(factors: RouteFactors): number {
  return (
    0.35 * factors.budgetFit +
    0.25 * factors.geoFit +
    0.2 * factors.specializationFit +
    0.2 * factors.historicalConversion
  );
}
