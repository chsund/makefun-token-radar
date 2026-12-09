import { farmPlan } from './farm.ts';

export type Protocol = {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
};

export type Snapshot = {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Protocol[];
  watchlist: string[];
};

const excludedCategories = new Set([
  'Bridge', 'Canonical Bridge', 'Cross Chain Bridge', 'Liquid Staking',
  'Liquid Restaking', 'Restaked BTC', 'CEX', 'Anchor BTC', 'Decentralized BTC',
  'Stablecoin Wrapper',
]);

function recordsNoToken(p: Protocol) {
  return p.gecko_id === null && p.symbol === null && p.mcap_usd === null;
}

function isCandidate(p: Protocol, watchlist: Set<string>) {
  if (!recordsNoToken(p) || !Number.isFinite(p.tvl_usd) || p.tvl_usd <= 0) return false;
  return watchlist.has(p.slug) || (
    !excludedCategories.has(p.category ?? '') &&
    !/\b(?:wrapped|staked|staking)\b|\s(?:v\d+(?:\.\d+)*|\d+\.\d+)$/i.test(p.name) &&
    !/^(?:binance|coinbase|bybit|kraken|bitget|okx|bitfinex|gemini)\b/i.test(p.name)
  );
}

function quantiles(values: number[]) {
  const ordered = values.toSorted((a, b) => a - b);
  // Interpolate in log space so equal percentage changes have equal weight.
  return [0.25, 0.5, 0.75].map(q => {
    const index = (ordered.length - 1) * q;
    const left = Math.floor(index);
    return Math.exp(ordered[left] + (index - left) * (ordered[Math.ceil(index)] - ordered[left]));
  });
}

function buildCohort(category: string, sample: number[], prior: number[]) {
  const n = sample.length;
  const weight = n / (n + 8);
  const raw = n ? quantiles(sample) : prior;
  const [low, multiple, high] = raw.map((value, i) => value ** weight * prior[i] ** (1 - weight));
  return { category, n, weight, median: n ? raw[1] : null, multiple, low, high };
}

function valueProtocol(p: Protocol, asOf: number, cohort: ReturnType<typeof buildCohort>) {
  const listed = p.listed_at ? Date.parse(p.listed_at) : NaN;
  const ageDays = Number.isFinite(listed) ? Math.max(0, Math.floor((asOf - listed) / 86_400_000)) : null;
  const growth = 1 + Math.max(-50, Math.min(50, p.change_7d ?? 0)) / 250;
  const maturity = ageDays === null ? 1 : 0.85 + 0.15 * Math.min(ageDays / 730, 1);
  const chains = [...new Set(p.chains)];
  const breadth = 1 + 0.025 * Math.min(Math.max(chains.length - 1, 0), 4);
  const adjustedTvl = p.tvl_usd * growth * maturity * breadth;
  const dollars = (multiple: number) => Math.min(100_000_000_000_000, Math.max(1, Math.round(adjustedTvl * multiple)));
  return {
    chains,
    age_days: ageDays,
    implied_value_usd: dollars(cohort.multiple),
    valuation: { growth, maturity, breadth, low: dollars(cohort.low), high: dollars(cohort.high) },
  };
}

export function buildRadar(snapshot: Snapshot) {
  const asOf = Date.parse(snapshot.as_of);
  if (!Number.isFinite(asOf)) throw new Error('Invalid snapshot date');
  const watchlist = new Set(snapshot.watchlist);
  const candidates = snapshot.protocols.filter(p => isCandidate(p, watchlist));
  const candidateSlugs = new Set(candidates.map(p => p.slug));
  const missing = snapshot.watchlist.filter(slug => !candidateSlugs.has(slug));
  if (missing.length) throw new Error(`Unrankable watchlist records: ${missing.join(', ')}`);

  const categoryOf = (p: Protocol) => p.category ?? 'Unclassified';
  const categories = [...new Set(candidates.map(categoryOf))].sort();
  const samples = new Map(categories.map(category => [category, [] as number[]]));
  const peerRows = [];
  for (const p of snapshot.protocols) {
    const sample = samples.get(categoryOf(p));
    if (!sample || !(p.gecko_id || p.symbol) || !(p.mcap_usd && p.mcap_usd > 0) || p.tvl_usd <= 0) continue;
    const ratio = p.mcap_usd / p.tvl_usd;
    if (!Number.isFinite(ratio)) continue;
    sample.push(Math.log(ratio));
    peerRows.push({ name: p.name, slug: p.slug, category: categoryOf(p), ratio, tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd });
  }
  if (peerRows.length === 0) throw new Error('Snapshot contains no usable token comparables');
  const prior = quantiles([...samples.values()].flat());
  const cohorts = categories.map(category => buildCohort(category, samples.get(category)!, prior));
  const cohortByCategory = new Map(cohorts.map(cohort => [cohort.category, cohort]));

  const rows = candidates.map(p => {
    const category = categoryOf(p);
    const valuation = valueProtocol(p, asOf, cohortByCategory.get(category)!);
    const farm = farmPlan(p);
    return {
      ...p,
      ...valuation,
      category,
      watchlist: watchlist.has(p.slug),
      farm_steps: farm.steps,
      farm_profile: { activity: farm.activity, cost: farm.cost, time: farm.time },
    };
  }).sort((a, b) => b.implied_value_usd - a.implied_value_usd || (a.slug < b.slug ? -1 : 1))
    .map((row, index) => ({ ...row, rank: index + 1 }));

  return {
    rows, cohorts, peerRows, prior, as_of: snapshot.as_of, source: snapshot.source,
    watchlistSize: watchlist.size, universeSize: snapshot.protocols.length, floorUsd: snapshot.floor_usd,
  };
}
