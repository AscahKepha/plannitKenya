import React, { useMemo, useState } from 'react';
import {
  AdminProfile,
  EventSummary,
  EventBookingAudit,
  EscrowLedgerEntry,
} from './userProfileTypes';

const adminMock: AdminProfile = {
  id: 'admin-001',
  name: 'Aisha Odhiambo',
  email: 'aisha@plannit.co.ke',
  userType: 'admin',
  avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  tagline: 'Overseeing the whole platform from Nairobi HQ.',
  platformEvents: 214,
  totalGlobalSalesKES: 18450000,
  escrowBalanceKES: 1240000,
  activeDisputes: 12,
  activeOrganizers: 56,
  activeAttendees: 8192,
  pendingApprovals: 8,
  accessLogs: [
    { id: 'log-01', event: 'Admin sign-in', timestamp: '2026-07-08 09:30', status: 'Success' },
    { id: 'log-02', event: 'Event audit export', timestamp: '2026-07-08 11:04', status: 'Success' },
    { id: 'log-03', event: 'Account policy update', timestamp: '2026-07-08 14:21', status: 'Success' },
  ],
};

const eventList: EventSummary[] = [
  { id: 'event-101', title: 'Nairobi Business Mixer', date: 'Aug 18, 2026', city: 'Nairobi', ticketsSold: 180, netRevenueKES: 297000, capacity: 250, status: 'Live' },
  { id: 'event-102', title: 'Coastal Startup Retreat', date: 'Sep 12, 2026', city: 'Mombasa', ticketsSold: 95, netRevenueKES: 152000, capacity: 140, status: 'Draft' },
  { id: 'event-103', title: 'Kisumu Lake Festival', date: 'Nov 6, 2026', city: 'Kisumu', ticketsSold: 430, netRevenueKES: 645000, capacity: 500, status: 'Paused' },
  { id: 'event-104', title: 'Digital Health Forum', date: 'Jul 28, 2026', city: 'Nairobi', ticketsSold: 320, netRevenueKES: 420000, capacity: 360, status: 'Completed' },
];

const bookingAudit: Record<string, EventBookingAudit[]> = {
  'event-101': [
    { transactionId: 'TX-9001', memberName: 'Nuria Wanjiru', ticketTier: 'VIP', amountKES: 7500, status: 'Confirmed' },
    { transactionId: 'TX-9002', memberName: 'Samir Patel', ticketTier: 'Regular', amountKES: 3200, status: 'Confirmed' },
  ],
  'event-102': [
    { transactionId: 'TX-9003', memberName: 'Grace Njeri', ticketTier: 'Premium', amountKES: 8500, status: 'Pending' },
  ],
  'event-103': [
    { transactionId: 'TX-9004', memberName: 'Amina Mwangi', ticketTier: 'Standard', amountKES: 1800, status: 'Confirmed' },
  ],
  'event-104': [
    { transactionId: 'TX-9005', memberName: 'David Kimani', ticketTier: 'VIP', amountKES: 9600, status: 'Confirmed' },
  ],
};

const escrowLedger: EscrowLedgerEntry[] = [
  { id: 'ledger-01', organizerName: 'David Kimani', eventName: 'Nairobi Business Mixer', advanceAmountKES: 148500, remainingAmountKES: 148500, releaseStatus: 'Held' },
  { id: 'ledger-02', organizerName: 'Amina Mwangi', eventName: 'Digital Health Forum', advanceAmountKES: 210000, remainingAmountKES: 210000, releaseStatus: 'Released' },
  { id: 'ledger-03', organizerName: 'Grace Njeri', eventName: 'Coastal Startup Retreat', advanceAmountKES: 76000, remainingAmountKES: 76000, releaseStatus: 'Pending' },
];

const adminSections = ['Overview', 'Events', 'Audit', 'Escrow'] as const;

type AdminSection = typeof adminSections[number];

function SidebarButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-3xl px-4 py-3 text-left text-sm font-semibold transition ${active ? 'bg-[#0D5C4D] text-white shadow-sm shadow-[#0D5C4D]/20' : 'bg-white text-[#0D5C4D] text-slate-600 hover:bg-slate-50'}`}
    >
      {label}
    </button>
  );
}

function AdminMetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-black text-[#0D5C4D]">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [section, setSection] = useState<AdminSection>('Overview');
  const [selectedEvent, setSelectedEvent] = useState<EventSummary>(eventList[0]);

  const selectedAudit = useMemo(() => bookingAudit[selectedEvent.id] || [], [selectedEvent.id]);

  return (
    <div className="min-h-screen bg-[#F7F9F8] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl grid gap-6 xl:grid-cols-[280px_1fr]">
        <aside className="space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FF7A00]">Admin Console</p>
            <h2 className="mt-3 text-2xl font-black text-[#0D5C4D]">Platform Oversight</h2>
            <p className="mt-2 text-sm text-slate-500">Secure views for system health, audits, and financial controls.</p>
          </div>
          {adminSections.map((item) => (
            <SidebarButton key={item} active={section === item} label={item} onClick={() => setSection(item)} />
          ))}
        </aside>

        <main className="space-y-6">
          <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#FF7A00]">Admin Dashboard</p>
            <h1 className="mt-3 text-3xl font-black text-[#0D5C4D]">System Control & Audit Center</h1>
            <p className="mt-2 text-sm text-slate-600">This dashboard is intentionally separated from member-facing workflows and contains the highest-level platform controls.</p>
          </div>

          {section === 'Overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard label="Total Users" value={`${adminMock.activeOrganizers + adminMock.activeAttendees}`} />
                <AdminMetricCard label="Total Global Sales" value={`KES ${adminMock.totalGlobalSalesKES.toLocaleString('en-KE')}`} />
                <AdminMetricCard label="Escrow Holding Balance" value={`KES ${adminMock.escrowBalanceKES.toLocaleString('en-KE')}`} />
                <AdminMetricCard label="Active Dispute Flags" value={`${adminMock.activeDisputes}`} />
              </div>
              <div className="rounded-[28px] border border-slate-200 bg-[#F8F9FA] p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-[#0D5C4D]">Platform pulse</h2>
                <p className="mt-2 text-sm text-slate-600">Monitor event volume, dispute activity, and escrow release readiness across the platform.</p>
              </div>
            </div>
          )}

          {section === 'Events' && (
            <div className="space-y-6">
              <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-[#0D5C4D]">All Created Events</h2>
                <p className="mt-2 text-sm text-slate-500">Master event registry with status and booking volume.</p>
                <div className="mt-6 space-y-4">
                  {eventList.map((event) => (
                    <div key={event.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 md:grid-cols-[1fr_auto] md:items-center">
                      <div>
                        <h3 className="text-lg font-semibold text-[#0D5C4D]">{event.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{event.date} · {event.city}</p>
                        <p className="mt-3 text-sm text-slate-500">Capacity: {event.capacity} · Tickets Sold: {event.ticketsSold}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-[#FF7A00]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">{event.status}</span>
                        <button className="rounded-3xl bg-[#0D5C4D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a473b]">Review</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'Audit' && (
            <div className="space-y-6">
              <div className="grid gap-6 xl:grid-cols-[0.6fr_1.4fr]">
                <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#0D5C4D]">Booked Events</h2>
                  <p className="mt-2 text-sm text-slate-500">Select an event to inspect member bookings and transaction audit details.</p>
                  <div className="mt-6 space-y-3">
                    {eventList.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                        className={`w-full rounded-3xl border px-4 py-4 text-left transition ${selectedEvent.id === event.id ? 'border-[#0D5C4D] bg-[#ECFDF5]' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-[#0D5C4D]">{event.title}</span>
                          <span className="rounded-full bg-[#FF7A00]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">{event.status}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">{event.date} · {event.city}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-[28px] border border-slate-200 bg-[#F8F9FA] p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#0D5C4D]">Booking Audit</h2>
                  <p className="mt-2 text-sm text-slate-500">Transaction ledger for {selectedEvent.title}.</p>
                  <div className="mt-6 space-y-4">
                    {selectedAudit.map((audit) => (
                      <div key={audit.transactionId} className="rounded-3xl bg-white p-4 shadow-sm border border-slate-200">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-[#0D5C4D]">{audit.memberName}</p>
                            <p className="text-xs text-slate-500">{audit.ticketTier}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                            <span>KES {audit.amountKES.toLocaleString('en-KE')}</span>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${audit.status === 'Confirmed' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>{audit.status}</span>
                          </div>
                        </div>
                        <p className="mt-3 text-xs text-slate-500">Transaction ID: {audit.transactionId}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'Escrow' && (
            <div className="space-y-6">
              <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-[#0D5C4D]">Financial Escrow & Withdrawals</h2>
                <p className="mt-2 text-sm text-slate-500">Track advance withdrawals and remaining escrow held until event settlement.</p>
                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <AdminMetricCard label="Escrow Holding Balance" value={`KES ${adminMock.escrowBalanceKES.toLocaleString('en-KE')}`} />
                  <AdminMetricCard label="Pending Approvals" value={`${adminMock.pendingApprovals}`} />
                  <AdminMetricCard label="Active Organizers" value={`${adminMock.activeOrganizers}`} />
                  <AdminMetricCard label="Active Attendees" value={`${adminMock.activeAttendees.toLocaleString('en-KE')}`} />
                </div>
              </div>
              <div className="rounded-[28px] border border-slate-200 bg-[#F8F9FA] p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-[#0D5C4D]">Escrow Ledger</h2>
                <div className="mt-5 space-y-4">
                  {escrowLedger.map((ledger) => (
                    <div key={ledger.id} className="rounded-3xl bg-white p-4 shadow-sm border border-slate-200">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#0D5C4D]">{ledger.organizerName} · {ledger.eventName}</p>
                          <p className="text-xs text-slate-500">Advance: KES {ledger.advanceAmountKES.toLocaleString('en-KE')} · Remaining: KES {ledger.remainingAmountKES.toLocaleString('en-KE')}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ledger.releaseStatus === 'Released' ? 'bg-[#DCFCE7] text-[#166534]' : ledger.releaseStatus === 'Held' ? 'bg-[#F8F5FF] text-[#6D28D9]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>{ledger.releaseStatus}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
