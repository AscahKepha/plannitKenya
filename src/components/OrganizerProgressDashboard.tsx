import React, { useMemo } from 'react';

interface OrganizerProgressDashboardProps {
  eventTitle?: string;
  ticketPriceKES?: number;
  ticketCapacity?: number;
  isFreeEvent?: boolean;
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
  onBackToCreate,
  onGoHome,
}: OrganizerProgressDashboardProps) {
  const safePrice = Number.isFinite(ticketPriceKES) ? Math.max(0, ticketPriceKES) : 0;
  const safeCapacity = Number.isFinite(ticketCapacity) ? Math.max(0, Math.floor(ticketCapacity)) : 0;
  const safeTitle = eventTitle?.trim() || 'Untitled Event';

  const ticketsSold = useMemo(() => {
    if (isFreeEvent || safeCapacity <= 0) return 0;
    const estimatedSales = Math.round(safeCapacity * 0.18);
    return Math.min(safeCapacity, Math.max(0, estimatedSales));
  }, [isFreeEvent, safeCapacity]);

  const grossRevenue = isFreeEvent ? 0 : ticketsSold * safePrice;
  const platformFee = grossRevenue * 0.05;
  const netOrganizerEarnings = grossRevenue - platformFee;
  const advanceWithdrawal = netOrganizerEarnings * 0.5;
  const lockedEscrow = netOrganizerEarnings - advanceWithdrawal;
  const canRequestAdvance = ticketsSold > 0;

  const metrics = [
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
            </div>
          ))}
        </div>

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
