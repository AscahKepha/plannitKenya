import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { events } from '../data/events';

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
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState<boolean>(false);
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

  const eventPrice = categoryPriceMap[event.category] ?? 2500;
  const freeBonus = Math.floor(ticketCount / 10);
  const totalTickets = ticketCount + freeBonus;
  const totalPrice = ticketCount * eventPrice;
  const formattedDate = new Date(event.date).toLocaleString('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const eventLongDescription = `${event.description} This experience is designed to provide smooth entry, clear scheduling, and a premium attendee flow from arrival to close. Secure your seats early to unlock group value and guarantee access before capacity fills.`;

  const resetPurchaseState = () => {
    setIsPaymentSuccess(false);
    setIsPaymentModalOpen(false);
    setPaymentNotice('');
  };

  const handleConfirmPayment = () => {
    setIsPaymentSuccess(true);
    setIsPaymentModalOpen(false);
    setPaymentNotice('');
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

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => navigate(`/explore/${event.category}`)}
                className="rounded-xl border border-gray-300 px-5 py-2.5 font-semibold text-[#1A2B27] hover:bg-gray-50"
              >
                Back to Events
              </button>
              <button
                type="button"
                onClick={resetPurchaseState}
                className="rounded-xl bg-[#FF7A00] px-5 py-2.5 font-semibold text-white shadow-lg shadow-[#FF7A00]/40 transition-all hover:bg-[#E06B00] hover:shadow-[#FF7A00]/60"
              >
                Add More Tickets
              </button>
            </div>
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
