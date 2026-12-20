export type SourceVerificationStatus = 'verified' | 'needs_review' | 'unverified';

export type KnowledgeSource = {
  id: string;
  title: string;
  url: string | null;
  publisher: string;
  sourceType: 'official_website' | 'internal_kb' | 'policy' | 'directory' | 'safety_config';
  verificationStatus: SourceVerificationStatus;
  lastReviewed: string; // ISO date
  notes: string;
};

export const RAINBO_KNOWLEDGE_SOURCES: KnowledgeSource[] = [
  {
    id: 'src-rainbo-official',
    title: 'Rainbo Initiative official website',
    url: 'https://rainboinitiative.org/',
    publisher: 'Rainbo Initiative',
    sourceType: 'official_website',
    verificationStatus: 'verified',
    lastReviewed: '2026-12-08',
    notes: 'Primary institutional source for Rainbo identity, mission, and published contact pathways. Service availability must still be confirmed in real time.',
  },
  {
    id: 'src-rainbo-kb-org',
    title: 'Rainbo AI organisational knowledge (internal KB)',
    url: null,
    publisher: 'iHEAL / Rainbo AI',
    sourceType: 'internal_kb',
    verificationStatus: 'needs_review',
    lastReviewed: '2026-12-08',
    notes: 'Derived internal knowledge document. Requires human safeguarding/clinical/legal review before production use.',
  },
  {
    id: 'src-rainbo-kb-med',
    title: 'Rainbo AI medical/psychosocial knowledge (internal KB)',
    url: null,
    publisher: 'iHEAL / Rainbo AI',
    sourceType: 'internal_kb',
    verificationStatus: 'needs_review',
    lastReviewed: '2026-12-08',
    notes: 'General information only. Must not be used for diagnosis/prescription. Requires clinical review.',
  },
  {
    id: 'src-rainbo-kb-legal',
    title: 'Rainbo AI legal/protection/referral knowledge (internal KB)',
    url: null,
    publisher: 'iHEAL / Rainbo AI',
    sourceType: 'internal_kb',
    verificationStatus: 'needs_review',
    lastReviewed: '2026-12-08',
    notes: 'General information only. Must not provide definitive legal advice or guarantees. Requires legal/safeguarding review.',
  },
  {
    id: 'src-rainbo-kb-directory',
    title: 'Sierra Leone SGBV referral directory (internal KB)',
    url: null,
    publisher: 'iHEAL / Rainbo AI',
    sourceType: 'directory',
    verificationStatus: 'needs_review',
    lastReviewed: '2026-12-08',
    notes: 'Contact/service routing must be verified before live referral or handover.',
  },
  {
    id: 'src-rainbo-safety',
    title: 'Rainbo AI safety config',
    url: null,
    publisher: 'iHEAL / Rainbo AI',
    sourceType: 'safety_config',
    verificationStatus: 'needs_review',
    lastReviewed: '2026-12-08',
    notes: 'Safety rules require safeguarding/clinical/legal review.',
  },
];

export function getSourceById(id: string): KnowledgeSource | undefined {
  return RAINBO_KNOWLEDGE_SOURCES.find((s) => s.id === id);
}

export function getPublicSourceSummaries() {
  return RAINBO_KNOWLEDGE_SOURCES.map((s) => ({
    id: s.id,
    title: s.title,
    url: s.url,
    publisher: s.publisher,
    verificationStatus: s.verificationStatus,
    lastReviewed: s.lastReviewed,
  }));
}
