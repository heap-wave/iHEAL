export type ContentRow = {
  id: number;
  title: string;
  slug: string;
  module: string;
  category: string;
  excerpt: string;
  body: string;
  status: string;
  author: string;
  reviewer: string | null;
  review_date: string | null;
  next_review_date: string | null;
  read_minutes: number;
  icon: string | null;
  tone: string | null;
  views: number;
  published_at: string;
  updated_at: string;
};

export type ProviderRow = {
  id: number;
  name: string;
  category: string;
  description: string;
  address: string;
  district: string;
  community: string | null;
  phone: string;
  email: string | null;
  hours: string;
  distance_km: number | null;
  open_now: number;
  lat: number | null;
  lng: number | null;
  services: string;
  languages: string;
  eligibility: string | null;
  referral_procedure: string | null;
  verification_status: string;
  verification_date: string | null;
  verified_by: string | null;
  is_online: number;
  last_seen: string;
  created_at: string;
};

export type ReferralRow = {
  id: number;
  reference: string;
  user_name: string;
  service: string;
  provider_id: number | null;
  provider_name: string | null;
  status: string;
  preferred_contact: string;
  contact_value: string | null;
  notes: string | null;
  consent: number;
  date: string;
  created_at: string;
  updated_at: string;
};

export type AuditRow = {
  id: number;
  actor: string;
  action: string;
  entity: string | null;
  detail: string | null;
  created_at: string;
};

export type DashboardStats = {
  totalUsers: number;
  totalReferrals: number;
  totalProviders: number;
  totalReports: number;
  publishedContent: number;
  pendingContent: number;
  pendingProviders: number;
  openReferrals: number;
  verifiedRate: number;
  userGrowth: string;
  referralGrowth: string;
  providerGrowth: string;
  reportGrowth: string;
};

export { getDashboardStats } from '@/lib/data';

export const MODULES = [
  {
    key: 'CARE_WELLNESS',
    title: 'Care & Wellness',
    short: 'Health information, cycle tracking and trusted care.',
    href: '/care',
    icon: 'heart',
    tone: 'pink',
  },
  {
    key: 'SAFE_SUPPORT',
    title: 'Safe Support',
    short: 'Confidential help for violence, harassment and abuse.',
    href: '/safe-support',
    icon: 'shield',
    tone: 'blue',
  },
  {
    key: 'CHOICES_PLANNING',
    title: 'Choices & Planning',
    short: 'Family planning and reproductive choices.',
    href: '/choices',
    icon: 'calendarHeart',
    tone: 'amber',
  },
  {
    key: 'FEEL_BETTER',
    title: 'Feel Better',
    short: 'Emotional wellbeing, coping tools and support.',
    href: '/feel-better',
    icon: 'flower',
    tone: 'green',
  },
  {
    key: 'RIGHTS_LEGAL',
    title: 'Rights & Legal Help',
    short: 'Know your rights and find legal assistance.',
    href: '/rights',
    icon: 'scale',
    tone: 'violet',
  },
  {
    key: 'FIND_SUPPORT',
    title: 'Find Support',
    short: 'Verified health, legal and protection services.',
    href: '/find-support',
    icon: 'mapPin',
    tone: 'amber',
  },
] as const;

export const MODULE_LABEL: Record<string, string> = {
  CARE_WELLNESS: 'Care & Wellness',
  SAFE_SUPPORT: 'Safe Support',
  CHOICES_PLANNING: 'Choices & Planning',
  FEEL_BETTER: 'Feel Better',
  RIGHTS_LEGAL: 'Rights & Legal Help',
  FIND_SUPPORT: 'Find Support',
};

export const REFERRAL_STATUSES = [
  'pending',
  'received',
  'in_progress',
  'completed',
  'closed',
] as const;

export type ReferralStatus = (typeof REFERRAL_STATUSES)[number];

export const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  received: 'Received',
  in_progress: 'In Progress',
  completed: 'Completed',
  closed: 'Closed',
};

export const PROVIDER_CATEGORIES = [
  'Healthcare',
  'Legal',
  'Counselling',
  'GBV Response',
  'Family Planning',
  'Child Protection',
  'Shelter',
  'Mental Health',
  'Sickle Cell',
] as const;
