import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Activity, AlertTriangle, ArrowRight, Baby, CalendarHeart, ChevronRight, ClipboardList, Clock3, Dna, Droplet, HeartPulse, ShieldCheck } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { getContentMerged } from '@/lib/server-data';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const TOPICS: Record<
  string,
  { title: string; category: string; blurb: string; icon: typeof Droplet; bg: string; fg: string }
> = {
  'menstrual-health': {
    title: 'Menstrual Health',
    category: 'Menstrual Health',
    blurb: 'Clear, judgement-free guidance for your period and your body.',
    icon: Droplet,
    bg: '#fde7ef',
    fg: '#e93b74',
  },
  'reproductive-health': {
    title: 'Reproductive Health',
    category: 'Reproductive Health',
    blurb: 'Understand your options and the care you can ask for.',
    icon: HeartPulse,
    bg: '#e3effd',
    fg: '#3b82f6',
  },
  'family-planning': {
    title: 'Family Planning',
    category: 'Family Planning',
    blurb: 'Plan your future with accurate, non-judgemental information.',
    icon: CalendarHeart,
    bg: '#fdf1da',
    fg: '#e0961f',
  },
  'uterine-health': {
    title: 'Uterine Health',
    category: 'Uterine Health',
    blurb: 'Understand your womb, common conditions and when to get checked.',
    icon: Activity,
    bg: '#f7e6fb',
    fg: '#b84bd3',
  },
  'maternal-health': {
    title: 'Maternal Health',
    category: 'Maternal Health',
    blurb: 'Care before, during and after pregnancy — and when to seek help.',
    icon: Baby,
    bg: '#eee7fb',
    fg: '#7b4bc9',
  },
  'sickle-cell': {
    title: 'Sickle Cell',
    category: 'Sickle Cell',
    blurb: 'Understand sickle cell disease, manage pain crises and live well — for you and your family.',
    icon: Dna,
    bg: '#fdecef',
    fg: '#c62857',
  },
};

const UTERINE_SECTIONS = [
  {
    title: 'Common Uterine Conditions',
    items: [
      { label: 'Fibroids', text: 'Non-cancerous growths in or on the womb. They can cause heavy periods, pelvic pressure or no symptoms at all.' },
      { label: 'Endometriosis', text: 'When tissue like the womb lining grows outside the womb, often causing painful periods, pain during sex or difficulty getting pregnant.' },
      { label: 'Adenomyosis', text: 'When womb lining tissue grows into the muscle of the womb, which can make periods heavy, long or painful.' },
      { label: 'Polyps or hyperplasia', text: 'Polyps are small growths on the womb lining. Hyperplasia is an overgrowth of that lining and sometimes needs prompt care, especially after menopause.' },
      { label: 'Prolapse', text: 'When the womb drops from its usual position, sometimes felt as pelvic heaviness or a lump in the vagina.' },
      { label: 'Infections and cancers', text: 'Infections can cause unusual discharge or pain. Cervical and uterine cancers may have no early signs, so screening and check-ups matter.' },
    ],
  },
  {
    title: 'Signs That Warrant a Check-Up',
    items: [
      { label: 'Bleeding changes', text: 'Very heavy periods, bleeding between periods, bleeding after sex or any bleeding after menopause.' },
      { label: 'Ongoing pain', text: 'Pelvic pain, painful periods that are getting worse, or pain during sex.' },
      { label: 'New symptoms', text: 'A new lump, swelling, persistent discharge, fever, or a feeling of pelvic heaviness.' },
      { label: 'Fertility concerns', text: 'Difficulty getting pregnant or repeated pregnancy loss deserves supportive assessment.' },
    ],
  },
  {
    title: 'Supporting Uterine Health',
    items: [
      { label: 'Keep check-ups', text: 'Ask about cervical screening and discuss any changes in your periods, pain or discharge with a health worker.' },
      { label: 'Practise safer sex', text: 'Condoms lower the risk of infections that can affect the reproductive organs.' },
      { label: 'Track your pattern', text: 'Use the Cycle Tracker to notice changes in bleeding, pain and symptoms over time.' },
      { label: 'Seek care early', text: 'Most uterine conditions are treatable. Early assessment can relieve symptoms and rule out serious causes.' },
    ],
  },
];

