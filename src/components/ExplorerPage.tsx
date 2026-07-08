import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Sparkles } from 'lucide-react';
import { events, type EventItem } from '../data/events';

interface ExplorerPageProps {
  onBookNow: (eventId: string) => void;
}

const industryOptions = [
  { label: 'All', value: 'all' },
  { label: 'Business', value: 'business' },
  { label: 'Public Sector', value: 'public-sector' },
  { label: 'Sports', value: 'sports' },
  { label: 'Academic', value: 'academic' },
  { label: 'Nonprofit', value: 'nonprofit' },
  { label: 'Culture', value: 'culture' },
  { label: 'Technology', value: 'technology' },
  { label: 'Entertainment', value: 'entertainment' },
  { label: 'Faith Events', value: 'faith-events' },
];

const kenyaCounties = [
  'All Counties',
  'Bomet',
  'Bungoma',
  'Embu',
  'Garissa',
  'Homa Bay',
  'Isiolo',
  'Kajiado',
  'Kakamega',
  'Kericho',
  'Kiambu',
  'Kilifi',
  'Kirinyaga',
  'Kisii',
  'Kisumu',
  'Kitui',
  'Kwale',
  'Laikipia',
  'Lamu',
  'Machakos',
  'Makueni',
  'Mandera',
  'Marsabit',
  'Meru',
  'Migori',
  'Mombasa',
  'Murang\'a',
  'Nairobi',
  'Nakuru',
  'Nandi',
  'Narok',
  'Nyamira',
  'Nyandarua',
  'Nyeri',
  'Samburu',
  'Siaya',
  'Taita-Taveta',
  'Tana River',
  'Tharaka-Nithi',
  'Trans Nzoia',
  'Turkana',
  'Uasin Gishu',
  'Vihiga',
  'Wajir',
  'West Pokot',
].sort((a, b) => a.localeCompare(b));

function formatDateTime(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'Date TBA';
  return parsed.toLocaleString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getCategoryPrice(category: string): number {
  const priceMap: Record<string, number> = {
    business: 5500,
    'public-sector': 3000,
    sports: 2500,
    academic: 2800,
    culture: 2300,
    'faith-events': 1800,
    nonprofit: 2000,
    technology: 4000,
    entertainment: 4500,
    fashion: 3800,
    'food-festivals': 3200,
    others: 2600,
  };
  return priceMap[category] ?? 2500;
}

function getDateBucket(date: string): 'soonest' | 'weekend' | 'month' | 'later' {
  const target = new Date(date);
  const now = new Date();
  const difference = target.getTime() - now.getTime();
  const daysUntil = difference / (1000 * 60 * 60 * 24);

  if (daysUntil <= 7) return 'weekend';
  if (target.getMonth() === now.getMonth() && target.getFullYear() === now.getFullYear()) {
    return 'month';
  }
  return 'later';
}

export default function ExplorerPage({ onBookNow }: ExplorerPageProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedCounty, setSelectedCounty] = useState('All Counties');
  const [dateFilter, setDateFilter] = useState<'soonest' | 'weekend' | 'month'>('soonest');

  const filteredEvents = useMemo(() => {
    const lowerSearch = searchTerm.trim().toLowerCase();

    return events
      .filter((event) => {
        const matchQuery =
          !lowerSearch ||
          event.title.toLowerCase().includes(lowerSearch) ||
          event.description.toLowerCase().includes(lowerSearch);

        const matchIndustry =
          selectedIndustry === 'all' || event.category === selectedIndustry;

        const matchCounty =
          selectedCounty === 'All Counties' || event.county === selectedCounty;

        const matchDate =
          dateFilter === 'soonest' ||
          getDateBucket(event.date) === dateFilter ||
          (dateFilter === 'month' && getDateBucket(event.date) === 'month');

        return matchQuery && matchIndustry && matchCounty && matchDate;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [dateFilter, searchTerm, selectedCounty, selectedIndustry]);

  return (
    <section className="min-h-screen bg-[#F8F9FA] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0D5C4D]/10 px-3 py-1 text-sm font-semibold text-[#0D5C4D]">
                <Sparkles size={16} />
                Smart event discovery
              </div>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-[#1A2B27] sm:text-4xl">
                Explore the next big thing in Kenya
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Browse curated experiences by industry, location, and urgency. Your next unforgettable
                moment is just a tap away.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/create-event')}
              className="inline-flex items-center justify-center rounded-2xl bg-[#FF7A00] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF7A00]/25 transition-all hover:-translate-y-0.5 hover:bg-[#E06B00]"
            >
              Host an Event
            </button>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="flex-1">
                <span className="sr-only">Search events</span>
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by event title or vibe"
                  className="block w-full rounded-2xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm outline-none transition-all focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15"
                />
              </label>
              <label className="min-w-[220px]">
                <span className="sr-only">Select county</span>
                <select
                  value={selectedCounty}
                  onChange={(event) => setSelectedCounty(event.target.value)}
                  className="block w-full rounded-2xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm outline-none transition-all focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15"
                >
                  {kenyaCounties.map((county) => (
                    <option key={county} value={county}>
                      {county}
                    </option>
                  ))}
                </select>
              </label>
              <label className="min-w-[220px]">
                <span className="sr-only">Sort by date</span>
                <select
                  value={dateFilter}
                  onChange={(event) =>
                    setDateFilter(event.target.value as 'soonest' | 'weekend' | 'month')
                  }
                  className="block w-full rounded-2xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm outline-none transition-all focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15"
                >
                  <option value="soonest">Happening Soonest (Default)</option>
                  <option value="weekend">This Weekend</option>
                  <option value="month">Later This Month</option>
                </select>
              </label>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {industryOptions.map((industry) => {
                const isActive = selectedIndustry === industry.value;
                return (
                  <button
                    key={industry.value}
                    type="button"
                    onClick={() => setSelectedIndustry(industry.value)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#0D5C4D] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {industry.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => {
              const eventPrice = getCategoryPrice(event.category);
              return (
                <article
                  key={event.id}
                  onClick={() => onBookNow(event.id)}
                  className="group cursor-pointer overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#0D5C4D] backdrop-blur">
                      {event.category.replace('-', ' ')}
                    </div>
                  </div>
                  <div className="space-y-3 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF7EF] px-3 py-1 text-xs font-semibold text-[#FF7A00]">
                        <CalendarDays size={14} />
                        {formatDateTime(event.date)}
                      </div>
                      <span className="text-sm font-semibold text-[#0D5C4D]">KES {eventPrice.toLocaleString()}</span>
                    </div>
                    <h2 className="text-xl font-black tracking-tight text-[#1A2B27]">{event.title}</h2>
                    <p className="text-sm leading-6 text-slate-600">{event.description}</p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                        <MapPin size={14} />
                        {event.county}
                      </span>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D5C4D]">
                        Book now <ArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#0D5C4D]/10 text-2xl text-[#0D5C4D]">
              ✨
            </div>
            <h2 className="mt-5 text-2xl font-black text-[#1A2B27]">
              No events scheduled here yet.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
              Want to host the first one? Start a premium listing and bring your community together.
            </p>
            <button
              type="button"
              onClick={() => navigate('/create-event')}
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-[#FF7A00] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF7A00]/25 transition-all hover:-translate-y-0.5 hover:bg-[#E06B00]"
            >
              Create an Event
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
