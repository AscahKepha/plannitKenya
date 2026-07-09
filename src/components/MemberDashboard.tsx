import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GateCheckInScanner from './GateCheckInScanner';
import {
  MemberProfile,
  MemberWorkspaceView,
  TicketSummary,
  PastEventSummary,
  SavedEventSummary,
  PurchaseHistoryEntry,
  EventSummary,
  DutyAssignment,
} from './userProfileTypes';

const mockMember: MemberProfile = {
  id: 'member-001',
  name: 'Nuria Wanjiru',
  email: 'nuria@plannit.co.ke',
  userType: 'member',
  avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  tagline: 'Curating seamless access to live experiences across the city.',
  membershipSince: 'Jan 2024',
  defaultWorkspace: 'attendee',
  paymentMethods: [
    { id: 'pm-01', type: 'mpesa', label: 'Safaricom M-Pesa', details: '07XX XXX XXX', active: true },
    { id: 'pm-02', type: 'bank', label: 'Equity Bank', details: 'ACC •••• 1122', active: false },
  ],
  attendeeView: {
    activeTickets: [
      {
        id: 'ticket-190',
        eventName: 'Nairobi Startup Summit',
        eventDate: 'Aug 24, 2026',
        venue: 'KICC Convention Centre',
        seat: 'VIP Lounge',
        ticketType: 'VIP',
        qrCodeData: 'plannit://ticket/190',
        status: 'upcoming',
      },
      {
        id: 'ticket-215',
        eventName: 'Runda Jazz Evening',
        eventDate: 'Sep 5, 2026',
        venue: 'The Alchemist',
        seat: 'Floor Pass',
        ticketType: 'Regular',
        qrCodeData: 'plannit://ticket/215',
        status: 'upcoming',
      },
    ],
    pastEvents: [
      { id: 'past-11', title: 'Karibu Women in Tech', completedDate: 'May 12, 2026', feedbackScore: 4.9 },
      { id: 'past-22', title: 'Mombasa Food Crawl', completedDate: 'Jun 18, 2026', feedbackScore: 4.7 },
    ],
    savedEvents: [
      { id: 'save-01', title: 'Nairobi Design Week', date: 'Oct 8, 2026', location: 'Gigiri', category: 'Culture' },
      { id: 'save-02', title: 'Kisumu Lake Festival', date: 'Nov 15, 2026', location: 'Kisumu', category: 'Music' },
    ],
    purchaseHistory: [
      { id: 'hist-01', eventName: 'Tech Founders Retreat', date: 'Jul 10, 2026', amountKES: 7850, status: 'Completed' },
      { id: 'hist-02', eventName: 'Safari Trail Hike', date: 'Jun 2, 2026', amountKES: 4200, status: 'Completed' },
    ],
  },
  organizerView: {
    createdEvents: [
      { id: 'event-101', title: 'Nairobi Business Mixer', date: 'Aug 18, 2026', city: 'Nairobi', ticketsSold: 180, netRevenueKES: 297000, capacity: 250, status: 'Live' },
      { id: 'event-102', title: 'Coastal Startup Retreat', date: 'Sep 12, 2026', city: 'Mombasa', ticketsSold: 95, netRevenueKES: 152000, capacity: 140, status: 'Draft' },
    ],
    totalTicketsSold: 275,
    totalNetRevenueKES: 449000,
    withdrawalAvailableKES: 224500,
    payoutRequests: [
      { id: 'payout-01', amountKES: 120000, status: 'Paid' },
      { id: 'payout-02', amountKES: 104500, status: 'Pending' },
    ],
  },
  attendantView: {
    assignedDuties: [
      { id: 'duty-01', eventName: 'Nairobi Startup Summit', date: 'Aug 24, 2026', venue: 'KICC Convention Centre', gate: 'East Entrance', approvalCode: 'GR8-TKT-01', shift: '4:00 PM - 10:00 PM' },
      { id: 'duty-02', eventName: 'Runda Jazz Evening', date: 'Sep 5, 2026', venue: 'The Alchemist', gate: 'Main Gate', approvalCode: 'GR8-TKT-02', shift: '6:00 PM - 11:00 PM' },
    ],
    scannerEnabled: true,
  },
};

const workspaceTabs: Record<MemberWorkspaceView, string[]> = {
  attendee: ['My Tickets', 'Saved Events', 'Purchase History'],
  organizer: ['My Events', 'Create Event', 'Payouts & Analytics'],
  attendant: ['Assigned Shifts', 'Scanner Terminal'],
};

const workspaceLabels: Record<MemberWorkspaceView, { title: string; subtitle: string }> = {
  attendee: {
    title: 'Welcome, Attendee! 👋',
    subtitle: 'Your ticket lifecycle, saved experiences, and purchase history are all in one elegant space.',
  },
  organizer: {
    title: 'Welcome, Organizer! 🚀',
    subtitle: 'Grow your events, monitor progress, and manage withdrawals from one hub.',
  },
  attendant: {
    title: 'Welcome, Gate Staff! 🛡️',
    subtitle: 'Access your assigned shifts and launch the scanner quickly when duty calls.',
  },
};

function NavButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active ? 'bg-[#0D5C4D] text-white shadow-sm shadow-[#0D5C4D]/20' : 'bg-white text-[#0D5C4D] border border-slate-200 hover:border-[#0D5C4D]'}`}
    >
      {label}
    </button>
  );
}

function DashboardPanelTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-[28px] border border-[#0D5C4D]/10 bg-white p-8 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#FF7A00]">Member Hub</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0D5C4D]">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{subtitle}</p>
    </div>
  );
}

export default function MemberDashboard() {
  const navigate = useNavigate();
  const [selectedSection, setSelectedSection] = useState<'Home' | 'Explore' | 'My Hub' | 'Profile'>('My Hub');
  const [workspaceView, setWorkspaceView] = useState<MemberWorkspaceView>(mockMember.defaultWorkspace);
  const [activeTab, setActiveTab] = useState(workspaceTabs[mockMember.defaultWorkspace][0]);
  const [launchScanner, setLaunchScanner] = useState(false);

  useEffect(() => {
    setActiveTab(workspaceTabs[workspaceView][0]);
    setLaunchScanner(false);
  }, [workspaceView]);

  const selectedMember = useMemo(() => mockMember, []);
  const tabs = workspaceTabs[workspaceView];

  const renderAttendeeTab = () => {
    if (activeTab === 'Saved Events') {
      return (
        <div className="space-y-4">
          {selectedMember.attendeeView.savedEvents.map((saved) => (
            <div key={saved.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[#0D5C4D]">{saved.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{saved.date} · {saved.location}</p>
                </div>
                <span className="rounded-2xl bg-[#FF7A00]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">{saved.category}</span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === 'Purchase History') {
      return (
        <div className="space-y-4">
          {selectedMember.attendeeView.purchaseHistory.map((history) => (
            <div key={history.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#0D5C4D]">{history.eventName}</h3>
                <p className="text-sm text-slate-500">{history.date}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span>KES {history.amountKES.toLocaleString('en-KE')}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${history.status === 'Completed' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>{history.status}</span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="grid gap-5 lg:grid-cols-2">
        {selectedMember.attendeeView.activeTickets.map((ticket) => (
          <div key={ticket.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">{ticket.eventDate}</p>
                <h3 className="mt-2 text-2xl font-bold text-[#0D5C4D]">{ticket.eventName}</h3>
                <p className="mt-2 text-sm text-slate-600">{ticket.venue}</p>
              </div>
              <span className="rounded-3xl bg-[#FF7A00]/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">{ticket.ticketType}</span>
            </div>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">Seat: {ticket.seat}</p>
              <button className="rounded-3xl bg-[#0D5C4D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0a473b]">
                🎟️ View Digital Ticket
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderOrganizerTab = () => {
    if (activeTab === 'Create Event') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-6 shadow-sm">
          <h3 className="text-xl font-semibold text-[#0D5C4D]">Create your next experience</h3>
          <p className="mt-2 text-sm text-slate-600">Launch a new event quickly using our intelligent event wizard.</p>
          <button
            type="button"
            onClick={() => navigate('/create-event')}
            className="mt-5 inline-flex items-center justify-center rounded-3xl bg-[#FF7A00] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#d96d00]"
          >
            + Create Event
          </button>
        </div>
      );
    }

    if (activeTab === 'Payouts & Analytics') {
      return (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Tickets Sold</p>
              <p className="mt-3 text-3xl font-black text-[#0D5C4D]">{selectedMember.organizerView.totalTicketsSold.toLocaleString('en-KE')}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Net Revenue</p>
              <p className="mt-3 text-3xl font-black text-[#FF7A00]">KES {selectedMember.organizerView.totalNetRevenueKES.toLocaleString('en-KE')}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Advance Withdrawal Eligible</p>
              <p className="mt-3 text-3xl font-black text-[#0D5C4D]">KES {selectedMember.organizerView.withdrawalAvailableKES.toLocaleString('en-KE')}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#0D5C4D]">Revenue release policy</h3>
                <p className="mt-2 text-sm text-slate-600">Organizers may withdraw 50% of eligible earnings before the event and the remaining 50% is held until the event closes successfully.</p>
              </div>
              <button className="rounded-3xl bg-[#0D5C4D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0a473b]">
                Review Payout Schedule
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {selectedMember.organizerView.payoutRequests.map((payout) => (
                <div key={payout.id} className="rounded-3xl bg-white p-4 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-700">{payout.id}</p>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${payout.status === 'Paid' ? 'bg-[#DCFCE7] text-[#166534]' : payout.status === 'Pending' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>{payout.status}</span>
                  </div>
                  <p className="mt-3 text-lg font-bold text-[#0D5C4D]">KES {payout.amountKES.toLocaleString('en-KE')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {selectedMember.organizerView.createdEvents.map((event) => (
          <div key={event.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-[#0D5C4D]">{event.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{event.date} · {event.city}</p>
              </div>
              <button className="rounded-3xl bg-[#FF7A00] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#d96d00]">
                📊 Check Progress
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Sold: {event.ticketsSold}</span>
              <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Revenue: KES {event.netRevenueKES.toLocaleString('en-KE')}</span>
              <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Status: {event.status}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderAttendantTab = () => {
    if (activeTab === 'Scanner Terminal') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-8 shadow-sm">
          <h3 className="text-xl font-semibold text-[#0D5C4D]">Ready to scan tickets</h3>
          <p className="mt-2 text-sm text-slate-600">Launch the gate terminal for fast validation on the floor.</p>
          <button
            type="button"
            onClick={() => setLaunchScanner(true)}
            className="mt-6 inline-flex items-center justify-center rounded-3xl bg-[#0D5C4D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a473b]"
          >
            📷 Launch Active Camera Scanner
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {selectedMember.attendantView.assignedDuties.map((duty) => (
          <div key={duty.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#0D5C4D]">{duty.eventName}</h3>
                <p className="mt-1 text-sm text-slate-500">{duty.date} · {duty.venue}</p>
                <p className="mt-2 text-sm text-slate-600">Gate: {duty.gate}</p>
              </div>
              <div className="rounded-3xl bg-[#FF7A00]/10 px-4 py-2 text-sm font-semibold text-[#C2410C]">{duty.shift}</div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#FF7A00]">Member Dashboard</p>
              <h1 className="text-3xl font-black tracking-tight text-[#0D5C4D]">One workspace for every member experience</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <NavButton active={selectedSection === 'Home'} label="Home" onClick={() => { navigate('/'); setSelectedSection('Home'); }} />
              <NavButton active={selectedSection === 'Explore'} label="Explore" onClick={() => { navigate('/explore'); setSelectedSection('Explore'); }} />
              <NavButton active={selectedSection === 'My Hub'} label="My Hub" onClick={() => setSelectedSection('My Hub')} />
              <NavButton active={selectedSection === 'Profile'} label="Profile" onClick={() => { navigate('/profile'); setSelectedSection('Profile'); }} />
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.9fr_0.4fr]">
          <div className="space-y-6">
            <DashboardPanelTitle title={workspaceLabels[workspaceView].title} subtitle={workspaceLabels[workspaceView].subtitle} />

            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#0D5C4D]">🎭 Switch Workspace View</p>
                  <p className="mt-1 text-sm text-slate-500">Choose the mode that represents your current member intent.</p>
                </div>
                <select
                  value={workspaceView}
                  onChange={(e) => setWorkspaceView(e.target.value as MemberWorkspaceView)}
                  className="rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0D5C4D] outline-none transition focus:border-[#0D5C4D] focus:ring-2 focus:ring-[#A5F3D7]/40"
                >
                  <option value="attendee">Attendee</option>
                  <option value="organizer">Organizer</option>
                  <option value="attendant">Attendant</option>
                </select>
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === tab ? 'bg-[#0D5C4D] text-white shadow-sm shadow-[#0D5C4D]/20' : 'bg-white text-[#0D5C4D] border border-slate-200 hover:border-[#0D5C4D]'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              {workspaceView === 'attendee' && renderAttendeeTab()}
              {workspaceView === 'organizer' && renderOrganizerTab()}
              {workspaceView === 'attendant' && renderAttendantTab()}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#0D5C4D]">Account Snapshot</h2>
              <p className="mt-2 text-sm text-slate-500">Member since {selectedMember.membershipSince}</p>
              <div className="mt-5 grid gap-3">
                <div className="rounded-3xl bg-[#F8F9FA] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#FF7A00]">Default Workspace</p>
                  <p className="mt-2 text-lg font-semibold text-[#0D5C4D]">{selectedMember.defaultWorkspace}</p>
                </div>
                <div className="rounded-3xl bg-[#FFF8EF] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#0D5C4D]">Payment Methods</p>
                  <div className="mt-3 space-y-3">
                    {selectedMember.paymentMethods.map((method) => (
                      <div key={method.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{method.label}</p>
                            <p className="text-xs text-slate-500">{method.details}</p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${method.active ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#E2E8F0] text-[#475569]'}`}>
                            {method.active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {launchScanner && workspaceView === 'attendant' && (
              <div className="rounded-[28px] border border-[#0D5C4D]/10 bg-[#ECFDF5] p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-[#0D5C4D]">Scanner Active</h2>
                <p className="mt-2 text-sm text-slate-600">Your gate terminal is ready. Close to return to the hub.</p>
                <div className="mt-5 rounded-[24px] border border-[#0D5C4D]/20 bg-white p-4">
                  <GateCheckInScanner onClose={() => setLaunchScanner(false)} />
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
