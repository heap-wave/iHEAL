# Sickle Cell Module — Clinical Review Checklist

Purpose: get the seven drafted Sickle Cell articles, the emergency-signs card and the pain/crisis tracker thresholds reviewed by a qualified clinician before they are marked as reviewed in iHEAL.

Status in the app: all seven articles currently use `reviewer: "Pending clinical review"`, `review_date: null`, `next_review_date: null`. The public article page and Care topic page show an amber "Pending clinical review" label until `review_date` is set.

## How to use this checklist

1. Read each article in the app (`/article/<slug>`) or in `src/lib/data.ts` (ids 8–14).
2. Tick each item only when the wording is safe for a lay audience in Sierra Leone.
3. Record the outcome (approve / approve with edits / needs rework) and any required change.
4. After edits are applied, open **Admin → Content → Edit** and:
   - Enter the `Reviewer` — full name and role of the reviewing clinician (required before the content can be marked reviewed).
   - Click **Mark reviewed today** to set the review date and a next review date 12 months later, or set the dates manually.
   - Saving is blocked if a review date has no real reviewer, or a reviewer has no review date.
5. Save. Do not mark reviewed while any safety-critical item is open. Use **Mark pending** to clear the review and restore the amber pending label.

## Reviewer sign-off

| Field | Value |
| --- | --- |
| Reviewer name | |
| Role / institution | |
| Registration / licence no. (optional) | |
| Date of review | |
| Next review due | |
| Overall outcome | Approve / Approve with edits / Needs rework |

## Global standards (apply to every article)

- [ ] Plain language; explains medical terms on first use.
- [ ] No diagnosis, dosing instructions or claims that replace a health worker.
- [ ] Emergency advice is unambiguous and tells the reader not to wait.
- [ ] No blaming language; reinforces that sickle cell is inherited and not contagious.
- [ ] Sierra Leone context is accurate (facilities, testing availability, malaria, cost barriers).
- [ ] Local clinical protocols / national guidance referenced where relevant.
- [ ] No stigmatising words ("sickler", "suffering from", "victim").
- [ ] Matches current WHO and national guidance on sickle cell care.
- [ ] Markdown renders correctly (`##`, `-`, `**bold**`).

## 1. Understanding Sickle Cell Disease (`understanding-sickle-cell-disease`, id 8)

- [ ] Definition of SCD and haemoglobin S is accurate.
- [ ] Explanation of sickling, blocked vessels, anaemia and cell lifespan is correct but not oversimplified to the point of being wrong.
- [ ] Listed signs are appropriate for a lay reader (tiredness, pain, swelling of hands/feet, infections, yellow eyes).
- [ ] Genotype patterns (HbSS, HbSC, HbS/thalassaemia) are described correctly.
- [ ] "Not contagious" statement retained.
- [ ] No implication that everyone with SCD has the same severity.

## 2. Sickle Cell and How It Is Inherited (`sickle-cell-inheritance`, id 9)

- [ ] AA / AS / SS explanation is correct.
- [ ] Trait (AS) described as usually asymptomatic, with the rare exertion/dehydration caveat.
- [ ] Inheritance probabilities are correct:
  - [ ] AS + AS → 25% disease, 50% trait, 25% neither.
  - [ ] AS + SS → 50% disease, 50% trait.
  - [ ] SS + SS → all children have disease.
- [ ] Statement that other patterns exist and counselling is advised.
- [ ] Language avoids blame and coercion; supports informed choice.
- [ ] Newborn/early testing recommendation is consistent with local availability wording ("ask a health worker").

## 3. Pain Crises: What Helps and When to Get Help (`sickle-cell-pain-crisis`, id 10)

Safety-critical — review carefully.

- [ ] Definition of vaso-occlusive crisis and common triggers is correct.
- [ ] Home measures (fluids, warmth, rest, prescribed analgesia, treating fever) are safe and do not delay care.
- [ ] Explicit instruction not to exceed prescribed analgesia and to contact a clinician if pain is uncontrolled.
- [ ] Emergency red flags are complete and correct:
  - [ ] Fever ≥ 38°C (especially in children).
  - [ ] Severe uncontrolled pain.
  - [ ] Breathing difficulty, chest pain or cough (acute chest syndrome).
  - [ ] Stroke signs (weakness, numbness, confusion, slurred speech, seizure).
  - [ ] Swollen/hard/very painful abdomen.
  - [ ] Sudden pallor, extreme tiredness or fainting (severe anaemia).
  - [ ] Priapism lasting more than 4 hours.
- [ ] "Do not wait" instruction and advice to seek the nearest facility or emergency help.
- [ ] Recommendation that every patient has a written pain plan is appropriate locally.
- [ ] Confirm fever threshold matches national/WHO guidance used in Sierra Leone.

## 4. Living Well with Sickle Cell (`living-well-with-sickle-cell`, id 11)

