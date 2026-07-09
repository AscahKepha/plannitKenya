import React, { useEffect, useMemo, useRef, useState } from 'react';

type ScannerState = 'idle' | 'valid' | 'used';

const TEST_VALID_CODE = 'PASS-ID: PK-NBO-2026-9482';

function formatTime(dateIso: string): string {
  const parsed = new Date(dateIso);
  if (Number.isNaN(parsed.getTime())) return 'Unknown time';
  return parsed.toLocaleString('en-KE', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function shouldBeValid(code: string): boolean {
  // Frontend-only check: treat our PASS-ID format as "valid".
  return /^PASS-ID:\s*PK-[A-Z0-9-]+-\d{4}-\d+$/i.test(code.trim());
}

function playSuccessChime() {
  try {
    // WebAudio "beep" (best-effort; may be blocked until user gesture).
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const gain = ctx.createGain();

    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.value = 740;
    o2.frequency.value = 988;

    gain.gain.value = 0.0001;
    gain.connect(ctx.destination);
    o1.connect(gain);
    o2.connect(gain);

    const t0 = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);

    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + 0.36);
    o2.stop(t0 + 0.36);

    // Close context shortly after to avoid resource buildup.
    window.setTimeout(() => {
      try {
        ctx.close();
      } catch {
        // ignore
      }
    }, 600);
  } catch {
    // ignore audio failures
  }
}

interface GateCheckInScannerProps {
  onClose?: () => void;
}

