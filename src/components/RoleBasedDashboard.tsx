import React, { useMemo, useState } from 'react';
import { UserRole, AttendeeProfile, OrganizerProfile, AttendantProfile, AdminProfile } from './userProfileTypes';
import GateCheckInScanner from './GateCheckInScanner';

const userRoleDisplay: Record<UserRole, string> = {
  admin: 'Admin',
  organizer: 'Organizer',
  attendee: 'Attendee',
  attendant: 'Attendant',
};

const mockAttendee: AttendeeProfile = {
  id: 'user-att-001',
  name: 'Amina Mwangi',
  email: 'amina@plannit.co.ke',
  role: 'attendee',
  avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  tagline: 'Explorer of Nairobi’s best live experiences',
  activeTickets: [
    {
      id: 'ticket-001',
      eventName: 'Nairobi Startup Summit',
      eventDate: 'Aug 24, 2026',
      venue: 'KICC Convention Centre',
      seat: 'General Admission',
      ticketType: 'VIP',
      qrCodeData: 'plannit://ticket/ticket-001',
      status: 'upcoming',
    },
    {
      id: 'ticket-002',
      eventName: 'Runda Jazz Evening',
      eventDate: 'Sep 5, 2026',
      venue: 'The Alchemist',
      seat: 'Floor Pass',
      ticketType: 'Regular',
      qrCodeData: 'plannit://ticket/ticket-002',
      status: 'upcoming',
    },
  ],
  pastEvents: [
    { id: 'past-001', title: 'Karibu Women in Tech', completedDate: 'May 12, 2026', feedbackScore: 4.9 },
    { id: 'past-002', title: 'Mombasa Food Crawl', completedDate: 'Jun 18, 2026', feedbackScore: 4.7 },
  ],
};

const mockOrganizer: OrganizerProfile = {
  id: 'user-org-001',
  name: 'David Kimani',
  email: 'david@plannit.co.ke',
  role: 'organizer',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  tagline: 'Building unforgettable experiences across Kenya',
  createdEvents: [
    { id: 'event-101', title: 'Nairobi Business Mixer', date: 'Aug 18, 2026', city: 'Nairobi', ticketsSold: 180, netRevenueKES: 297000, capacity: 250 },
    { id: 'event-102', title: 'Coastal Startup Retreat', date: 'Sep 12, 2026', city: 'Mombasa', ticketsSold: 95, netRevenueKES: 152000, capacity: 140 },
  ],
  totalTicketsSold: 275,
  totalNetRevenueKES: 449000,
  upcomingReminders: ['Finalize vendor payout plan', 'Confirm VIP guest list'],
};

const mockAttendant: AttendantProfile = {
  id: 'user-attnd-001',
  name: 'Grace Njeri',
  email: 'grace@plannit.co.ke',
  role: 'attendant',
  avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  tagline: 'Gate operations and ticket validation',
  assignedDuties: [
    { id: 'duty-01', eventName: 'Nairobi Startup Summit', date: 'Aug 24, 2026', venue: 'KICC Convention Centre', gate: 'East Entrance', approvalCode: 'GR8-TKT-01' },
  ],
  scannerEnabled: false,
};

const mockAdmin: AdminProfile = {
  id: 'user-admin-001',
  name: 'Aisha Odhiambo',
  email: 'aisha@plannit.co.ke',
  role: 'admin',
  avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  tagline: 'Overseeing the whole platform from Nairobi HQ',
  platformEvents: 214,
  activeOrganizers: 56,
  activeAttendees: 8192,
  pendingApprovals: 8,
};

const roleMap = {
  attendee: mockAttendee,
  organizer: mockOrganizer,
  attendant: mockAttendant,
  admin: mockAdmin,
};

function Badge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#FF7A00]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C2410C]">
      {label}
    </span>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#FF7A00]">Welcome to Plannit</p>
      <h1 className="text-3xl font-black tracking-tight text-[#0D5C4D]">{title}</h1>
      <p className="max-w-3xl text-sm leading-6 text-slate-600">{subtitle}</p>
    </div>
  );
}

