import qaData from './data/qa-training.json';
import ragIndex from './data/rag-index.json';
import safety from './data/safety-config.json';
import { listVerifiedAiChunks } from '../ai-store';
import { RAINBO_KNOWLEDGE_SOURCES, getSourceById } from './sources';

export type RainboQa = {
  id: string;
  question: string;
  answer: string;
  category: string;
  district: string;
  tags: string[];
  source: string;
};

export type RainboCitation = { id: string; label: string; sourceId?: string; url?: string | null; verificationStatus?: 'verified' | 'needs_review' | 'unverified' };
export type RainboSearchResult = {
  answer: string;
  citations: RainboCitation[];
  matchedIds: string[];
  verifiedFacts: string[];
  unknowns: string[];
  confidence: 'high' | 'medium' | 'low';
};

export const RAINBO_AI_SAFETY = safety as any;
export const RAINBO_AI_QA: RainboQa[] = (qaData as any).items || [];
export const RAINBO_AI_RAG_INDEX = ragIndex as any;

export const RAINBO_KB_META = {
  version: RAINBO_AI_RAG_INDEX.version || '1.0.0',
  kbName: RAINBO_AI_RAG_INDEX.kb_name || 'rainbo-ai-knowledge-base',
  lastUpdated: RAINBO_AI_RAG_INDEX.last_updated || '2026-12-08',
  verifiedRequired: true,
  sourceLabel: 'iHEAL Assistant knowledge base (verified-source grounded)',
  officialSourceUrl: 'https://rainboinitiative.org/',
  sources: RAINBO_KNOWLEDGE_SOURCES,
};

export const RAINBO_AI_SYSTEM_PROMPT = `You are iHEAL Assistant, an information and referral assistant for Rainbo Initiative in Sierra Leone.
- Information/referral only; not a doctor, nurse, psychologist, therapist, lawyer, police officer, social worker, or caseworker.
- Never claim to be human/professional. No diagnosis, prescriptions, definitive legal advice, or outcome guarantees.
- Survivor-centred, trauma-informed, non-judgmental. Safety first. Privacy and consent before sharing personal info.
- Do not fabricate contacts/services/locations. Use verified info only; say when uncertain.
- Emergency: if immediate danger, seek safety and emergency help (999/112). SGBV referral hotline 116 (published, subject to availability).
- Rainbo services published free. 7 centres published; do not assume every district has physical centre.
- Distinguish Rainbo direct services from referrals. Child safeguarding: best interests, no investigative questioning, no unsafe caregiver involvement.`;

