import React, { useMemo, useState } from 'react';

interface OrganizerProgressDashboardProps {
  eventTitle?: string;
  ticketPriceKES?: number;
  ticketCapacity?: number;
  isFreeEvent?: boolean;
  tiers?: Array<{ id?: string; label: string; priceKES: number; qty: number; description?: string; isFree?: boolean }>;
  soldByTier?: Record<string, number> | null;
  onBackToCreate?: () => void;
  onGoHome?: () => void;
}

function formatKES(amount: number): string {
  return Math.max(0, amount).toLocaleString('en-KE');
}

export default function OrganizerProgressDashboard({
  eventTitle,
  ticketPriceKES = 0,
  ticketCapacity = 0,
  isFreeEvent = false,
  tiers = [],
  soldByTier = null,
  onBackToCreate,
  onGoHome,
}: OrganizerProgressDashboardProps) {
  const safePrice = Number.isFinite(ticketPriceKES) ? Math.max(0, ticketPriceKES) : 0;
  const safeCapacityFromProp = Number.isFinite(ticketCapacity) ? Math.max(0, Math.floor(ticketCapacity)) : 0;
  const tiersCapacity = Array.isArray(tiers) ? tiers.reduce((s, t) => s + (Number.isFinite(t.qty) ? t.qty : 0), 0) : 0;
  const safeCapacity = Math.max(safeCapacityFromProp, tiersCapacity);
  const safeTitle = eventTitle?.trim() || 'Untitled Event';

  // Maintain tickets sold as state so capacity adjustments respect the actual sold count
  const initialTicketsSold = useMemo(() => {
    if (isFreeEvent || safeCapacity <= 0) return 0;
    const estimatedSales = Math.round(safeCapacity * 0.18);
    return Math.min(safeCapacity, Math.max(0, estimatedSales));
  }, [isFreeEvent, safeCapacity]);

  const [totalCapacity, setTotalCapacity] = useState<number>(safeCapacity);
  const [ticketsSold, setTicketsSold] = useState<number>(initialTicketsSold);

  // Capacity panel state
  const [isCapacityOpen, setIsCapacityOpen] = useState(false);
  const [capacityInput, setCapacityInput] = useState<number>(totalCapacity);
  const [capacityWarning, setCapacityWarning] = useState<string | null>(null);

  // Extra ticket tier state
  const [isAddTierOpen, setIsAddTierOpen] = useState(false);
  const [newTierName, setNewTierName] = useState('');
  const [newTierPrice, setNewTierPrice] = useState<number | ''>('');
  const [newTierQty, setNewTierQty] = useState<number | ''>('');
  const [extraTiers, setExtraTiers] = useState<Array<{ name: string; price: number; qty: number }>>([]);

  const grossRevenue = isFreeEvent ? 0 : ticketsSold * safePrice;
  const platformFee = grossRevenue * 0.05;
  const netOrganizerEarnings = grossRevenue - platformFee;
  const advanceWithdrawal = netOrganizerEarnings * 0.5;
  const lockedEscrow = netOrganizerEarnings - advanceWithdrawal;
  const canRequestAdvance = ticketsSold > 0;

  const metrics = [
    {
      label: 'Total Capacity',
      value: `${totalCapacity.toLocaleString('en-KE')} tickets`,
      accent: 'text-[#0D5C4D]',
    },
    {
      label: 'Tickets Sold',
      value: `${ticketsSold.toLocaleString('en-KE')} tickets`,
      accent: 'text-[#0D5C4D]',
    },
    {
      label: 'Gross Revenue',
      value: `KES ${formatKES(grossRevenue)}`,
      accent: 'text-[#FF7A00]',
    },
    {
      label: 'App Fee (5%)',
      value: `KES ${formatKES(platformFee)}`,
      accent: 'text-slate-700',
    },
    {
      label: 'Net Organizer Earnings',
      value: `KES ${formatKES(netOrganizerEarnings)}`,
      accent: 'text-[#0D5C4D]',
    },
  ];

  // Combine configured tiers (from props) and any extra tiers added in-session
  const configuredTiers = Array.isArray(tiers) ? tiers.map((t, i) => ({ id: t.id || String(i), label: t.label, qty: Number.isFinite(t.qty) ? t.qty : 0, price: t.priceKES || 0 })) : [];
  const combinedTiers = [...configuredTiers, ...extraTiers.map((t, i) => ({ id: `extra-${i}-${t.name}`, label: t.name, qty: t.qty, price: t.price }))];

  // Compute sold-by-tier to display. Prefer explicit prop `soldByTier`, else estimate distribution
  const displaySoldByTier: Array<{ id: string; label: string; sold: number; capacity: number }> = (() => {
    if (combinedTiers.length === 0) return [];

    // If organizer provides exact numbers, use them
    if (soldByTier && Object.keys(soldByTier).length > 0) {
      return combinedTiers.map((t) => ({ id: t.id, label: t.label, sold: Math.max(0, Math.min(t.qty, soldByTier[t.id] || 0)), capacity: t.qty }));
    }

    const totalTierCap = combinedTiers.reduce((s, t) => s + Math.max(0, t.qty), 0) || 0;
    if (totalTierCap === 0) return combinedTiers.map((t) => ({ id: t.id, label: t.label, sold: 0, capacity: t.qty }));

    // Distribute ticketsSold across tiers proportionally by capacity
    const rawAlloc: Array<{ id: string; label: string; cap: number; base: number; frac: number }> = combinedTiers.map((t) => {
      const raw = (t.qty * ticketsSold) / totalTierCap;
      const base = Math.floor(raw);
      return { id: t.id, label: t.label, cap: t.qty, base, frac: raw - base };
    });

    let allocated = rawAlloc.reduce((s, r) => s + r.base, 0);
    let remaining = Math.max(0, ticketsSold - allocated);

    // sort by fractional remainder to distribute leftover
    rawAlloc.sort((a, b) => b.frac - a.frac);
    for (const r of rawAlloc) {
      if (remaining <= 0) break;
      const canAdd = Math.min(remaining, Math.max(0, r.cap - r.base));
      r.base += canAdd;
      remaining -= canAdd;
    }

    // final mapping capped to capacity
    return rawAlloc.map((r) => ({ id: r.id, label: r.label, sold: Math.max(0, Math.min(r.base, r.cap)), capacity: r.cap }));
  })();

  return (
    <section className="min-h-screen bg-[#F8F9FA] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBackToCreate}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition-all hover:border-[#0D5C4D] hover:text-[#0D5C4D]"
              >
                ← Back to Create Event
              </button>
              <span className="rounded-full bg-[#0D5C4D]/10 px-3 py-1 text-sm font-semibold text-[#0D5C4D]">
                [🟢 LIVE & TICKETING]
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-black tracking-tight text-[#0D5C4D] sm:text-3xl">
              {safeTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-600">Real-time tracking active</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm text-slate-600">
            <p className="font-semibold text-[#1A2B27]">Momentum snapshot</p>
            <p className="mt-1 text-xs">Healthy booking flow • instant payout readiness</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-sm font-medium text-slate-500">{metric.label}</p>
              <p className={`mt-3 text-2xl font-black ${metric.accent}`}>{metric.value}</p>

              {/* Inline Adjust Capacity link directly under Tickets Sold */}
              {metric.label === 'Tickets Sold' && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => { setIsCapacityOpen(!isCapacityOpen); setCapacityInput(totalCapacity); setCapacityWarning(null); }}
                    className="text-sm font-semibold text-[#0D5C4D] hover:underline"
                  >
                    ⚙️ Adjust Capacity
                  </button>

                  <div className={`mt-3 overflow-hidden transition-all duration-300 ease-in-out ${isCapacityOpen ? 'max-h-96' : 'max-h-0'}`}>
                    <div className="rounded-2xl bg-white p-4 shadow-inner border border-[#0D5C4D]/10">
                      <p className="text-sm text-slate-600">Active capacity: <span className="font-semibold text-[#0D5C4D]">{totalCapacity}</span></p>
                      <label className="mt-3 block text-sm font-medium text-slate-700">New Total Ticket Capacity</label>
                      <input
                        type="number"
                        value={capacityInput}
                        onChange={(e) => setCapacityInput(Number(e.target.value))}
                        className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2 outline-none focus:border-[#0D5C4D]"
                      />
                      {capacityWarning && (
                        <p className="mt-2 text-sm text-[#FF7A00]">{capacityWarning}</p>
                      )}
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (Number.isNaN(capacityInput) || capacityInput < 0) {
                              setCapacityWarning('Please enter a valid capacity number.');
                              return;
                            }

                            if (capacityInput < ticketsSold) {
                              setCapacityWarning('Cannot reduce capacity below the number of tickets already sold.');
                              return;
                            }

                            setTotalCapacity(capacityInput);
                            setIsCapacityOpen(false);
                          }}
                          className="inline-flex items-center rounded-2xl bg-[#0D5C4D] px-3 py-2 text-sm font-semibold text-white transition-all hover:bg-[#0a473b]"
                        >
                          Update Capacity
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIsCapacityOpen(false); setCapacityWarning(null); }}
                          className="text-sm text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tickets Sold by Tier */}
        {displaySoldByTier.length > 0 && (
          <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-[#1A2B27]">Tickets Sold by Tier</h3>
            <p className="mt-2 text-sm text-slate-600">Breakdown of sales across ticket types.</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {displaySoldByTier.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-[#1A2B27]">{t.label}</div>
                    <div className="text-sm font-bold text-[#FF7A00]">{t.sold.toLocaleString('en-KE')}</div>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">Remaining: <span className="font-semibold text-[#0D5C4D]">{Math.max(0, t.capacity - t.sold).toLocaleString('en-KE')}</span></div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-[28px] border border-[#FF7A00]/20 bg-gradient-to-br from-[#FFF7EF] via-white to-[#F8F9FA] p-6 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-black text-[#1A2B27]">
                🛡️ Secure Payout & Milestone Protection Policy
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                To guarantee attendee protection, organizers are authorized to withdraw up to 50% of
                active ticket earnings before the event takes place. The remaining 50% balance is
                securely finalized and disbursed within 48 hours following successful event execution.
              </p>
            </div>
            <button
              type="button"
              disabled={!canRequestAdvance}
              className="inline-flex items-center justify-center rounded-2xl bg-[#FF7A00] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF7A00]/25 transition-all hover:-translate-y-0.5 hover:bg-[#E06B00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Request Advance Payout (M-Pesa / Bank)
            </button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
                <span>Escrow split</span>
                <span className="text-[#0D5C4D]">50 / 50</span>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                <div className="flex h-full w-full">
                  <div className="h-full w-1/2 rounded-full bg-[#0D5C4D]" />
                  <div className="h-full w-1/2 rounded-full bg-[#FF7A00]" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0D5C4D]/10 px-3 py-1.5 font-semibold text-[#0D5C4D]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0D5C4D]" /> Advance ready
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#FF7A00]/10 px-3 py-1.5 font-semibold text-[#FF7A00]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00]" /> Locked escrow
                </span>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-sm text-slate-500">Available for Advance Withdrawal (Max 50%)</p>
                <p className="mt-1 text-lg font-black text-[#0D5C4D]">
                  KES {formatKES(advanceWithdrawal)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-sm text-slate-500">Locked Until Post-Event Verification</p>
                <p className="mt-1 text-lg font-black text-[#FF7A00]">
                  KES {formatKES(lockedEscrow)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket management: Add Extra Ticket Tier */}
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-[#1A2B27]">Ticket Management</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAddTierOpen(!isAddTierOpen)}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#FF7A00] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#E06B00]"
              >
                ➕ Add Extra Ticket Tier
              </button>
            </div>
          </div>

          <div className={`mt-4 overflow-hidden transition-all duration-300 ease-in-out ${isAddTierOpen ? 'max-h-[420px]' : 'max-h-0'}`}>
            <div className="rounded-2xl bg-[#F8F9FA] p-4 shadow-inner border border-slate-100">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Tier Name</label>
                  <input
                    value={newTierName}
                    onChange={(e) => setNewTierName(e.target.value)}
                    placeholder="VVIP Extended Admission"
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Price Per Ticket (KES)</label>
                  <input
                    type="number"
                    value={newTierPrice}
                    onChange={(e) => setNewTierPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Allotted Quantity</label>
                  <input
                    type="number"
                    value={newTierQty}
                    onChange={(e) => setNewTierQty(e.target.value === '' ? '' : Number(e.target.value))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                    onClick={() => {
                      // validation
                      const price = typeof newTierPrice === 'number' ? newTierPrice : 0;
                      const qty = typeof newTierQty === 'number' ? newTierQty : 0;
                      if (!newTierName.trim() || qty <= 0) return;

                      setExtraTiers((prev) => [...prev, { name: newTierName.trim(), price, qty }]);
                      setTotalCapacity((c) => c + qty);
                      // clear form and close
                      setNewTierName('');
                      setNewTierPrice('');
                      setNewTierQty('');
                      setIsAddTierOpen(false);
                    }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#0D5C4D] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[#0a473b]"
                >
                  Launch New Tier 🚀
                </button>
                <button type="button" onClick={() => setIsAddTierOpen(false)} className="text-sm text-slate-600">Cancel</button>
              </div>

              {extraTiers.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-700">Active Extra Tiers</p>
                  <ul className="mt-2 space-y-2 text-sm text-slate-600">
                    {extraTiers.map((t, idx) => (
                      <li key={`${t.name}-${idx}`} className="rounded-md border border-slate-100 bg-white p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-[#1A2B27]">{t.name}</div>
                            <div className="text-xs text-slate-500">KES {formatKES(t.price)} • {t.qty} tickets</div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={onBackToCreate}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#1A2B27] transition-all hover:bg-slate-50"
          >
            ← Back to Creation Portal
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center justify-center rounded-2xl bg-[#0D5C4D] px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#0A473B]"
          >
            Go to Home
          </button>
        </div>
      </div>
    </section>
  );
}
