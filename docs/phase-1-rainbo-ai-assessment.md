# Phase 1 — Rainbo AI Technical Assessment & Implementation Plan (iHEAL)

## 1) Current architecture (mapped)

### Stack (preserved)
- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, `lucide-react`, Playwright (`package.json`).
- OpenNext Cloudflare build/deploy scripts (`build:cloudflare`, `deploy:cloudflare`).
- Supabase migrations/RLS exist under `supabase/migrations/` (RLS enabled on core tables; public storage disabled; security asserts).

### Key app areas
- Public AI entry: `src/app/rainbo-ai/page.tsx` (client UI, local state, voice, local referral drafts, now calls `/api/rainbo-ai/chat` with local fallback).
- AI backend (new): `src/app/api/rainbo-ai/chat/route.ts` (validation, rate limit, safety flags, engine response).
- AI engine/libs (new/existing): `src/lib/rainbo-ai/engine.ts`, `knowledge.ts`, `copy.ts`, `providers.ts`; data files in `src/lib/rainbo-ai/data/*` (QA, RAG index/chunks, safety config). System prompt docs in `docs/rainbo-ai/*`.
- Existing support/referral flows: `src/app/find-support/page.tsx` uses `getProviders()` from `src/lib/data.ts`; `src/app/referral/new/ReferralForm.tsx` stores referral drafts in `localStorage` (`iheal_referrals`) and uses provider list from `src/lib/data.ts`; admin referrals/providers/content use `src/lib/admin-data.ts` (`localStorage`).
- Auth/admin: `src/app/api/auth/login/route.ts` + `src/lib/auth.ts` cookie JWT demo auth; admin shell `src/components/AdminShell.tsx` + client-side localStorage session (`iheal_session_v1`) via `src/lib/accounts.ts`.
- Data layer reality: `src/lib/db.ts` is demo stub (not real Supabase DB). Real Supabase schema exists only for core tables (`profiles/content/providers/referrals/messages/saved_articles/cycle_entries`), no AI tables.

### Existing strengths to preserve
- Working Rainbo AI UI and trauma-informed local flows (quick exits, local memory controls, voice capture, referral draft UX).
- Existing provider/referral/content/admin modules and routes.
- RLS/security migration patterns and admin/provider/referral separation.

## 2) Gaps vs master prompt (prioritized)

### Critical (safety/truth)
- No verified source registry/provenance pipeline in runtime; knowledge is static bundled QA/RAG JSON with limited citation metadata.
- Retrieval is lexical/keyword only (not embeddings/vector DB); no ingestion workflow or source verification status enforcement.
- Safety is partial (keyword flags + refusal strings) but not a full safeguarding workflow (immediate danger/self-harm/child/GBV intake, emergency escalation states, consent capture, audit trail).
- Chat API has no auth/consent-aware persistence, no abuse logging to DB, no redaction policy enforcement.

### High (product/ops)
- No real integration with iHeal provider/referral DB models (`supabase` `providers/referrals`) for AI handover/referral; current AI “FindService” uses sample static providers; referral form stores localStorage only.
- Multilingual support limited to English/Krio UI labels and keyword heuristics; no robust language detection for Temne/Mende/Limba/Kono/Susu, no translation safety checks.
- No admin KB management (sources, documents, chunks, verification status, review dates) and no AI ops dashboards.
- No `ai_*` Supabase migrations.

### Medium
- Duplicate local logic in `rainbo-ai/page.tsx` (local copy/buildAnswer duplicates engine behavior).
- Tests missing for safety/refusal/language/routing/retrieval/citations.

## 3) Affected files/modules

### Existing files to modify (minimal/risk-aware)
- `src/app/rainbo-ai/page.tsx` — use API as primary, keep fallback; remove/limit duplicated logic; display safety/citation/consent cues.
- `src/lib/rainbo-ai/engine.ts`, `knowledge.ts`, `copy.ts` — source-aware grounding, risk workflow, multilingual detection hooks, explicit unknowns.
- `src/app/api/rainbo-ai/chat/route.ts` — structured response/safety metadata, optional consented logging hooks.
- `src/app/find-support/page.tsx`, `src/app/referral/new/ReferralForm.tsx`, `src/lib/data.ts`/`admin-data.ts` integration points — align AI referral/provider handover with existing provider/referral models.
- `src/components/AdminShell.tsx` + admin routes — add Rainbo AI KB/review nav only (no redesign).

### New files/modules (additive)
- `docs/phase-1-rainbo-ai-assessment.md` (this file), `docs/rainbo-ai-deployment-admin-maintenance.md`.
- `supabase/migrations/20261128000000_create_ai_tables.sql` (+ RLS/policies).
- `src/lib/rainbo-ai/sources.ts` (verified source registry/provenance).
- `src/lib/rainbo-ai/safety.ts` (risk workflow decisions).
- `src/app/api/rainbo-ai/referral/route.ts`, `src/app/api/rainbo-ai/handover/route.ts`, `src/app/api/rainbo-ai/feedback/route.ts` (consented handover/feedback; local-safe fallback).
- `src/app/admin/rainbo-ai/page.tsx` (KB source/review status view; local data first).
- Tests under `src/lib/rainbo-ai/__tests__` and/or Playwright API tests.

## 4) Phased implementation plan

### Phase 1 (this change set, foundation)
1. **Source/provenance foundation**: add verified source registry with official Rainbo URL, review dates, verification status; surface citations/unknowns in engine responses.
2. **Safety workflow hardening**: centralize risk classification (immediate danger, self-harm, child, violence, medical urgency), emergency-first responses, consent prompts, no-diagnosis/legal-guarantee refusals.
3. **Referral/provider integration path**: add consented referral/handover API endpoints that map to existing referral fields (`reference/user_name/service/provider_id/provider_name/status/preferred_contact/contact_value/notes/consent/date`) and can operate with local fallback until DB is wired.
4. **DB migrations**: create `ai_sources`, `ai_documents`, `ai_chunks`, `ai_conversations`, `ai_messages`, `ai_feedback`, `ai_safety_events` with RLS/admin-only policies and service-role write path.
5. **Docs/tests**: deployment/admin/maintenance notes; typecheck/build; targeted safety/retrieval tests.

### Phase 2 (next)
- Real Supabase-backed provider/referral reads/writes for AI handover; admin KB CRUD with verification workflow.
- Better retrieval: chunk scoring + metadata filters + optional embeddings/vector (Supabase pgvector) behind feature flag.
- Multilingual detection and safe translation templates; Krio/English production-safe, others phased with verified phrase packs.

### Phase 3
- Evaluation harness, red-team safety tests, human review signoff, observability, backup/restore and incident playbooks.

## 5) Safety/privacy defaults
- No diagnosis/prescription/legal guarantees; emergency numbers shown for immediate danger.
- Collect minimum data; consent required before sharing referral/handover details.
- No secrets logged; chat API returns generic errors; rate limiting enabled.
- AI tables default deny via RLS; admin/service-role access only.

## 6) Verification checklist
- `npm run typecheck`
- `npm run build`
- API smoke: `/api/rainbo-ai/chat`, provider lookup, referral/handover endpoints.
- Manual safety prompts: immediate danger, self-harm, child survivor, medical urgency (PEP/72h), legal-advice request, unknown service.