const SICKLE_SECTIONS = [
  {
    title: 'What sickle cell means',
    items: [
      { label: 'An inherited blood condition', text: 'Sickle cell disease affects haemoglobin, the part of red blood cells that carries oxygen. Sickled cells can block small blood vessels and cause pain, anaemia and other problems.' },
      { label: 'Not contagious', text: 'You cannot catch sickle cell from someone else. It is passed through genes from both parents.' },
      { label: 'Trait and disease are different', text: 'A person with sickle cell trait (AS) usually has no symptoms but can pass the gene on. A person with disease (SS) has two sickle genes and usually needs regular care.' },
      { label: 'Care makes a difference', text: 'Regular check-ups, early treatment of infection and pain, safe hydration and support help many people with sickle cell live full lives.' },
    ],
  },
  {
    title: 'Get urgent help now if someone has',
    items: [
      { label: 'Fever of 38°C or higher', text: 'Especially a child. Fever can be a sign of serious infection and needs care straight away.' },
      { label: 'Severe pain not relieved', text: 'Sudden, severe pain in the bones, chest, back, belly, arms or legs that usual medicine does not control.' },
      { label: 'Breathing or chest problems', text: 'Difficulty breathing, chest pain or a new cough can be signs of acute chest syndrome.' },
      { label: 'Stroke or seizure signs', text: 'Sudden weakness, numbness, confusion, slurred speech, loss of vision or a seizure.' },
      { label: 'Sudden paleness or fainting', text: 'Extreme tiredness, a swollen hard belly, or fainting may mean a dangerous drop in blood count.' },
      { label: 'Priapism', text: 'An erection lasting more than 4 hours is a medical emergency.' },
    ],
  },
  {
    title: 'Everyday care',
    items: [
      { label: 'Stay hydrated', text: 'Drink water throughout the day, especially in hot weather and during exercise.' },
      { label: 'Prevent infections', text: 'Keep vaccinations up to date, treat fevers early, take preventive medicines when prescribed and sleep under a treated net to prevent malaria.' },
      { label: 'Keep check-ups', text: 'See a health worker regularly, even when you feel well. Ask about medicines such as hydroxyurea and whether they are right for you.' },
      { label: 'Plan for crises', text: 'Ask your health worker to write a pain plan, including which medicines to use and where to go for urgent care.' },
    ],
  },
  {
    title: 'Family, pregnancy and children',
    items: [
      { label: 'Testing', text: 'A simple blood test can show whether someone has sickle cell trait or disease. Ask a health worker where testing is available.' },
      { label: 'Pregnancy', text: 'Pregnancy with sickle cell needs planning and regular antenatal care. Talk to a health worker before pregnancy where possible.' },
      { label: 'Children', text: 'Early testing and simple care — including penicillin for young children when prescribed — protects against serious infections.' },
      { label: 'Support', text: 'Peer support and counselling help people and families cope with pain, stigma and worry.' },
    ],
  },
];

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const meta = TOPICS[topic];
  if (!meta) notFound();
  const articles = getContentMerged({ module: 'CARE_WELLNESS', status: 'published', category: meta.category });
  const Icon = meta.icon;

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader title={meta.title} backHref="/care" />
      <div className="app-scroll bg-[#f7f6fd]">
        <div className="px-4 pb-6 pt-4">
          <div className="card flex items-center gap-4 p-4">
            <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full" style={{ background: meta.bg, color: meta.fg }}>
              <Icon size={24} fill={topic === 'menstrual-health' ? meta.fg : 'none'} />
            </span>
            <p className="text-[11px] leading-relaxed text-ink-500">{meta.blurb}</p>
          </div>

          {topic === 'uterine-health' && (
            <div className="mt-5 space-y-3">
              {UTERINE_SECTIONS.map((section) => (
                <section key={section.title} className="card p-4">
                  <h2 className="text-[13px] font-bold text-ink-900">{section.title}</h2>
                  <div className="mt-3 space-y-3">
                    {section.items.map((item) => (
                      <div key={item.label} className="flex gap-2.5">
                        <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#b84bd3]" />
                        <p className="text-[10.5px] leading-relaxed text-ink-500">
                          <span className="font-semibold text-ink-900">{item.label}:</span> {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {topic === 'sickle-cell' && (
            <div className="mt-5 space-y-3">
              <Link
                href="/care/sickle-cell/tracker"
                className="flex items-center gap-3 rounded-[16px] bg-brand-900 px-4 py-4 text-white"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <ClipboardList size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold">Pain, crisis & medication tracker</span>
                  <span className="mt-0.5 block text-[9.5px] text-white/70">Log pain, track medications, and get refill reminders privately.</span>
                </span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/find-support?category=Sickle%20Cell"
                className="card card-press flex items-center gap-3 p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fdecef] text-[#c62857]">
                  <HeartPulse size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold text-ink-900">Find sickle cell support</span>
                  <span className="mt-0.5 block text-[9.5px] text-ink-500">Support groups, clinics and referral services near you.</span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[#b3adc7]" />
              </Link>

              <div className="rounded-[16px] border border-[#f6dada] bg-[#fdf1f1] p-4">
                <div className="flex items-center gap-2 text-[#b3261e]">
                  <AlertTriangle size={16} />
                  <h2 className="text-[12.5px] font-bold">Emergency signs</h2>
                </div>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7a3a35]">
                  Fever of 38°C or higher, severe pain that will not settle, trouble breathing, stroke signs, a swollen hard belly or
                  sudden paleness need urgent care. Go to the nearest health facility or call 999 or 112. Do not wait.
                </p>
              </div>

              {SICKLE_SECTIONS.map((section) => (
                <section key={section.title} className="card p-4">
                  <h2 className="text-[13px] font-bold text-ink-900">{section.title}</h2>
                  <div className="mt-3 space-y-3">
                    {section.items.map((item) => (
                      <div key={item.label} className="flex gap-2.5">
                        <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c62857]" />
                        <p className="text-[10.5px] leading-relaxed text-ink-500">
                          <span className="font-semibold text-ink-900">{item.label}:</span> {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          <h2 className="mb-2.5 mt-5 text-[14px] font-bold text-ink-900">
            {topic === 'sickle-cell' ? 'Sickle cell articles' : 'Reviewed articles'}
          </h2>
          <div className="space-y-2.5">
            {articles.map((article) => (
              <Link key={article.id} href={`/article/${article.slug}`} className="card card-press block p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[13px] font-semibold leading-snug text-ink-900">{article.title}</h3>
                  <ChevronRight size={16} className="mt-0.5 shrink-0 text-[#b3adc7]" />
                </div>
                <p className="mt-1 text-[10.5px] leading-relaxed text-ink-500">{article.excerpt}</p>
                <div className="mt-2.5 flex items-center gap-3 text-[9px] text-ink-500">
                  <span className="inline-flex items-center gap-1"><Clock3 size={11} /> {article.read_minutes} min read</span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={11} className={article.review_date ? 'text-[#2fa36b]' : 'text-[#c99b45]'} />
                    {article.review_date ? `Reviewed ${formatDate(article.review_date, { month: 'short', year: 'numeric' })}` : 'Pending clinical review'}
                  </span>
                </div>
              </Link>
            ))}
            {articles.length === 0 && (
              <div className="card p-6 text-center text-[11.5px] text-ink-500">New articles are being reviewed. Please check back soon.</div>
            )}
          </div>

          <Link
            href={topic === 'sickle-cell' ? '/find-support?category=Sickle Cell' : '/find-support?category=Healthcare'}
            className="mt-4 flex items-center justify-between rounded-[16px] bg-brand-900 px-4 py-4 text-white"
          >
            <span>
              <span className="block text-[12px] font-semibold">{topic === 'sickle-cell' ? 'Find sickle cell support' : 'Speak to a health worker'}</span>
              <span className="mt-0.5 block text-[9.5px] text-white/70">
                {topic === 'sickle-cell'
                  ? 'Support groups, clinics and referral services near you.'
                  : 'Find verified healthcare support services near you.'}
              </span>
            </span>
            <ArrowRight size={17} />
          </Link>

          <p className="mt-4 px-3 text-center text-[9px] leading-relaxed text-ink-500">
            This is health education, not a diagnosis. A qualified health worker can advise you about your own situation.
          </p>
        </div>
      </div>
      <BottomNav />
    </PhoneShell>
  );
}
