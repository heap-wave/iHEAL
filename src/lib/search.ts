export type LearnSearchItem = {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  body: string;
  keywords: string[];
  href: string;
  kind: 'article' | 'guide';
};

export type LearnSuggestion = {
  item: LearnSearchItem;
  score: number;
  exact: boolean;
  matched: string[];
};

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'for', 'from', 'how', 'in', 'is', 'it', 'my', 'of', 'on', 'or', 'the', 'to', 'what', 'with', 'your',
]);

const SYNONYMS: Record<string, string[]> = {
  abuse: ['violence', 'gbv', 'safety', 'protection'],
  baby: ['pregnancy', 'maternal', 'newborn'],
  birth: ['contraception', 'family', 'planning'],
  contraception: ['family', 'planning', 'birth', 'control'],
  cramps: ['pain', 'menstrual', 'period'],
  emotional: ['mental', 'wellbeing', 'wellness', 'feel'],
  family: ['planning', 'contraception', 'birth', 'control'],
  infection: ['sti', 'sexual', 'health', 'screening'],
  legal: ['rights', 'law', 'justice', 'aid'],
  maternal: ['pregnancy', 'pregnant', 'antenatal', 'baby'],
  menstrual: ['period', 'cycle', 'menses', 'bleeding'],
  pain: ['cramps', 'menstrual', 'discomfort', 'crisis', 'sickle'],
  period: ['menstrual', 'menstruation', 'cycle', 'menses', 'bleeding'],
  pregnancy: ['maternal', 'pregnant', 'antenatal', 'baby'],
  pregnant: ['pregnancy', 'maternal', 'antenatal'],
  rights: ['legal', 'law', 'justice'],
  sexual: ['sti', 'infection', 'health', 'screening'],
  sti: ['infection', 'sexual', 'health', 'screening'],
  sickle: ['sickle cell', 'scd', 'anaemia', 'blood', 'crisis', 'trait'],
  anaemia: ['sickle', 'blood', 'tired', 'fatigue'],
  crisis: ['pain', 'sickle', 'emergency', 'urgent'],
  trait: ['sickle', 'gene', 'genetic', 'inheritance'],
  genetic: ['inheritance', 'gene', 'trait', 'sickle'],
  stress: ['emotional', 'wellbeing', 'anxiety'],
  violence: ['abuse', 'gbv', 'safety', 'protection'],
  womb: ['uterine', 'uterus', 'fibroids', 'endometriosis'],
  uterine: ['womb', 'uterus', 'fibroids', 'endometriosis'],
};

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function expandedTokens(tokens: string[]): string[] {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const synonym of SYNONYMS[token] ?? []) {
      for (const part of tokenize(synonym)) expanded.add(part);
    }
  }
  return [...expanded];
}

function levenshtein(left: string, right: string): number {
  if (left === right) return 0;
  if (!left.length) return right.length;
  if (!right.length) return left.length;
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  const current = new Array<number>(right.length + 1);
  for (let i = 1; i <= left.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    for (let j = 0; j <= right.length; j += 1) previous[j] = current[j];
  }
  return previous[right.length];
}

function fuzzyScore(term: string, candidate: string): number {
  if (term === candidate) return 1;
  if (term.length < 3 || candidate.length < 3) return 0;
  const distance = levenshtein(term, candidate);
  const similarity = 1 - distance / Math.max(term.length, candidate.length);
  return similarity >= 0.74 ? similarity : 0;
}

function bestFuzzy(term: string, candidates: string[]): number {
  let best = 0;
  for (const candidate of candidates) {
    best = Math.max(best, fuzzyScore(term, candidate));
  }
  return best;
}

export function suggestLearn(query: string, items: LearnSearchItem[], limit = 6): LearnSuggestion[] {
  const normalizedQuery = normalizeText(query);
  if (normalizedQuery.length < 1) return [];

  const tokens = tokenize(query);
  const expanded = expandedTokens(tokens);
  const scored: LearnSuggestion[] = [];

  for (const item of items) {
    const title = normalizeText(item.title);
    const category = normalizeText(item.category);
    const text = normalizeText(`${item.title} ${item.excerpt} ${item.category} ${item.body} ${item.keywords.join(' ')}`);
    const textTokens = tokenize(text);
    const matched = new Set<string>();
    let score = 0;
    let exact = false;

    if (title.startsWith(normalizedQuery)) {
      score += 100;
      exact = true;
      matched.add(normalizedQuery);
    } else if (title.includes(normalizedQuery)) {
      score += 70;
      exact = true;
      matched.add(normalizedQuery);
    } else if (text.includes(normalizedQuery)) {
      score += 45;
      exact = true;
      matched.add(normalizedQuery);
    }

    for (const term of expanded) {
      const literal = tokens.includes(term);
      if (title.includes(term)) {
        score += literal ? 14 : 8;
        matched.add(term);
      } else if (category.includes(term)) {
        score += literal ? 10 : 6;
        matched.add(term);
      } else if (text.includes(term)) {
        score += literal ? 6 : 4;
        matched.add(term);
      }

      const fuzzy = bestFuzzy(term, textTokens);
      if (fuzzy > 0 && !text.includes(term)) {
        score += Math.round(fuzzy * 12);
        matched.add(term);
      }
    }

    if (score >= 8) {
      scored.push({ item, score, exact, matched: [...matched].slice(0, 4) });
    }
  }

  return scored.sort((left, right) => right.score - left.score).slice(0, limit);
}
