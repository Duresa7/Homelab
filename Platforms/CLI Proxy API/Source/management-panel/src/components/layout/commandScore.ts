/** Ranking for the command palette; kept apart so the component file only exports components. */

const normalize = (value: string) => value.toLowerCase().normalize('NFKD');

/** Subsequence match with a bonus for word starts; null when it does not match. */
export function scoreCommand(query: string, text: string): number | null {
  const q = normalize(query.trim());
  if (!q) return 0;
  const target = normalize(text);
  const direct = target.indexOf(q);
  if (direct !== -1) return 1000 - direct;
  let score = 0;
  let position = 0;
  for (const char of q) {
    const found = target.indexOf(char, position);
    if (found === -1) return null;
    const wordStart = found === 0 || /[\s/·-]/.test(target[found - 1]);
    score += wordStart ? 10 : 1;
    position = found + 1;
  }
  return score;
}