export default function GateCheckInScanner({ onClose }: GateCheckInScannerProps) {
  const [scanInput, setScanInput] = useState<string>('');
  const [scannerState, setScannerState] = useState<ScannerState>('idle');
  const [checkedInAtIso, setCheckedInAtIso] = useState<string | null>(null);
  const [originalScanAtIso, setOriginalScanAtIso] = useState<string | null>(null);

  // Remember used codes and their original scan timestamps.
  const [usedAtByCode, setUsedAtByCode] = useState<Record<string, string>>(() => ({}));

  const resetTimerRef = useRef<number | null>(null);

  const statusLabel = useMemo(() => {
    if (scannerState === 'valid') return 'ACCESS GRANTED: Ticket Valid';
    if (scannerState === 'used') return '⚠️ WARNING: Ticket Already Used!';
    return '';
  }, [scannerState]);

  const resetToIdle = () => {
    setScannerState('idle');
    setCheckedInAtIso(null);
    setOriginalScanAtIso(null);
  };

  const evaluateScan = (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;

    const nowIso = new Date().toISOString();
    const existingUsedAt = usedAtByCode[code];

    if (existingUsedAt) {
      setOriginalScanAtIso(existingUsedAt);
      setCheckedInAtIso(null);
      setScannerState('used');
      return;
    }

    if (shouldBeValid(code)) {
      setCheckedInAtIso(nowIso);
      setOriginalScanAtIso(null);
      setScannerState('valid');
      setUsedAtByCode((prev) => ({ ...prev, [code]: nowIso }));
      return;
    }

    // Treat unknown/invalid codes as "used" to prevent repeated fraud attempts.
    setOriginalScanAtIso(nowIso);
    setCheckedInAtIso(null);
    setScannerState('used');
    setUsedAtByCode((prev) => ({ ...prev, [code]: nowIso }));
  };

  useEffect(() => {
    if (scannerState === 'idle') return;
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);

    resetTimerRef.current = window.setTimeout(() => {
      resetToIdle();
    }, 3000);

    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scannerState]);

  useEffect(() => {
    if (scannerState !== 'valid') return;
    playSuccessChime();
  }, [scannerState]);

  const simulateValid = () => {
    setScanInput(TEST_VALID_CODE);
    evaluateScan(TEST_VALID_CODE);
  };

  const simulateUsed = () => {
    // Ensure "used" state has an original scan time.
    const code = TEST_VALID_CODE;
    const existing = usedAtByCode[code];
    const nowIso = new Date().toISOString();

    if (!existing) {
      const fakeEarlier = new Date(Date.now() - 2 * 60 * 1000).toISOString();
      setUsedAtByCode((prev) => ({ ...prev, [code]: fakeEarlier }));
      setOriginalScanAtIso(fakeEarlier);
      setCheckedInAtIso(null);
      setScannerState('used');
      return;
    }

    setScanInput(code);
    setOriginalScanAtIso(existing);
    setCheckedInAtIso(null);
    setScannerState('used');
    setUsedAtByCode((prev) => ({ ...prev, [code]: existing || nowIso }));
  };

  return (
    <section className="min-h-screen bg-slate-950 px-4 py-10">
      {/* top bar with optional close/back for embedded dev testing */}
      {onClose && (
        <div className="mx-auto max-w-5xl mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg bg-white/6 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-all"
          >
            ← Back to Dashboard
          </button>
          <div className="text-sm text-slate-300">Gate Terminal (dev view)</div>
        </div>
      )}
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white">GateCheckInScanner</h1>
          <p className="mt-2 text-sm text-slate-300">
            Organizer-only test UI: simulate scans and validate the gatekeeper state machine.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <div className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 relative overflow-hidden">
            {/* camera simulation smartphone */}
            <div className="mx-auto w-[320px] max-w-full rounded-[34px] bg-black border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-4">
                <div className="h-4 w-32 mx-auto rounded-full bg-white/5" />
              </div>

              <div className="relative px-4 pb-6">
                <div className="relative h-[420px] rounded-[26px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 overflow-hidden">
                  {/* viewfinder box */}
                  <div className="absolute inset-8 rounded-[22px] border-2 border-white/20" />

                  {/* pulsing overlay line */}
                  <div className="absolute left-10 right-10 top-16 h-1 bg-emerald-400/80 animate-pulseLine" />

                  {/* overlay flashes on state */}
                  {scannerState !== 'idle' && (
                    <div
                      className={`absolute inset-0 ${
                        scannerState === 'valid' ? 'bg-emerald-500/35' : 'bg-red-500/35'
                      } animate-pulse`}
                    />
                  )}

                  {/* status text inside camera */}
                  <div className="absolute inset-x-6 bottom-6 text-center">
                    {scannerState === 'idle' && (
                      <p className="text-sm font-semibold text-slate-200">
                        Waiting for scan…
                      </p>
                    )}
                    {scannerState === 'valid' && (
                      <>
                        <p className="text-sm font-black text-emerald-200">{statusLabel}</p>
                        {checkedInAtIso && (
                          <p className="mt-2 text-xs text-emerald-100">
                            Checked in at {formatTime(checkedInAtIso)}
                          </p>
                        )}
                      </>
                    )}
                    {scannerState === 'used' && (
                      <>
                        <p className="text-sm font-black text-red-200">{statusLabel}</p>
                        {originalScanAtIso && (
                          <p className="mt-2 text-xs text-red-100">
                            Original scan time: {formatTime(originalScanAtIso)}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* instructions overlay */}
            <div className="mt-4 text-center text-xs text-slate-400">
              Tip: Use the scan triggers on the right, or paste a pass ID and press Enter.
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6">
            <div className="mb-4">
              <label className="block text-sm font-semibold text-white">Simulated Scanned Code</label>
              <input
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    evaluateScan(scanInput);
                  }
                }}
                placeholder="Paste or type scanned value"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/40"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={simulateValid}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600"
              >
                Simulate Valid Scan
              </button>

              <button
                type="button"
                onClick={simulateUsed}
                className="inline-flex items-center justify-center rounded-2xl bg-red-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 hover:bg-red-600"
              >
                Simulate Used Scan
              </button>
            </div>

            {scannerState !== 'idle' && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={resetToIdle}
                  className="w-full rounded-2xl border border-white/20 bg-black/20 px-4 py-3 text-sm font-semibold text-white hover:bg-black/30"
                >
                  Reset Scanner
                </button>
                <p className="mt-2 text-center text-xs text-slate-300">
                  Auto-resets back to idle within 3 seconds.
                </p>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Test checklist</p>
              <ul className="mt-2 space-y-2 text-xs text-slate-300 list-disc list-inside">
                <li>Valid scan flashes emerald green and logs check-in time.</li>
                <li>Used scan flashes crimson red and shows original scan time.</li>
                <li>State clears back to idle so next customer can be scanned.</li>
              </ul>
              <p className="mt-3 text-xs text-slate-400">
                Valid code example: <span className="text-white font-mono">{TEST_VALID_CODE}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* keyframes */}
      <style>{`
        @keyframes pulseLine {
          0% { transform: translateY(-10px); opacity: 0.35; }
          50% { transform: translateY(220px); opacity: 1; }
          100% { transform: translateY(440px); opacity: 0.35; }
        }
        .animate-pulseLine {
          animation: pulseLine 1.7s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}

