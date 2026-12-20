import type { AuditRow, ContentRow, DashboardStats, ProviderRow, ReferralRow } from './types';

function makeProvider(
  id: number,
  name: string,
  category: string,
  description: string,
  address: string,
  district: string,
  phone: string,
  hours: string,
  lat: number,
  lng: number,
  openNow: number,
  services: string,
): ProviderRow {
  return {
    id,
    name,
    category,
    description,
    address,
    district,
    community: null,
    phone,
    email: null,
    hours,
    distance_km: null,
    open_now: openNow,
    lat,
    lng,
    services,
    languages: 'English, Krio',
    eligibility: 'Open to women and girls; call ahead for eligibility details.',
    referral_procedure: 'Walk in or call to arrange an appointment.',
    verification_status: 'verified',
    verification_date: '2026-01-15',
    verified_by: 'iHEAL review team',
    is_online: id % 3 === 0 ? 0 : 1,
    last_seen: new Date(Date.UTC(2026, 10, 27, id % 3 === 0 ? 8 : 11, (id * 7) % 60)).toISOString(),
    created_at: '2026-01-15T09:00:00Z',
  };
}

export const SAMPLE_PROVIDERS: ProviderRow[] = [
  makeProvider(1, 'Freetown Women’s Health Centre', 'Healthcare', 'General women’s health, antenatal care and family planning services.', '12 Kissy Road', 'Western Area Urban', '+232 76 000 101', 'Mon–Fri 8am–5pm', 8.493, -13.234, 1, 'Antenatal care, family planning, STI screening'),
  makeProvider(2, 'Bo Maternal Health Clinic', 'Healthcare', 'Maternal health checks, delivery care and postnatal support.', 'Station Road', 'Bo', '+232 76 000 108', 'Mon–Sat 8am–6pm', 7.964, -11.733, 1, 'Antenatal care, delivery, postnatal care'),
  makeProvider(3, 'Kenema District Hospital', 'Healthcare', 'District hospital providing gynaecology and emergency women’s health care.', 'Golah Road', 'Kenema', '+232 76 000 116', '24 hours', 7.877, -11.641, 1, 'Gynaecology, emergency care, laboratory services'),
  makeProvider(4, 'Rights & Legal Aid Office', 'Legal', 'Free legal advice on rights, property, employment and family matters.', '4 Spur Road', 'Western Area Urban', '+232 76 000 102', 'Mon–Fri 9am–4pm', 8.479, -13.228, 1, 'Legal advice, court support, documentation'),
  makeProvider(5, 'Kono Legal Support Desk', 'Legal', 'Community legal guidance and referral for gender-related cases.', 'Koidu Town', 'Kono', '+232 76 000 117', 'Mon–Fri 9am–4pm', 8.642, -10.983, 0, 'Legal advice, case referral'),
  makeProvider(6, 'Safe House Counselling Centre', 'Counselling', 'Confidential counselling for women experiencing violence or distress.', 'Private address', 'Western Area Urban', '+232 76 000 103', '24 hours', 8.487, -13.241, 1, 'Trauma counselling, safety planning'),
  makeProvider(7, 'Makeni Family Counselling Service', 'Counselling', 'Individual and family counselling with child-friendly spaces.', 'Bombali Road', 'Bombali', '+232 76 000 118', 'Mon–Sat 9am–5pm', 8.874, -12.047, 1, 'Family counselling, child support'),
  makeProvider(8, 'GBV Response Unit', 'GBV Response', 'First-line response for survivors of gender-based violence, including medical and legal referrals.', 'Emergency Department', 'Western Area Urban', '+232 76 000 104', '24 hours', 8.478, -13.226, 1, 'GBV response, forensic referral, safety planning'),
  makeProvider(9, 'Bonthe GBV Support Point', 'GBV Response', 'Confidential support and referral for survivors in Bonthe district.', 'Bonthe Town', 'Bonthe', '+232 76 000 119', 'Mon–Sat 8am–5pm', 7.527, -12.212, 0, 'GBV support, referral'),
  makeProvider(10, 'Community Family Planning Centre', 'Family Planning', 'Contraception counselling, methods and follow-up care.', 'Wilberforce Street', 'Western Area Urban', '+232 76 000 105', 'Mon–Sat 8am–5pm', 8.472, -13.212, 1, 'Contraception, fertility awareness, STI screening'),
  makeProvider(11, 'Port Loko Family Planning Point', 'Family Planning', 'Family planning information and method provision for rural communities.', 'Port Loko Town', 'Port Loko', '+232 76 000 120', 'Mon–Fri 9am–4pm', 8.766, -13.033, 1, 'Contraception, counselling'),
  makeProvider(12, 'Child Protection Service', 'Child Protection', 'Reporting and support pathway for children at risk.', 'Social Welfare Office', 'Western Area Urban', '+232 76 000 106', 'Mon–Fri 8am–5pm', 8.482, -13.219, 1, 'Child protection, case management'),
  makeProvider(13, 'Kailahun Child Welfare Desk', 'Child Protection', 'Community-based child protection and family support.', 'Kailahun Town', 'Kailahun', '+232 76 000 121', 'Mon–Fri 9am–4pm', 8.274, -10.575, 0, 'Child protection, referral'),
  makeProvider(14, 'Safe Shelter Makeni', 'Shelter', 'Temporary safe accommodation for women and children leaving unsafe homes.', 'Private address', 'Bombali', '+232 76 000 107', '24 hours', 8.869, -12.051, 1, 'Emergency shelter, case support'),
  makeProvider(15, 'Freetown Transition House', 'Shelter', 'Short-term accommodation with counselling and referrals.', 'Private address', 'Western Area Urban', '+232 76 000 122', '24 hours', 8.49, -13.236, 1, 'Emergency shelter, counselling'),
  makeProvider(16, 'Mental Health Wellness Clinic', 'Mental Health', 'Assessment, counselling and medication review for anxiety, depression and stress.', 'Hill Station', 'Western Area Urban', '+232 76 000 123', 'Mon–Fri 9am–5pm', 8.475, -13.215, 1, 'Mental health assessment, counselling, medication review'),
  makeProvider(17, 'Rainbo Initiative — Freetown Rainbo Centre', 'GBV Response', 'Free, confidential survivor-centred support for sexual and gender-based violence: medical treatment, psychosocial care, counselling and referrals.', 'Freetown', 'Western Area Urban', '599', 'Mon–Fri 8am–5pm; emergency support available', 8.465, -13.233, 1, 'Medical treatment, psychosocial care, counselling, legal referral, economic empowerment referral'),
  makeProvider(18, 'Rainbo Initiative — Freetown Rainbo Centre (PCMH)', 'GBV Response', 'Free, confidential SGBV survivor support embedded at Princess Christian Maternity Hospital, providing medical care, psychosocial support and referrals.', 'Princess Christian Maternity Hospital, Freetown', 'Western Area Urban', '599', 'Mon–Fri 8am–5pm; emergency support available', 8.488, -13.218, 1, 'Medical treatment, psychosocial care, counselling, referral support'),
  makeProvider(19, 'Rainbo Initiative — Bo Rainbo Centre', 'GBV Response', 'Free, confidential SGBV survivor support through Rainbo Initiative’s national network: medical care, psychosocial support and referrals.', 'Bo Town, Southern Province', 'Bo', '599', 'Mon–Fri 8am–5pm', 7.964, -11.738, 1, 'Medical treatment, psychosocial care, counselling, referral support'),
  makeProvider(20, 'Rainbo Initiative — Kenema Rainbo Centre', 'GBV Response', 'Free, confidential SGBV survivor support embedded at Kenema Government Hospital: medical treatment, psychosocial care and referrals.', 'Kenema Government Hospital, Kenema', 'Kenema', '599', 'Mon–Fri 8am–5pm', 7.876, -11.19, 1, 'Medical treatment, psychosocial care, counselling, referral support'),
  makeProvider(21, 'Rainbo Initiative — Makeni Rainbo Centre', 'GBV Response', 'Free, confidential SGBV survivor support serving the Northern Province: medical treatment, psychosocial care and referrals.', 'Makeni, Bombali District', 'Bombali', '599', 'Mon–Fri 8am–5pm', 8.889, -12.044, 1, 'Medical treatment, psychosocial care, counselling, referral support'),
  makeProvider(22, 'Rainbo Initiative — Kono Rainbo Centre', 'GBV Response', 'Free, confidential SGBV survivor support embedded at Koidu Government Hospital: medical treatment, psychosocial care and referrals.', 'Koidu Government Hospital, Koidu', 'Kono', '599', 'Mon–Fri 8am–5pm', 8.644, -10.971, 1, 'Medical treatment, psychosocial care, counselling, referral support'),
  {
    ...makeProvider(23, 'Sickle Cell Support — Freetown (demo listing)', 'Sickle Cell', 'Community support, counselling and referral for people and families living with sickle cell disease. Contact details pending verification.', 'Freetown', 'Western Area Urban', '599', 'Mon–Fri 9am–4pm', 8.484, -13.23, 1, 'Support groups, counselling, referral, awareness'),
    verification_status: 'pending',
    verification_date: null,
  },
  {
    ...makeProvider(24, 'Sickle Cell Support — Bo (demo listing)', 'Sickle Cell', 'Peer support and referral for people living with sickle cell disease in the Southern Province. Contact details pending verification.', 'Bo Town', 'Bo', '599', 'Mon–Fri 9am–4pm', 7.964, -11.738, 1, 'Support groups, referral, awareness'),
    verification_status: 'pending',
    verification_date: null,
  },
];

