import React, { useEffect, useMemo, useRef, useState } from 'react';
import OrganizerProgressDashboard from './OrganizerProgressDashboard';

type IndustryCategory =
  | 'Business'
  | 'Public Sector'
  | 'Sports'
  | 'Academic'
  | 'Nonprofit'
  | 'Entertainment'
  | 'Charity'
  | 'Cultural'
  | 'Faith Events';

export interface CreateEventData {
  industryCategory: IndustryCategory | '';
  eventTitle: string;
  eventDescription: string;
  isFreeEvent: boolean;
  ticketPriceKES: number;
  ticketCapacity: number;
  dateTimeLocal: string;
  venueLocation: string;
  imageUrl: string;
}

interface CreateEventErrors {
  industryCategory?: string;
  eventTitle?: string;
  eventDescription?: string;
  ticketPriceKES?: string;
  ticketCapacity?: string;
  dateTimeLocal?: string;
  venueLocation?: string;
  imageUrl?: string;
}

const INDUSTRY_CATEGORIES: IndustryCategory[] = [
  'Business',
  'Public Sector',
  'Sports',
  'Academic',
  'Nonprofit',
  'Entertainment',
  'Charity',
  'Cultural',
  'Faith Events',
];

const createInitialEventData = (): CreateEventData => ({
  industryCategory: '',
  eventTitle: '',
  eventDescription: '',
  isFreeEvent: false,
  ticketPriceKES: 0,
  ticketCapacity: 100,
  dateTimeLocal: '',
  venueLocation: '',
  imageUrl: '',
});

function formatKES(amount: number): string {
  return amount.toLocaleString('en-KE');
}

function formatDateTime(dateTimeLocal: string): string {
  const parsed = new Date(dateTimeLocal);
  if (Number.isNaN(parsed.getTime())) return dateTimeLocal;

  return parsed.toLocaleString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidImageSource(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('blob:')) return true;
  return isValidHttpUrl(trimmed);
}