function AttendeeLayout({ user }: { user: AttendeeProfile }) {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-[#0D5C4D]/10 bg-white p-8 shadow-sm">
        <SectionTitle
          title="Hello, welcome back! Ready for your next experience?"
          subtitle="Your upcoming tickets and past moments are waiting in one clean place."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#0D5C4D]">Active Tickets</h2>
              <p className="mt-1 text-sm text-slate-500">Fast access to your digital entries.</p>
            </div>
            <Badge label="Attendee" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {user.activeTickets.map((ticket) => (
              <article key={ticket.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">{ticket.eventDate}</p>
                    <h3 className="mt-2 text-lg font-bold text-[#0D5C4D]">{ticket.eventName}</h3>
                    <p className="mt-2 text-sm text-slate-600">{ticket.venue}</p>
                  </div>
                  <span className="rounded-2xl bg-[#FF7A00]/10 px-3 py-1 text-sm font-semibold text-[#C2410C]">{ticket.ticketType}</span>
                </div>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-600">Seat: {ticket.seat}</p>
                  <button className="inline-flex items-center justify-center rounded-2xl bg-[#0D5C4D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a473b]">
                    🎟️ View Digital Ticket
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#0D5C4D]">History</h2>
          <p className="mt-2 text-sm text-slate-500">Your recent attended experiences.</p>
          <div className="mt-5 space-y-3">
            {user.pastEvents.map((past) => (
              <div key={past.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{past.title}</h3>
                    <p className="text-sm text-slate-500">Completed {past.completedDate}</p>
                  </div>
                  <span className="rounded-full bg-[#0D5C4D]/10 px-3 py-1 text-xs font-semibold uppercase text-[#0D5C4D]">{past.feedbackScore} ⭐</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function OrganizerLayout({ user }: { user: OrganizerProfile }) {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-[#0D5C4D]/10 bg-white p-8 shadow-sm">
        <SectionTitle
          title="Hello, Organizer! Let's build your event ecosystem."
          subtitle="Track every event, monitor sales, and keep momentum with clear operational metrics."
        />
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#0D5C4D]">My Created Events</h2>
              <p className="mt-1 text-sm text-slate-500">Events you’re currently managing.</p>
            </div>
            <Badge label="Organizer" />
          </div>

          <div className="mt-5 space-y-4">
            {user.createdEvents.map((event) => (
              <article key={event.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-[#0D5C4D]">{event.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{event.date} · {event.city}</p>
                  </div>
                  <button className="rounded-2xl bg-[#FF7A00] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#d96d00]">
                    📊 Check Progress
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Sold: {event.ticketsSold}</span>
                  <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Revenue: KES {event.netRevenueKES.toLocaleString('en-KE')}</span>
                  <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700">Capacity: {event.capacity}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#0D5C4D]">Core Stats</h2>
          <p className="mt-2 text-sm text-slate-500">Your revenue and volume at a glance.</p>
          <div className="mt-6 grid gap-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Tickets Sold</p>
              <p className="mt-3 text-3xl font-black text-[#0D5C4D]">{user.totalTicketsSold.toLocaleString('en-KE')}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Net Revenue</p>
              <p className="mt-3 text-3xl font-black text-[#FF7A00]">KES {user.totalNetRevenueKES.toLocaleString('en-KE')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function AttendantLayout({ user, onLaunchScanner }: { user: AttendantProfile; onLaunchScanner: () => void }) {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-[#0D5C4D]/10 bg-white p-8 shadow-sm">
        <SectionTitle
          title="Authorized Gate Assistant Portal"
          subtitle="Access assigned duties and launch the active scanning workflow in one tap."
        />
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#0D5C4D]">Assigned Duties</h2>
              <p className="mt-1 text-sm text-slate-500">Events you are approved to check in today.</p>
            </div>
            <Badge label="Attendant" />
          </div>

          <div className="mt-5 space-y-4">
            {user.assignedDuties.map((duty) => (
              <div key={duty.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[#0D5C4D]">{duty.eventName}</h3>
                    <p className="mt-1 text-sm text-slate-600">{duty.date} · {duty.venue}</p>
                    <p className="mt-2 text-sm text-slate-500">Gate: {duty.gate}</p>
                  </div>
                  <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#0D5C4D]">{duty.approvalCode}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0D5C4D]">Launch Scanner</h2>
            <p className="mt-2 text-sm text-slate-500">Use the active camera scanner to validate tickets instantly.</p>
          </div>
          <button
            type="button"
            onClick={onLaunchScanner}
            className="mt-6 inline-flex items-center justify-center rounded-[24px] bg-[#0D5C4D] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#0a473b]"
          >
            📷 Launch Active Camera Scanner
          </button>
        </div>
      </section>
    </div>
  );
}

function AdminLayout({ user }: { user: AdminProfile }) {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-[#0D5C4D]/10 bg-white p-8 shadow-sm">
        <SectionTitle
          title="Welcome, Admin!"
          subtitle="Monitor platform health and control high-level system operations."
        />
      </div>

      <section className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-4">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Live Events</p>
            <p className="mt-3 text-3xl font-black text-[#0D5C4D]">{user.platformEvents}</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Organizers</p>
            <p className="mt-3 text-3xl font-black text-[#FF7A00]">{user.activeOrganizers}</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Attendees</p>
            <p className="mt-3 text-3xl font-black text-[#0D5C4D]">{user.activeAttendees.toLocaleString('en-KE')}</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Pending Approvals</p>
            <p className="mt-3 text-3xl font-black text-[#C2410C]">{user.pendingApprovals}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function RoleBasedDashboard() {
  const [userRole, setUserRole] = useState<UserRole>('attendee');
  const [launchScanner, setLaunchScanner] = useState(false);

  const activeUser = useMemo(() => roleMap[userRole], [userRole]);

  const profileHeader = (
    <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-[#0D5C4D] px-6 py-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#A5F3D7]">Profile</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight">{activeUser.name}</h2>
        <p className="mt-2 max-w-xl text-sm text-[#D1FAE5]">{activeUser.tagline || `Welcome back, ${activeUser.name}.`}</p>
      </div>
      <div className="flex flex-col gap-3 sm:items-end">
        <div className="inline-flex items-center gap-3 rounded-3xl bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-sm ring-1 ring-white/10">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#A5F3D7]/20 text-[#A7F3D0]">{activeUser.name.charAt(0)}</span>
          <div className="space-y-0.5 text-right">
            <p className="text-sm font-semibold">{userRoleDisplay[activeUser.role]}</p>
            <p className="text-xs text-[#D1FAE5]/80">{activeUser.email}</p>
          </div>
        </div>
        <div className="rounded-3xl bg-white/10 px-4 py-3 text-xs text-[#D1FAE5]/90">Role switcher enabled for demo only.</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9F8] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#FF7A00]">🎭 Simulate Logged-in Role</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0D5C4D]">Role-based dashboard engine</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Switch user roles instantly to preview the attendee, organizer, attendant and admin experiences in one consistent dashboard shell.</p>
          </div>

          <label className="flex w-full max-w-xs flex-col gap-2 text-sm font-semibold text-slate-700">
            <span className="text-slate-500">Choose role</span>
            <select
              value={userRole}
              onChange={(e) => { setLaunchScanner(false); setUserRole(e.target.value as UserRole); }}
              className="rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0D5C4D] focus:ring-2 focus:ring-[#A5F3D7]/40"
            >
              <option value="attendee">Attendee</option>
              <option value="organizer">Organizer</option>
              <option value="attendant">Attendant</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        {profileHeader}

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
          {userRole === 'attendee' && <AttendeeLayout user={activeUser as AttendeeProfile} />}
          {userRole === 'organizer' && <OrganizerLayout user={activeUser as OrganizerProfile} />}
          {userRole === 'attendant' && (
            <AttendantLayout user={activeUser as AttendantProfile} onLaunchScanner={() => setLaunchScanner(true)} />
          )}
          {userRole === 'admin' && <AdminLayout user={activeUser as AdminProfile} />}
        </div>

        {launchScanner && userRole === 'attendant' && (
          <div className="rounded-[32px] border border-slate-200 bg-[#ECFDF5] p-6 shadow-sm">
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#0D5C4D]">Active gate scanner</p>
                <h2 className="mt-2 text-2xl font-black text-[#0D5C4D]">Live scanning terminal</h2>
                <p className="mt-2 text-sm text-slate-600">This placeholder simulates the camera workflow for attendant personnel.</p>
              </div>
              <div className="rounded-[24px] border border-[#0D5C4D]/20 bg-white p-6">
                <GateCheckInScanner onClose={() => setLaunchScanner(false)} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
