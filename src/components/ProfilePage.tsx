import React, { useMemo, useState } from 'react';
import {
  UserType,
  MemberProfile,
  AdminProfile,
  MemberWorkspaceView,
  PaymentMethod,
} from './userProfileTypes';

const mockMember: MemberProfile = {
  id: 'member-002',
  name: 'Zuri Ndegwa',
  email: 'zuri@plannit.co.ke',
  userType: 'member',
  avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  tagline: 'Always ready for the next event experience.',
  membershipSince: 'Feb 2025',
  defaultWorkspace: 'organizer',
  paymentMethods: [
    { id: 'pm-11', type: 'mpesa', label: 'Safaricom M-Pesa', details: '07XX XXX 889', active: true },
    { id: 'pm-12', type: 'bank', label: 'KCB Bank', details: 'ACC •••• 3344', active: true },
  ],
  attendeeView: {
    activeTickets: [],
    pastEvents: [],
    savedEvents: [],
    purchaseHistory: [],
  },
  organizerView: {
    createdEvents: [],
    totalTicketsSold: 0,
    totalNetRevenueKES: 0,
    withdrawalAvailableKES: 0,
    payoutRequests: [],
  },
  attendantView: {
    assignedDuties: [],
    scannerEnabled: false,
  },
};

const mockAdmin: AdminProfile = {
  id: 'admin-002',
  name: 'Ken Njoroge',
  email: 'ken@plannit.co.ke',
  userType: 'admin',
  avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  tagline: 'Maintaining platform security and uptime.',
  platformEvents: 214,
  totalGlobalSalesKES: 18450000,
  escrowBalanceKES: 1240000,
  activeDisputes: 12,
  activeOrganizers: 56,
  activeAttendees: 8192,
  pendingApprovals: 8,
  accessLogs: [
    { id: 'log-11', event: 'Admin sign-in', timestamp: '2026-07-09 08:12', status: 'Success' },
    { id: 'log-12', event: 'Security rules updated', timestamp: '2026-07-09 08:47', status: 'Success' },
    { id: 'log-13', event: 'Member audit reviewed', timestamp: '2026-07-08 16:29', status: 'Success' },
  ],
};

const workspaceOptions: MemberWorkspaceView[] = ['attendee', 'organizer', 'attendant'];

function PaymentCard({ method }: { method: PaymentMethod }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#0D5C4D]">{method.label}</p>
          <p className="mt-1 text-xs text-slate-500">{method.details}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${method.active ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#E2E8F0] text-[#475569]'}`}>
          {method.active ? 'Active' : 'Inactive'}
        </span>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [userType, setUserType] = useState<UserType>('member');
  const [workspaceView, setWorkspaceView] = useState<MemberWorkspaceView>('attendee');
  const activeUser = useMemo(() => (userType === 'admin' ? mockAdmin : mockMember), [userType]);

  return (
    <div className="min-h-screen bg-[#F7F9F8] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#FF7A00]">Profile Center</p>
              <h1 className="mt-3 text-3xl font-black text-[#0D5C4D]">Shared profile workspace</h1>
              <p className="mt-2 text-sm text-slate-600">Member or admin profile controls with crisp branding and clear system information.</p>
            </div>
            <label className="flex max-w-xs flex-col gap-2 text-sm font-semibold text-slate-700">
              <span className="text-slate-500">Simulate user type</span>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value as UserType)}
                className="rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0D5C4D] outline-none transition focus:border-[#0D5C4D] focus:ring-2 focus:ring-[#A5F3D7]/40"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
          <aside className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-[#0D5C4D]/10 flex items-center justify-center text-2xl font-black text-[#0D5C4D]">{activeUser.name.charAt(0)}</div>
              <div>
                <h2 className="text-xl font-semibold text-[#0D5C4D]">{activeUser.name}</h2>
                <p className="text-sm text-slate-500">{activeUser.email}</p>
              </div>
            </div>
            <p className="mt-5 text-sm text-slate-600">{activeUser.tagline}</p>

            {userType === 'member' && (
              <div className="mt-6 rounded-3xl border border-slate-200 bg-[#F8F9FA] p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0D5C4D]">Default Workspace Mode</p>
                <p className="mt-3 text-lg font-bold text-[#0D5C4D]">{workspaceView}</p>
                <select
                  value={workspaceView}
                  onChange={(e) => setWorkspaceView(e.target.value as MemberWorkspaceView)}
                  className="mt-4 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#0D5C4D] focus:ring-2 focus:ring-[#A5F3D7]/40"
                >
                  {workspaceOptions.map((view) => (
                    <option key={view} value={view}>{view}</option>
                  ))}
                </select>
              </div>
            )}
          </aside>

          <section className="space-y-6">
            {userType === 'member' ? (
              <>
                <div className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#0D5C4D]">Account Settings</h2>
                  <p className="mt-2 text-sm text-slate-600">Manage your member account preferences and wallet connections.</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                      <p className="text-sm text-slate-500">Membership Since</p>
                      <p className="mt-3 text-lg font-semibold text-[#0D5C4D]">{mockMember.membershipSince}</p>
                    </div>
                    <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                      <p className="text-sm text-slate-500">Current Email</p>
                      <p className="mt-3 text-lg font-semibold text-[#0D5C4D]">{mockMember.email}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-[#0D5C4D]">Payment Methods</h2>
                      <p className="mt-2 text-sm text-slate-600">M-Pesa and bank transfer options for organizer payouts.</p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-4">
                    {mockMember.paymentMethods.map((method) => (
                      <PaymentCard key={method.id} method={method} />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-[32px] border border-slate-200 bg-[#FFF8EF] p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#0D5C4D]">System Security Settings</h2>
                  <p className="mt-2 text-sm text-slate-600">Review access controls and administrative protections.</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                      <p className="text-sm text-slate-500">Escrow Balance</p>
                      <p className="mt-3 text-lg font-semibold text-[#0D5C4D]">KES {mockAdmin.escrowBalanceKES.toLocaleString('en-KE')}</p>
                    </div>
                    <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                      <p className="text-sm text-slate-500">Pending Approvals</p>
                      <p className="mt-3 text-lg font-semibold text-[#0D5C4D]">{mockAdmin.pendingApprovals}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-[#0D5C4D]">Access Logs</h2>
                  <p className="mt-2 text-sm text-slate-600">Recent admin actions and sign-ins.</p>
                  <div className="mt-5 space-y-3">
                    {mockAdmin.accessLogs.map((log) => (
                      <div key={log.id} className="rounded-3xl border border-slate-200 bg-[#F8F9FA] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-[#0D5C4D]">{log.event}</p>
                          <span className="text-xs text-slate-500">{log.timestamp}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">Status: {log.status}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