function makeContent(
  id: number,
  title: string,
  slug: string,
  module: string,
  category: string,
  excerpt: string,
  body: string,
): ContentRow {
  return {
    id,
    title,
    slug,
    module,
    category,
    excerpt,
    body,
    status: 'published',
    author: 'iHEAL health team',
    reviewer: 'iHEAL clinical review team',
    review_date: '2026-01-20',
    next_review_date: '2027-01-20',
    read_minutes: 4,
    icon: null,
    tone: null,
    views: 120 + id * 7,
    published_at: '2026-01-21T09:00:00Z',
    updated_at: '2026-01-21T09:00:00Z',
  };
}

function makeSickleArticle(
  id: number,
  title: string,
  slug: string,
  excerpt: string,
  body: string,
  readMinutes: number,
): ContentRow {
  return {
    ...makeContent(id, title, slug, 'CARE_WELLNESS', 'Sickle Cell', excerpt, body),
    reviewer: 'Pending clinical review',
    review_date: null,
    next_review_date: null,
    read_minutes: readMinutes,
  };
}

export const SAMPLE_CONTENT: ContentRow[] = [
  makeContent(1, 'Understanding Your Menstrual Cycle', 'understanding-your-menstrual-cycle', 'CARE_WELLNESS', 'Menstrual Health', 'What is typical, what varies, and when to seek care.', '## Your cycle\nCycles commonly last 21–35 days. Track what is normal for you.\n\n## Seek care\nVery heavy bleeding, severe pain or sudden changes deserve a check-up.'),
  makeContent(2, 'Common Uterine Conditions', 'common-uterine-conditions', 'CARE_WELLNESS', 'Uterine Health', 'Fibroids, endometriosis, adenomyosis and other conditions explained.', '## When to seek care\nVery heavy periods, bleeding after sex, ongoing pelvic pain or trouble getting pregnant warrant evaluation.'),
  makeContent(3, 'Family Planning Options', 'family-planning-options', 'CARE_WELLNESS', 'Family Planning', 'A non-judgemental guide to contraception and reproductive choices.', '## Your choices\nCondoms, pills, injections, implants and IUDs are among the options. A health worker can help you compare them.'),
  makeContent(4, 'Staying Safe from Infections', 'staying-safe-from-infections', 'CARE_WELLNESS', 'Reproductive Health', 'Practical steps for prevention, screening and treatment.', '## Prevention\nUse condoms, avoid douching and seek screening when appropriate.'),
  makeContent(5, 'Pregnancy: Early Weeks', 'pregnancy-early-weeks', 'CARE_WELLNESS', 'Maternal Health', 'Early symptoms, testing and when to book care.', '## Early weeks\nA home test may be positive around the missed period. Confirm care with a health worker.'),
  makeContent(6, 'Know Your Legal Rights', 'know-your-legal-rights', 'RIGHTS_LEGAL', 'Legal Assistance', 'A plain-language introduction to rights and legal help.', '## Getting help\nLegal aid services can explain your options and support you with documentation.'),
  makeContent(7, 'Coping with Low Mood', 'coping-with-low-mood', 'FEEL_BETTER', 'Emotional Wellbeing', 'Small steps that can help when you feel low.', '## Small steps\nRest, connect with someone you trust, and seek professional help when symptoms persist.'),
  makeSickleArticle(
    8,
    'Understanding Sickle Cell Disease',
    'understanding-sickle-cell-disease',
    'What sickle cell disease is, how it affects the body, and how it is looked after.',
    '## What is sickle cell disease?\nSickle cell disease (SCD) is an inherited blood condition. It affects haemoglobin, the part of red blood cells that carries oxygen. In SCD, haemoglobin forms an unusual shape called haemoglobin S. This can make red blood cells stiff and sickle-shaped instead of round and flexible.\n\nSickled cells do not live as long as normal red blood cells and can block small blood vessels. This can cause **anaemia** (low blood count), **pain**, tiredness, yellowing of the eyes, and other health problems.\n\n## Common signs\n- Tiredness, breathlessness or pale palms, lips or gums\n- Sudden pain in the bones, chest, back, arms, legs or belly\n- Swelling of the hands or feet in young children\n- Frequent infections or fevers\n- Yellowing of the whites of the eyes\n\n## Types of sickle cell\nSickle cell disease includes several patterns, such as **HbSS**, **HbSC** and **HbS with thalassaemia**. A health worker can explain which type you or your child has and what care is needed.\n\n## Living well\nMost people with SCD can live full lives with regular check-ups, early treatment of infections and pain, safe hydration, and support from family, community and health workers.\n\n## Important\nSCD is not contagious. It cannot be caught from someone else. This article is health education, not a diagnosis. A health worker can advise you about your own situation.',
    5,
  ),
  makeSickleArticle(
    9,
    'Sickle Cell and How It Is Inherited',
    'sickle-cell-inheritance',
    'How sickle cell is passed through families, and what trait and disease mean.',
    '## Genes come in pairs\nWe inherit two copies of the haemoglobin gene, one from each parent. A person can have **normal haemoglobin (AA)**, **sickle cell trait (AS)** or **sickle cell disease (SS)**.\n\n## Sickle cell trait\nA person with trait (AS) carries one sickle gene but usually has no symptoms. They are generally healthy. However, they can pass the sickle gene to their children. Rarely, people with trait can have problems such as pain during very strenuous exercise or dehydration.\n\n## Sickle cell disease\nA person with disease (SS) has two sickle genes. This usually causes symptoms.\n\n## What each parent pair can pass on\n- Two parents with trait (AS + AS): each child has a **1 in 4 (25%)** chance of disease, a **2 in 4 (50%)** chance of trait, and a **1 in 4 (25%)** chance of neither.\n- One parent with trait (AS) and one with disease (SS): each child has a **1 in 2 (50%)** chance of disease and a **1 in 2 (50%)** chance of trait.\n- Two parents with disease (SS + SS): all children will have disease.\n\n## Getting tested\nA simple **blood test** can show whether a person has trait or disease. This is useful before pregnancy and for relatives of someone with SCD. Ask a health worker where testing is available.\n\n## Important\nGenetics can be complicated, and other patterns exist. A health worker or genetic counsellor can explain results for your family. No one should be blamed for a child having sickle cell.',
    5,
  ),
  makeSickleArticle(
    10,
    'Pain Crises: What Helps and When to Get Help',
    'sickle-cell-pain-crisis',
    'Recognising a pain crisis, what to do at home, and the signs that need urgent care.',
    '## What is a pain crisis?\nA pain crisis (also called a vaso-occlusive crisis) happens when sickled red blood cells block blood flow. It can cause sudden, severe pain in the bones, back, chest, belly, arms or legs. It may be triggered by dehydration, infection, cold, stress or tiredness, but sometimes there is no clear trigger.\n\n## What can help early\n- **Drink water** and keep warm\n- Rest in a comfortable position\n- Take pain medicine as advised by your health worker\n- Treat fever or infection early\n- Contact your clinic or health worker if the pain is not controlled\n\n## Get urgent help now if someone has\n- **Fever of 38°C or higher**, especially a child\n- Severe pain that is not relieved by usual medicine\n- Difficulty breathing, chest pain or a cough\n- Sudden weakness, numbness, confusion, slurred speech or a seizure\n- A swollen, hard or very painful belly\n- Sudden paleness, extreme tiredness or fainting\n- An erection that lasts more than 4 hours\n\nThese can be signs of serious complications. Go to the nearest health facility or call for emergency help. **Do not wait.**\n\n## Important\nThis guide does not replace advice from your own health worker. Ask them to write down a pain plan for you or your child, including which medicines to use and where to go.',
    5,
  ),
  makeSickleArticle(
    11,
    'Living Well with Sickle Cell',
    'living-well-with-sickle-cell',
    'Everyday habits that can reduce crises and support long-term health.',
    '## Daily habits\n- **Drink plenty of water**, especially in hot weather and during exercise\n- Eat regular, balanced meals and take folic acid if advised\n- Avoid extreme cold, dehydration and very strenuous exercise without rest\n- Get enough sleep and manage stress\n- Wash hands often and avoid people with infections when possible\n- Do not smoke, and avoid alcohol\n\n## Preventing infections\nInfections can trigger crises. Keep vaccinations up to date, treat fevers early, and take preventive medicines such as penicillin for children when prescribed. In Sierra Leone, **malaria prevention** (such as sleeping under a treated net) is also important.\n\n## Regular check-ups\nSee a health worker regularly, even when you feel well. They can check your blood, review medicines and screen for complications such as eye, kidney or lung problems. Ask about **hydroxyurea** and whether it is right for you.\n\n## Work, school and family\nWith good care, many people with SCD study, work and raise families. Talk to teachers or employers about needing water, rest and quick access to care during a crisis.\n\n## Important\nDo not stop medicines prescribed for you without asking a health worker. This is health education, not a diagnosis.',
    4,
  ),
  makeSickleArticle(
    12,
    'Sickle Cell in Pregnancy',
    'sickle-cell-pregnancy',
    'Why pregnancy with sickle cell needs extra care, and how to plan safely.',
    '## Plan ahead\nIf you have sickle cell disease and are thinking about pregnancy, talk to a health worker **before** you conceive where possible. They can review your medicines, check your general health and plan the support you will need.\n\n## Why extra care matters\nPregnancy can increase the risk of pain crises, infections, anaemia and other complications for a woman with SCD. It can also affect the baby’s growth. Regular antenatal care with a team that knows about sickle cell gives the best chance of a healthy pregnancy.\n\n## During pregnancy\n- Keep all antenatal appointments and take folic acid as advised\n- Drink enough water and avoid dehydration\n- Seek care quickly for fever, pain, breathing problems or reduced baby movements\n- Ask about vaccinations and malaria prevention\n- Discuss a birth plan and where to deliver with your health team\n\n## After birth\nContinue check-ups, keep breastfeeding if you can and are advised to, and watch for fever or pain. Newborn screening for sickle cell helps babies get early care.\n\n## Important\nPregnancy with sickle cell can be safe with good care, but it needs planning and support. This is health education, not a diagnosis or a substitute for antenatal care.',
    4,
  ),
  makeSickleArticle(
    13,
    'Sickle Cell in Children: Screening and Early Care',
    'sickle-cell-children-screening',
    'How early testing and simple care protect children with sickle cell.',
    '## Why early testing matters\nBabies with sickle cell disease can become very sick from infections in the first years of life. Finding out early allows simple, life-saving care. Ask a health worker whether **newborn or early childhood screening** is available near you.\n\n## Signs to watch for in a child\n- Swelling and pain in the hands or feet\n- Frequent fevers or infections\n- Paleness, tiredness or poor feeding\n- Yellow eyes\n- Sudden belly swelling\n- Pain in the arms, legs or back\n\n## Simple protection\n- **Penicillin** daily for young children, when prescribed\n- Routine vaccinations and malaria prevention\n- Plenty of fluids and prompt treatment of fever\n- Regular check-ups to monitor growth and blood count\n\n## When to go to hospital\nGo urgently for fever, breathing difficulty, severe pain, sudden paleness or a swollen belly. Do not wait to see if it improves.\n\n## Important\nEarly diagnosis is not a reason to lose hope. With good care, children with sickle cell can grow, learn and play. This is health education, not a diagnosis.',
    4,
  ),
  makeSickleArticle(
    14,
    'Stigma, Mental Health and Support',
    'sickle-cell-stigma-support',
    'Coping with stigma and looking after emotional wellbeing with sickle cell.',
    '## Sickle cell and feelings\nLiving with sickle cell can bring pain, missed school or work, and worry about the future. It is normal to feel tired, sad, anxious or frustrated at times. These feelings matter and deserve support.\n\n## Dealing with stigma\nSome people face blame, myths or discrimination because of sickle cell. Remember: **sickle cell is inherited, not caused by anything a parent did wrong**, and it is not contagious. You do not have to accept being treated unfairly.\n\n## What can help\n- Talk to someone you trust, such as a friend, family member or counsellor\n- Join a support group for people and families living with sickle cell\n- Learn about your condition so you can explain it to others\n- Ask your health worker about counselling if low mood, anxiety or hopelessness continues\n\n## Supporting a loved one\nListen without judgement, help with practical needs like water and transport to appointments, and include them in decisions about their care.\n\n## Important\nIf you feel unsafe or in crisis, seek help right away. You are not alone, and support is available.',
    3,
  ),
];

