export { cn } from '@heroui/react';

/**
 * Options for {@link truncate}.
 */
export interface TruncateOptions {
  /**
   * String appended when truncation occurs.
   * @defaultValue '...'
   */
  ellipsis?: string;
  /**
   * When `true`, avoids cutting in the middle of a word by breaking at the
   * nearest preceding whitespace when possible.
   * @defaultValue false
   */
  preserveWords?: boolean;
  /**
   * Trim leading/trailing whitespace before truncating.
   * @defaultValue true
   */
  trim?: boolean;
}

/**
 * Truncates `text` to `maxLength` characters (including `ellipsis`).
 *
 * @param text - Input string to truncate.
 * @param maxLength - Maximum length of the returned string.
 * @param options - Optional truncation behavior.
 * @returns The original or truncated string.
 *
 * @example
 * ```ts
 * truncate('Hello wonderful world', 15, { preserveWords: true });
 * // => 'Hello...'
 * ```
 */
export function truncate(
  text: string,
  maxLength: number,
  options: TruncateOptions = {},
): string {
  const { ellipsis = '...', preserveWords = false, trim = true } = options;

  const source = trim ? text.trim() : text;
  if (maxLength <= 0) return '';
  if (source.length <= maxLength) return source;
  if (ellipsis.length >= maxLength) return ellipsis.slice(0, maxLength);

  const budget = maxLength - ellipsis.length;
  let sliced = source.slice(0, budget);

  if (preserveWords && !/\s/.test(source.charAt(budget))) {
    const lastSpace = sliced.search(/\s+\S*$/);
    if (lastSpace > 0) {
      sliced = sliced.slice(0, lastSpace);
    }
  }

  return `${sliced.trimEnd()}${ellipsis}`;
}

/**
 * Options for {@link slugify}.
 */
export interface SlugifyOptions {
  /**
   * Character used to join words.
   * @defaultValue '-'
   */
  separator?: string;
  /**
   * Convert output to lowercase.
   * @defaultValue true
   */
  lowercase?: boolean;
  /**
   * Optional maximum slug length (trailing separators are stripped).
   */
  maxLength?: number;
  /**
   * Strip characters outside `[a-zA-Z0-9]` instead of keeping Unicode letters/numbers.
   * @defaultValue true
   */
  strict?: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Converts any string into a clean URL-safe slug.
 *
 * Normalizes Unicode diacritics (e.g. `Café` → `cafe`), collapses repeated
 * separators, and strips leading/trailing separators.
 *
 * @param text - Input string to slugify.
 * @param options - Optional separator, casing, strictness, and max length.
 * @returns A URL-safe slug string.
 *
 * @example
 * ```ts
 * slugify('Café & Next.js 16!'); // => 'cafe-next-js-16'
 * slugify('Hello World', { separator: '_', lowercase: false }); // => 'Hello_World'
 * ```
 */
export function slugify(text: string, options: SlugifyOptions = {}): string {
  const {
    separator = '-',
    lowercase = true,
    maxLength,
    strict = true,
  } = options;

  let result = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (lowercase) {
    result = result.toLowerCase();
  }

  const invalidPattern = strict ? /[^a-zA-Z0-9]+/g : /[^\p{L}\p{N}]+/gu;
  result = result.replace(invalidPattern, separator);

  if (separator) {
    const escaped = escapeRegExp(separator);
    result = result
      .replace(new RegExp(`${escaped}{2,}`, 'g'), separator)
      .replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '');
  }

  if (maxLength !== undefined && maxLength >= 0 && result.length > maxLength) {
    result = result.slice(0, maxLength);
    if (separator) {
      const escaped = escapeRegExp(separator);
      result = result.replace(new RegExp(`${escaped}+$`, 'g'), '');
    }
  }

  return result;
}

