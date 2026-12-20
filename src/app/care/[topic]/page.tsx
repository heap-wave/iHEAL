import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Activity, ArrowRight, Baby, CalendarHeart, ChevronRight, Clock3, Droplet, HeartPulse, ShieldCheck } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { getContent } from '@/lib/data';
import { formatDate } from '@/lib/utils';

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

export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const meta = TOPICS[topic];
  if (!meta) notFound();
  const articles = getContent({ module: 'CARE_WELLNESS', status: 'published', category: meta.category });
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

          <h2 className="mb-2.5 mt-5 text-[14px] font-bold text-ink-900">Reviewed articles</h2>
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
                  <span className="inline-flex items-center gap-1"><ShieldCheck size={11} className="text-[#2fa36b]" /> Reviewed {article.review_date ? formatDate(article.review_date, { month: 'short', year: 'numeric' }) : ''}</span>
                </div>
              </Link>
            ))}
            {articles.length === 0 && (
              <div className="card p-6 text-center text-[11.5px] text-ink-500">New articles are being reviewed. Please check back soon.</div>
            )}
          </div>

          <Link href="/find-support?category=Healthcare" className="mt-4 flex items-center justify-between rounded-[16px] bg-brand-900 px-4 py-4 text-white">
            <span>
              <span className="block text-[12px] font-semibold">Speak to a health worker</span>
              <span className="mt-0.5 block text-[9.5px] text-white/70">Find verified healthcare support services near you.</span>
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