function makeReferral(
  id: number,
  reference: string,
  status: string,
  service: string,
  provider: string,
): ReferralRow {
  return {
    id,
    reference,
    user_name: 'Fatmata Kamara',
    service,
    provider_id: id,
    provider_name: provider,
    status,
    preferred_contact: 'Phone call',
    contact_value: '+232 76 111 231',
    notes: null,
    consent: 1,
    date: '2026-11-20',
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-20T10:00:00Z',
  };
}

export const SAMPLE_REFERRALS: ReferralRow[] = [
  { ...makeReferral(1, 'REF-001', 'pending', 'Counselling', 'Safe House Counselling Centre'), user_name: 'Fatmata K.', date: '2026-11-26', created_at: '2026-11-26T09:30:00Z', updated_at: '2026-11-26T09:30:00Z' },
  { ...makeReferral(2, 'REF-002', 'in_progress', 'Legal Aid', 'Rights & Legal Aid Office'), user_name: 'Aminata S.', date: '2026-11-25', created_at: '2026-11-25T11:15:00Z', updated_at: '2026-11-25T11:15:00Z' },
  { ...makeReferral(3, 'REF-003', 'completed', 'Healthcare', 'Freetown Women’s Health Centre'), user_name: 'Mariam T.', date: '2026-11-24', created_at: '2026-11-24T08:20:00Z', updated_at: '2026-11-24T08:20:00Z' },
  { ...makeReferral(4, 'REF-004', 'pending', 'Shelter', 'Safe Shelter Makeni'), user_name: 'Zainab B.', date: '2026-11-23', created_at: '2026-11-23T14:00:00Z', updated_at: '2026-11-23T14:00:00Z' },
  { ...makeReferral(5, 'REF-005', 'completed', 'Family Planning', 'Community Family Planning Centre'), user_name: 'Hawa M.', date: '2026-11-22', created_at: '2026-11-22T10:45:00Z', updated_at: '2026-11-22T10:45:00Z' },
];

