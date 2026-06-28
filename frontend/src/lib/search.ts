/**
 * Search utility that handles both English and Nepali search queries.
 * The API backend searches across both `name` and `name_ne` fields.
 */
export function buildSearchParams(term: string, fields?: string[]): Record<string, string> {
  const params: Record<string, string> = { search: term };
  if (fields && fields.length > 0) {
    params.search_fields = fields.join(',');
  }
  return params;
}

/**
 * Check if a search term contains Nepali (Devanagari) characters
 */
export function isNepaliSearch(term: string): boolean {
  return /[\u0900-\u097F]/.test(term);
}
