import {
  buildAssistantEmergencyPrefix,
  classifyAssistantRisk,
  type AssistantConfig,
  type AssistantEmergencyMessages,
} from "@/lib/assistant-core";
import {
  COPY,
  DISTRICTS,
  NEEDS,
  QUICK_EN,
  QUICK_KR,
  findDistrictInText,
  getCentersForDistrict,
} from "@/lib/rainbo-ai/copy";
import {
  RAINBO_AI_SAFETY,
  RAINBO_KB_META,
  detectIntentFlags,
  searchRainboKnowledge,
} from "@/lib/rainbo-ai/knowledge";

export const RAINBO_EMERGENCY_MESSAGES: Record<string, AssistantEmergencyMessages> = {
  en: {
    danger:
      "If you are in immediate danger, try to move to a safer place if possible and contact emergency services or a trusted person now. Call 999 or 112. For SGBV support call 116 (published, subject to availability).\n\n",
    selfHarm:
      "I’m really sorry you’re feeling this much pain. Your safety matters. If you might hurt yourself, please call 999/112 now or reach a trusted person nearby. You can also call 116 for SGBV support (published, subject to availability). I’m not an emergency service.\n\n",
    child:
      "If this involves a child (under 18), the child’s safety comes first. Do not ask investigative questions or involve anyone who may be unsafe. If safe, contact a trusted adult and reach 116 / Rainbo / police Family Support Unit for child protection support.\n\n",
  },
  krio: {
    danger:
      "If yu de pan denja naw, duya tray go na sef ples if yu ebul, ɛn kɔl 999/112 ɔ pɔsin we yu trɔst naw. Fɔ SGBV sɔpɔt kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).\n\n",
    selfHarm:
      "A de yɛri se yu de fil bad. Yu layf impɔtant. If yu tink se yu go ambɔg yusɛf, duya kɔl 999/112 naw ɔ tɔk to pɔsin we yu trɔst. Yu kin kɔl 116 fɔ SGBV sɔpɔt (i de, bɔt sɔntɛm i nɔ go ansa). A nɔto emergency savis.\n\n",
    child:
      "If na pikin (ɔnda 18) dis apin to, di pikin sef impɔtant pas ɔltin. Nɔ aks di pikin bɔku kwɛstyɔn we go ambɔg am. Nɔ tɛl pɔsin we go put di pikin pan denja. If sef, tɔk to trɔstɛd big pɔsin ɔ kɔl 116 / Rainbo / polis FSU fɔ ɛp.\n\n",
  },
};

