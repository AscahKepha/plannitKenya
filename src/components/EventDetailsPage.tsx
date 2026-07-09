import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { events } from '../data/events';
import DigitalTicketView from './DigitalTicketView';

type PaymentMethod = 'mpesa' | 'card' | 'airtel' | 'bank';

interface MpesaPaymentForm {
  phoneNumber: string;
}

interface CardPaymentForm {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
}

interface AirtelPaymentForm {
  phoneNumber: string;
}

interface BankTransferForm {
  accountName: string;
  referenceCode: string;
}

const categoryPriceMap: Record<string, number> = {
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

export default function EventDetailsPage() {
  const navigate = useNavigate();
  const { eventId = '' } = useParams<{ eventId: string }>();

  const event = useMemo(() => events.find((item) => item.id === eventId), [eventId]);

  const [ticketCount, setTicketCount] = useState<number>(1);
  // Multi-tier selection state (tierId -> count)
  const eventTiers = (event as any).tiers as
    | undefined
    | Array<{ id: string; label: string; priceKES: number; qty: number; description?: string; isFree?: boolean }>;

  const [selectedCounts, setSelectedCounts] = useState<Record<string, number>>(() => {
    if (eventTiers && eventTiers.length > 0) {
      // default: 1 ticket on first available tier with qty>0
      const first = eventTiers.find((t) => t.qty > 0) || eventTiers[0];
      return { [first.id]: 1 };
    }
    return {};
  });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState<boolean>(false);
  const [showDigitalTicket, setShowDigitalTicket] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [paymentNotice, setPaymentNotice] = useState<string>('');
  const [mpesaForm, setMpesaForm] = useState<MpesaPaymentForm>({ phoneNumber: '' });
  const [cardForm, setCardForm] = useState<CardPaymentForm>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
  });
  const [airtelForm, setAirtelForm] = useState<AirtelPaymentForm>({ phoneNumber: '' });
  const [bankForm, setBankForm] = useState<BankTransferForm>({ accountName: '', referenceCode: '' });

  // Multi-channel delivery UI (optional).
  const [deliveryCountryCode, setDeliveryCountryCode] = useState<string>('+254');
  const [deliveryPhone, setDeliveryPhone] = useState<string>('');

  if (!event) {
    return (
      <section className="min-h-screen bg-[#F8F9FA] py-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#1A2B27]">Event not found</h1>
          <p className="mt-3 text-gray-600">The event you are trying to access is unavailable.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 rounded-xl bg-[#FF7A00] px-6 py-2.5 font-semibold text-white hover:bg-[#E06B00]"
          >
            Back to Home
          </button>
        </div>
      </section>
    );
  }

  // compute totals from tiers when available
  let eventPrice = categoryPriceMap[event.category] ?? 2500;
  let freeBonus = 0;
  let totalTickets = ticketCount;
  let totalPrice = ticketCount * eventPrice;

  if (eventTiers && eventTiers.length > 0) {
    totalTickets = 0;
    totalPrice = 0;
    freeBonus = 0;
    Object.entries(selectedCounts).forEach(([tierId, cnt]) => {
      const tier = eventTiers.find((t) => t.id === tierId);
      if (!tier) return;
      totalTickets += cnt;
      totalPrice += (tier.isFree ? 0 : tier.priceKES) * cnt;
    });
  }
  const formattedDate = new Date(event.date).toLocaleString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const eventLongDescription = `${event.description} This experience is designed to provide smooth entry, clear scheduling, and a premium attendee flow from arrival to close. Secure your seats early to unlock group value and guarantee access before capacity fills.`;

  const passId = useMemo(() => {
    const year = new Date(event.date).getFullYear();
    const countyNorm = (event.county || 'Nairobi').trim().toUpperCase();
    const venueCode =
      countyNorm.includes('NAIROBI') ? 'NBO' : countyNorm.replace(/[^A-Z]/g, '').slice(0, 3) || 'KEV';
    // Deterministic-ish "last digits" so it looks real while remaining stable for a purchase.
    const seed = `${event.id}|${ticketCount}|${year}`;
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const lastDigits = String(1000 + (h % 9000));
    return `PASS-ID: PK-${venueCode}-${year}-${lastDigits}`;
  }, [event.county, event.date, event.id, ticketCount]);

  function escapePdfText(text: string): string {
    return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function buildTicketPdfBytes(lines: string[]): Uint8Array {
    const encoder = new TextEncoder();

    // Page: Letter (8.5x11in) -> 612x792 points.
    const header = '%PDF-1.4\n';

    const contentParts: string[] = [];
    contentParts.push('BT\n');
    contentParts.push('/F1 20 Tf\n');
    contentParts.push(`1 0 0 1 72 730 Tm\n(${escapePdfText(lines[0] || '')}) Tj\n`);
    contentParts.push('/F1 12 Tf\n');
    let y = 700;
    for (let i = 1; i < lines.length; i++) {
      contentParts.push(`1 0 0 1 72 ${y} Tm\n(${escapePdfText(lines[i] || '')}) Tj\n`);
      y -= 18;
    }
    contentParts.push('ET\n');

    const content = contentParts.join('');
    const contentBytesLen = encoder.encode(content).length;

    const fontObj = `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`;
    const contentObj = `4 0 obj\n<< /Length ${contentBytesLen} >>\nstream\n${content}endstream\nendobj\n`;
    const pageObj = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n`;
    const pagesObj = `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`;
    const catalogObj = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;

    const objects = [catalogObj, pagesObj, pageObj, contentObj, fontObj];
    const parts: string[] = [header];

    // Compute byte offsets for xref table.
    let currentOffset = encoder.encode(header).length;
    const offsets: number[] = new Array(objects.length + 1).fill(0);
    offsets[0] = 0;

    for (let i = 0; i < objects.length; i++) {
      const objStr = objects[i];
      offsets[i + 1] = currentOffset;
      parts.push(objStr);
      currentOffset += encoder.encode(objStr).length;
    }

    const startxref = currentOffset;
    const xrefLines: string[] = [];
    xrefLines.push(`xref\n0 ${objects.length + 1}\n`);
    xrefLines.push(`0000000000 65535 f \n`);
    for (let i = 1; i <= objects.length; i++) {
      const off = offsets[i];
      xrefLines.push(`${String(off).padStart(10, '0')} 00000 n \n`);
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;

    parts.push(xrefLines.join(''));
    parts.push(trailer);

    const pdfStr = parts.join('');
    return encoder.encode(pdfStr);
  }

  function downloadTicketPdf() {
    const venue = event.county;
    const attendeeName = 'Attendee Name';

    const lines = [
      passId,
      `Event: ${event.title}`,
      `When: ${formattedDate}`,
      `Venue: ${venue}`,
      `Attendee: ${attendeeName}`,
      deliveryPhone ? `Send copy to: ${deliveryCountryCode} ${deliveryPhone}` : 'Send copy to: (not set)',
    ];

    const bytes = buildTicketPdfBytes(lines);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safe = passId.replace(/[^a-z0-9]+/gi, '_');
    a.download = `ticket_${safe}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const resetPurchaseState = () => {
    setIsPaymentSuccess(false);
    setIsPaymentModalOpen(false);
    setPaymentNotice('');
    setShowDigitalTicket(false);
  };

  const handleConfirmPayment = () => {
    setIsPaymentSuccess(true);
    setIsPaymentModalOpen(false);
    setPaymentNotice('');
    setShowDigitalTicket(false);
  };

  return (
    <section className={`min-h-screen py-24 ${isPaymentSuccess ? 'bg-amber-50/40' : 'bg-slate-100'}`}>
      <div className="mx-auto max-w-7xl px-6">
        {!isPaymentSuccess ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm lg:col-span-2">
              <img src={event.image} alt={event.title} className="h-72 w-full object-cover md:h-96" />
              <div className="p-8">
                <h1 className="text-3xl font-black tracking-tight text-[#1A2B27] md:text-4xl">{event.title}</h1>
                <p className="mt-3 text-base font-semibold text-[#0D5C4D]">{formattedDate}</p>
                <p className="mt-5 leading-relaxed text-gray-700">{eventLongDescription}</p>
              </div>
            </article>

            <aside className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-extrabold text-[#1A2B27]">Buy Tickets</h2>
              <p className="mt-2 text-sm text-gray-600">Choose your ticket quantity and checkout securely.</p>

              {eventTiers && eventTiers.length > 0 ? (
                <div>
                  <div className="mt-4 space-y-3">
                    {eventTiers.filter((t) => t.qty > 0 || t.isFree).map((t) => {
                      const count = selectedCounts[t.id] || 0;
                      return (
                        <div key={t.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-3">
                          <div className="min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-bold text-[#1A2B27]">{t.label}</div>
                              <div className="text-sm font-semibold text-[#0D5C4D]">{t.isFree ? 'FREE' : `KES ${t.priceKES.toLocaleString()}`}</div>
                            </div>
                            <div className="mt-1 text-xs text-slate-500">{t.description}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCounts((prev) => ({ ...prev, [t.id]: Math.max(0, (prev[t.id] || 0) - 1) }));
                              }}
                              className="rounded-lg border border-gray-200 p-2 text-[#1A2B27] hover:bg-gray-50"
                              aria-label={`Decrease ${t.label} count`}
                            >
                              <Minus size={14} />
                            </button>
                            <div className="w-8 text-center font-semibold">{count}</div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCounts((prev) => {
                                  const current = prev[t.id] || 0;
                                  const nextCount = Math.min(t.qty, current + 1);
                                  return { ...prev, [t.id]: nextCount };
                                });
                              }}
                              className="rounded-lg border border-gray-200 p-2 text-[#1A2B27] hover:bg-gray-50"
                              aria-label={`Increase ${t.label} count`}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-gray-700">
                      Selected: <span className="font-bold">{totalTickets}</span>
                    </p>
                    <p className="mt-3 text-sm text-gray-700">Total Price: <span className="font-bold">KES {totalPrice.toLocaleString()}</span></p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="mt-6 w-full rounded-xl bg-[#FF7A00] px-5 py-3 font-bold text-white transition-colors hover:bg-[#E06B00]"
                  >
                    Pay Now
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-6 flex items-center justify-between rounded-xl border border-gray-200 p-3">
                    <button
                      type="button"
                      onClick={() => setTicketCount((count) => Math.max(1, count - 1))}
                      className="rounded-lg border border-gray-200 p-2 text-[#1A2B27] hover:bg-gray-50"
                      aria-label="Decrease ticket count"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-2xl font-bold text-[#1A2B27]">{ticketCount}</span>
                    <button
                      type="button"
                      onClick={() => setTicketCount((count) => count + 1)}
                      className="rounded-lg border border-gray-200 p-2 text-[#1A2B27] hover:bg-gray-50"
                      aria-label="Increase ticket count"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="mt-6 rounded-xl bg-slate-50 p-4">
                    <p className="text-sm text-gray-700">
                      Selected: <span className="font-bold">{ticketCount}</span> | Free Bonus:{' '}
                      <span className="font-bold">{freeBonus}</span> | Total Tickets:{' '}
                      <span className="font-bold">{totalTickets}</span>
                    </p>
                    <p className="mt-3 text-sm text-gray-700">
                      Price per ticket: <span className="font-bold">KES {eventPrice.toLocaleString()}</span>
                    </p>
                    <p className="mt-2 text-xl font-extrabold text-[#1A2B27]">
                      Total: KES {totalPrice.toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="mt-6 w-full rounded-xl bg-[#FF7A00] px-5 py-3 font-bold text-white transition-colors hover:bg-[#E06B00]"
                  >
                    Pay Now
                  </button>
                </>
              )}
            </aside>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-3xl border border-orange-500/30 bg-white p-10 text-center shadow-xl shadow-orange-500/10">
            <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" />

            {/* Inner event snippet */}
            <div className="mx-auto mt-6 flex w-full items-center justify-center gap-6 rounded-3xl border border-gray-200 bg-white px-6 py-4 text-center">
              <img
                src={event.image}
                alt={event.title}
                className="h-24 w-20 flex-none rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <h3 className="truncate text-lg font-extrabold tracking-tight text-[#1A2B27]">{event.title}</h3>
                <p className="mt-1 text-base font-semibold leading-snug text-[#1A2B27]">{formattedDate}</p>
              </div>
            </div>

            {/* Center-aligned confirmation text */}
            <p className="mt-6 text-2xl font-black tracking-tight text-[#1A2B27]">
              Payment Confirmed! You have successfully booked {ticketCount} ticket(s) for the following event.
            </p>
            <p className="mt-3 text-gray-600">
              Your tickets have been dispatched to your email address.
            </p>

            <div className="mt-8 text-left rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-[#1A2B27]">
                📲 Receive ticket copy via WhatsApp/SMS
              </p>
              <div className="mt-3 flex flex-col sm:flex-row gap-3">
                <input
                  type="tel"
                  value={deliveryCountryCode}
                  onChange={(e) => setDeliveryCountryCode(e.target.value)}
                  className="w-full sm:w-[110px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#FF7A00]"
                  aria-label="Country code"
                />
                <input
                  type="tel"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#FF7A00]"
                  aria-label="Mobile number"
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Optional. Leave blank if you only want email delivery.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={downloadTicketPdf}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 font-semibold text-[#1A2B27] hover:bg-gray-50"
              >
                Download Ticket PDF
              </button>

              <button
                type="button"
                onClick={() => {
                  resetPurchaseState();
                  navigate('/');
                }}
                className="rounded-xl bg-slate-100 border border-slate-200 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-200"
              >
                Back to Home
              </button>

              <button
                type="button"
                onClick={() => setShowDigitalTicket(true)}
                className="rounded-xl bg-[#FF7A00] px-5 py-2.5 font-semibold text-white shadow-lg shadow-[#FF7A00]/40 transition-all hover:bg-[#E06B00] hover:shadow-[#FF7A00]/60"
              >
                View Digital Ticket 🎟️
              </button>
            </div>

            {showDigitalTicket && (
              <div className="mt-8">
                <DigitalTicketView event={event} attendeeName="Attendee Name" passId={passId} />
              </div>
            )}
          </div>
        )}
      </div>

      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <h3 className="text-xl font-bold text-[#1A2B27]">Choose Payment Method</h3>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
                aria-label="Close payment modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="border-b border-gray-200 p-4">
              <div className="flex flex-wrap gap-2">
                {([
                  ['mpesa', 'M-Pesa'],
                  ['card', 'Card Payment'],
                  ['airtel', 'Mobile Money / Airtel Money'],
                  ['bank', 'Bank Transfer / Direct Wire'],
                ] as Array<[PaymentMethod, string]>).map(([method, label]) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method);
                      setPaymentNotice('');
                    }}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      paymentMethod === method
                        ? 'bg-[#FF7A00] text-white'
                        : 'bg-gray-100 text-[#1A2B27] hover:bg-gray-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5">
              {paymentMethod === 'mpesa' && (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-[#1A2B27]">Phone Number</label>
                  <input
                    type="tel"
                    value={mpesaForm.phoneNumber}
                    onChange={(e) => setMpesaForm({ phoneNumber: e.target.value })}
                    placeholder="07XXXXXXXX"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                  <button
                    type="button"
                    onClick={() => setPaymentNotice('STK push prompt sent to your phone. Please approve to continue.')}
                    className="rounded-lg border border-[#0D5C4D] px-4 py-2 text-sm font-semibold text-[#0D5C4D] hover:bg-[#0D5C4D]/5"
                  >
                    Send STK Push
                  </button>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input
                    type="text"
                    value={cardForm.cardNumber}
                    onChange={(e) => setCardForm({ ...cardForm, cardNumber: e.target.value })}
                    placeholder="Card Number"
                    className="md:col-span-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                  <input
                    type="text"
                    value={cardForm.cardHolder}
                    onChange={(e) => setCardForm({ ...cardForm, cardHolder: e.target.value })}
                    placeholder="Card Holder Name"
                    className="md:col-span-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                  <input
                    type="text"
                    value={cardForm.expiryDate}
                    onChange={(e) => setCardForm({ ...cardForm, expiryDate: e.target.value })}
                    placeholder="MM/YY"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                  <input
                    type="password"
                    value={cardForm.cvv}
                    onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                    placeholder="CVV"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                </div>
              )}

              {paymentMethod === 'airtel' && (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-[#1A2B27]">Airtel Money Number</label>
                  <input
                    type="tel"
                    value={airtelForm.phoneNumber}
                    onChange={(e) => setAirtelForm({ phoneNumber: e.target.value })}
                    placeholder="07XXXXXXXX"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                </div>
              )}

              {paymentMethod === 'bank' && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={bankForm.accountName}
                    onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                    placeholder="Account Name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                  <input
                    type="text"
                    value={bankForm.referenceCode}
                    onChange={(e) => setBankForm({ ...bankForm, referenceCode: e.target.value })}
                    placeholder="Transfer Reference"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#FF7A00]"
                  />
                </div>
              )}

              {paymentNotice && (
                <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{paymentNotice}</p>
              )}

              <button
                type="button"
                onClick={handleConfirmPayment}
                className="mt-6 w-full rounded-xl bg-[#FF7A00] px-5 py-3 font-bold text-white transition-colors hover:bg-[#E06B00]"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
