import type { RankableSeller, RankedSeller } from "./types.js";

/**
 * Seller recommendation engine (PRD UC-04).
 *
 *   Score = 40% Price + 30% Rating + 30% Delivery
 *
 * Each factor is normalised across the candidate set to a 0..1 scale:
 *  - price:    lower is better
 *  - delivery: lower (faster) is better
 *  - rating:   higher is better
 */
export const RANKING_WEIGHTS = { price: 0.4, rating: 0.3, delivery: 0.3 };

export function rankSellers(candidates: RankableSeller[]): RankedSeller[] {
  if (candidates.length === 0) return [];

  const prices = candidates.map((c) => c.price);
  const deliveries = candidates.map((c) => c.deliveryDays);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minDel = Math.min(...deliveries);
  const maxDel = Math.max(...deliveries);

  // Normalise so the best candidate on a factor scores 1, the worst 0.
  // When all candidates tie on a factor, everyone gets the full score.
  const norm = (value: number, min: number, max: number, lowerIsBetter: boolean) => {
    if (max === min) return 1;
    const t = (value - min) / (max - min);
    return lowerIsBetter ? 1 - t : t;
  };

  return candidates
    .map((c) => {
      const priceScore = norm(c.price, minPrice, maxPrice, true);
      const deliveryScore = norm(c.deliveryDays, minDel, maxDel, true);
      const ratingScore = Math.max(0, Math.min(1, c.rating / 5));

      const score =
        (priceScore * RANKING_WEIGHTS.price +
          ratingScore * RANKING_WEIGHTS.rating +
          deliveryScore * RANKING_WEIGHTS.delivery) *
        100;

      return {
        ...c,
        score: Math.round(score * 10) / 10,
        breakdown: {
          price: Math.round(priceScore * 100),
          rating: Math.round(ratingScore * 100),
          delivery: Math.round(deliveryScore * 100),
        },
      };
    })
    .sort((a, b) => b.score - a.score);
}
