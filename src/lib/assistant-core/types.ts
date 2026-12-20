export type AssistantEscalation = "danger" | "child" | "self_harm" | null;

export type AssistantRiskLevel = "critical" | "high" | "moderate" | "low";

export type AssistantConfidence = "high" | "medium" | "low";

export type AssistantVerificationStatus = "verified" | "needs_review" | "unverified";

export type AssistantCitation = {
  id: string;
  label: string;
  sourceId?: string;
  url?: string | null;
  verificationStatus?: AssistantVerificationStatus;
};

export type AssistantKnowledgeResult = {
  answer: string;
  citations: AssistantCitation[];
  matchedIds: string[];
  verifiedFacts: string[];
  unknowns: string[];
  confidence: AssistantConfidence;
};

export type AssistantKnowledgeProvider = {
  id: string;
  meta?: {
    name?: string;
    version?: string;
    lastUpdated?: string;
    sourceLabel?: string;
  };
  search: (query: string, district?: string | null, limit?: number) => AssistantKnowledgeResult;
};

export type AssistantSafetyFlags = {
  immediateDanger: boolean;
  childSurvivor: boolean;
  selfHarm: boolean;
  wantsReferral: boolean;
  asksDiagnosis: boolean;
  asksPrescription: boolean;
  asksLegalGuarantee: boolean;
};

export type AssistantEmergencyPrefix = {
  escalation: AssistantEscalation;
  prefix: string;
};

export type AssistantPathway = {
  name: string;
  location: string;
};

export type AssistantContext = {
  message: string;
  district?: string | null;
  lang?: string;
  consentGranted?: boolean;
  showIntake?: boolean;
  intake?: {
    district: string;
    need: string;
    contact: string;
  };
};

export type AssistantReply = {
  text: string;
  options: string[];
  sources: string[];
  citations?: string[];
  verifiedFacts: string[];
  unknowns: string[];
  escalation: AssistantEscalation;
  showConsent?: boolean;
  confidence?: AssistantConfidence;
  riskLevel?: AssistantRiskLevel;
};

export type AssistantConfig = {
  id: string;
  name: string;
  role: string;
  languages: readonly string[];
  defaultLanguage: string;
  copy: Record<string, Record<string, string>>;
  districts: readonly string[];
  quickReplies: Record<string, readonly string[]>;
  needs: readonly string[];
  detectDistrict?: ((text: string) => string | null) | null;
  getPathways?: ((district: string) => AssistantPathway[]) | null;
  pathwaySources?: readonly string[];
  pathwayCitations?: readonly string[];
  knowledge: AssistantKnowledgeProvider;
  safety: {
    detectIntentFlags: (query: string) => AssistantSafetyFlags;
    classifyRisk: (flags: AssistantSafetyFlags) => AssistantRiskLevel;
    emergencyPrefix: (flags: AssistantSafetyFlags, lang: string) => AssistantEmergencyPrefix;
    refusalTemplates: {
      medicalDiagnosis?: string;
      legalAdvice?: string;
      fabrication?: string;
    };
    refusalFacts?: {
      medical?: (lang: string) => string[];
      legal?: (lang: string) => string[];
    };
    fallback: (lang: string, district: string | null) => string;
    groundedFact?: (lang: string) => string;
    pathwayFacts?: (district: string, hasPathway: boolean, lang: string) => string[];
  };
  routing?: {
    isSwitchDistrict?: (lower: string) => boolean;
    isReferralRequest?: (lower: string) => boolean;
    isConsentYes?: (message: string, lang: string) => boolean;
    isConsentNo?: (message: string, lang: string) => boolean;
    consentGrantedReply?: (lang: string) => string;
    referralHint?: (lang: string) => string;
    referralOption?: (lang: string) => string;
  };
  meta?: {
    version?: string;
    lastUpdated?: string;
    sourceLabel?: string;
    officialSourceUrl?: string;
  };
};