export default function CreateEventWizard() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [errors, setErrors] = useState<CreateEventErrors>({});
  const [thumbStatus, setThumbStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied'>('idle');
  const objectUrlRef = useRef<string | null>(null);

  const [eventData, setEventData] = useState<CreateEventData>(createInitialEventData);

  useEffect(() => {
    const url = eventData.imageUrl.trim();
    if (!url) {
      setThumbStatus('idle');
      return;
    }
    setThumbStatus(isValidImageSource(url) ? 'valid' : 'invalid');
  }, [eventData.imageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const currentTrackerStep = useMemo(() => (step === 1 ? 1 : 3), [step]);

  const validateForPreview = (data: CreateEventData): CreateEventErrors => {
    const next: CreateEventErrors = {};

    if (!data.industryCategory) next.industryCategory = 'Please choose an industry category.';
    if (!data.eventTitle.trim()) next.eventTitle = 'Event title is required.';
    if (!data.eventDescription.trim() || data.eventDescription.trim().length < 20) {
      next.eventDescription = 'Please add a fuller event description (at least 20 characters).';
    }
    if (!data.isFreeEvent) {
      if (!Number.isFinite(data.ticketPriceKES) || data.ticketPriceKES < 0) {
        next.ticketPriceKES = 'Ticket price must be 0 or greater.';
      }
    }
    if (!Number.isFinite(data.ticketCapacity) || data.ticketCapacity <= 0) {
      next.ticketCapacity = 'Total ticket capacity must be at least 1.';
    }
    if (!data.dateTimeLocal.trim()) next.dateTimeLocal = 'Please choose an event date & time.';
    if (!data.venueLocation.trim()) next.venueLocation = 'Please enter the event venue/location.';
    if (!data.imageUrl.trim() || !isValidImageSource(data.imageUrl.trim())) {
      next.imageUrl = 'Please add a cover image or enter a valid image URL.';
    }

    return next;
  };

  const revokeCurrentObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const handleImageUpload = (file?: File | null) => {
    if (!file) return;

    revokeCurrentObjectUrl();
    const previewUrl = URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;

    setEventData((prev) => ({ ...prev, imageUrl: previewUrl }));
    setErrors((prev) => ({ ...prev, imageUrl: undefined }));
  };

  const handleImageUrlChange = (value: string) => {
    if (value.trim()) {
      revokeCurrentObjectUrl();
    }
    setEventData((prev) => ({ ...prev, imageUrl: value }));
    if (value.trim()) {
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    }
  };

  const handlePreview = () => {
    const nextErrors = validateForPreview(eventData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setStep(2);
  };

  const resetEventWizard = () => {
    revokeCurrentObjectUrl();
    setErrors({});
    setThumbStatus('idle');
    setImageMode('upload');
    setCopyFeedback('idle');
    setEventData(createInitialEventData());
    setStep(1);
  };

  const handleOpenDashboard = () => {
    setStep(4);
  };

  const handleDashboardBack = () => {
    setStep(3);
  };

  const handleDashboardHome = () => {
    window.location.assign('/');
  };

  const handleCopyLink = async () => {
    const publicLink = 'https://plannitkenya.com/events/dfh';
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(publicLink);
      }
      setCopyFeedback('copied');
      window.setTimeout(() => setCopyFeedback('idle'), 1600);
    } catch {
      setCopyFeedback('idle');
    }
  };

  const payload = useMemo(
    () => ({
      industryCategory: eventData.industryCategory,
      eventTitle: eventData.eventTitle,
      eventDescription: eventData.eventDescription,
      isFreeEvent: eventData.isFreeEvent,
      ticketPriceKES: eventData.isFreeEvent ? 0 : eventData.ticketPriceKES,
      ticketCapacity: eventData.ticketCapacity,
      eventDateTime: eventData.dateTimeLocal,
      venueLocation: eventData.venueLocation,
      imageUrl: eventData.imageUrl,
    }),
    [eventData],
  );

  const handleConfirm = async () => {
    console.log('Mock POST /events payload:', JSON.stringify(payload, null, 2));
    await new Promise((resolve) => setTimeout(resolve, 600));
    setStep(3);
  };

  const resetThumbToInvalidOnError = () => setThumbStatus('invalid');

  return (
    <section className="min-h-screen bg-[#FAF8F5] py-24">
      <div className="mx-auto max-w-7xl px-6">
        {step === 1 && (
          <div className="animate-fadeIn">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.95fr_1.05fr]">
              <aside className="space-y-6 lg:sticky lg:top-24">
                <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-[#1A2B27] p-8 text-white shadow-xl shadow-slate-900/20">
                  <div className="absolute inset-0 opacity-25">
                    <div
                      className="h-full w-full"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 10% 20%, rgba(255,122,0,.9) 0%, transparent 40%), radial-gradient(circle at 80% 0%, rgba(13,92,77,.9) 0%, transparent 42%)',
                      }}
                    />
                  </div>
                  <div className="relative">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                      Host with confidence
                      <span className="text-amber-300">•</span>
                      plannitKenya
                    </span>
                    <h2 className="mt-5 text-2xl font-black tracking-tight">
                      Why Host with plannitKenya?
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-white/85">
                      We are committed to providing you with the ultimate event organization
                      infrastructure. From automated ticketing lines to real-time attendee tracking, we
                      make executing your event completely seamless, allowing you to focus purely on the
                      impact.
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-extrabold text-[#1A2B27]">Creation Steps</h3>
                  <div className="mt-5 space-y-5">
                    {[
                      { stepNo: 1, title: 'Event Details' },
                      { stepNo: 2, title: 'Set Tiers' },
                      { stepNo: 3, title: 'Live Preview Confirmation' },
                    ].map((s, idx) => {
                      const isDone = s.stepNo < currentTrackerStep;
                      const isCurrent = s.stepNo === currentTrackerStep;
                      return (
                        <div key={s.stepNo} className="relative flex gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={[
                                'flex h-10 w-10 items-center justify-center rounded-2xl border text-sm font-extrabold',
                                isCurrent
                                  ? 'bg-[#FF7A00] border-[#FF7A00] text-white shadow-lg shadow-[#FF7A00]/25'
                                  : isDone
                                    ? 'bg-[#0D5C4D] border-[#0D5C4D] text-white'
                                    : 'bg-slate-50 border-slate-200 text-[#1A2B27]/60',
                              ].join(' ')}
                            >
                              {isDone ? '✓' : s.stepNo}
                            </div>
                            {idx < 2 && (
                              <div
                                className={['mt-2 w-px flex-1', isDone ? 'bg-[#0D5C4D]' : 'bg-slate-200'].join(
                                  ' ',
                                )}
                                style={{ height: 28 }}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div
                              className={[
                                'text-sm font-bold tracking-tight',
                                isCurrent ? 'text-[#1A2B27]' : 'text-[#1A2B27]/70',
                              ].join(' ')}
                            >
                              {s.title}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {isCurrent ? 'In progress' : isDone ? 'Completed' : 'Up next'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
                <div className="mb-6">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1A2B27]">
                    Event Details
                  </h1>
                  <p className="mt-2 text-sm text-slate-600">
                    Capture the essentials your attendees will see first.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">
                      Industry Category
                    </label>
                    <select
                      value={eventData.industryCategory}
                      onChange={(e) =>
                        setEventData((prev) => ({
                          ...prev,
                          industryCategory: e.target.value as IndustryCategory,
                        }))
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    >
                      <option value="" disabled>
                        Select an industry category
                      </option>
                      {INDUSTRY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {errors.industryCategory && (
                      <p className="text-sm text-red-600">{errors.industryCategory}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">Event Title</label>
                    <input
                      value={eventData.eventTitle}
                      onChange={(e) =>
                        setEventData((prev) => ({ ...prev, eventTitle: e.target.value }))
                      }
                      placeholder="Enter event title"
                      className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    />
                    {errors.eventTitle && (
                      <p className="text-sm text-red-600">{errors.eventTitle}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">
                      Event Description
                    </label>
                    <textarea
                      value={eventData.eventDescription}
                      onChange={(e) =>
                        setEventData((prev) => ({ ...prev, eventDescription: e.target.value }))
                      }
                      placeholder="Write a compelling description to attract attendees..."
                      rows={6}
                      className="block w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    />
                    {errors.eventDescription && (
                      <p className="text-sm text-red-600">{errors.eventDescription}</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <label className="block text-sm font-bold text-[#1A2B27]">
                          Ticket Price (KES)
                        </label>
                        <p className="mt-1 text-xs text-slate-500">
                          Set admission price per ticket, or mark as free.
                        </p>
                      </div>
                      <label className="flex cursor-pointer items-center gap-3 select-none">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-[#FF7A00]"
                          checked={eventData.isFreeEvent}
                          onChange={(e) => {
                            const isFree = e.target.checked;
                            setEventData((prev) => ({
                              ...prev,
                              isFreeEvent: isFree,
                              ticketPriceKES: isFree ? 0 : prev.ticketPriceKES,
                            }));
                          }}
                        />
                        <span className="text-sm font-semibold text-[#1A2B27]">
                          This is a Free Event
                        </span>
                      </label>
                    </div>
                    <div className="mt-4">
                      <input
                        type="number"
                        inputMode="numeric"
                        value={eventData.ticketPriceKES}
                        disabled={eventData.isFreeEvent}
                        onChange={(e) =>
                          setEventData((prev) => ({
                            ...prev,
                            ticketPriceKES: Number(e.target.value),
                          }))
                        }
                        className={[
                          'block w-full rounded-2xl border px-4 py-3 text-sm outline-none transition-all',
                          eventData.isFreeEvent
                            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                            : 'border-slate-200 bg-white text-[#1A2B27] focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15',
                        ].join(' ')}
                      />
                      {errors.ticketPriceKES && !eventData.isFreeEvent && (
                        <p className="mt-2 text-sm text-red-600">{errors.ticketPriceKES}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">
                      Total Ticket Capacity
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={eventData.ticketCapacity}
                      onChange={(e) =>
                        setEventData((prev) => ({
                          ...prev,
                          ticketCapacity: Number(e.target.value),
                        }))
                      }
                      className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    />
                    {errors.ticketCapacity && (
                      <p className="text-sm text-red-600">{errors.ticketCapacity}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">
                      Event Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={eventData.dateTimeLocal}
                      onChange={(e) =>
                        setEventData((prev) => ({ ...prev, dateTimeLocal: e.target.value }))
                      }
                      className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    />
                    {errors.dateTimeLocal && (
                      <p className="text-sm text-red-600">{errors.dateTimeLocal}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[#1A2B27]">
                      Event Venue / Location
                    </label>
                    <input
                      value={eventData.venueLocation}
                      onChange={(e) =>
                        setEventData((prev) => ({ ...prev, venueLocation: e.target.value }))
                      }
                      placeholder="e.g. Mövenpick Nairobi, KICC, Zoom / Virtual Link"
                      className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                    />
                    {errors.venueLocation && (
                      <p className="text-sm text-red-600">{errors.venueLocation}</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-[#1A2B27]">
                        Event Cover Image
                      </label>
                      <div className="flex rounded-2xl border border-slate-200 bg-slate-100 p-1">
                        <button
                          type="button"
                          onClick={() => setImageMode('upload')}
                          className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                            imageMode === 'upload'
                              ? 'bg-[#0D5C4D] text-white shadow-sm'
                              : 'text-slate-600 hover:text-[#0D5C4D]'
                          }`}
                        >
                          Upload Photo
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageMode('url')}
                          className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                            imageMode === 'url'
                              ? 'bg-[#FF7A00] text-white shadow-sm'
                              : 'text-slate-600 hover:text-[#FF7A00]'
                          }`}
                        >
                          Paste Image URL
                        </button>
                      </div>

                      {imageMode === 'upload' ? (
                        <label
                          htmlFor="event-image-upload"
                          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-all hover:border-[#0D5C4D] hover:bg-[#F5FCFA]"
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={(event) => {
                            event.preventDefault();
                            handleImageUpload(event.dataTransfer.files?.[0]);
                          }}
                        >
                          <input
                            id="event-image-upload"
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(event) => handleImageUpload(event.target.files?.[0])}
                          />
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0D5C4D]/10 text-xl text-[#0D5C4D]">
                            📷
                          </div>
                          <p className="mt-4 text-sm font-semibold text-[#1A2B27]">
                            Tap to upload a photo from your phone or computer
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            JPG, PNG, WEBP, and more • drag and drop ready
                          </p>
                          <span className="mt-4 inline-flex items-center rounded-full bg-[#FF7A00] px-3 py-1.5 text-xs font-bold text-white">
                            Choose image
                          </span>
                        </label>
                      ) : (
                        <div className="space-y-2">
                          <input
                            value={eventData.imageUrl}
                            onChange={(event) => handleImageUrlChange(event.target.value)}
                            placeholder="Paste a cover image URL (https://...)"
                            className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/15 transition-all"
                          />
                          <p className="text-xs text-slate-500">
                            Use this option if you already have a direct image link ready.
                          </p>
                        </div>
                      )}
                      {errors.imageUrl && (
                        <p className="text-sm text-red-600">{errors.imageUrl}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
                        {thumbStatus === 'valid' ? (
                          <img
                            src={eventData.imageUrl}
                            alt="Event thumbnail preview"
                            className="h-full w-full object-cover"
                            onError={resetThumbToInvalidOnError}
                          />
                        ) : (
                          <span className="px-3 text-center text-xs text-slate-400">
                            Live preview appears here
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Your uploaded photo or pasted link will appear here and on the live preview.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={handlePreview}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF7A00]/30 transition-all hover:-translate-y-0.5 hover:bg-[#E06B00]"
                  >
                    Preview Event Listing →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/70">
              <div className="relative h-64 w-full overflow-hidden bg-slate-900 sm:h-80">
                {eventData.imageUrl ? (
                  <img
                    src={eventData.imageUrl}
                    alt={eventData.eventTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
                    Cover image preview
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 px-6 pb-6 sm:px-10 sm:pb-8">
                  <div className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/80 backdrop-blur-md ring-1 ring-white/20">
                    {eventData.industryCategory || 'Category'}
                  </div>
                  <h1 className="mt-3 max-w-3xl text-2xl font-black tracking-tight text-white sm:text-3xl md:text-4xl">
                    {eventData.eventTitle || 'Event title preview'}
                  </h1>
                </div>
              </div>

              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="space-y-4">
                  <p className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                    {eventData.industryCategory || 'Category'}
                  </p>
                  <div className="prose max-w-none text-sm text-slate-700">
                    <p className="whitespace-pre-line">
                      {eventData.eventDescription || 'Your full event description will appear here.'}
                    </p>
                  </div>
                </div>

                <aside className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">
                      Ticket &amp; Access
                    </h2>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-slate-500">Date &amp; Time</dt>
                        <dd className="text-right font-semibold text-[#1A2B27]">
                          {eventData.dateTimeLocal
                            ? formatDateTime(eventData.dateTimeLocal)
                            : 'To be announced'}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-slate-500">Location</dt>
                        <dd className="text-right font-semibold text-[#1A2B27]">
                          {eventData.venueLocation || 'To be announced'}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-slate-500">Admission</dt>
                        <dd className="text-right font-semibold text-[#0D5C4D]">
                          {eventData.isFreeEvent
                            ? 'FREE'
                            : eventData.ticketPriceKES > 0
                              ? `Price: ${formatKES(eventData.ticketPriceKES)} KES`
                              : 'Price to be announced'}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-slate-500">Capacity</dt>
                        <dd className="text-right text-slate-700">
                          {eventData.ticketCapacity > 0
                            ? `${eventData.ticketCapacity.toLocaleString('en-KE')} tickets`
                            : 'Capacity not set'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </aside>
              </div>
            </div>

            <div className="sticky bottom-0 left-0 right-0 z-10 -mx-6 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                <div className="hidden text-xs text-slate-500 sm:block">
                  Review your layout preview. You can always return to fine-tune the details.
                </div>
                <div className="flex flex-1 justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#1A2B27] shadow-sm hover:bg-slate-50"
                  >
                    ← Back to Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="inline-flex items-center justify-center rounded-xl bg-[#0D5C4D] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0D5C4D]/30 transition-all hover:-translate-y-0.5 hover:bg-[#0A473B]"
                  >
                    Confirm &amp; Post Event 🚀
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex min-h-[70vh] items-center justify-center px-4 py-10 sm:px-6">
            <div className="w-full max-w-3xl rounded-[32px] border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/70 sm:p-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#0D5C4D]/10 text-4xl text-[#0D5C4D]">
                ✓
              </div>

              <div className="mt-6 text-center">
                <h2 className="text-3xl font-black tracking-tight text-[#1A2B27]">
                  Your Event is Live across Kenya! 🎉
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Your listing is now ready to share with attendees, partners, and the wider
                  community.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <label className="text-sm font-semibold text-[#1A2B27]">Public event link</label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    readOnly
                    value="https://plannitkenya.com/events/dfh"
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="rounded-2xl bg-[#FF7A00] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF7A00]/25 transition-all hover:-translate-y-0.5 hover:bg-[#E06B00]"
                  >
                    {copyFeedback === 'copied' ? 'Copied!' : 'Copy Link'}
                  </button>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className="inline-flex items-center justify-center rounded-2xl bg-[#0D5C4D] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#0D5C4D]/25 transition-all hover:-translate-y-0.5 hover:bg-[#0A473B]"
                >
                  Check Event Progress →
                </button>
                <button
                  type="button"
                  onClick={resetEventWizard}
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-[#1A2B27] shadow-sm transition-all hover:bg-slate-50"
                >
                  Create Another Event
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <OrganizerProgressDashboard
            eventTitle={eventData.eventTitle || 'dfh'}
            ticketPriceKES={eventData.isFreeEvent ? 0 : eventData.ticketPriceKES}
            ticketCapacity={eventData.ticketCapacity}
            isFreeEvent={eventData.isFreeEvent}
            onBackToCreate={handleDashboardBack}
            onGoHome={handleDashboardHome}
          />
        )}
      </div>
    </section>
  );
}

