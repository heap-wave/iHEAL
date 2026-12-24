# iHEAL Assistant — Deployment, Admin, and Maintenance

## Scope
Grounded iHEAL Assistant integrated into existing iHEAL (Next.js + Supabase + OpenNext Cloudflare). It serves the whole application and is an information/referral assistant only.

## Safety & governance (must keep)
- No diagnosis, no prescriptions/dosage, no definitive legal advice, no legal outcome guarantees.
- Emergency-first: immediate danger -> 999/112; SGBV referral hotline 116 (published, subject to availability).
- Consent required before collecting/sharing personal referral details.
- Child safeguarding: best interests, no investigative questioning, no unsafe caregiver involvement.
- Do not fabricate contacts/services. Show uncertainty when verification is missing.
- Human review required (clinical/legal/safeguarding) before production rollout.

## Deploy
1. Install deps: `npm ci`
2. Configure env (server-side): Supabase URL/keys, any AI provider keys, rate-limit settings. Never expose service-role keys to client.
3. Apply DB migrations in order: `supabase/migrations/*.sql` (includes `20261128000000_create_ai_tables.sql` for AI tables).
4. Build: `npm run build` (or `npm run build:cloudflare`)
5. Deploy: `npm run deploy:cloudflare` (requires Cloudflare auth/env in CI)
6. Smoke test: `/assistant`, `POST /api/assistant/chat`, provider lookup, referral/handover endpoint, admin login and `/admin/rainbo-ai`. Legacy `/rainbo-ai` redirects to `/assistant`.

## Admin operations
- Admin portal: `/admin/login` (existing auth model). AI Knowledge Base nav: `/admin/rainbo-ai`.
- Review source registry: `src/lib/rainbo-ai/sources.ts` (and DB `ai_sources` after integration). Mark sources verified only after human confirmation.
- Update knowledge: edit `docs/rainbo-ai/*` and `src/lib/rainbo-ai/data/*` (or future DB-backed KB). Rebuild after content changes.
- Verify contacts/locations before publishing: official source https://rainboinitiative.org/ and direct provider confirmation.

## Data/privacy
- Collect minimum data. No raw sensitive chat logs by default. `ai_*` tables store redacted/minimal metadata.
- RLS: AI tables admin-only/service-role by default. Public users should not read raw AI tables directly.
- Do not log secrets/tokens. API errors must be generic.

## Incident / safety response
- If unsafe output reported: disable AI endpoint/feature flag, preserve audit evidence, review prompt/rules/sources, add regression test.
- If contact info wrong: mark source unverified, patch KB, redeploy, notify admins.

## Known limitations (current foundation)
- Retrieval is lexical/static (not embeddings/vector) and uses bundled KB data.
- Provider/referral handover endpoint validates and packages requests; full DB-backed workflow needs Supabase wiring.
- Local-language coverage beyond English/Krio requires human-verified phrase packs and review.
