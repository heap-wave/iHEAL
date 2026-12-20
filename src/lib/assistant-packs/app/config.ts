import type { AssistantConfig } from "@/lib/assistant-core";
import { RAINBO_PACK } from "@/lib/assistant-packs/rainbo";
import { MODULE_LABEL } from "@/lib/types";
import { APP_KNOWLEDGE_PROVIDER } from "./knowledge";

export const APP_COPY: Record<string, Record<string, string>> = {
  en: {
    ...RAINBO_PACK.copy.en,
    title: "iHEAL Assistant",
    subtitle: "Whole-app health, rights & support info",
    welcome:
      "Hello, I am the iHEAL Assistant. I can point you to published iHEAL articles, symptom tracking, rights information, and verified support services. I am not a doctor, lawyer, counsellor, or emergency service.\n\nIf you are in immediate danger, call 999/112 or seek safety now. What would you like help with?",
    nearest: "Related iHEAL information",
    services: "Where I can help",
    medical: "Care & Wellness guidance.",
    psychosocial: "Feel Better tools and support.",
    legal: "Rights & Legal Help.",
    economic: "Find Support directory.",
    noCenter: "I can still share general information and verified service pathways.",
    changeDistrict: "Choose another area",
    intakeDistrict: "Area",
  },
  krio: {
    ...RAINBO_PACK.copy.krio,
    title: "iHEAL Assistant",
    subtitle: "Wɛlbɔdi, raits ɛn sɔpɔt infɔmeshɔn",
    welcome:
      "Kushɛ, na mi na iHEAL Assistant. A kin sho yu iHEAL atikɛl dɛn, symptom trakka, raits infɔmeshɔn, ɛn veirifay sɔpɔt savis. A nɔto dɔktɔ, lɔya, kanselɔ, ɔ emergency savis.\n\nIf yu de pan denja naw, kɔl 999/112 ɔ go na sef ples naw. Wetin yu want ɛp fɔ?",
    nearest: "Wetin iHEAL gɛt bɔt dat",
    services: "Usay a kin ɛp",
    medical: "Wɛlbɔdi ɛn kia infɔmeshɔn.",
    psychosocial: "Fil bɛtɛ tools ɛn sɔpɔt.",
    legal: "Raits ɛn lɔ sɔpɔt.",
    economic: "Fɛn sɔpɔt savis dɛn.",
    noCenter: "A kin stil gi genaral infɔmeshɔn ɛn veirifay sɔpɔt rods.",
    changeDistrict: "Pik ɔda eria",
    intakeDistrict: "Eria",
  },
};

const APP_AREAS = [
  MODULE_LABEL.CARE_WELLNESS,
  MODULE_LABEL.FIND_SUPPORT,
  MODULE_LABEL.RIGHTS_LEGAL,
  MODULE_LABEL.FEEL_BETTER,
  MODULE_LABEL.CHOICES_PLANNING,
  MODULE_LABEL.SAFE_SUPPORT,
];

export const APP_ASSISTANT_PACK: AssistantConfig = {
  id: "iheal",
  name: "iHEAL Assistant",
  role: "whole_app_information_and_referral_assistant",
  languages: ["en", "krio"],
  defaultLanguage: "en",
  copy: APP_COPY,
  districts: APP_AREAS,
  quickReplies: {
    en: [...APP_AREAS, "Request referral support"],
    krio: ["Wɛlbɔdi ɛn kia", "Raits ɛn lɔ", "Fɛn sɔpɔt", "Fil bɛtɛ", "Aks fɔ rɛfɛral sɔpɔt"],
  },
  needs: RAINBO_PACK.needs,
  detectDistrict: null,
  getPathways: null,
  knowledge: APP_KNOWLEDGE_PROVIDER,
  safety: {
    ...RAINBO_PACK.safety,
    refusalFacts: {
      medical: (lang) => [lang === "krio" ? "A nɔto dɔktɔ ɔ nɔs." : "iHEAL Assistant is not a doctor or nurse."],
      legal: (lang) => [lang === "krio" ? "A nɔto lɔya." : "iHEAL Assistant is not a lawyer."],
    },
    fallback: (lang) =>
      lang === "krio"
        ? "A nɔ fɛn infɔmeshɔn we wi publish fɔ dis kwɛstyɔn. A kin sho yu Wɛlbɔdi ɛn Kia, Raits ɛn Lɔ Sɔpɔt, Fil Bɛtɛ, Saykɛl Trakka, ɔ Fɛn Sɔpɔt. Aks mɔ klia kwɛstyɔn ɔ kɔl 999/112 if denja de."
        : "I could not find a published iHEAL entry for that question. I can point you to Care & Wellness, Rights & Legal Help, Feel Better, Cycle Tracker, or Find Support. Ask a more specific question or call 999/112 in an emergency.",
    groundedFact: (lang) =>
      lang === "krio"
        ? "Infɔmeshɔn we wi sho na frɔm iHEAL app kontɛnt wenn wi gi sɔs."
        : "Information shown is from iHEAL app content when cited.",
  },
  routing: {
    ...RAINBO_PACK.routing,
    consentGrantedReply: (lang) =>
      lang === "krio"
        ? "Tɛnki. Yu don gri. A nɔ go tek ɛni infɔmeshɔn until yu go tru di rɛfɛral fɔm."
        : "Thank you. Consent recorded. No personal information will be collected until you use the referral form.",
  },
  meta: {
    version: "1.0.0",
    sourceLabel: "iHEAL published content and service directory",
  },
};
