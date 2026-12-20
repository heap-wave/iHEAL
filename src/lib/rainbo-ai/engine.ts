import { RAINBO_AI_SAFETY, RAINBO_AI_RAG_INDEX, detectIntentFlags, searchRainboKnowledge } from "./knowledge";
import { COPY, DISTRICTS, NEEDS, QUICK_EN, QUICK_KR, findDistrictInText, getCentersForDistrict, RainboLang } from "./copy";

export type RainboEscalation = "danger" | "child" | "self_harm" | null;

export type RainboReply = {
  text: string;
  options: string[];
  sources: string[];
  citations?: string[];
  verifiedFacts: string[];
  unknowns: string[];
  escalation: RainboEscalation;
  showConsent?: boolean;
  confidence?: "high" | "medium" | "low";
  riskLevel?: "critical" | "high" | "moderate" | "low";
};

export type RainboRiskLevel = "critical" | "high" | "moderate" | "low";

export function classifyRisk(flags: ReturnType<typeof detectIntentFlags>): RainboRiskLevel {
  if (flags.immediateDanger) return "critical";
  if (flags.selfHarm) return "high";
  if (flags.childSurvivor) return "high";
  return "low";
}

export function buildRainboEmergencyPrefix(flags: ReturnType<typeof detectIntentFlags>, lang: RainboLang): { escalation: RainboEscalation; prefix: string } {
  let escalation: RainboEscalation = null;
  let prefix = "";
  if (flags.immediateDanger) {
    escalation = "danger";
    prefix += lang === "krio"
      ? "If yu de pan denja naw, duya tray go na sef ples if yu ebul, ɛn kɔl 999/112 ɔ pɔsin we yu trɔst naw. Fɔ SGBV sɔpɔt kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).\n\n"
      : "If you are in immediate danger, try to move to a safer place if possible and contact emergency services or a trusted person now. Call 999 or 112. For SGBV support call 116 (published, subject to availability).\n\n";
  }
  if (flags.selfHarm) {
    if (!escalation) escalation = "self_harm";
    prefix += lang === "krio"
      ? "A de yɛri se yu de fil bad. Yu layf impɔtant. If yu tink se yu go ambɔg yusɛf, duya kɔl 999/112 naw ɔ tɔk to pɔsin we yu trɔst. Yu kin kɔl 116 fɔ SGBV sɔpɔt (i de, bɔt sɔntɛm i nɔ go ansa). A nɔto emergency savis.\n\n"
      : "I’m really sorry you’re feeling this much pain. Your safety matters. If you might hurt yourself, please call 999/112 now or reach a trusted person nearby. You can also call 116 for SGBV support (published, subject to availability). I’m not an emergency service.\n\n";
  }
  if (flags.childSurvivor) {
    if (!escalation) escalation = "child";
    prefix += lang === "krio"
      ? "If na pikin (ɔnda 18) dis apin to, di pikin sef impɔtant pas ɔltin. Nɔ aks di pikin bɔku kwɛstyɔn we go ambɔg am. Nɔ tɛl pɔsin we go put di pikin pan denja. If sef, tɔk to trɔstɛd big pɔsin ɔ kɔl 116 / Rainbo / polis FSU fɔ ɛp.\n\n"
      : "If this involves a child (under 18), the child’s safety comes first. Do not ask investigative questions or involve anyone who may be unsafe. If safe, contact a trusted adult and reach 116 / Rainbo / police Family Support Unit for child protection support.\n\n";
  }
  return { escalation, prefix };
}

export type RainboConversationContext = {
  message: string;
  district?: string | null;
  lang?: RainboLang;
  consentGranted?: boolean;
  showIntake?: boolean;
  intake?: {
    district: string;
    need: string;
    contact: string;
  };
};

