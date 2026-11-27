import type { QuotaProviderType } from './providers/types';
import type { QuotaRankMetric, QuotaWindowKind } from './quotaSortKey';

/** tab 顺序 = 旧页五分区的纵向顺序，'全部' tab 下卡片也按此分组排列。 */
export const QUOTA_TAB_ORDER: readonly QuotaProviderType[] = [
  'claude',
  'antigravity',
  'codex',
  'xai',
  'kimi',
  'devin',
  'copilot',
  'meta',
  'plugin',
];

export type QuotaTabId = 'all' | QuotaProviderType;

/** 页级分页固定 20/页，同时把「刷新全部」的上游并发限制在 20。 */
export const QUOTA_PAGE_SIZE = 20;

/** Quota-ranked sort fields on both pages; `weeklyReset` orders by the next weekly reset. */
const QUOTA_RANK_PLANS = {
  fiveHour: { kind: 'fiveHour', metric: 'remaining' },
  weekly: { kind: 'weekly', metric: 'remaining' },
  weeklyReset: { kind: 'weekly', metric: 'reset' },
} as const satisfies Record<string, { kind: QuotaWindowKind; metric: QuotaRankMetric }>;

export const getQuotaRankPlan = (
  field: string
): { kind: QuotaWindowKind; metric: QuotaRankMetric } | null =>
  Object.prototype.hasOwnProperty.call(QUOTA_RANK_PLANS, field)
    ? QUOTA_RANK_PLANS[field as keyof typeof QUOTA_RANK_PLANS]
    : null;

/** Card layout (Even rows / Stacked / Compact), kept in localStorage across sessions. */
export const QUOTA_CARD_LAYOUT_KEY = 'quotaPage.cardLayout';

/** Column minimums and gaps for the Stacked and Compact layouts; Even rows uses `.grid`. */
export const QUOTA_STACKED_COLUMNS = { minColumnWidth: 340, gap: 16 } as const;
export const QUOTA_COMPACT_COLUMNS = { minColumnWidth: 260, gap: 10 } as const;

/** 与 useRevealGroup 的 GROUP_MAX_TOTAL 一致：卡片级联总预算 360ms。 */
export const CARD_ENTRANCE_BUDGET_MS = 360;
