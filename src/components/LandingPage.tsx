import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { events } from '../data/events';
import { 
  Layers, 
  Calendar, 
  CheckCircle2, 
  MapPin, 
  BarChart3, 
  ArrowRight 
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
  onNavigateToCategory: (category: string) => void;
  onNavigateToCreateEvent: () => void;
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

export default function LandingPage({
  onNavigateToLogin,
  onNavigateToSignup,
  onNavigateToCategory,
  onNavigateToCreateEvent,
}: LandingPageProps) {
  const navigate = useNavigate();

  const teaserEvents = useMemo(() => {
    return [...events]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  }, []);

  const formatEventDate = (date: string) => {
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
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A2B27] font-sans antialiased selection:bg-[#FF7A00] selection:text-white">

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-start pt-24 overflow-hidden bg-[#1A2B27]">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=2000" 
            alt="Kenyan Live Event Crowds" 
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A2B27] via-[#1A2B27]/80 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 w-full relative z-10 py-12">
          <div className="max-w-2xl backdrop-filter backdrop-blur-md bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl transform transition-transform duration-500 hover:scale-[1.01]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/30 mb-6 tracking-wide uppercase">
              Now Live Across Kenya
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tight mb-6">
              Bringing Kenya’s Biggest <span className="text-[#FF7A00]">Moments</span> to Life.
            </h1>
            <p className="text-white/80 text-base md:text-lg font-normal leading-relaxed mb-8 text-justify">
              Great experiences deserve packed spaces. From high-stakes corporate summits in Nairobi to impactful professional workshops across the counties—whether you’re launching an underground music festival, an intimate tech meetup, or a premium industry expo—plannitKenya turns your vision into reality. We bridge the gap between passionate organizers and eager crowds with a seamless, intuitive ticketing ecosystem built for the diverse pulse of modern Kenya.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a href="#explore" className="bg-[#FF7A00] hover:bg-[#E06B00] text-white font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-[#FF7A00]/30 group">
                Explore Events
                <ArrowRight size={18} className="transform transition-transform group-hover:translate-x-1" />
              </a>
              <button 
                onClick={onNavigateToCreateEvent}
                className="border-2 border-white/30 hover:border-white text-white hover:bg-white/10 font-bold px-8 py-4 rounded-xl flex items-center justify-center transition-all duration-200"
              >
                Create an Event
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-24 bg-[#F8F9FA] border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-[#1A2B27] tracking-tight mb-4">
              Host or Attend: Simplified Execution
            </h2>
            <p className="text-gray-600 text-lg">
              We eliminated structural transaction bottlenecks so you can focus on building outstanding local event environments.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#0D5C4D]/10 flex items-center justify-center text-[#0D5C4D] mb-6">
                <Layers size={24} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#1A2B27] mb-6">Create an Event</h3>
              <ul className="space-y-6 mb-8">
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#0D5C4D] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">1. Setup Details</h4>
                    <p className="text-gray-600 text-sm">Input venue logistics, set date blocks, and customize matching layout visuals.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#0D5C4D] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">2. Set Ticket Tiers</h4>
                    <p className="text-gray-600 text-sm">Design Early Bird, Regular, or Premium VIP admission access frameworks effortlessly.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#0D5C4D] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">3. Launch & Track</h4>
                    <p className="text-gray-600 text-sm">Generate your event URL immediately and watch dynamic occupancy counts scale live.</p>
                  </div>
                </li>
              </ul>
              <button 
                onClick={onNavigateToSignup}
                className="w-full bg-[#0D5C4D] hover:bg-[#0A473B] text-white font-bold py-3.5 px-6 rounded-xl transition-colors shadow-md shadow-[#0D5C4D]/10"
              >
                Create Event
              </button>
            </div>

            <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#FF7A00]/10 flex items-center justify-center text-[#FF7A00] mb-6">
                <Calendar size={24} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#1A2B27] mb-6">Book an Event</h3>
              <ul className="space-y-6 mb-8">
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#FF7A00] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">1. Browse Local Events</h4>
                    <p className="text-gray-600 text-sm">Explore interactive dashboards sorted by locations, county clusters, or genres.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#FF7A00] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">2. Secure Checkout</h4>
                    <p className="text-gray-600 text-sm">Authenticate checkouts seamlessly via instant mobile wallets or card channels.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 className="text-[#FF7A00] shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-bold text-[#1A2B27]">3. Get Instant Ticket</h4>
                    <p className="text-gray-600 text-sm">Receive immutable secured passes instantly via SMS, email dashboard entries, or QR print sheets.</p>
                  </div>
                </li>
              </ul>
              <a 
                href="#explore"
                className="block text-center w-full bg-white hover:bg-gray-50 text-[#1A2B27] font-bold py-3.5 px-6 rounded-xl border-2 border-gray-200 transition-colors"
              >
                Book Events
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO GRID EXPLORE SECTION */}
      <section id="explore" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-[1.75rem] bg-[#F8F9FA] p-6 md:col-span-1">
              <div>
                <span className="text-sm font-bold text-[#0D5C4D] tracking-wider uppercase mb-3 block">Industry ready</span>
                <h2 className="max-w-md text-3xl font-black tracking-tight text-[#1A2B27] md:text-4xl">
                  Built for every crowd, format, and moment
                </h2>
                <p className="mt-6 max-w-sm text-base leading-relaxed text-[#4C5B57]">
                  From intimate workshops to large public experiences, the platform adapts to the way different teams plan, promote, and manage events.
                </p>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex flex-col gap-y-6 md:mt-0">
                  <button type="button" onClick={() => onNavigateToCategory('business')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800" alt="Business Summit" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Business &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('public-sector')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800" alt="County Councils" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Public sector &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('sports')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=600" alt="Sporting Event" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Sports &rarr;</h3>
                    </div>
                  </button>
                </div>
                <div className="flex flex-col gap-y-6 md:mt-8">
                  <button type="button" onClick={() => onNavigateToCategory('academic')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=600" alt="Academic" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Academic &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('culture')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=600" alt="Cultural Gala" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Culture &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('faith-events')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&q=80&w=700" alt="Faith Gathering" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Faith events &rarr;</h3>
                    </div>
                  </button>
                </div>
                <div className="flex flex-col gap-y-6 md:mt-4">
                  <button type="button" onClick={() => onNavigateToCategory('nonprofit')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=700" alt="Nonprofit Event" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Nonprofit &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('technology')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=700" alt="Tech Meetup" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Technology &rarr;</h3>
                    </div>
                  </button>
                  <button type="button" onClick={() => onNavigateToCategory('entertainment')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                    <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800" alt="Entertainment" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                      <h3 className="text-xl font-semibold text-white">Entertainment &rarr;</h3>
                    </div>
                  </button>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <button type="button" onClick={() => onNavigateToCategory('fashion')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                  <img src="https://images.unsplash.com/photo-1511576661531-b34d7da5d0bb?auto=format&fit=crop&q=80&w=700" alt="Fashion Showcase" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                    <h3 className="text-xl font-semibold text-white">Fashion &rarr;</h3>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigateToCategory('food-festivals')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                  <img src="https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&q=80&w=700" alt="Food Festival" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                    <h3 className="text-xl font-semibold text-white">Food festivals &rarr;</h3>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigateToCategory('others')} className="relative min-h-[190px] w-full overflow-hidden rounded-[1.75rem] shadow-sm group text-left">
                  <img src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=700" alt="Other Events" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end">
                    <h3 className="text-xl font-semibold text-white">Others &rarr;</h3>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UPCOMING EVENTS TEASER */}
      <section className="border-t border-slate-200 bg-[#F8F9FA] py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#FF7A00]">
                Upcoming moments
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1A2B27] sm:text-4xl">
                Moments Happening Next
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#1A2B27] transition-all hover:border-[#FF7A00] hover:text-[#FF7A00]"
            >
              Explore More Events →
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-2">
            {teaserEvents.map((event) => (
              <article
                key={event.id}
                className="min-w-[280px] max-w-[280px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <img src={event.image} alt={event.title} className="h-40 w-full object-cover" />
                <div className="space-y-3 p-4">
                  <div className="inline-flex rounded-full bg-[#0D5C4D]/10 px-3 py-1 text-xs font-semibold text-[#0D5C4D]">
                    {formatEventDate(event.date)}
                  </div>
                  <h3 className="text-lg font-black tracking-tight text-[#1A2B27]">{event.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={14} className="text-[#FF7A00]" />
                    <span>{event.county || 'Nairobi'}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-semibold text-[#0D5C4D]">KES {getCategoryPrice(event.category).toLocaleString()}</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/event/${event.id}`)}
                      className="rounded-full bg-[#FF7A00] px-3 py-1.5 text-sm font-semibold text-white transition-all hover:bg-[#E06B00]"
                    >
                      View
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ADVANTAGES SECTION */}
      <section id="why-choose-us" className="py-24 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-sm font-bold text-[#FF7A00] tracking-wider uppercase mb-2 block">System Advantages</span>
            <h2 className="text-3xl md:text-4xl font-black text-[#1A2B27] tracking-tight">
              Engineered for Growth. Built for Scale.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-[#0D5C4D]/10 text-[#0D5C4D] flex items-center justify-center mb-6">
                <Layers size={22} />
              </div>
              <h3 className="text-xl font-bold text-[#1A2B27] mb-3">Seamless Infrastructure</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Eliminate booking conflicts entirely. Our automated ledger engine manages overlapping allocations instantly with zero ticket transaction friction.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-[#0D5C4D]/10 text-[#0D5C4D] flex items-center justify-center mb-6">
                <MapPin size={22} />
              </div>
              <h3 className="text-xl font-bold text-[#1A2B27] mb-3">Nationwide Reach</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Expose spatial layouts efficiently. Scale your event visibility from Nairobi's central corporate hubs directly out across all 47 regional county zones.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-[#0D5C4D]/10 text-[#0D5C4D] flex items-center justify-center mb-6">
                <BarChart3 size={22} />
              </div>
              <h3 className="text-xl font-bold text-[#1A2B27] mb-3">Real-Time Intelligence</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Generate high-impact performance analytics reports tracking exact space occupancy ratios, resource depletion, and instant payment revenue flows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1A2B27] text-white/80 pt-16 pb-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-2 space-y-4">
            <span className="text-2xl font-black tracking-tight text-white">
              plannit<span className="text-[#FF7A00]">Kenya</span>
            </span>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              We empower local event event engineering teams with robust metrics architectures to sync venues, optimize layouts, and distribute secure ticketing frameworks.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><a href="#explore" className="hover:text-[#FF7A00] transition-colors">Explore Events</a></li>
              <li><a href="#how-it-works" className="hover:text-[#FF7A00] transition-colors">How It Works</a></li>
              <li><a href="#why-choose-us" className="hover:text-[#FF7A00] transition-colors">Why Choose Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Legal & Ops</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><a href="#" className="hover:text-[#FF7A00] transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-[#FF7A00] transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-[#FF7A00] transition-colors">Support Center</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Quick Entry</h4>
            <div className="flex flex-col gap-3">
              <button 
                onClick={onNavigateToLogin}
                className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2.5 px-4 rounded-lg border border-white/10 transition-colors"
              >
                Log In
              </button>
              <button 
                onClick={onNavigateToSignup}
                className="w-full bg-[#FF7A00] hover:bg-[#E06B00] text-white text-xs font-bold py-2.5 px-4 rounded-lg transition-colors"
              >
                Register System Pass
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-xs text-white/40 gap-4">
          <p>© 2026 plannitKenya Ecosystem. All Rights Reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Security Audit Logs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}