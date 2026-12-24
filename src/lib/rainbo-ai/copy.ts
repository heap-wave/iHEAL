export type RainboLang = "en" | "krio";

import { RAINBO_AI_RAG_INDEX } from "./knowledge";

export const DISTRICTS = ["Bo", "Bombali", "Bonthe", "Falaba", "Kailahun", "Kambia", "Karene", "Kenema", "Koinadugu", "Kono", "Moyamba", "Port Loko", "Pujehun", "Tonkolili", "Western Area Rural", "Western Area Urban"];

function normalizeDistrictText(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function findDistrictInText(text: string): string | null {
  const hay = ` ${normalizeDistrictText(text)} `;
  const candidates = DISTRICTS.map((district) => ({ district, value: normalizeDistrictText(district) }))
    .filter((entry) => hay.includes(` ${entry.value} `))
    .sort((a, b) => b.value.length - a.value.length);
  return candidates[0]?.district ?? null;
}

export const COPY: Record<RainboLang, Record<string, string>> = {
  en: {
    title: "iHEAL Assistant",
    subtitle: "Grounded info & referral assistant",
    safetyTitle: "Safety notice",
    safetyBody: "Information and referrals only. Not a doctor, lawyer, counsellor, police, or caseworker. Do not share names, home address, or details that can identify you in chat.",
    emergency: "In emergency call 999/112. SGBV hotline 116 (subject to availability).",
    welcome: "Hello, I am iHEAL Assistant. I provide survivor-centred information and referrals for SGBV support in Sierra Leone. I am not a doctor, lawyer, counsellor, police officer, or caseworker.\n\nIf you are in immediate danger, call 999/112 or seek safety now. For SGBV support, you can call 116 (published, subject to availability).\n\nWhere are you chatting from? Please select your district.",
    placeholder: "Ask about services or support...",
    quickExit: "Quick exit",
    hideChat: "Hide chat",
    showChat: "Show chat",
    verified: "Verified source",
    lastUpdated: "Last updated",
    verifiedFacts: "Verified facts",
    sources: "Citations",
    confidence: "Confidence: high",
    chooseDistrict: "Where are you chatting from? Please select your district so I can share the nearest verified support options.",
    districtSelected: "Thank you. I can share support options for",
    nearest: "Nearest verified Rainbo centre/pathway",
    noCenter: "No confirmed physical Rainbo Centre in this district in the verified knowledge base. Call 116 (subject to availability) to confirm the nearest pathway.",
    services: "Rainbo services (published free)",
    medical: "Medical treatment - free, confidential care for survivors.",
    psychosocial: "Psychosocial care - counselling and emotional support.",
    legal: "Legal & referral support - reports/certificates, court monitoring assistance, referrals.",
    economic: "Economic empowerment - recovery and livelihood referral pathways (availability varies).",
    notPro: "I can provide information and referrals, but I’m not a doctor, lawyer, or counsellor.",
    whatNeed: "What do you need help with?",
    call116: "Call 116",
    call999: "Call 999/112",
    callRainbo: "Call Rainbo",
    requestReferral: "Request referral support",
    consentTitle: "Consent before referral intake",
    consentBody: "Before taking any personal details, I need your clear consent. Sharing is your choice. You can stop at any time. Do not share your name, home address, or details that can identify you. If you consent, we will only collect minimal info to prepare a referral request on this device.",
    consentYes: "I consent to share minimal info",
    consentNo: "I do not consent",
    consentNoReply: "That is okay. You can still get information and referral contacts without sharing personal details.",
    intakeTitle: "Minimal referral request (on this device)",
    intakeHelp: "Only share what feels safe. Do not share names or home address.",
    intakeDistrict: "District",
    intakeNeed: "Support needed",
    intakeContact: "Safe contact number (optional)",
    intakeSubmit: "Save referral request",
    intakeSaved: "Your referral request was saved on this device. For immediate help, call 116 (subject to availability) or Rainbo +232 76 900 611 / +232 72 247 800. A Rainbo staff member can follow up only through an official channel.",
    changeDistrict: "Choose another district",
    lang: "Krio / Simple English",
  },
  krio: {
    title: "iHEAL Assistant",
    subtitle: "Infɔmeshɔn ɛn rɛfɛral ɛp",
    safetyTitle: "Sef warnin",
    safetyBody: "Na infɔmeshɔn ɛn rɛfɛral nɔmɔ. A nɔto dɔktɔ, lɔya, kanselɔ, polis, ɔ keswoka. Nɔ put yu nem, os adrɛs, ɔ ɔda tin we go sho udat na yu.",
    emergency: "If danger de naw, kɔl 999/112. SGBV layn 116 (i de, bɔt sɔntɛm i nɔ go ansa).",
    welcome: "Kushɛ, na mi na iHEAL Assistant. A de gi sef infɔmeshɔn ɛn rɛfɛral fɔ SGBV sɔpɔt na Salone. A nɔto dɔktɔ, lɔya, kanselɔ, polisan, ɔ keswoka.\n\nIf yu de pan denja naw, kɔl 999/112 ɔ go na sef ples naw. Fɔ SGBV sɔpɔt yu kin kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).\n\nUsay yu de chat frɔm? Duya pik yu distrikt.",
    placeholder: "Aks bɔt savis ɔ sɔpɔt...",
    quickExit: "Kwik kɔmɔt",
    hideChat: "Ayd chat",
    showChat: "Sho chat",
    verified: "Veirifay sɔs",
    lastUpdated: "Las apdet",
    verifiedFacts: "Wetin wi shɔ bɔt",
    sources: "Sɔs ID",
    confidence: "Faindi fɔn: high",
    chooseDistrict: "Usay yu de chat frɔm? Duya pik yu distrikt so a go sho yu di nia Rainbo sɛnta ɔ di rayt ples fɔ go.",
    districtSelected: "Tɛnki. Dis na di sɔpɔt opshɔn fɔ",
    nearest: "Nia Rainbo sɛnta/we fɔ go (we wi shɔ bɔt)",
    noCenter: "Wi nɔ si kɔnfɛm Rainbo sɛnta na dis distrikt na di veirifay infɔmeshɔn. Kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa) fɔ mek dɛn tɛl yu di nia ples.",
    services: "Rainbo savis dɛn (dɛn se na fri)",
    medical: "Mɛdikal tritmɛnt - fri ɛn kɔnfidɛnshal kia fɔ sɔvayva dɛn.",
    psychosocial: "Saykososhial kia - kanselin ɛn ɛmoshɔnal sɔpɔt.",
    legal: "Ligal ɛn rɛfɛral sɔpɔt - ripɔt/papɔ, kɔt sɔpɔt, rɛfɛral.",
    economic: "Ɛkonomik ɛmpawamɛnt - wɛlbɔdi ɛn wok/livlihud rɛfɛral (i kin difrɛn).",
    notPro: "A kin gi infɔmeshɔn ɛn rɛfɛral, bɔt a nɔto dɔktɔ, lɔya, ɔ kanselɔ.",
    whatNeed: "Us sɔpɔt yu want?",
    call116: "Kɔl 116",
    call999: "Kɔl 999/112",
    callRainbo: "Kɔl Rainbo",
    requestReferral: "Aks fɔ rɛfɛral sɔpɔt",
    consentTitle: "Gri bifo wi tek yu infɔmeshɔn",
    consentBody: "Bifo wi tek ɛni pɔsin infɔmeshɔn, wi nid yu klia gri. Na yu go disayd. Yu kin stɔp ɛnitɛm. Nɔ put yu nem, os adrɛs, ɔ ɔda tin we go sho udat na yu. If yu gri, wi go tek smɔl infɔmeshɔn nɔmɔ fɔ pripia rɛfɛral na dis fon/kɔmpyuta.",
    consentYes: "A gri fɔ sheb smɔl infɔmeshɔn",
    consentNo: "A nɔ gri",
    consentNoReply: "Na ok. Yu kin stil gɛt infɔmeshɔn ɛn kɔntakt nɔmba dɛn we nɔ nid fɔ sheb pɔsin infɔmeshɔn.",
    intakeTitle: "Smɔl rɛfɛral rikwɛst (na dis divays)",
    intakeHelp: "Sheb nɔmɔ wetin sef. Nɔ put nem ɔ os adrɛs.",
    intakeDistrict: "Distrikt",
    intakeNeed: "Wetin yu nid",
    intakeContact: "Sef kɔntakt nɔmba (if yu want)",
    intakeSubmit: "Sev rɛfɛral rikwɛst",
    intakeSaved: "Wi don sev yu rɛfɛral rikwɛst na dis divays. Fɔ kwik ɛp, kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa) ɔ Rainbo +232 76 900 611 / +232 72 247 800. Rainbo staf go fala-ɔp nɔmɔ tru ɔfishal chanɛl.",
    changeDistrict: "Pik ɔda distrikt",
    lang: "English / Krio",
  },
};

export const QUICK_EN = ["Medical treatment", "Psychosocial care", "Legal & referral support", "Economic empowerment", "Emergency help", "Request referral support", "Choose another district"];
export const QUICK_KR = ["Mɛdikal tritmɛnt", "Saykososhial kia", "Ligal ɛn rɛfɛral sɔpɔt", "Ɛkonomik ɛmpawamɛnt", "Emergency ɛp", "Aks fɔ rɛfɛral sɔpɔt", "Pik ɔda distrikt"];

export const NEEDS = ["Medical treatment", "Psychosocial care", "Legal & referral support", "Economic empowerment", "GBV response / not sure"];

export function getCentersForDistrict(district: string) {
  const all = (RAINBO_AI_RAG_INDEX.centres || []) as Array<{ name: string; district: string; location: string }>;
  return all.filter((c) => c.district.toLowerCase() === district.toLowerCase());
}
