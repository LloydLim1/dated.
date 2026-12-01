/**
 * Optional visit context a reviewer can add: when they went, how busy it was,
 * and how loud it was. Customers use it to set expectations before a visit;
 * owner reports use it to show when problems happen. Empty string = not shared.
 */
export const VISIT_TIMES = [
  ["morning", "Morning"],
  ["afternoon", "Afternoon"],
  ["evening", "Evening"],
  ["late", "Late night"],
];
export const CROWD_LEVELS = [
  ["quiet", "Not busy"],
  ["moderate", "Somewhat busy"],
  ["busy", "Very busy"],
];
export const NOISE_LEVELS = [
  ["quiet", "Quiet"],
  ["lively", "Lively"],
  ["loud", "Loud"],
];

const label = (list, value) => list.find(([key]) => key === value)?.[1] || "";
export const visitTimeLabel = (value) => label(VISIT_TIMES, value);
export const crowdLabel = (value) => label(CROWD_LEVELS, value);
export const noiseLabel = (value) => label(NOISE_LEVELS, value);

/** Keep only known values; anything else is treated as not shared. */
export function cleanVisitContext(input = {}) {
  const pick = (list, value) =>
    list.some(([key]) => key === value) ? value : "";
  return {
    visitTime: pick(VISIT_TIMES, input.visitTime),
    crowdLevel: pick(CROWD_LEVELS, input.crowdLevel),
    noiseLevel: pick(NOISE_LEVELS, input.noiseLevel),
  };
}

/**
 * Summarize reviews by time of visit for an owner report. Each review needs
 * `visit_time`, `crowd_level`, `noise_level` and `average` (its own score).
 * Groups with fewer than `minimum` reviews keep their count but hide scores,
 * so a single reviewer cannot be singled out.
 */
export function summarizeVisitContext(reviews, minimum = 3) {
  const byTime = VISIT_TIMES.map(([key, name]) => {
    const group = reviews.filter((r) => r.visit_time === key);
    const scored = group.filter((r) => Number.isFinite(r.average));
    const share = (field, value) =>
      group.filter((r) => r[field] === value).length;
    const enough = group.length >= minimum;
    return {
      key,
      name,
      count: group.length,
      average:
        enough && scored.length
          ? scored.reduce((sum, r) => sum + r.average, 0) / scored.length
          : null,
      busy: enough ? share("crowd_level", "busy") : null,
      loud: enough ? share("noise_level", "loud") : null,
    };
  });
  const tally = (field, list) =>
    list.map(([key, name]) => ({
      key,
      name,
      count: reviews.filter((r) => r[field] === key).length,
    }));
  return {
    minimum,
    shared: reviews.filter((r) => r.visit_time).length,
    byTime,
    crowd: tally("crowd_level", CROWD_LEVELS),
    noise: tally("noise_level", NOISE_LEVELS),
  };
}