export const SAMPLE_SETTINGS: Record<string, string> = {
  base_total_users: '12540',
  base_total_referrals: '284',
  base_total_providers: '120',
  base_total_reports: '36',
};

export type ContentQuery = {
  module?: string;
  status?: string;
  category?: string;
  search?: string;
  limit?: number;
};

export type ProviderQuery = { category?: string; search?: string; status?: string; district?: string };

export function filterContent(rows: ContentRow[], options?: ContentQuery): ContentRow[] {
  const search = options?.search?.toLowerCase();
  return rows
    .filter((row) => {
      if (options?.module && row.module !== options.module) return false;
      if (options?.status && row.status !== options.status) return false;
      if (options?.category && row.category !== options.category) return false;
      if (search && !`${row.title} ${row.excerpt} ${row.category}`.toLowerCase().includes(search)) return false;
      return true;
    })
    .slice(0, options?.limit ?? 200);
}

export function filterProviders(rows: ProviderRow[], options?: ProviderQuery): ProviderRow[] {
  const search = options?.search?.toLowerCase();
  return rows
    .filter((row) => {
      if (options?.category && options.category !== 'all' && row.category !== options.category) return false;
      if (options?.status && row.verification_status !== options.status) return false;
      if (options?.district && options.district !== 'all' && row.district !== options.district) return false;
      if (search && !`${row.name} ${row.services} ${row.address} ${row.district}`.toLowerCase().includes(search)) return false;
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getContent(options?: ContentQuery): ContentRow[] {
  return filterContent(SAMPLE_CONTENT, options);
}

export function getContentBySlug(slug: string): ContentRow | null {
  return SAMPLE_CONTENT.find((item) => item.slug === slug) ?? null;
}

export function getProviders(options?: ProviderQuery): ProviderRow[] {
  return filterProviders(SAMPLE_PROVIDERS, options);
}

export function getProvider(id: number): ProviderRow | null {
  return SAMPLE_PROVIDERS.find((provider) => provider.id === id) ?? null;
}

export function getReferrals(status?: string): ReferralRow[] {
  return status && status !== 'all' ? SAMPLE_REFERRALS.filter((row) => row.status === status) : SAMPLE_REFERRALS;
}

export function getReferral(id: number): ReferralRow | null {
  return SAMPLE_REFERRALS.find((referral) => referral.id === id) ?? null;
}

export function getSettings(): Record<string, string> {
  return { ...SAMPLE_SETTINGS };
}

export function getAuditLogs(limit = 40): AuditRow[] {
  return [] as AuditRow[];
}

export function getDashboardStats(): DashboardStats {
  const settings = getSettings();
  const publishedContent = SAMPLE_CONTENT.filter((row) => row.status === 'published').length;
  const pendingContent = SAMPLE_CONTENT.filter((row) => row.status !== 'published').length;
  const providers = SAMPLE_PROVIDERS.length;
  const pendingProviders = SAMPLE_PROVIDERS.filter((row) => row.verification_status !== 'verified').length;
  const verifiedProviders = SAMPLE_PROVIDERS.filter((row) => row.verification_status === 'verified').length;
  const openReferrals = SAMPLE_REFERRALS.filter((row) => ['pending', 'received', 'in_progress', 'open'].includes(row.status)).length;
  return {
    totalUsers: Number(settings.base_total_users ?? 12540),
    totalReferrals: Number(settings.base_total_referrals ?? 284),
    totalProviders: Number(settings.base_total_providers ?? 120),
    totalReports: Number(settings.base_total_reports ?? 36),
    publishedContent,
    pendingContent,
    pendingProviders,
    openReferrals,
    verifiedRate: providers ? Math.round((verifiedProviders / providers) * 100) : 0,
    userGrowth: '+12%',
    referralGrowth: '+7%',
    providerGrowth: '+8%',
    reportGrowth: '+14%',
  };
}

export function getTopServices() {
  return [
    { label: 'Health Info', value: 35, color: '#3b82f6' },
    { label: 'Safe Support', value: 30, color: '#2fa36b' },
    { label: 'Legal Help', value: 20, color: '#b84bd3' },
    { label: 'Others', value: 15, color: '#8b7bd8' },
  ];
}

export function getEngagementSeries() {
  return [
    { label: 'Jan', value: 6200 },
    { label: 'Feb', value: 7300 },
    { label: 'Mar', value: 6800 },
    { label: 'Apr', value: 8200 },
    { label: 'May', value: 7600 },
    { label: 'Jun', value: 8540 },
  ];
}

export function getModuleUsage() {
  return [
    { label: 'Care & Wellness', value: 38, color: '#e93b74' },
    { label: 'Safe Support', value: 26, color: '#7b4bc9' },
    { label: 'Find Support', value: 19, color: '#3b82f6' },
    { label: 'Rights & Legal', value: 11, color: '#f0a32a' },
    { label: 'Feel Better', value: 6, color: '#2fa36b' },
  ];
}