- [ ] Hydration, balanced diet and folic acid advice is correct (state "if advised").
- [ ] Advice to avoid extreme cold, dehydration and unaccustomed strenuous exercise is accurate.
- [ ] Infection prevention: vaccination, early fever treatment, prophylactic penicillin for children "when prescribed".
- [ ] Malaria prevention (treated nets) is correct for Sierra Leone.
- [ ] Regular check-ups and screening for eye, kidney and lung complications are appropriate.
- [ ] Hydroxyurea is framed as a discussion with a clinician, not a universal recommendation.
- [ ] Work/school/family messaging is supportive and realistic.
- [ ] "Do not stop prescribed medicines without advice" retained.

## 5. Sickle Cell in Pregnancy (`sickle-cell-pregnancy`, id 12)

- [ ] Pre-conception counselling advice is correct and non-directive.
- [ ] Risks described accurately (pain crises, infection, anaemia, fetal growth) without scare language.
- [ ] Antenatal advice (appointments, folic acid, hydration, fever/pain/reduced fetal movements, vaccination, malaria prevention) is correct.
- [ ] Birth-plan and place-of-delivery advice fits local referral realities.
- [ ] Postnatal advice (check-ups, breastfeeding, fever/pain, newborn screening) is accurate.
- [ ] Wording does not promise a safe pregnancy or imply care is always available.

## 6. Sickle Cell in Children: Screening and Early Care (`sickle-cell-children-screening`, id 13)

- [ ] Newborn/early childhood screening framed as "ask whether available near you".
- [ ] Signs in children are correct (hand-foot swelling, fevers, pallor, poor feeding, yellow eyes, abdominal swelling, limb/back pain).
- [ ] Prophylactic penicillin "when prescribed", vaccinations, malaria prevention and fluids are correct.
- [ ] Hospital red flags match article 3.
- [ ] Hopeful, non-stigmatising framing retained.
- [ ] Confirm local newborn-screening status so the wording is not misleading.

## 7. Stigma, Mental Health and Support (`sickle-cell-stigma-support`, id 14)

- [ ] Emotional impact normalised without minimising symptoms.
- [ ] Stigma messaging reinforces inheritance and non-contagiousness.
- [ ] Coping options (trusted person, support group, learning about the condition, counselling) are appropriate.
- [ ] Guidance for supporting a loved one is respectful and practical.
- [ ] Crisis/safety wording is appropriate and points to urgent help.
- [ ] Confirm local mental-health and support-group referral options, or keep wording generic.

## Emergency card on the Care topic page

Location: `/care/sickle-cell`, section "Emergency signs — get help now".

- [ ] Fever ≥ 38°C, severe uncontrolled pain, breathing difficulty/chest pain, stroke signs, swollen abdomen, sudden pallor/fainting, priapism > 4 hours.
- [ ] Wording tells users to go to the nearest facility or call emergency help and not to wait.
- [ ] No phone number is shown unless it is verified and staffed.

## Pain & crisis tracker thresholds

Location: `/care/sickle-cell/tracker` (`src/components/SickleCellTracker.tsx`).

- [ ] Pain scale labels (0–10) are understandable.
- [ ] "Crisis today" and "Fever today" prompts do not imply diagnosis.
- [ ] Emergency banner trigger wording is safe (fever or crisis prompts urgent-care advice, not reassurance).
- [ ] Hydration target/units are appropriate or left non-prescriptive.
- [ ] Tracker stores data only on the device and says so.
- [ ] No suggestion that the tracker replaces clinical advice.

## Provider listings

Location: `/find-support?category=Sickle Cell`.

- [ ] The two demo listings (Freetown, Bo) are replaced with verified facilities or removed.
- [ ] Phone numbers, addresses, services and opening hours are confirmed with the facility.
- [ ] `verification_status` is set to verified only after confirmation; until then listings stay clearly marked as demo.

## Sign-off record

| Article / element | Outcome | Required changes | Reviewer | Date |
| --- | --- | --- | --- | --- |
| Understanding Sickle Cell Disease | | | | |
| How It Is Inherited | | | | |
| Pain Crises | | | | |
| Living Well | | | | |
| Pregnancy | | | | |
| Children: Screening & Early Care | | | | |
| Stigma, Mental Health & Support | | | | |
| Emergency card | | | | |
| Tracker thresholds | | | | |
| Provider listings | | | | |

## After approval

- Apply any wording changes in `src/lib/data.ts` (or via Admin → Content, then persist to the data source).
- In Admin → Content → Edit, enter the reviewer and use **Mark reviewed today** so the amber pending label clears. The admin editor stores changes in this browser only; the public app reads `src/lib/data.ts` until content is persisted to the shared data source.
- Keep `next_review_date` within 12 months, or sooner if national guidance changes.
- Re-run `npm run typecheck` and `npm run build` after content edits.
