/**
 * Reusable D1 / SQLite bound-parameter chunking utility.
 * Cloudflare D1 caps bound SQL variables at 100 per prepared statement.
 * Default conservative budget is 80 with a hard ceiling of 90.
 */

export const DEFAULT_D1_PARAM_BUDGET = 80;
export const MAX_D1_PARAM_BUDGET = 90;

export interface ChunkSqlInOptions {
  /** Maximum total bound parameters allowed in the query (clamped to 1..90). */
  maxParams?: number;
  /** Number of fixed non-IN parameters already bound in the same SQL statement. */
  reservedParams?: number;
  /** Deduplicate values deterministically while preserving first-seen order (default true). */
  dedupe?: boolean;
}

/**
 * Splits a variable-length list of SQL `IN (...)` parameters into safe chunks
 * guaranteed never to exceed the statement's bound-parameter budget.
 */
export function chunkSqlInParams<T>(
  items: readonly T[],
  options?: ChunkSqlInOptions
): T[][] {
  if (!items || items.length === 0) return [];

  const rawBudget = options?.maxParams ?? DEFAULT_D1_PARAM_BUDGET;
  const budget = Math.min(
    MAX_D1_PARAM_BUDGET,
    Math.max(1, Math.floor(Number.isFinite(rawBudget) ? rawBudget : DEFAULT_D1_PARAM_BUDGET))
  );
  const rawReserved = options?.reservedParams ?? 0;
  const reserved = Math.max(0, Math.floor(Number.isFinite(rawReserved) ? rawReserved : 0));

  if (reserved >= budget) {
    throw new RangeError(`Reserved SQL parameters (${reserved}) meet or exceed budget (${budget}).`);
  }

  const chunkSize = budget - reserved;
  const source: T[] = options?.dedupe === false ? [...items] : Array.from(new Set(items));
  if (source.length === 0) return [];

  const chunks: T[][] = [];
  for (let i = 0; i < source.length; i += chunkSize) {
    chunks.push(source.slice(i, i + chunkSize));
  }
  return chunks;
}

export interface PaginationParams {
  limit: number | null;
  offset: number;
}

/**
 * Validates optional `limit` (1..700) and `offset` (0..700) query params for `/api/v1/verses`.
 * Returns `null` when malformed so routes respond with HTTP 400 instead of silently truncating.
 */
export function parsePaginationQuery(
  rawLimit: string | undefined,
  rawOffset: string | undefined,
  maxLimit = 700
): PaginationParams | null {
  let limit: number | null = null;
  let offset = 0;

  if (rawLimit !== undefined && rawLimit !== '') {
    const t = rawLimit.trim();
    if (!/^\d{1,4}$/.test(t)) return null;
    const n = Number(t);
    if (!Number.isInteger(n) || n < 1 || n > maxLimit) return null;
    limit = n;
  }

  if (rawOffset !== undefined && rawOffset !== '') {
    const t = rawOffset.trim();
    if (!/^\d{1,4}$/.test(t)) return null;
    const n = Number(t);
    if (!Number.isInteger(n) || n < 0 || n > maxLimit) return null;
    offset = n;
  }

  return { limit, offset };
}