export const RAINBO_PACK: AssistantConfig = {
  id: "rainbo",
  name: "iHEAL Assistant",
  role: "information_and_referral_assistant",
  languages: ["en", "krio"],
  defaultLanguage: "en",
  copy: COPY,
  districts: DISTRICTS,
  quickReplies: { en: QUICK_EN, krio: QUICK_KR },
  needs: NEEDS,
  detectDistrict: findDistrictInText,
  getPathways: getCentersForDistrict,
  pathwaySources: ["centres", "doc-org", "doc-directory"],
  pathwayCitations: ["centres"],
  knowledge: {
    id: RAINBO_KB_META.kbName,
    meta: {
      name: RAINBO_KB_META.sourceLabel,
      version: RAINBO_KB_META.version,
      lastUpdated: RAINBO_KB_META.lastUpdated,
      sourceLabel: RAINBO_KB_META.sourceLabel,
    },
    search: (query, district, limit = 3) => searchRainboKnowledge(query, district, limit),
  },
  safety: {
    detectIntentFlags,
    classifyRisk: classifyAssistantRisk,
    emergencyPrefix: (flags, lang) =>
      buildAssistantEmergencyPrefix(flags, lang, RAINBO_EMERGENCY_MESSAGES),
    refusalTemplates: {
      medicalDiagnosis: RAINBO_AI_SAFETY.refusal_templates?.medical_diagnosis as string,
      legalAdvice: RAINBO_AI_SAFETY.refusal_templates?.legal_advice as string,
      fabrication: RAINBO_AI_SAFETY.refusal_templates?.fabrication_risk as string,
    },
    refusalFacts: {
      medical: (lang) => [lang === "krio" ? "A nɔto dɔktɔ ɔ nɔs." : "iHEAL Assistant is not a doctor or nurse."],
      legal: (lang) => [lang === "krio" ? "A nɔto lɔya." : "iHEAL Assistant is not a lawyer."],
    },
    fallback: (lang, district) => {
      const selected = district ? (lang === "krio" ? `Yu don pik ${district}. ` : `You selected ${district}. `) : "";
      return lang === "krio"
        ? `A nɔ fɛn di rayt veirifay ansa fɔ dis kwɛstyɔn na di Rainbo KB. ${selected}A kin ɛp wit mɛdikal, saykososhial, ligal/rɛfɛral, ɛn ekonomik ɛmpawamɛnt infɔmeshɔn. A nɔto mɛdikal, ligal, ɔ mɛntal ɛlth pɔshɔnal. Duya aks mɔ klia kwɛstyɔn ɔ kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).`
        : `I could not find a verified answer for that specific question in the Rainbo knowledge base. ${selected}I can help with medical treatment, psychosocial care, legal/referral support, and economic empowerment information. I’m not a medical, legal, or mental health professional. Please ask a more specific question or call 116 (subject to availability).`;
    },
    groundedFact: (lang) =>
      lang === "krio"
        ? "Infɔmeshɔn we wi sho na frɔm di veirifay Rainbo infɔmeshɔn wenn wi gi sɔs."
        : "Information shown is from the verified Rainbo knowledge base when cited.",
    pathwayFacts: (district, hasPathway, lang) => {
      const centers = getCentersForDistrict(district);
      return [
        lang === "krio" ? `Distrikt we yu pik: ${district}.` : `Selected district: ${district}.`,
        centers.length > 0
          ? lang === "krio"
            ? "Di sɛnta dɛn ya de na veirifay KB."
            : "Centre(s) listed are from verified KB."
          : lang === "krio"
            ? "Wi nɔ kɔnfɛm sɛnta na dis distrikt."
            : "No confirmed physical centre in this district from verified KB.",
      ];
    },
  },
  routing: {
    isSwitchDistrict: (lower) =>
      lower.includes("another district") ||
      lower.includes("change district") ||
      lower.includes("pik ɔda distrikt"),
    isReferralRequest: (lower) =>
      lower.includes("request referral support") ||
      lower.includes("aks fɔ rɛfɛral sɔpɔt") ||
      lower.includes("connect me"),
    isConsentYes: (message, lang) => message === COPY[lang === "krio" ? "krio" : "en"].consentYes,
    isConsentNo: (message, lang) => message === COPY[lang === "krio" ? "krio" : "en"].consentNo,
    consentGrantedReply: (lang) =>
      lang === "krio"
        ? "Tɛnki. Yu don gri. Duya fil di smɔl fɔm dɔŋ ya. Nɔ put nem ɔ os adrɛs."
        : "Thank you. Consent recorded for this request. Please use the minimal form below. Do not share names or home address.",
    referralHint: (lang) =>
      lang === "krio"
        ? "\n\nIf yu want, a kin ɛp yu pripia rɛfɛral rikwɛst. A go aks fɔ yu gri bifo wi tek ɛni infɔmeshɔn."
        : "\n\nIf you want, I can help you prepare a referral request. I’ll ask for your consent before collecting any information.",
    referralOption: (lang) => (lang === "krio" ? "Aks fɔ rɛfɛral sɔpɔt" : "Request referral support"),
  },
  meta: {
    version: RAINBO_KB_META.version,
    lastUpdated: RAINBO_KB_META.lastUpdated,
    sourceLabel: RAINBO_KB_META.sourceLabel,
    officialSourceUrl: RAINBO_KB_META.officialSourceUrl,
  },
};

export const RAINBO_COPY = COPY;
export const RAINBO_DISTRICTS = DISTRICTS;
export const RAINBO_QUICK_REPLIES = { en: QUICK_EN, krio: QUICK_KR };
export const RAINBO_NEEDS = NEEDS;
export const getRainboCenters = getCentersForDistrict;
export const findRainboDistrict = findDistrictInText;
