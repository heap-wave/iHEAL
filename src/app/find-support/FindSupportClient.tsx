'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Crosshair, MapPin, MessageCircle, Navigation, Plus, Search } from 'lucide-react';
import { PhoneShell } from '@/components/PhoneShell';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BottomNav } from '@/components/BottomNav';
import { Segmented } from '@/components/ui';
import { ProviderChat } from '@/components/ProviderChat';
import { DISTRICTS } from '@/lib/accounts';
import { formatDate } from '@/lib/utils';
import type { ProviderRow } from '@/lib/types';

function OnlineBadge({ provider }: { provider: ProviderRow }) {
  const online = provider.is_online === 1;
  return (
    <span className={`inline-flex items-center gap-1 text-[8.5px] font-medium ${online ? 'text-[#2fa36b]' : 'text-ink-400'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-[#2fa36b]' : 'bg-[#a9a2bd]'}`} />
      {online
        ? 'Online now'
        : `Last seen ${formatDate(provider.last_seen, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
    </span>
  );
}

type UserLocation = { lat: number; lng: number; accuracy?: number };
type LocationStatus = 'idle' | 'loading' | 'ready' | 'error' | 'unsupported';

const FALLBACK_LOCATION: UserLocation = { lat: 8.484, lng: -13.23 };
const FIND_SUPPORT_CATEGORIES = ['Healthcare', 'Legal', 'Counselling', 'GBV Response', 'Sickle Cell'] as const;

function distanceKm(from: UserLocation, toLat: number | null, toLng: number | null): number {
  const lat = toLat ?? from.lat;
  const lng = toLng ?? from.lng;
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(lat - from.lat);
  const dLng = radians(lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.lat)) * Math.cos(radians(lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function mapPoint(lat: number | null, lng: number | null, center: UserLocation) {
  const pointLat = lat ?? center.lat;
  const pointLng = lng ?? center.lng;
  const spanLat = 0.08;
  const spanLng = 0.1;
  const x = ((pointLng - (center.lng - spanLng / 2)) / spanLng) * 100;
  const y = ((center.lat + spanLat / 2 - pointLat) / spanLat) * 100;
  return {
    x: Math.max(6, Math.min(94, x)),
    y: Math.max(6, Math.min(94, y)),
  };
}

function toTitleCase(value: string) {
  return value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function normalizeCategory(value: string | null | undefined) {
  if (!value) return '';
  const raw = value.trim();
  if (!raw) return '';
  const lower = raw.toLowerCase();
  const known = ['Healthcare', 'Legal', 'Counselling', 'Shelter', 'GBV Response', 'Family Planning', 'Mental Health', 'Child Protection', 'Sickle Cell'];
  const match = known.find((item) => item.toLowerCase() === lower);
  return match ?? toTitleCase(raw);
}

function FindSupportContent({ providers }: { providers: ProviderRow[] }) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [locationMessage, setLocationMessage] = useState('');
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(null);
  const [chatProvider, setChatProvider] = useState<ProviderRow | null>(null);

  const requestedCategories = useMemo(() => {
    const multi = (searchParams.get('categories') || '')
      .split(',')
      .map((value) => normalizeCategory(value))
      .filter(Boolean);
    const single = normalizeCategory(searchParams.get('category'));
    return Array.from(new Set([...(single ? [single] : []), ...multi]));
  }, [searchParams]);

  useEffect(() => {
    if (requestedCategories.length === 0) return;
    setSelectedCategory((current) => (requestedCategories.includes(normalizeCategory(current)) ? current : requestedCategories[0]));
  }, [requestedCategories]);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationStatus('unsupported');
      setLocationMessage('Live location is not available in this browser. Showing Freetown as the reference point.');
      return;
    }
    setLocationStatus('loading');
    setLocationMessage('Requesting your location…');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setLocationStatus('ready');
        setLocationMessage('Your live location was captured.');
      },
      (error) => {
        setLocationStatus('error');
        setLocationMessage(
          error.code === 1
            ? 'Location permission was declined. Showing Freetown as the reference point.'
            : 'We could not capture your location. Showing Freetown as the reference point.',
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  useEffect(() => {
    if (view === 'map' && locationStatus === 'idle') requestLocation();
  }, [view, locationStatus, requestLocation]);

  const categoryFilterSet = useMemo(() => {
    if (selectedCategory !== 'all') return new Set([normalizeCategory(selectedCategory)]);
    if (requestedCategories.length > 0) return new Set(requestedCategories);
    return null;
  }, [selectedCategory, requestedCategories]);

  const filteredProviders = useMemo(() => {
    let rows = providers;
    if (categoryFilterSet) {
      rows = rows.filter((provider) => categoryFilterSet.has(normalizeCategory(provider.category)));
    }
    if (selectedDistrict !== 'all') {
      rows = rows.filter((provider) => provider.district === selectedDistrict);
    }
    if (!search.trim()) return rows;
    const q = search.trim().toLowerCase();
    return rows.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      (p.services && p.services.toLowerCase().includes(q)) ||
      (p.address && p.address.toLowerCase().includes(q))
    );
  }, [providers, search, categoryFilterSet, selectedDistrict]);

  const center = location ?? FALLBACK_LOCATION;
  const providersWithDistance = useMemo(
    () =>
      filteredProviders
        .map((provider) => ({ ...provider, computedDistance: distanceKm(center, provider.lat, provider.lng) }))
        .sort((a, b) => a.computedDistance - b.computedDistance),
    [filteredProviders, center.lat, center.lng],
  );

  const selectedProvider = providersWithDistance.find((provider) => provider.id === selectedProviderId) ?? null;
  const categoryOptions = useMemo(() => {
    const base = requestedCategories.length > 0 ? requestedCategories : Array.from(FIND_SUPPORT_CATEGORIES);
    return [
      { value: 'all', label: requestedCategories.length > 0 ? 'All health services' : 'All Services' },
      ...base.map((category) => ({ value: category, label: category })),
    ];
  }, [requestedCategories]);

  return (
    <PhoneShell statusTone="dark">
      <ScreenHeader
        title="Find Support"
        backHref="/home"
        right={
          <Link
            href="/referral/new"
            className="flex h-9 shrink-0 items-center gap-1 rounded-xl px-2.5 text-[10.5px] font-semibold text-white/90 hover:bg-white/10"
            aria-label="New referral"
          >
            <Plus size={19} /> New
          </Link>
        }
      />
      <div className="app-scroll bg-white">
        <div className="mx-auto max-w-[1200px] px-4 pb-6 pt-4 sm:px-8 sm:pt-6">
          <div className="mb-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
              {categoryOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === option.value}
                  aria-pressed={selectedCategory === option.value}
                  onClick={() => setSelectedCategory(option.value)}
                  className={`rounded-full border px-3 py-2 text-[10.5px] font-semibold leading-none transition-colors ${
                    selectedCategory === option.value
                      ? 'border-brand-700 bg-brand-700 text-white'
                      : 'border-[#e6e2f1] bg-white text-ink-600 hover:bg-brand-50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
              <div>
                <label htmlFor="district-filter" className="mb-1 block text-[10px] font-semibold text-ink-600">Select District</label>
                <select
                  id="district-filter"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="input h-[42px] w-full bg-[#f5f4fb] text-[12px]"
                  aria-label="Select District"
                >
                  <option value="all">All Districts</option>
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="provider-search" className="mb-1 block text-[10px] font-semibold text-ink-600">Search</label>
                <input
                  id="provider-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search providers…"
                  className="input w-full h-[42px] bg-[#f5f4fb] text-[12px]"
                  aria-label="Search providers"
                />
              </div>
            </div>
            <Segmented
              className="mt-2"
              value={view}
              onChange={setView}
              options={[
                { value: 'list' as const, label: 'List' },
                { value: 'map' as const, label: 'Map' },
              ]}
            />
          </div>

          {view === 'map' ? (
            <div>
              <div className="card mb-3 p-3">
                <div className="flex flex-col items-start gap-3 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-ink-900">
                      {locationStatus === 'ready' ? 'Live location captured' : 'Finding services near you'}
                    </p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-500">{locationMessage}</p>
                    {location && (
                      <p className="mt-1 text-[9px] text-ink-400">
                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                        {location.accuracy ? ` · ±${Math.round(location.accuracy)}m` : ''}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-soft shrink-0 text-[9.5px]"
                    onClick={requestLocation}
                    disabled={locationStatus === 'loading'}
                  >
                    <Crosshair size={13} /> {locationStatus === 'loading' ? 'Locating…' : 'Use my location'}
                  </button>
                </div>
              </div>

              <div className="relative h-[260px] overflow-hidden rounded-[18px] border border-[#e6e2f1] bg-[#eef3f6]">
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <rect width="100" height="100" fill="#eef3f6" />
                  <path d="M0 22 H100 M0 50 H100 M0 78 H100 M18 0 V100 M45 0 V100 M72 0 V100" stroke="#dce5ea" strokeWidth="0.6" />
                  <path d="M-5 84 C18 70 28 72 45 56 S75 38 105 26" stroke="#cfd9e2" strokeWidth="3.2" fill="none" />
                  <path d="M-5 34 C22 38 36 26 55 34 S82 52 105 48" stroke="#dce3e9" strokeWidth="2.2" fill="none" />
                  <path d="M30 -5 C34 20 52 32 50 58 S62 82 58 105" stroke="#dce3e9" strokeWidth="2.2" fill="none" />
                  <circle cx="50" cy="50" r="20" fill="none" stroke="#d7e2e8" strokeWidth="0.5" strokeDasharray="2 2" />
                </svg>

                {providersWithDistance.map((provider) => {
                  const point = mapPoint(provider.lat, provider.lng, center);
                  const isSelected = provider.id === selectedProviderId;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      aria-label={`Show ${provider.name}`}
                      title={`${provider.name} · ${provider.computedDistance} km`}
                      className={`absolute -translate-x-1/2 -translate-y-full rounded-full p-1 transition-transform ${isSelected ? 'scale-125' : 'hover:scale-110'}`}
                      style={{ left: `${point.x}%`, top: `${point.y}%` }}
                      onClick={() => setSelectedProviderId(provider.id)}
                    >
                      <MapPin size={isSelected ? 24 : 20} fill={isSelected ? '#e93b74' : '#fff'} className="text-[#e93b74] drop-shadow" />
                    </button>
                  );
                })}

                <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                  <span className="absolute -inset-3 animate-ping rounded-full bg-[#3b82f6]/20" />
                  <span className="relative block h-4 w-4 rounded-full border-[3px] border-white bg-[#3b82f6] shadow-md" />
                </div>
                <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-1 text-[8.5px] font-medium text-ink-600 shadow-sm">
                  {location ? 'Your location' : 'Freetown reference point'}
                </div>
                <div className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-1 text-[8.5px] font-medium text-ink-600 shadow-sm">
                  {providersWithDistance.length} services
                </div>
              </div>

              {selectedProvider && (
                <div className="card mt-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[12px] font-semibold text-ink-900">{selectedProvider.name}</h3>
                      <p className="mt-0.5 text-[9.5px] text-ink-500">{selectedProvider.address} · {selectedProvider.computedDistance} km away</p>
                      <div className="mt-1"><OnlineBadge provider={selectedProvider} /></div>
                    </div>
                    <button type="button" className="text-ink-400" aria-label="Close service details" onClick={() => setSelectedProviderId(null)}>×</button>
                  </div>
                  <p className="mt-2 text-[10px] leading-relaxed text-ink-500">{selectedProvider.description}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 min-[340px]:grid-cols-3">
                    <a href={`tel:${selectedProvider.phone.replace(/\s/g, '')}`} className="btn btn-soft text-[9.5px]">Call</a>
                    <button type="button" className="btn btn-soft text-[9.5px]" onClick={() => setChatProvider(selectedProvider)}>
                      <MessageCircle size={12} /> {selectedProvider.is_online === 1 ? 'Chat' : 'Message'}
                    </button>
                    <Link href={`/referral/new?provider=${selectedProvider.id}`} className="btn btn-primary text-[9.5px]">Refer</Link>
                  </div>
                </div>
              )}

              <h2 className="mb-2 mt-4 flex items-center gap-1.5 text-[13px] font-bold text-ink-900">
                <Navigation size={14} className="text-brand-600" /> Nearest services
              </h2>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                {providersWithDistance.slice(0, 6).map((provider) => (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => setSelectedProviderId(provider.id)}
                    className="card flex w-full items-center gap-3 p-3 text-left"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><MapPin size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-semibold text-ink-900">{provider.name}</span>
                      <span className="block truncate text-[9px] text-ink-500">{provider.category} · {provider.computedDistance} km</span>
                      <span className="mt-0.5 block"><OnlineBadge provider={provider} /></span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {providersWithDistance.map((provider) => (
                <div
                  key={provider.id}
                  className="card rounded-xl px-4 py-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-brand-50 flex items-center justify-center">
                      <MapPin size={20} className="text-brand-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[13px] font-semibold text-ink-900 line-clamp-1">{provider.name}</h3>
                      <p className="text-[10px] text-ink-500 line-clamp-1">{provider.category}</p>
                      <p className="text-[9px] text-ink-400">{provider.computedDistance} km away · {provider.district}</p>
                      <div className="mt-1"><OnlineBadge provider={provider} /></div>
                    </div>
                  </div>
                  <p className="text-[10.5px] leading-relaxed text-ink-500 mt-2 line-clamp-2">
                    {provider.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="text-[8.5px] px-2 py-1 rounded bg-brand-100 text-brand-700">
                      {provider.hours}
                    </span>
                    {provider.open_now === 1 && (
                      <span className="text-[8.5px] px-2 py-1 rounded bg-green-100 text-green-800">
                        Open now
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                    <button
                      type="button"
                      className="btn btn-soft text-[10.5px]"
                      onClick={() => setChatProvider(provider)}
                    >
                      <MessageCircle size={13} /> {provider.is_online === 1 ? 'Chat now' : 'Leave message'}
                    </button>
                    <Link
                      href={`/referral/new?provider=${provider.id}`}
                      className="btn btn-primary text-[10.5px]"
                    >
                      Request Referral
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {providersWithDistance.length === 0 && (
            <div className="py-12 text-center text-ink-500">
              <MapPin size={48} className="mx-auto mb-3 opacity-50" />
              <p>No providers found matching your search.</p>
              <p className="mt-2 text-[10px]">Try adjusting your search terms or selecting a different service category.</p>
            </div>
          )}
        </div>
      </div>

      <ProviderChat provider={chatProvider} open={chatProvider !== null} onClose={() => setChatProvider(null)} />
      <BottomNav />
    </PhoneShell>
  );
}

export default function FindSupportClient({ providers }: { providers: ProviderRow[] }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-[12px] font-medium text-ink-400">
          Loading…
        </div>
      }
    >
      <FindSupportContent providers={providers} />
    </Suspense>
  );
}