function toValidDate(
  input: Date | string | number | null | undefined,
): Date | null {
  if (input === null || input === undefined || input === '') return null;
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Options for {@link formatDate}.
 */
export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
  /**
   * BCP 47 locale tag.
   * @defaultValue 'en-US'
   */
  locale?: string;
  /**
   * Value returned when `date` is nullish or invalid.
   * @defaultValue ''
   */
  fallback?: string;
}

/**
 * Formats a `Date`, timestamp, or date string using `Intl.DateTimeFormat`.
 *
 * Defaults to `{ month: 'short', day: 'numeric', year: 'numeric' }` when no
 * formatting fields or styles are provided.
 *
 * @param date - Date value to format.
 * @param options - Locale, fallback, and `Intl.DateTimeFormatOptions`.
 * @returns Formatted date string or `fallback` if invalid.
 *
 * @example
 * ```ts
 * formatDate('2026-12-31'); // => 'Dec 31, 2026'
 * ```
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  options: FormatDateOptions = {},
): string {
  const { locale = 'en-US', fallback = '', ...intlOptions } = options;
  const parsed = toValidDate(date);
  if (!parsed) return fallback;

  const hasCustomFields = Object.keys(intlOptions).length > 0;
  const resolvedOptions: Intl.DateTimeFormatOptions = hasCustomFields
    ? intlOptions
    : { month: 'short', day: 'numeric', year: 'numeric' };

  return new Intl.DateTimeFormat(locale, resolvedOptions).format(parsed);
}

/**
 * Options for {@link formatRelativeTime}.
 */
export interface FormatRelativeTimeOptions {
  /**
   * BCP 47 locale tag.
   * @defaultValue 'en-US'
   */
  locale?: string;
  /**
   * Formatting style (`'long' | 'short' | 'narrow'`).
   * @defaultValue 'long'
   */
  style?: Intl.RelativeTimeFormatStyle;
  /**
   * Whether to use `'always'` (`1 day ago`) or `'auto'` (`yesterday`).
   * @defaultValue 'auto'
   */
  numeric?: Intl.RelativeTimeFormatNumeric;
  /**
   * Reference timestamp for relative comparison (defaults to `Date.now()`).
   */
  now?: Date | number;
  /**
   * Value returned when `date` is nullish or invalid.
   * @defaultValue ''
   */
  fallback?: string;
}

const RELATIVE_TIME_UNITS: Array<{
  unit: Intl.RelativeTimeFormatUnit;
  seconds: number;
}> = [
  { unit: 'year', seconds: 31_536_000 },
  { unit: 'month', seconds: 2_592_000 },
  { unit: 'week', seconds: 604_800 },
  { unit: 'day', seconds: 86_400 },
  { unit: 'hour', seconds: 3_600 },
  { unit: 'minute', seconds: 60 },
  { unit: 'second', seconds: 1 },
];

/**
 * Formats a date relative to `now` using `Intl.RelativeTimeFormat`.
 *
 * @param date - Target date to compare.
 * @param options - Locale, style, numeric mode, and reference time.
 * @returns Localized relative time string (e.g. `'2 hours ago'`, `'yesterday'`).
 *
 * @example
 * ```ts
 * formatRelativeTime(Date.now() - 120_000); // => '2 minutes ago'
 * ```
 */
export function formatRelativeTime(
  date: Date | string | number | null | undefined,
  options: FormatRelativeTimeOptions = {},
): string {
  const {
    locale = 'en-US',
    style = 'long',
    numeric = 'auto',
    now = Date.now(),
    fallback = '',
  } = options;

  const parsed = toValidDate(date);
  if (!parsed) return fallback;

  const nowMs = now instanceof Date ? now.getTime() : now;
  const diffSeconds = Math.round((parsed.getTime() - nowMs) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  const rtf = new Intl.RelativeTimeFormat(locale, { style, numeric });

  for (const { unit, seconds } of RELATIVE_TIME_UNITS) {
    if (absSeconds >= seconds || unit === 'second') {
      const value = Math.trunc(diffSeconds / seconds);
      return rtf.format(value, unit);
    }
  }

  return fallback;
}
