import React, { useMemo, useState } from 'react';
import type { EventItem } from '../data/events';

interface DigitalTicketViewProps {
  event: EventItem;
  attendeeName: string;
  passId: string; // should already include the `PASS-ID:` prefix
}

function formatDateTime(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'Date/Time TBA';
  return parsed.toLocaleString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatVenue(county: string): string {
  return county || 'Kenya';
}

function hashString(input: string): number {
  // FNV-1a 32-bit
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function xorshift32(seed: number): () => number {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    // keep uint32
    return x >>> 0;
  };
}

function QrCodeMock({ value, sizeModules = 29 }: { value: string; sizeModules?: number }) {
  const modules = useMemo(() => {
    const seed = hashString(value);
    const rand = xorshift32(seed);

    // Build QR-like modules; add finder patterns for realism.
    const grid: boolean[][] = Array.from({ length: sizeModules }, () => Array.from({ length: sizeModules }, () => false));

    const setFinder = (x0: number, y0: number) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const isBorder = x === 0 || x === 6 || y === 0 || y === 6;
          const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[y0 + y][x0 + x] = isBorder || isCenter;
        }
      }
    };

    setFinder(1, 1); // top-left
    setFinder(sizeModules - 8, 1); // top-right
    setFinder(1, sizeModules - 8); // bottom-left

    // Fill remaining cells deterministically.
    for (let y = 0; y < sizeModules; y++) {
      for (let x = 0; x < sizeModules; x++) {
        // Keep finder patterns intact.
        const inFinder =
          (x >= 1 && x <= 7 && y >= 1 && y <= 7) ||
          (x >= sizeModules - 8 && x <= sizeModules - 2 && y >= 1 && y <= 7) ||
          (x >= 1 && x <= 7 && y >= sizeModules - 8 && y <= sizeModules - 2);
        if (inFinder) continue;

        // Add a bit of structure: make timing-like diagonal.
        const timing = x === y || x === sizeModules - 1 - y;
        const bit = rand() % 100;
        grid[y][x] = timing ? bit > 25 : bit > 62;
      }
    }

    return grid;
  }, [value, sizeModules]);

  const viewBox = `0 0 ${sizeModules} ${sizeModules}`;
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < sizeModules; y++) {
    for (let x = 0; x < sizeModules; x++) {
      if (!modules[y][x]) continue;
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
        />,
      );
    }
  }

  return (
    <div className="flex items-center justify-center">
      <svg
        width={240}
        height={240}
        viewBox={viewBox}
        className="drop-shadow-sm"
        shapeRendering="crispEdges"
      >
        {/* quiet zone */}
        <rect x={-1} y={-1} width={sizeModules + 2} height={sizeModules + 2} fill="#F8FAFC" />
        <g fill="#0D5C4D">{rects}</g>
        <rect x={0} y={0} width={sizeModules} height={sizeModules} fill="none" stroke="#0D5C4D" strokeWidth={0.25} />
      </svg>
    </div>
  );
}

export default function DigitalTicketView({ event, attendeeName, passId }: DigitalTicketViewProps) {
  const formattedDate = formatDateTime(event.date);
  const venue = formatVenue(event.county);

  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const copyPassId = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(passId);
      } else {
        // Best-effort fallback.
        const ta = document.createElement('textarea');
        ta.value = passId;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 1200);
    } catch {
      // ignore copy failures
    }
  };

  return (
    <div className="mt-8 rounded-[28px] border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="relative bg-gradient-to-br from-[#0D5C4D] to-[#0D5C4D]/80 p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] text-white/90 uppercase">
              plannitKenya • Event Ticket
            </p>
            <h2 className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
              {event.title}
            </h2>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
            {formattedDate}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <p className="text-xs font-semibold text-white/90">Venue Location</p>
            <p className="mt-1 text-sm font-bold">{venue}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <p className="text-xs font-semibold text-white/90">Attendee</p>
            <p className="mt-1 text-sm font-bold">{attendeeName}</p>
          </div>
        </div>
      </div>

      {/* perforated divider */}
      <div className="relative">
        <div className="absolute inset-x-0 top-[-11px] h-[22px] bg-[#F8F9FA]" />
        <div className="border-t-2 border-dashed border-slate-300 mx-6" />
        <div className="h-0 border-b border-slate-100" />
      </div>

      <div className="p-6 sm:p-8 bg-[#F8F9FA]">
        <div className="rounded-[22px] border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-[#0D5C4D]">
              Scan to enter
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Token: {passId.replace('PASS-ID: ', '')}
            </div>
          </div>

          <div className="mt-5">
            <QrCodeMock value={passId} />
          </div>

          <div className="mt-2 text-center">
            <p className="font-mono text-sm sm:text-base font-extrabold text-[#1A2B27]">
              {passId}
            </p>
            <button
              type="button"
              onClick={copyPassId}
              className="mt-3 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#1A2B27] hover:bg-slate-100"
            >
              {copyState === 'copied' ? 'Copied!' : 'Copy Pass ID'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

