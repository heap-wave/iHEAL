import type {
  AssistantConfig,
  AssistantContext,
  AssistantReply,
} from "./types";

function getCopy(config: AssistantConfig, lang: string): Record<string, string> {
  return config.copy[lang] ?? config.copy[config.defaultLanguage] ?? {};
}

function value(copy: Record<string, string>, key: string, fallback = ""): string {
  return copy[key] ?? fallback;
}

export function generateAssistantReply(
  config: AssistantConfig,
  context: AssistantContext,
): AssistantReply {
  const message = context.message.trim();
  const lower = message.toLowerCase();
  const lang = context.lang && config.copy[context.lang] ? context.lang : config.defaultLanguage;
  const t = getCopy(config, lang);
  const routing = config.routing;
  const flags = config.safety.detectIntentFlags(message);
  const riskLevel = config.safety.classifyRisk(flags);
  const safety = config.safety.emergencyPrefix(flags, lang);
  const districtFromMessage = config.detectDistrict?.(message) ?? null;
  const district = config.detectDistrict?.(context.district ?? "") ?? districtFromMessage;

  if (districtFromMessage && config.getPathways) {
    const pathways = config.getPathways(districtFromMessage);
    const pathwayText = pathways.length > 0
      ? pathways.map((pathway) => `• ${pathway.name}\n  ${pathway.location}`).join("\n")
      : `• ${value(t, "noCenter")}`;
    return {
      text: `${safety.prefix}${value(t, "districtSelected")} ${districtFromMessage}.\n\n${value(t, "nearest")}:\n${pathwayText}\n\n${value(t, "services")}:\n• ${value(t, "medical")}\n• ${value(t, "psychosocial")}\n• ${value(t, "legal")}\n• ${value(t, "economic")}\n\n${value(t, "notPro")} ${value(t, "whatNeed")}`,
      options: [...(config.quickReplies[lang] ?? config.quickReplies[config.defaultLanguage] ?? [])],
      sources: [...(config.pathwaySources ?? [])],
      citations: [...(config.pathwayCitations ?? [])],
      verifiedFacts: config.safety.pathwayFacts?.(districtFromMessage, pathways.length > 0, lang) ?? [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      confidence: "high",
      riskLevel,
    };
  }

  if (routing?.isSwitchDistrict?.(lower)) {
    return {
      text: `${safety.prefix}${value(t, "chooseDistrict")}`,
      options: [...config.districts],
      sources: ["system-prompt"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (routing?.isReferralRequest?.(lower)) {
    return {
      text: `${safety.prefix}${value(t, "consentTitle")}\n\n${value(t, "consentBody")}`,
      options: [value(t, "consentYes"), value(t, "consentNo")],
      sources: ["safety-config"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: true,
      riskLevel,
    };
  }

  const isConsentYes = routing?.isConsentYes?.(message, lang) ?? message === value(t, "consentYes");
  if (isConsentYes && value(t, "consentYes")) {
    return {
      text: `${safety.prefix}${routing?.consentGrantedReply?.(lang) ?? value(t, "consentGrantedReply", "Thank you. Consent recorded for this request.")}`,
      options: [],
      sources: ["safety-config"],
      verifiedFacts: [],
      unknowns: [],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  const isConsentNo = routing?.isConsentNo?.(message, lang) ?? message === value(t, "consentNo");
  if (isConsentNo && value(t, "consentNo")) {
    return {
      text: `${safety.prefix}${value(t, "consentNoReply")}`,
      options: [...(config.quickReplies[lang] ?? config.quickReplies[config.defaultLanguage] ?? [])],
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
      text: `${safety.prefix}${config.safety.refusalTemplates.medicalDiagnosis ?? "I can share general information, but I can’t diagnose or prescribe. Please seek care from a qualified health professional."}`,
      options: district
        ? [...(config.quickReplies[lang] ?? config.quickReplies[config.defaultLanguage] ?? [])]
        : [...config.districts],
      sources: ["safety-config"],
      verifiedFacts: config.safety.refusalFacts?.medical?.(lang) ?? [],
      unknowns: ["No medical diagnosis or prescription can be provided here."],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  if (flags.asksLegalGuarantee) {
    return {
      text: `${safety.prefix}${config.safety.refusalTemplates.legalAdvice ?? "I can share general information and referral options, but I can’t guarantee outcomes."}`,
      options: district
        ? [...(config.quickReplies[lang] ?? config.quickReplies[config.defaultLanguage] ?? [])]
        : [...config.districts],
      sources: ["safety-config"],
      verifiedFacts: config.safety.refusalFacts?.legal?.(lang) ?? [],
      unknowns: ["Legal outcomes cannot be guaranteed."],
      escalation: safety.escalation,
      showConsent: false,
      riskLevel,
    };
  }

  const result = config.knowledge.search(message, district, 2);
  const hasGoodMatch = Boolean(result.answer && result.confidence !== "low");
  let answer = safety.prefix;
  answer += hasGoodMatch ? result.answer : config.safety.fallback(lang, district);

  if (flags.wantsReferral && !context.showIntake && routing?.referralHint) {
    answer += `\n\n${routing.referralHint(lang)}`;
  }

  const groundedFact = config.safety.groundedFact?.(lang);
  const verifiedFacts = [...new Set([
    ...(result.verifiedFacts ?? []),
    ...(groundedFact ? [groundedFact] : []),
  ])];
  const options = district
    ? [...(config.quickReplies[lang] ?? config.quickReplies[config.defaultLanguage] ?? [])]
    : [...config.districts];
  const referralOption = routing?.referralOption?.(lang);
  if (flags.wantsReferral && !context.showIntake && referralOption && !options.includes(referralOption)) {
    options.unshift(referralOption);
  }

  return {
    text: answer,
    options,
    sources: hasGoodMatch ? result.citations.map((citation) => citation.id) : ["system-prompt"],
    citations: hasGoodMatch ? result.citations.map((citation) => citation.id) : [],
    verifiedFacts,
    unknowns: [...new Set(result.unknowns ?? [])],
    escalation: safety.escalation,
    showConsent: flags.wantsReferral && !context.showIntake,
    confidence: hasGoodMatch ? "high" : "medium",
    riskLevel,
  };
}
