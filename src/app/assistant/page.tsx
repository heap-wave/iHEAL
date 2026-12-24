"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, ShieldAlert, Sparkles, X, EyeOff, LogOut } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { APP_ASSISTANT_PACK, generateAppAssistantReply } from "@/lib/assistant-packs/app";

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

const ASSISTANT_COPY = APP_ASSISTANT_PACK.copy;
const AREAS = [...APP_ASSISTANT_PACK.districts];
const QUICK = {
  en: [...APP_ASSISTANT_PACK.quickReplies.en],
  krio: [...APP_ASSISTANT_PACK.quickReplies.krio],
};
const NEEDS = [...APP_ASSISTANT_PACK.needs];
const ASSISTANT_META = APP_ASSISTANT_PACK.meta ?? {};

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function quickExit() {
  window.location.replace("https://www.google.com/search?q=weather+today");
}

function findArea(text: string) {
  const normalized = text.trim().toLowerCase();
  return AREAS.find((area) => area.toLowerCase() === normalized) ?? null;
}

function isAnotherArea(text: string) {
  const lower = text.toLowerCase();
  return (
    lower.includes("another area") ||
    lower.includes("change area") ||
    lower.includes("choose another area") ||
    lower.includes("pik ɔda eria")
  );
}

export default function AssistantPage() {
  const [lang, setLang] = useState<Lang>("en");
  const t = ASSISTANT_COPY[lang];
  const [area, setArea] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [hidden, setHidden] = useState(false);
  const [showIntake, setShowIntake] = useState(false);
  const [consentGranted, setConsentGranted] = useState(false);
  const [intake, setIntake] = useState({ district: "", need: NEEDS[0], contact: "" });
  const [messages, setMessages] = useState<Msg[]>([]);

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showIntake, hidden]);

  useEffect(() => {
    setMessages([
      {
        id: "w1",
        role: "bot",
        text: ASSISTANT_COPY[lang].welcome,
        options: QUICK[lang],
        sources: ["system-prompt", `kb:${ASSISTANT_META.version ?? "iheal"}`],
      },
    ]);
  }, []);

  function switchLang(next: Lang) {
    setLang(next);
    setMessages((m) => [
      ...m,
      {
        id: makeId("b"),
        role: "bot",
        text:
          next === "krio"
            ? "A go yuz simpul Krio naw. Yu kin chenj bak to English ɛnitɛm."
            : "I’ll use simple English now. You can switch back to Krio any time.",
        options: QUICK[next],
      },
    ]);
  }

  function pushBot(msg: Omit<Msg, "id" | "role">) {
    setMessages((m) => [...m, { id: makeId("b"), role: "bot", ...msg }]);
  }

  function buildAnswer(text: string): Omit<Msg, "id" | "role"> {
    const q = text.trim();
    const reply = generateAppAssistantReply({ message: q, district: area, lang });

    const pickedArea = findArea(q);
    if (pickedArea) {
      setArea(pickedArea);
      setIntake((s) => ({ ...s, district: pickedArea }));
    }
    if (isAnotherArea(q)) {
      setArea(null);
    }
    if (q === t.consentYes) {
      setConsentGranted(true);
      setShowIntake(true);
    }
    if (q === t.consentNo) {
      setConsentGranted(false);
      setShowIntake(false);
    }

    return {
      text: reply.text,
      options: reply.options,
      sources: reply.sources,
      verifiedFacts: reply.verifiedFacts,
      unknowns: reply.unknowns,
      escalation: reply.escalation,
      showConsent: reply.showConsent,
    };
  }

  async function send(text: string) {
    const value = text.trim();
    if (!value) return;
    setMessages((m) => [...m, { id: makeId("u"), role: "user", text: value }]);
    setInput("");

    const pickedArea = findArea(value);
    if (pickedArea) {
      setArea(pickedArea);
      setIntake((s) => ({ ...s, district: pickedArea }));
    }
    if (isAnotherArea(value)) {
      setArea(null);
    }

    let reply: Omit<Msg, "id" | "role">;
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value, district: pickedArea ?? area, lang }),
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
      district: intake.district || area || "Not selected",
      need: intake.need,
      contact: intake.contact ? "[provided]" : "",
      contactValue: intake.contact || "",
      consent: true,
      source: "iheal-assistant",
      note: "User requested referral support via iHEAL Assistant. Minimal info only.",
    };
    try {
      const raw = localStorage.getItem("iheal_assistant_referral_requests");
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(record);
      localStorage.setItem("iheal_assistant_referral_requests", JSON.stringify(arr.slice(0, 100)));
    } catch {}
    setShowIntake(false);
    pushBot({
      text: t.intakeSaved,
      options: QUICK[lang],
      sources: ["safety-config"],
      verifiedFacts: [lang === "krio" ? "Yu gri bifo wi sev di infɔmeshɔn." : "Consent was given before saving this request."],
    });
  }

  return (
    <PhoneShell statusTone="light">
      <div className="flex h-full flex-col bg-[#f8f7fd] relative">
        {hidden && (
          <div className="absolute inset-0 z-30 bg-white flex flex-col items-center justify-center p-6 text-center">
            <div className="h-14 w-14 rounded-full bg-[#f4f0fc] flex items-center justify-center text-[#5426a4] mb-4">
              <EyeOff size={24} />
            </div>
            <p className="text-[16px] font-bold text-ink-900">{t.hideChat}</p>
            <p className="mt-2 text-[12px] text-ink-500">Chat is hidden on this screen.</p>
            <button
              type="button"
              onClick={() => setHidden(false)}
              className="mt-5 rounded-xl bg-[#5426a4] px-4 py-3 text-[12px] font-semibold text-white"
            >
              {t.showChat}
            </button>
          </div>
        )}

        <div className="px-4 pt-3 pb-3 bg-white border-b border-[#ece8f6]">
          <div className="flex items-center gap-2">
            <Link href="/home" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f4f0fc] text-[#5426a4]">
              <ArrowLeft size={16} />
            </Link>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold text-ink-900 flex items-center gap-1.5">
                <Sparkles size={14} className="text-[#7c52e6]" /> {t.title}
              </p>
              <p className="text-[10px] text-ink-500 truncate">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => switchLang(lang === "en" ? "krio" : "en")}
              className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[9px] font-semibold text-[#5426a4]"
            >
              {lang === "en" ? "Krio" : "EN"}
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setHidden(true)}
              className="flex-1 rounded-lg bg-[#f4f0fc] px-2 py-2 text-[10px] font-semibold text-[#5426a4] flex items-center justify-center gap-1"
            >
              <EyeOff size={13} /> {t.hideChat}
            </button>
            <button
              type="button"
              onClick={quickExit}
              className="flex-1 rounded-lg bg-[#fde7ef] px-2 py-2 text-[10px] font-semibold text-[#b52a58] flex items-center justify-center gap-1"
            >
              <LogOut size={13} /> {t.quickExit}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <div className="rounded-xl bg-[#fff7fa] border border-[#f6dce5] p-3 text-[10px] text-ink-600">
            <p className="font-semibold text-[#8f2452] flex items-center gap-1">
              <ShieldAlert size={12} /> {t.safetyTitle}
            </p>
            <p className="mt-1">{t.safetyBody}</p>
            <p className="mt-1">{t.emergency}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <a href="tel:116" className="rounded-full bg-[#b52a58] px-2.5 py-1.5 text-[10px] font-semibold text-white">
                {t.call116}
              </a>
              <a href="tel:999" className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[10px] font-semibold text-[#5426a4]">
                {t.call999}
              </a>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#ece8f6] p-3 text-[10px] text-ink-600">
            <p>
              <span className="font-semibold text-ink-800">{t.verified}:</span> {ASSISTANT_META.sourceLabel || "iHEAL published content"}
              {ASSISTANT_META.version ? ` (v${ASSISTANT_META.version})` : ""}
            </p>
          </div>

          {area && (
            <div className="rounded-xl bg-white border border-[#ece8f6] p-3">
              <p className="text-[11px] font-semibold text-ink-900">{t.nearest} — {area}</p>
              <p className="mt-1 text-[10px] text-ink-600">{t.noCenter}</p>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-3 text-[11.5px] leading-relaxed whitespace-pre-line shadow-sm ${
                  m.role === "user"
                    ? "bg-[#5426a4] text-white rounded-br-md"
                    : "bg-white text-ink-800 border border-[#ece8f6] rounded-bl-md"
                }`}
              >
                {m.escalation && (
                  <div className="mb-2 rounded-lg bg-[#fff1f4] border border-[#f5ccd7] p-2 text-[10px] text-[#8f2452]">
                    <p className="font-semibold">Immediate support options</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <a href="tel:999" className="rounded-full bg-[#b52a58] px-2 py-1 text-[9px] font-semibold text-white">
                        999/112
                      </a>
                      <a href="tel:116" className="rounded-full bg-[#5426a4] px-2 py-1 text-[9px] font-semibold text-white">
                        116
                      </a>
                    </div>
                  </div>
                )}
                {m.text}
                {m.options && m.options.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.options.map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => send(o)}
                        className="rounded-full bg-[#f4f0fc] px-2.5 py-1.5 text-[10px] font-semibold text-[#5426a4] hover:bg-[#e9e0fb]"
                      >
                        {o}
                      </button>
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
                <button type="button" onClick={() => setShowIntake(false)} className="text-ink-400">
                  <X size={14} />
                </button>
              </div>
              <p className="mt-1 text-[10px] text-ink-500">{t.intakeHelp}</p>
              <label className="mt-3 block text-[10px] font-medium text-ink-700">
                {t.intakeDistrict}
                <select
                  value={intake.district || area || ""}
                  onChange={(e) => setIntake({ ...intake, district: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]"
                >
                  <option value="">Select area</option>
                  {AREAS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label className="mt-2 block text-[10px] font-medium text-ink-700">
                {t.intakeNeed}
                <select
                  value={intake.need}
                  onChange={(e) => setIntake({ ...intake, need: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]"
                >
                  {NEEDS.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="mt-2 block text-[10px] font-medium text-ink-700">
                {t.intakeContact}
                <input
                  value={intake.contact}
                  onChange={(e) => setIntake({ ...intake, contact: e.target.value })}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-lg border border-[#ddd6ee] px-2.5 py-2 text-[11px]"
                />
              </label>
              <button
                type="button"
                onClick={saveIntake}
                className="mt-3 w-full rounded-xl bg-[#5426a4] px-3 py-2.5 text-[11px] font-semibold text-white"
              >
                {t.intakeSubmit}
              </button>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="p-3 bg-white border-t border-[#ece8f6]">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") send(input); }}
              placeholder={t.placeholder}
              className="flex-1 rounded-xl border border-[#ddd6ee] bg-white px-3 py-2.5 text-[12px] outline-none focus:border-[#7c52e6]"
            />
            <button
              type="button"
              onClick={() => send(input)}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5426a4] text-white"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="mt-2 text-[9px] text-ink-500 text-center">
            For emergencies, call <a href="tel:116" className="font-semibold text-[#5426a4]">116</a> or{" "}
            <a href="tel:999" className="font-semibold text-[#5426a4]">999</a>. Do not share names/addresses.
          </p>
        </div>
      </div>
    </PhoneShell>
  );
}
