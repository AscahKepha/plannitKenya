export type UserType = 'admin' | 'member';
export type MemberWorkspaceView = 'attendee' | 'organizer' | 'attendant';

export interface UserProfileBase {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  avatarUrl?: string;
  tagline?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'mpesa' | 'bank';
  label: string;
  details: string;
  active: boolean;
}

export interface TicketSummary {
  id: string;
  eventName: string;
  eventDate: string;
  venue: string;
  seat: string;
  ticketType: string;
  qrCodeData?: string;
  status: 'active' | 'upcoming' | 'used';
}

export interface PastEventSummary {
  id: string;
  title: string;
  completedDate: string;
  feedbackScore: number;
}

export interface SavedEventSummary {
  id: string;
  title: string;
  date: string;
  location: string;
  category: string;
}

export interface PurchaseHistoryEntry {
  id: string;
  eventName: string;
  date: string;
  amountKES: number;
  status: 'completed' | 'refunded' | 'pending';
}

export interface EventSummary {
  id: string;
  title: string;
  date: string;
  city: string;
  ticketsSold: number;
  netRevenueKES: number;
  capacity: number;
  status: 'Draft' | 'Live' | 'Completed' | 'Paused';
}

export interface DutyAssignment {
  id: string;
  eventName: string;
  date: string;
  venue: string;
  gate: string;
  approvalCode: string;
  shift: string;
}

export interface MemberProfile extends UserProfileBase {
  userType: 'member';
  defaultWorkspace: MemberWorkspaceView;
  membershipSince: string;
  paymentMethods: PaymentMethod[];
  attendeeView: {
    activeTickets: TicketSummary[];
    pastEvents: PastEventSummary[];
    savedEvents: SavedEventSummary[];
    purchaseHistory: PurchaseHistoryEntry[];
  };
  organizerView: {
    createdEvents: EventSummary[];
    totalTicketsSold: number;
    totalNetRevenueKES: number;
    withdrawalAvailableKES: number;
    payoutRequests: Array<{ id: string; amountKES: number; status: 'Paid' | 'Pending' | 'Rejected' }>;
  };
  attendantView: {
    assignedDuties: DutyAssignment[];
    scannerEnabled: boolean;
  };
}

export interface AdminProfile extends UserProfileBase {
  userType: 'admin';
  platformEvents: number;
  totalGlobalSalesKES: number;
  escrowBalanceKES: number;
  activeDisputes: number;
  activeOrganizers: number;
  activeAttendees: number;
  pendingApprovals: number;
  accessLogs: Array<{ id: string; event: string; timestamp: string; status: string }>;
}

export interface EventBookingAudit {
  transactionId: string;
  memberName: string;
  ticketTier: string;
  amountKES: number;
  status: 'Confirmed' | 'Refunded' | 'Pending';
}

export interface EscrowLedgerEntry {
  id: string;
  organizerName: string;
  eventName: string;
  advanceAmountKES: number;
  remainingAmountKES: number;
  releaseStatus: 'Held' | 'Released' | 'Pending';
}