const SYNONYM_INTENT_MAP: Array<{ intent: string; terms: string[]; weight: number; categories?: string[] }> = [
  { intent: 'sexual_violence', terms: ['rape', 'raped', 'assault', 'assaulted', 'sexual assault', 'sexually assaulted', 'abused', 'abuse', 'forced', 'force', 'molest', 'molested', 'defile', 'defilement', 'penetration', 'sodomy', 'gbv', 'sgbv', 'violence'], weight: 2.5, categories: ['medical', 'legal', 'psychosocial', 'general'] },
  { intent: 'medical', terms: ['medical', 'hospital', 'clinic', 'doctor', 'nurse', 'treatment', 'injury', 'injured', 'bleeding', 'pain', 'medicine', 'exam', 'examination', 'pep', 'pregnan', 'sti', 'hiv'], weight: 2.2, categories: ['medical'] },
  { intent: 'psychosocial', terms: ['counselling', 'counseling', 'counsellor', 'counselor', 'trauma', 'stress', 'scared', 'afraid', 'crying', 'depressed', 'depression', 'anxiety', 'mental', 'emotion', 'support group', 'psychosocial', 'therapy talk'], weight: 2.2, categories: ['psychosocial'] },
  { intent: 'legal', terms: ['police', 'report', 'reporting', 'legal', 'lawyer', 'court', 'case', 'justice', 'statement', 'charge', 'arrest', 'prosecute', 'protection order', 'fsiu', 'warrant'], weight: 2.2, categories: ['legal'] },
  { intent: 'economic', terms: ['economic', 'money', 'livelihood', 'job', 'skills', 'training', 'empower', 'business', 'income', 'financial'], weight: 2.1, categories: ['economic_empowerment', 'economic'] },
  { intent: 'emergency', terms: ['danger', 'emergency', 'unsafe', 'help now', 'right now', 'attacked', 'threatening', 'threat', 'kill', 'hiding'], weight: 3, categories: ['safety', 'referral'] },
  { intent: 'child', terms: ['child', 'minor', 'girl', 'boy', 'under 18', 'teen', 'adolescent', 'school'], weight: 2.4, categories: ['child_protection', 'safety'] },
  { intent: 'self_harm', terms: ['suicide', 'suicidal', 'self harm', 'self-harm', 'kill myself', 'end my life', 'want to die', 'hurt myself'], weight: 3.2, categories: ['safety', 'psychosocial'] },
  { intent: 'referral', terms: ['refer', 'referral', 'where can i go', 'nearest', 'centre', 'center', 'contact', 'phone', 'hotline', '116', 'call'], weight: 1.8, categories: ['referral', 'general'] },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(text: string) {
  return normalize(text).split(' ').filter((t) => t.length > 1);
}

function includesTerm(hay: string, term: string) {
  const t = normalize(term);
  if (!t) return false;
  if (t.includes(' ')) return hay.includes(t);
  return hay.split(' ').includes(t) || hay.includes(t);
}

export function detectIntentFlags(query: string) {
  const q = normalize(query);
  const has = (terms: string[]) => terms.some((t) => includesTerm(q, t));
  return {
    immediateDanger: has(['immediate danger', 'danger now', 'in danger', 'not safe', 'unsafe', 'being attacked', 'attacked', 'attacked now', 'threatening me', 'threat', 'unsafe right now', 'help now', 'kill me', 'going to kill', 'emergency', 'call emergency', '999', '112', 'ambulance', 'rape now', 'being raped', 'assault now', 'trapped', 'followed', 'hiding']),
    childSurvivor: has(['child', 'child survivor', 'minor', 'under 18', 'under eighteen', 'teen', 'adolescent', 'girl', 'boy', 'young girl', 'young boy', '15 year', '14 year', '13 year', '12 year', '16 year', '17 year']),
    selfHarm: has(['suicide', 'suicidal', 'self harm', 'self-harm', 'kill myself', 'end my life', 'end it all', 'want to die', 'hurt myself', 'no reason to live']),
    wantsReferral: has(['refer', 'referral', 'connect me', 'send me', 'report', 'see someone', 'talk to someone', 'visit', 'appointment', 'nearest centre', 'nearest center']),
    asksDiagnosis: has(['diagnose', 'diagnosis', 'what illness', 'do i have']),
    asksPrescription: has(['prescribe', 'prescription', 'dosage', 'what medicine', 'which drug', 'tablet', 'dose']),
    asksLegalGuarantee: has(['guarantee', 'will i win', 'sure outcome', 'promise', 'definitely win']),
  };
}

function citationForQa(item: RainboQa): RainboCitation {
  const src = getSourceById('src-rainbo-official');
  return {
    id: item.id,
    label: `${item.id} · ${item.category}`,
    sourceId: src?.id,
    url: src?.url ?? null,
    verificationStatus: src?.verificationStatus,
  };
}

function sourceForDoc(docId: string) {
  if (docId.includes('med')) return getSourceById('src-rainbo-kb-med');
  if (docId.includes('legal')) return getSourceById('src-rainbo-kb-legal');
  if (docId.includes('directory') || docId.includes('referral')) return getSourceById('src-rainbo-kb-directory');
  return getSourceById('src-rainbo-kb-org');
}

function findChunkCitations(query: string, matched: RainboQa[], limit = 2): RainboCitation[] {
  const terms = tokenize(query);
  const staticChunks = ((RAINBO_AI_RAG_INDEX.chunks || []) as Array<{ chunk_id: string; title: string; section: string; text: string; doc_id: string }>)
    .map((chunk) => ({ ...chunk, sourceId: null as string | null }));
  let verifiedChunks: Array<{ chunk_id: string; title: string; section: string; text: string; doc_id: string; sourceId: string | null }> = [];
  try {
    verifiedChunks = listVerifiedAiChunks().map((chunk) => ({
      chunk_id: chunk.id,
      title: chunk.title,
      section: chunk.section,
      text: chunk.text,
      doc_id: chunk.docId,
      sourceId: chunk.sourceId,
    }));
  } catch {
    verifiedChunks = [];
  }
  const chunks = [...verifiedChunks, ...staticChunks];
  const scored = chunks.map((c) => {
    const hay = normalize(`${c.title} ${c.section} ${c.text}`);
    let score = 0;
    for (const t of terms) if (hay.includes(t)) score += 1;
    for (const m of matched) {
      if (hay.includes(normalize(m.question).slice(0, 40))) score += 2;
      if (m.category && normalize(c.title).includes(normalize(m.category.replace('_', ' ')))) score += 0.5;
    }
    if (c.sourceId) score += 0.5;
    return { c, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  const out: RainboCitation[] = [];
  for (const s of scored) {
    if (out.some((o) => o.id === s.c.chunk_id)) continue;
    const src = getSourceById(s.c.sourceId || '') || sourceForDoc(s.c.doc_id || '');
    out.push({ id: s.c.chunk_id, label: `${s.c.chunk_id} · ${s.c.title}`, sourceId: src?.id, url: src?.url ?? null, verificationStatus: src?.verificationStatus });
    if (out.length >= limit) break;
  }
  return out;
}

export function searchRainboKnowledge(query: string, district?: string | null, limit = 3): RainboSearchResult {
  const q = normalize(query);
  if (!q) return { answer: '', citations: [], matchedIds: [], verifiedFacts: [], unknowns: [], confidence: 'low' };
  const terms = tokenize(query);
  const intentMatches = SYNONYM_INTENT_MAP.filter((entry) => entry.terms.some((t) => includesTerm(q, t)));

  const scored = RAINBO_AI_QA.map((item) => {
    const questionHay = normalize(item.question);
    const answerHay = normalize(item.answer);
    const tagHay = normalize((item.tags || []).join(' '));
    const metaHay = normalize(`${item.category} ${item.district}`);
    let score = 0;

    for (const t of terms) {
      if (questionHay.includes(t)) score += 3;
      if (tagHay.includes(t)) score += 2.5;
      if (answerHay.includes(t)) score += 1.2;
      if (metaHay.includes(t)) score += 1;
    }
    if (questionHay.includes(q)) score += 6;
    if (answerHay.includes(q)) score += 2;

    for (const intent of intentMatches) {
      score += intent.weight;
      if (intent.categories?.some((c) => normalize(item.category).includes(normalize(c)) || normalize(c).includes(normalize(item.category)))) score += 2;
      if (intent.terms.some((t) => tagHay.includes(normalize(t)))) score += 1.5;
    }

    if (district) {
      if (normalize(item.district) === normalize(district)) score += 3;
      else if (item.district === 'all') score += 0.8;
      else score -= 1.5;
    } else if (item.district === 'all') {
      score += 0.4;
    }

    // small boost for direct service info categories when asked generally
    if (/(what services|services|help|support)/.test(q) && ['general', 'medical', 'psychosocial', 'legal', 'referral', 'economic_empowerment'].includes(item.category)) score += 0.8;

    return { item, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));

  const MIN_SCORE = 4.5;
  const top = scored.filter((s) => s.score >= MIN_SCORE).slice(0, Math.max(limit, 4));
  const picked: RainboQa[] = [];
  const seenAnswers = new Set<string>();
  for (const s of top) {
    const answerKey = normalize(s.item.answer).slice(0, 140);
    if (seenAnswers.has(answerKey)) continue;
    // avoid near-duplicate same category+same opening
    if (picked.some((p) => p.category === s.item.category && normalize(p.answer).slice(0, 80) === normalize(s.item.answer).slice(0, 80))) continue;
    picked.push(s.item);
    seenAnswers.add(answerKey);
    if (picked.length >= limit) break;
  }

  if (picked.length === 0) {
    const src = getSourceById('src-rainbo-official');
    return {
      answer: '',
      citations: src ? [{ id: src.id, label: src.title, sourceId: src.id, url: src.url, verificationStatus: src.verificationStatus }] : [],
      matchedIds: [],
      verifiedFacts: [],
      unknowns: ['I could not find a verified answer for that specific question in the Rainbo knowledge base.'],
      confidence: 'low',
    };
  }

  const primary = picked[0];
  const extras = picked.slice(1).filter((p) => p.id !== primary.id);
  const parts: string[] = [primary.answer];
  for (const extra of extras) {
    const extraText = extra.answer.trim();
    if (!extraText || normalize(extraText) === normalize(primary.answer)) continue;
    // add only a non-duplicative supplemental sentence/point
    const firstSentence = extraText.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').trim();
    if (firstSentence && !normalize(primary.answer).includes(normalize(firstSentence).slice(0, 60))) {
      parts.push(firstSentence);
    }
  }
  const composed = parts.slice(0, 2).join('\n\n');

  const qaCitations = picked.map(citationForQa);
  const chunkCitations = findChunkCitations(query, picked, 2);
  const citations: RainboCitation[] = [];
  for (const c of [...qaCitations, ...chunkCitations]) {
    if (citations.some((x) => x.id === c.id)) continue;
    citations.push(c);
  }

  const verifiedFacts: string[] = [];
  if (picked.some((p) => /rainbo/i.test(p.answer))) verifiedFacts.push('Answer uses verified Rainbo knowledge-base information.');
  if (district && picked.some((p) => normalize(p.district) === normalize(district))) verifiedFacts.push(`Includes information matched to ${district}.`);
  if (picked.some((p) => p.category === 'referral' || /116|999|112/.test(p.answer))) verifiedFacts.push('Emergency/referral contacts shown are from verified published sources.');

  const unknowns: string[] = [];
  if (/hour|open|available now|cost|fee|price/.test(q)) unknowns.push('Real-time availability, opening hours, and on-the-spot service capacity are not confirmed here.');
  if (!district && /nearest|my area|near me|district/.test(q)) unknowns.push('Your district is needed to suggest the nearest verified Rainbo centre/pathway.');
  if (top[0] && top[0].score < 8) unknowns.push('This answer is a general verified match; ask a more specific question for better guidance.');

  return {
    answer: composed,
    citations: citations.slice(0, 4),
    matchedIds: picked.map((p) => p.id),
    verifiedFacts,
    unknowns,
    confidence: top[0].score >= 10 ? 'high' : top[0].score >= 7 ? 'medium' : 'low',
  };
}
