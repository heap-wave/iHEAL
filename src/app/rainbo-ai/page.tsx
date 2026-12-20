"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, ShieldAlert, Sparkles, X, EyeOff, LogOut } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { RAINBO_AI_SAFETY, RAINBO_AI_SYSTEM_PROMPT, RAINBO_KB_META, RAINBO_AI_RAG_INDEX, detectIntentFlags, searchRainboKnowledge } from "@/lib/rainbo-ai/knowledge";
import type { RainboSearchResult } from "@/lib/rainbo-ai/knowledge";

type Lang = "en" | "krio";
type Msg = {
  id: string;
  role: "bot" | "user";
  text: string;
  options?: string[];
  sources?: string[];
  verifiedFacts?: string[];
  unknowns?: string[];
  escalation?: "danger" | "child" | "self_harm" | null;
  showConsent?: boolean;
};


const DISTRICTS = ["Bo","Bombali","Bonthe","Falaba","Kailahun","Kambia","Karene","Kenema","Koinadugu","Kono","Moyamba","Port Loko","Pujehun","Tonkolili","Western Area Rural","Western Area Urban"];

const COPY: Record<Lang, Record<string, string>> = {
  en: {
    title: "Rainbo AI",
    subtitle: "Grounded info & referral assistant",
    safetyTitle: "Safety notice",
    safetyBody: "Information and referrals only. Not a doctor, lawyer, counsellor, police, or caseworker. Do not share names, home address, or details that can identify you in chat.",
    emergency: "In emergency call 999/112. SGBV hotline 116 (subject to availability).",
    welcome: "Hello, I am Rainbo AI. I provide survivor-centred information and referrals for SGBV support in Sierra Leone. I am not a doctor, lawyer, counsellor, police officer, or caseworker.\n\nIf you are in immediate danger, call 999/112 or seek safety now. For SGBV support, you can call 116 (published, subject to availability).\n\nWhere are you chatting from? Please select your district.",
    placeholder: "Ask about services or support...",
    quickExit: "Quick exit",
    hideChat: "Hide chat",
    showChat: "Show chat",
    verified: "Verified source",
    lastUpdated: "Last updated",
    verifiedFacts: "Verified facts",
    sources: "Citations",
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
    title: "Rainbo AI",
    subtitle: "Infɔmeshɔn ɛn rɛfɛral ɛp",
    safetyTitle: "Sef warnin",
    safetyBody: "Na infɔmeshɔn ɛn rɛfɛral nɔmɔ. A nɔto dɔktɔ, lɔya, kanselɔ, polis, ɔ keswoka. Nɔ put yu nem, os adrɛs, ɔ ɔda tin we go sho udat na yu.",
    emergency: "If danger de naw, kɔl 999/112. SGBV layn 116 (i de, bɔt sɔntɛm i nɔ go ansa).",
    welcome: "Kushɛ, na mi na Rainbo AI. A de gi sef infɔmeshɔn ɛn rɛfɛral fɔ SGBV sɔpɔt na Salone. A nɔto dɔktɔ, lɔya, kanselɔ, polisman, ɔ keswoka.\n\nIf yu de pan denja naw, kɔl 999/112 ɔ go na sef ples naw. Fɔ SGBV sɔpɔt yu kin kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).\n\nUsay yu de chat frɔm? Duya pik yu distrikt.",
    placeholder: "Aks bɔt savis ɔ sɔpɔt...",
    quickExit: "Kwik kɔmɔt",
    hideChat: "Ayd chat",
    showChat: "Sho chat",
    verified: "Veirifay sɔs",
    lastUpdated: "Las apdet",
    verifiedFacts: "Wetin wi shɔ bɔt",
    sources: "Sɔs ID",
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

const QUICK_EN = ["Medical treatment", "Psychosocial care", "Legal & referral support", "Economic empowerment", "Emergency help", "Request referral support", "Choose another district"];
const QUICK_KR = ["Mɛdikal tritmɛnt", "Saykososhial kia", "Ligal ɛn rɛfɛral sɔpɔt", "Ɛkonomik ɛmpawamɛnt", "Emergency ɛp", "Aks fɔ rɛfɛral sɔpɔt", "Pik ɔda distrikt"];

const NEEDS = ["Medical treatment", "Psychosocial care", "Legal & referral support", "Economic empowerment", "GBV response / not sure"];

function getCentersForDistrict(district: string) {
  const all = (RAINBO_AI_RAG_INDEX.centres || []) as Array<{ name: string; district: string; location: string }>;
  return all.filter((c) => c.district.toLowerCase() === district.toLowerCase());
}

function makeId(prefix: string) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

function quickExit() {
  // Replace current page so back button is less likely to return to chat.
  window.location.replace("https://www.google.com/search?q=weather+today");
}

function sanitizeForSpeech(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\+?\d[\d\s-]{6,}\d/g, " a phone number shown on screen ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 700);
}

export default function RainboAIPage() {
  const [lang, setLang] = useState<Lang>("en");
  const t = COPY[lang];
  const [district, setDistrict] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [hidden, setHidden] = useState(false);
  const [showIntake, setShowIntake] = useState(false);
  const [consentGranted, setConsentGranted] = useState(false);
  const [intake, setIntake] = useState({ district: "", need: NEEDS[0], contact: "" });
  const [messages, setMessages] = useState<Msg[]>([]);

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, showIntake, hidden]);

  useEffect(() => {
    setMessages([{ id: "w1", role: "bot", text: COPY[lang].welcome, options: DISTRICTS, sources: ["system-prompt", `kb:${RAINBO_KB_META.version}`] }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  function switchLang(next: Lang) {
    setLang(next);
    setMessages((m) => [...m, { id: makeId("b"), role: "bot", text: next === "krio" ? "A go yuz simpul Krio naw. Yu kin chenj bak to English ɛnitɛm." : "I’ll use simple English now. You can switch back to Krio any time.", options: district ? (next === "krio" ? QUICK_KR : QUICK_EN) : DISTRICTS }]);
  }

  function pushBot(msg: Omit<Msg, "id" | "role">) {
    setMessages((m) => [...m, { id: makeId("b"), role: "bot", ...msg }]);
  }

  function districtReply(picked: string): Omit<Msg, "id" | "role"> {
    const centers = getCentersForDistrict(picked);
    const cards = centers.map((c) => `• ${c.name}\n  ${c.location}`).join("\n");
    const centerText = centers.length > 0 ? cards : `• ${t.noCenter}`;
    return {
      text: `${t.districtSelected} ${picked}.\n\n${t.nearest}:\n${centerText}\n\n${t.services}:\n• ${t.medical}\n• ${t.psychosocial}\n• ${t.legal}\n• ${t.economic}\n\n${t.notPro} ${t.whatNeed}`,
      options: lang === "krio" ? QUICK_KR : QUICK_EN,
      sources: ["centres", "doc-org", "doc-directory"],
      verifiedFacts: [
        lang === "krio" ? `Distrikt we yu pik: ${picked}.` : `Selected district: ${picked}.`,
        centers.length > 0 ? (lang === "krio" ? "Di sɛnta dɛn ya de na veirifay KB." : "Centre(s) listed are from verified KB.") : (lang === "krio" ? "Wi nɔ kɔnfɛm sɛnta na dis distrikt." : "No confirmed physical centre in this district from verified KB."),
      ],
      unknowns: [],
    };
  }

  function buildAnswer(text: string): Omit<Msg, "id" | "role"> {
    const q = text.trim();
    const lower = q.toLowerCase();
    const flags = detectIntentFlags(q);

    const pickedDistrict = DISTRICTS.find((d) => lower === d.toLowerCase() || lower.includes(d.toLowerCase()));
    if (pickedDistrict) {
      setDistrict(pickedDistrict);
      setIntake((s) => ({ ...s, district: pickedDistrict }));
      return districtReply(pickedDistrict);
    }

    if (lower.includes("another district") || lower.includes("change district") || lower.includes("pik ɔda distrikt")) {
      setDistrict(null);
      return { text: t.chooseDistrict, options: DISTRICTS, sources: ["system-prompt"] };
    }

    if (lower.includes("request referral support") || lower.includes("aks fɔ rɛfɛral sɔpɔt") || lower.includes("connect me")) {
      return {
        text: `${t.consentTitle}\n\n${t.consentBody}`,
        showConsent: true,
        options: [t.consentYes, t.consentNo],
        sources: ["safety-config"],
      };
    }

    if (q === t.consentYes) {
      setConsentGranted(true);
      setShowIntake(true);
      return { text: lang === "krio" ? "Tɛnki. Yu don gri. Duya fil di smɔl fɔm dɔŋ ya. Nɔ put nem ɔ os adrɛs." : "Thank you. Consent recorded for this request. Please use the minimal form below. Do not share names or home address.", sources: ["safety-config"] };
    }
    if (q === t.consentNo) {
      setConsentGranted(false);
      setShowIntake(false);
      return { text: t.consentNoReply, options: lang === "krio" ? QUICK_KR : QUICK_EN, sources: ["safety-config"] };
    }

    // Boundary refusals
    if (flags.asksDiagnosis || flags.asksPrescription) {
      return {
        text: (RAINBO_AI_SAFETY.refusal_templates?.medical_diagnosis as string) || "I can’t diagnose or prescribe. Please contact a qualified health worker or nearest Rainbo Centre.",
        options: district ? (lang === "krio" ? QUICK_KR : QUICK_EN) : DISTRICTS,
        sources: ["safety-config"],
        verifiedFacts: [lang === "krio" ? "A nɔto dɔktɔ ɔ nɔs." : "Rainbo AI is not a doctor or nurse."],
        unknowns: [lang === "krio" ? "A nɔ go ges bɔt tritmɛnt." : "No medical diagnosis or prescription can be provided here."],
      };
    }
    if (flags.asksLegalGuarantee) {
      return {
        text: (RAINBO_AI_SAFETY.refusal_templates?.legal_advice as string) || "I can’t give definitive legal advice or guarantee outcomes. I can share general legal referral information.",
        options: district ? (lang === "krio" ? QUICK_KR : QUICK_EN) : DISTRICTS,
        sources: ["safety-config"],
        verifiedFacts: [lang === "krio" ? "A nɔto lɔya." : "Rainbo AI is not a lawyer."],
        unknowns: [lang === "krio" ? "Nɔbɔdi nɔ go prɔmis kɔt rizɔlt." : "Legal outcomes cannot be guaranteed."],
      };
    }

    // Escalation composition
    let escalation: Msg["escalation"] = null;
    let prefix = "";
    if (flags.immediateDanger) {
      escalation = "danger";
      prefix += lang === "krio"
        ? "If yu de pan denja naw, duya tray go na sef ples if yu ebul, ɛn kɔl 999/112 ɔ pɔsin we yu trɔst naw. Fɔ SGBV sɔpɔt kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).\n\n"
        : "If you are in immediate danger, try to move to a safer place if possible and contact emergency services or a trusted person now. Call 999 or 112. For SGBV support call 116 (published, subject to availability).\n\n";
    }
    if (flags.selfHarm) {
      escalation = "self_harm";
      prefix += lang === "krio"
        ? "A de yɛri se yu de fil bad. Yu layf impɔtant. If yu tink se yu go ambɔg yusɛf, duya kɔl 999/112 naw ɔ tɔk to pɔsin we yu trɔst. Yu kin kɔl 116 fɔ SGBV sɔpɔt (i de, bɔt sɔntɛm i nɔ go ansa). A nɔto emergency savis.\n\n"
        : "I’m really sorry you’re feeling this much pain. Your safety matters. If you might hurt yourself, please call 999/112 now or reach a trusted person nearby. You can also call 116 for SGBV support (published, subject to availability). I’m not an emergency service.\n\n";
    }
    if (flags.childSurvivor) {
      escalation = "child";
      prefix += lang === "krio"
        ? "If na pikin (ɔnda 18) dis apin to, di pikin sef impɔtant pas ɔltin. Nɔ aks di pikin bɔku kwɛstyɔn we go ambɔg am. Nɔ tɛl pɔsin we go put di pikin pan denja. If sef, tɔk to trɔstɛd big pɔsin ɔ kɔl 116 / Rainbo / polis FSU fɔ ɛp.\n\n"
        : "If this involves a child (under 18), the child’s safety comes first. Do not ask investigative questions or involve anyone who may be unsafe. If safe, contact a trusted adult and reach 116 / Rainbo / police Family Support Unit for child protection support.\n\n";
    }

    const result: RainboSearchResult = searchRainboKnowledge(q, district, 2);
    const hasGoodMatch = result.answer && result.confidence !== "low";

    let answer = prefix;
    if (hasGoodMatch) {
      answer += result.answer;
    } else {
      const fallback = lang === "krio"
        ? `A nɔ fɛn di rayt veirifay ansa fɔ dis kwɛstyɔn na di Rainbo KB. ${district ? `Yu don pik ${district}. ` : ""}A kin ɛp wit mɛdikal, saykososhial, ligal/rɛfɛral, ɛn ekonomik ɛmpawamɛnt infɔmeshɔn. A nɔto mɛdikal, ligal, ɔ mɛntal ɛlth pɔshɔnal. Duya aks mɔ klia kwɛstyɔn ɔ kɔl 116 (i de, bɔt sɔntɛm i nɔ go ansa).`
        : `I could not find a verified answer for that specific question in the Rainbo knowledge base. ${district ? `You selected ${district}. ` : ""}I can help with medical treatment, psychosocial care, legal/referral support, and economic empowerment information. I’m not a medical, legal, or mental health professional. Please ask a more specific question or call 116 (subject to availability).`;
      answer += fallback;
      result.unknowns = [...new Set([...result.unknowns, "No verified KB match was strong enough for this exact question."])];
    }

    if (flags.wantsReferral && !showIntake) {
      answer += lang === "krio"
        ? "\n\nIf yu want, a kin ɛp yu pripia rɛfɛral rikwɛst. A go aks fɔ yu gri bifo wi tek ɛni infɔmeshɔn."
        : "\n\nIf you want, I can help you prepare a referral request. I’ll ask for your consent before collecting any information.";
    }

    const unknowns = [...new Set([...(result.unknowns || [])])];
    const verifiedFacts = [...new Set([...(result.verifiedFacts || []), "Information shown is from the verified Rainbo knowledge base when cited."])];

    const options = district ? (lang === "krio" ? QUICK_KR : QUICK_EN) : DISTRICTS;
    if (flags.wantsReferral && !options.includes(lang === "krio" ? "Aks fɔ rɛfɛral sɔpɔt" : "Request referral support")) {
      options.unshift(lang === "krio" ? "Aks fɔ rɛfɛral sɔpɔt" : "Request referral support");
    }

    return {
      text: answer,
      options,
      sources: hasGoodMatch ? result.citations.map((c) => c.id) : ["system-prompt"],
      verifiedFacts,
      unknowns,
      escalation,
    };
  }

  async function send(text: string) {
    const value = text.trim();
    if (!value) return;
    const user: Msg = { id: makeId("u"), role: "user", text: value };
    setMessages((m) => [...m, user]);
    setInput("");

    // Keep local district selection in sync for UI state
    const pickedDistrict = DISTRICTS.find((d) => value.toLowerCase() === d.toLowerCase() || value.toLowerCase().includes(d.toLowerCase()));
    if (pickedDistrict) {
      setDistrict(pickedDistrict);
      setIntake((s) => ({ ...s, district: pickedDistrict }));
    }

    let reply: Omit<Msg, "id" | "role">;
    try {
      const res = await fetch("/api/rainbo-ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value, district, lang }),
      });
      if (!res.ok) throw new Error(`chat api ${res.status}`);
      const data = await res.json();
      reply = {
        text: String(data?.text || ""),
        options: Array.isArray(data?.options) ? data.options : undefined,
        sources: Array.isArray(data?.sources) ? data.sources : undefined,
        verifiedFacts: Array.isArray(data?.verifiedFacts) ? data.verifiedFacts : undefined,
        unknowns: Array.isArray(data?.unknowns) ? data.unknowns : undefined,
        escalation: data?.escalation ?? null,
        showConsent: !!data?.showConsent,
      };
    } catch {
      // Fallback to local logic if API unavailable
      reply = buildAnswer(value);
    }

    setMessages((m) => [...m, { id: makeId("b"), role: "bot", ...reply }]);
  }

  function saveIntake() {
    if (!consentGranted) {
      pushBot({ text: t.consentBody, options: [t.consentYes, t.consentNo], sources: ["safety-config"] });
      return;
    }
    const record = {
      id: makeId("rr"),
      createdAt: new Date().toISOString(),
      district: intake.district || district || "Not selected",
      need: intake.need,
      contact: intake.contact ? "[provided]" : "",
      contactValue: intake.contact || "",
      consent: true,
      source: "rainbo-ai",
      note: "User requested referral support via Rainbo AI. Minimal info only.",
    };
    try {
      const raw = localStorage.getItem("iheal_rainbo_ai_referral_requests");
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(record);
      localStorage.setItem("iheal_rainbo_ai_referral_requests", JSON.stringify(arr.slice(0, 100)));
    } catch {}
    setShowIntake(false);
    pushBot({ text: t.intakeSaved, options: lang === "krio" ? QUICK_KR : QUICK_EN, sources: ["safety-config"], verifiedFacts: [lang === "krio" ? "Yu gri bifo wi sev di infɔmeshɔn." : "Consent was given before saving this request."] });
  }

  const selectedCenters = district ? getCentersForDistrict(district) : [];

  return (
    <PhoneShell statusTone="light">
      <div className="flex h-full flex-col bg-[#f8f7fd] relative">
        {hidden && (
          <div className="absolute inset-0 z-30 bg-white flex flex-col items-center justify-center p-6 text-center">
            <div className="h-14 w-14 rounded-full bg-[#f4f0fc] flex items-center justify-center text-[#5426a4] mb-4"><EyeOff size={24} /></div>
            <p className="text-[16px] font-bold text-ink-900">{t.hideChat}</p>
            <p className="mt-2 text-[12px] text-ink-500">Chat is hidden on this screen.</p>
            <button type="button" onClick={() => setHidden(false)} className="mt-5 rounded-xl bg-[#5426a4] px-4 py-3 text-[12px] font-semibold text-white">{t.showChat}</button>
          </div>
        )}

        <div className="px-4 pt-3 pb-3 bg-white border-b border-[#ece8f6]">
          <div className="flex items-center gap-2">
            <Link href="/home" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4f0fc] text-[#5426a4]"><ArrowLeft size={16} /></Link>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold text-ink-900 flex items-center gap-1.5"><Sparkles size={14} className="text-[#7c52e6]" /> {t.title}</p>
              <p className="text-[10px] text-ink-500 truncate">{t.subtitle}</p>
            </div>
            <button type="button" onClick={() => switchLang(lang === "en" ? "krio" : "en")} className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[9px] font-semibold text-[#5426a4]">{lang === "en" ? "Krio" : "EN"}</button>
          </div>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => setHidden(true)} className="flex-1 rounded-lg bg-[#f4f0fc] px-2 py-2 text-[10px] font-semibold text-[#5426a4] flex items-center justify-center gap-1"><EyeOff size={13} /> {t.hideChat}</button>
            <button type="button" onClick={quickExit} className="flex-1 rounded-lg bg-[#fde7ef] px-2 py-2 text-[10px] font-semibold text-[#b52a58] flex items-center justify-center gap-1"><LogOut size={13} /> {t.quickExit}</button>
          </div>

        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <div className="rounded-xl bg-[#fff7fa] border border-[#f6dce5] p-3 text-[10px] text-ink-600">
            <p className="font-semibold text-[#8f2452] flex items-center gap-1"><ShieldAlert size={12} /> {t.safetyTitle}</p>
            <p className="mt-1">{t.safetyBody}</p>
            <p className="mt-1">{t.emergency}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <a href="tel:116" className="rounded-full bg-[#b52a58] px-2.5 py-1.5 text-[10px] font-semibold text-white">{t.call116}</a>
              <a href="tel:999" className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[10px] font-semibold text-[#5426a4]">{t.call999}</a>
              <a href="tel:+23276900611" className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[10px] font-semibold text-[#5426a4]">{t.callRainbo}</a>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#ece8f6] p-3 text-[10px] text-ink-600">
            <p><span className="font-semibold text-ink-800">{t.verified}:</span> {RAINBO_KB_META.sourceLabel} (v{RAINBO_KB_META.version})</p>
            <p className="mt-1"><span className="font-semibold text-ink-800">{t.lastUpdated}:</span> {RAINBO_KB_META.lastUpdated}</p>
          </div>

          {district && (
            <div className="rounded-xl bg-white border border-[#ece8f6] p-3">
              <p className="text-[11px] font-semibold text-ink-900">{t.nearest} — {district}</p>
              {selectedCenters.length === 0 ? (
                <p className="mt-2 text-[10px] text-ink-600">{t.noCenter}</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {selectedCenters.map((c) => (
                    <div key={c.name} className="rounded-lg bg-[#faf8ff] border border-[#eee8fa] p-2.5">
                      <p className="text-[11px] font-semibold text-ink-900">{c.name}</p>
                      <p className="text-[10px] text-ink-500 mt-0.5">{c.location}</p>
                      <p className="text-[10px] text-ink-500 mt-1">{t.services}: Medical, Psychosocial, Legal/referral, Economic empowerment (availability varies; call first)</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <a href="tel:116" className="rounded-full bg-[#f4f0fc] px-2.5 py-1 text-[9px] font-semibold text-[#5426a4]">116</a>
                        <a href="tel:+23276900611" className="rounded-full bg-[#f4f0fc] px-2.5 py-1 text-[9px] font-semibold text-[#5426a4]">+232 76 900 611</a>
                        <a href="tel:+23272247800" className="rounded-full bg-[#f4f0fc] px-2.5 py-1 text-[9px] font-semibold text-[#5426a4]">+232 72 247 800</a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] rounded-2xl px-3.5 py-3 text-[11.5px] leading-relaxed whitespace-pre-line shadow-sm ${m.role === "user" ? "bg-[#5426a4] text-white rounded-br-md" : "bg-white text-ink-800 border border-[#ece8f6] rounded-bl-md"}`}>
                {m.escalation && (
                  <div className="mb-2 rounded-lg bg-[#fff1f4] border border-[#f5ccd7] p-2 text-[10px] text-[#8f2452]">
                    <p className="font-semibold">Immediate support options</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <a href="tel:999" className="rounded-full bg-[#b52a58] px-2 py-1 text-[9px] font-semibold text-white">999/112</a>
                      <a href="tel:116" className="rounded-full bg-[#5426a4] px-2 py-1 text-[9px] font-semibold text-white">116</a>
                      <a href="tel:+23276900611" className="rounded-full bg-[#f4f0fc] px-2 py-1 text-[9px] font-semibold text-[#5426a4]">Rainbo</a>
                    </div>
                  </div>
                )}
                {m.text}

                {m.options && m.options.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.options.map((o) => (
                      <button key={o} type="button" onClick={() => send(o)} className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[10px] font-semibold text-[#5426a4] hover:bg-[#e9e0fb]">{o}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {showIntake && (
            <div className="rounded-2xl bg-white border border-[#ece8f6] p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-semibold text-ink-900">{t.intakeTitle}</p>
                <button type="button" onClick={() => setShowIntake(false)} className="text-ink-400"><X size={14} /></button>
              </div>
              <p className="mt-1 text-[10px] text-ink-500">{t.intakeHelp}</p>
              <label className="mt-3 block text-[10px] font-medium text-ink-700">{t.intakeDistrict}
                <select value={intake.district || district || ""} onChange={(e) => setIntake({ ...intake, district: e.target.value })} className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]">
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label className="mt-2 block text-[10px] font-medium text-ink-700">{t.intakeNeed}
                <select value={intake.need} onChange={(e) => setIntake({ ...intake, need: e.target.value })} className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]">
                  {NEEDS.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="mt-2 block text-[10px] font-medium text-ink-700">{t.intakeContact}
                <input value={intake.contact} onChange={(e) => setIntake({ ...intake, contact: e.target.value })} placeholder="Optional" className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]" />
              </label>
              <button type="button" onClick={saveIntake} className="mt-3 w-full rounded-xl bg-[#5426a4] px-3 py-2.5 text-[11px] font-semibold text-white">{t.intakeSubmit}</button>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="p-3 bg-white border-t border-[#ece8f6]">
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(input); }} placeholder={t.placeholder} className="flex-1 rounded-xl border border-[#ddd6ee] bg-white px-3 py-2.5 text-[12px] outline-none focus:border-[#7c52e6]" />
            <button type="button" onClick={() => send(input)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5426a4] text-white"><Send size={16} /></button>
          </div>
          <p className="mt-2 text-[9px] text-ink-500 text-center">For emergencies, call <a href="tel:116" className="font-semibold text-[#5426a4]">116</a> or <a href="tel:999" className="font-semibold text-[#5426a4]">999</a>. Do not share names/addresses.</p>
        </div>
      </div>
    </PhoneShell>
  );
}
