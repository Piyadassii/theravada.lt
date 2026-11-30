export function foldDiacritics(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

export function normalizeSuttaQuery(query: string): string {
  return foldDiacritics(query.trim()).replace(
    /\b(dn|mn|sn|an|iti|ud|khp|snp)\s+(?=\d)/g,
    '$1'
  );
}

export function matchesSuttaSearch(
  searchableText: string,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  const words = normalizedQuery.split(/\s+/).filter(Boolean);
  return words.every((word) => searchableText.includes(word));
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