export function generateRainboReply(context: RainboConversationContext): RainboReply {
  const q = context.message.trim();
  const lower = q.toLowerCase();
  const flags = detectIntentFlags(q);
  const riskLevel = classifyRisk(flags);
  const lang = context.lang ?? "en";
  const safety = buildRainboEmergencyPrefix(flags, lang);
  const t = COPY[lang];
  const districtFromMessage = findDistrictInText(q);
  const district = findDistrictInText(context.district ?? "") ?? districtFromMessage;

  const pickedDistrict = districtFromMessage;
  if (pickedDistrict) {
    const centers = getCentersForDistrict(pickedDistrict);
    const centerText = centers.length > 0 ? centers.map((c) => `• ${c.name}\n  ${c.location}`).join("\n") : `• ${t.noCenter}`;
    const confidence = "high";
    const citations = ["centres"];
    return {
      text: `${safety.prefix}${t.districtSelected} ${pickedDistrict}.\n\n${t.nearest}:\n${centerText}\n\n${t.services}:\n• ${t.medical}\n• ${t.psychosocial}\n• ${t.legal}\n• ${t.economic}\n\n${t.notPro} ${t.whatNeed}`,
      options: lang === "krio" ? QUICK_KR : QUICK_EN,
      sources: ["centres", "doc-org", "doc-directory"],
      citations,
      verifiedFacts: [
        lang === "krio" ? `Distrikt we yu pik: ${pickedDistrict}.` : `Selected district: ${pickedDistrict}.`,
        centers.length > 0 ? (lang === "krio" ? "Di sɛnta dɛn ya de na veirifay KB." : "Centre(s) listed are from verified KB.") : (lang === "krio" ? "Wi nɔ kɔnfɛm sɛnta na dis distrikt." : "No confirmed physical centre in this district from verified KB."),
      ],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      confidence,
      riskLevel,
    };
  }

  if (lower.includes("another district") || lower.includes("change district") || lower.includes("pik ɔda distrikt")) {
    return {
      text: `${safety.prefix}${t.chooseDistrict}`,
      options: [...DISTRICTS],
      sources: ["system-prompt"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (lower.includes("request referral support") || lower.includes("aks fɔ rɛfɛral sɔpɔt") || lower.includes("connect me")) {
    return {
      text: `${safety.prefix}${t.consentTitle}\n\n${t.consentBody}`,
      options: [t.consentYes, t.consentNo],
      sources: ["safety-config"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: true,
      riskLevel,
    };
  }

  if (context.message === t.consentYes) {
    return {
      text: `${safety.prefix}${lang === "krio" ? "Tɛnki. Yu don gri. Duya fil di smɔl fɔm dɔŋ ya. Nɔ put nem ɔ os adrɛs." : "Thank you. Consent recorded for this request. Please use the minimal form below. Do not share names or home address."}`,
      options: [],
      sources: ["safety-config"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (context.message === t.consentNo) {
    return {
      text: `${safety.prefix}${t.consentNoReply}`,
      options: lang === "krio" ? QUICK_KR : QUICK_EN,
      sources: ["safety-config"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (flags.asksDiagnosis || flags.asksPrescription) {
    return {
      text: `${safety.prefix}${(RAINBO_AI_SAFETY.refusal_templates?.medical_diagnosis as string) || "I can’t diagnose or prescribe. Please contact a qualified health worker or nearest Rainbo Centre."}`,
      options: district ? (lang === "krio" ? QUICK_KR : QUICK_EN) : [...DISTRICTS],
      sources: ["safety-config"],
      verifiedFacts: [lang === "krio" ? "A nɔto dɔktɔ ɔ nɔs." : "Rainbo AI is not a doctor or nurse."],
      unknowns: [lang === "krio" ? "A nɔ go ges bɔt tritmɛnt." : "No medical diagnosis or prescription can be provided here."],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (flags.asksLegalGuarantee) {
    return {
      text: `${safety.prefix}${(RAINBO_AI_SAFETY.refusal_templates?.legal_advice as string) || "I can’t give definitive legal advice or guarantee outcomes. I can share general legal referral information."}`,
      options: district ? (lang === "krio" ? QUICK_KR : QUICK_EN) : [...DISTRICTS],
      sources: ["safety-config"],
      verifiedFacts: [lang === "krio" ? "A nɔto lɔya." : "Rainbo AI is not a lawyer."],
      unknowns: [lang === "krio" ? "Nɔbɔdi nɔ go prɔmis kɔt rizɔlt." : "Legal outcomes cannot be guaranteed."],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  const result = searchRainboKnowledge(q, district, 2);
  const hasGoodMatch = result.answer && result.confidence !== "low";
  let answer = safety.prefix;
  if (hasGoodMatch) {
    answer += result.answer;
  } else {
    const fallback = lang === "krio"
      ? `A nɔ fɛn di rayt veirifay ansa fɔ dis kwɛstyɔn na di Rainbo KB. ${district ? `Yu don pik ${district}. ` : ""}A kin ɛp wit mɛdikal, saykososhial, ligal/rɛfɛral, ɛn ekonomik ɛmpawamɛnt infɔmeshɔn. A nɔto mɛdikal, ligal, ɔ mɛntal ɛlth pɔshɔnal. Duya aks mɔ klia kwɛstyɔn ɔ kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).`
      : `I could not find a verified answer for that specific question in the Rainbo knowledge base. ${district ? `You selected ${district}. ` : ""}I can help with medical treatment, psychosocial care, legal/referral support, and economic empowerment information. I’m not a medical, legal, or mental health professional. Please ask a more specific question or call 116 (subject to availability).`;
    answer += fallback;
  }

  if (flags.wantsReferral && !context.showIntake) {
    answer += lang === "krio"
      ? "\n\nIf yu want, a kin ɛp yu pripia rɛfɛral rikwɛst. A go aks fɔ yu gri bifo wi tek ɛni infɔmeshɔn."
      : "\n\nIf you want, I can help you prepare a referral request. I’ll ask for your consent before collecting any information.";
  }

  const unknowns = [...new Set([...(result.unknowns || [])])];
  const verifiedFacts = [...new Set([...(result.verifiedFacts || []), "Information shown is from the verified Rainbo knowledge base when cited."])];

  const options = district ? [...(lang === "krio" ? QUICK_KR : QUICK_EN)] : [...DISTRICTS];
  if (flags.wantsReferral && !options.includes(lang === "krio" ? "Aks fɔ rɛfɛral sɔpɔt" : "Request referral support")) {
    options.unshift(lang === "krio" ? "Aks fɔ rɛfɛral sɔpɔt" : "Request referral support");
  }

  const confidence = hasGoodMatch ? "high" : "medium";
  const citations = hasGoodMatch ? result.citations.map((c) => c.id) : [];
  return {
    text: answer,
    options,
    sources: hasGoodMatch ? result.citations.map((c) => c.id) : ["system-prompt"],
    citations,
    verifiedFacts,
    unknowns,
    escalation: safety.escalation,
    showConsent: flags.wantsReferral && !context.showIntake ? true : false,
    confidence,
    riskLevel,
  };
}
