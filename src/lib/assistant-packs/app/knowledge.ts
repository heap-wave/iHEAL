import {
  getContentMerged,
  getProvidersMerged,
} from "@/lib/server-data";
import { suggestLearn, type LearnSearchItem } from "@/lib/search";
import { SYMPTOM_GROUPS } from "@/lib/symptoms";
import { MODULES } from "@/lib/types";
import type {
  AssistantCitation,
  AssistantKnowledgeProvider,
  AssistantKnowledgeResult,
  AssistantVerificationStatus,
} from "@/lib/assistant-core";

let cachedIndex: LearnSearchItem[] | null = null;
let cachedVerification: Record<string, AssistantVerificationStatus> = {};

function buildAppIndex(): LearnSearchItem[] {
  cachedVerification = {};
  const articles = getContentMerged({ status: "published", limit: 200 }).map((row) => {
    cachedVerification[`article-${row.id}`] = row.reviewer && row.review_date ? "verified" : "needs_review";
    return {
      id: `article-${row.id}`,
      title: row.title,
      excerpt: row.excerpt,
      category: row.category || row.module,
      body: row.body.slice(0, 4000),
      keywords: [row.module, row.slug, row.author, row.category, row.title].filter(Boolean),
      href: `/article/${row.slug}`,
      kind: "article" as const,
    };
  });

  const providers = getProvidersMerged().map((row) => {
    cachedVerification[`provider-${row.id}`] = row.verification_status === "verified" ? "verified" : "needs_review";
    return {
      id: `provider-${row.id}`,
      title: row.name,
      excerpt: `${row.category} in ${row.district}${row.community ? `, ${row.community}` : ""}. ${row.description}`.trim(),
      category: row.category,
      body: [row.services, row.address, row.hours, row.eligibility, row.referral_procedure].filter(Boolean).join(" ").slice(0, 2000),
      keywords: [row.district, row.community, row.services, row.address, row.phone, row.category]
        .filter((value): value is string => Boolean(value)),
      href: `/find-support?category=${encodeURIComponent(row.category)}`,
      kind: "guide" as const,
    };
  });

  const modules = MODULES.map((module) => ({
    id: `module-${module.key}`,
    title: module.title,
    excerpt: module.short,
    category: "App area",
    body: module.short,
    keywords: [module.key, module.title],
    href: module.href,
    kind: "guide" as const,
  }));

  const symptoms = SYMPTOM_GROUPS.map((group, index) => ({
    id: `symptom-${index}`,
    title: `${group.title} tracking`,
    excerpt: `Track ${group.options.map((option) => option.label).slice(0, 8).join(", ")}${group.options.length > 8 ? ", and more" : ""}.`,
    category: "Cycle tracker",
    body: group.options.map((option) => option.label).join(" "),
    keywords: [group.title, "symptom", "cycle", "log", ...group.options.map((option) => option.label)],
    href: "/cycle",
    kind: "guide" as const,
  }));

  return [...articles, ...providers, ...modules, ...symptoms];
}

function getAppIndex(): LearnSearchItem[] {
  if (!cachedIndex) cachedIndex = buildAppIndex();
  return cachedIndex;
}

function citationForItem(item: LearnSearchItem, verificationStatus: AssistantVerificationStatus): AssistantCitation {
  const sourceId = item.id.startsWith("provider-")
    ? "provider-directory"
    : item.id.startsWith("article-")
      ? "published-content"
      : item.id.startsWith("symptom-")
        ? "cycle-tracker"
        : "app-modules";
  return {
    id: item.id,
    label: `${item.title} — ${item.category}`,
    sourceId,
    url: item.href,
    verificationStatus,
  };
}

export const APP_KNOWLEDGE_PROVIDER: AssistantKnowledgeProvider = {
  id: "iheal-app-content",
  meta: {
    name: "iHEAL app content",
    sourceLabel: "Published iHEAL content, service directory, module guides, and symptom trackers",
  },
  search: (query, _district, limit = 3): AssistantKnowledgeResult => {
    const normalized = query.trim();
    if (!normalized) {
      return {
        answer: "",
        citations: [],
        matchedIds: [],
        verifiedFacts: [],
        unknowns: ["Ask a question about iHEAL content, services, rights, or symptom tracking."],
        confidence: "low",
      };
    }

    const suggestions = suggestLearn(normalized, getAppIndex(), Math.max(limit, 3));
    if (suggestions.length === 0) {
      return {
        answer: "",
        citations: [],
        matchedIds: [],
        verifiedFacts: [],
        unknowns: ["No matching iHEAL content was found for that question."],
        confidence: "low",
      };
    }

    const top = suggestions[0];
    const answer = suggestions
      .slice(0, Math.min(2, suggestions.length))
      .map((suggestion, index) => `${index + 1}. ${suggestion.item.title}: ${suggestion.item.excerpt}`)
      .join("\n\n");
    const unknowns: string[] = [];
    if (/\b(open|available|today|now|near|cost|fee|price|appointment|booking)\b/i.test(normalized)) {
      unknowns.push("Live availability, fees, and appointment slots must be confirmed with the listed service.");
    }
    if (/\b(symptom|pain|bleeding|fever|pregnan|sickle|period)\b/i.test(normalized)) {
      unknowns.push("This is general information, not a diagnosis. Seek care from a qualified health worker for personal advice.");
    }

    return {
      answer,
      citations: suggestions.map((suggestion) =>
        citationForItem(suggestion.item, cachedVerification[suggestion.item.id] ?? "verified"),
      ),
      matchedIds: suggestions.map((suggestion) => suggestion.item.id),
      verifiedFacts: [
        "Information below comes from iHEAL content in this app.",
        `Open ${top.item.title} to read the full entry.`,
      ],
      unknowns,
      confidence: top.score >= 60 ? "high" : top.score >= 12 ? "medium" : "low",
    };
  },
};
