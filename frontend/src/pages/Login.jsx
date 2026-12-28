import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { EqIcon, ErrorText, Logo } from '../components/ui.jsx';
import { useAuth } from '../lib/auth.jsx';

const STATS = [
  { value: '205+', label: 'Tracks' },
  { value: '13', label: 'Languages' },
  { value: '4', label: 'Mix Modes' },
];

const WAVE_BARS = [
  28, 46, 36, 70, 90, 52, 98, 76, 44, 82, 60, 38, 74, 94, 56, 42, 68, 86, 48, 34, 62, 78, 44, 30, 54, 40,
];

function evaluatePassword(pw) {
  const hasLen = pw.length >= 8;
  const hasCase = /[A-Z]/.test(pw) && /[a-z]/.test(pw);
  const hasSym = /\d/.test(pw) || /[^A-Za-z0-9]/.test(pw);
  let score = 0;
  if (hasLen) score += 1;
  if (pw.length >= 12) score += 1;
  if (hasCase) score += 1;
  if (hasSym) score += 1;
  return { score, hasLen, hasCase, hasSym };
}

const STRENGTH_META = [
  { label: 'Enter 8+ chars', bar: 'bg-white/15', text: 'text-white/40' },
  { label: 'Weak', bar: 'bg-red-400', text: 'text-red-300' },
  { label: 'Fair', bar: 'bg-amber-400', text: 'text-amber-300' },
  { label: 'Good', bar: 'bg-lime/80', text: 'text-lime' },
  { label: 'Strong', bar: 'bg-lime', text: 'text-lime' },
];

function StudioInput({ id, label, icon, right, ...props }) {
  return (
    <div className="group">
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase transition-colors group-focus-within:text-lime"
      >
        <span>{label}</span>
      </label>
      <div className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/12 bg-black/55 px-3.5 transition-all duration-200 focus-within:border-lime focus-within:bg-black/80 focus-within:shadow-[0_0_0_3px_rgb(var(--accent-rgb)/0.14)]">
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-lime opacity-0 transition-opacity duration-200 group-focus-within:opacity-100"
        />
        <span className="shrink-0 text-white/35 transition-colors group-focus-within:text-lime" aria-hidden="true">
          {icon}
        </span>
        <input
          id={id}
          className="w-full bg-transparent py-3.5 text-[15px] text-white outline-none placeholder:text-white/25"
          {...props}
        />
        {right}
      </div>
    </div>
  );
}

function TurntableDeck() {
  return (
    <div className="relative mx-auto flex size-60 items-center justify-center sm:size-68" aria-hidden="true">
      {/* Subtle lime halo behind platter */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-lime/15 blur-2xl" />

      {/* Outer machined hardware ring */}
      <div className="absolute inset-0 rounded-full border border-white/12 bg-gradient-to-br from-white/[0.06] via-transparent to-black/70 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)]" />
      <div className="absolute inset-2.5 rounded-full border border-dashed border-white/10" />

      {/* Spinning vinyl / CDJ platter */}
      <div className="vinyl-spin relative flex size-[86%] items-center justify-center rounded-full border border-white/15 bg-[#090a0d] shadow-inner">
        {/* Micro-grooves */}
        <div
          className="absolute inset-0 rounded-full opacity-55"
          style={{
            backgroundImage:
              'repeating-radial-gradient(circle at center, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px)',
          }}
        />
        {/* Brushed light reflection sweep */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'conic-gradient(from 40deg, transparent 0deg, rgba(200,255,0,0.18) 38deg, transparent 82deg, transparent 210deg, rgba(255,255,255,0.12) 248deg, transparent 295deg)',
          }}
        />
        {/* Cue position arc marker */}
        <span className="absolute top-2.5 left-1/2 h-3.5 w-1 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_12px_var(--accent)]" />

        {/* Center turntable label */}
        <div className="relative flex size-22 flex-col items-center justify-center rounded-full border-2 border-lime/70 bg-ink shadow-[0_0_24px_rgb(var(--accent-rgb)/0.25)]">
          <EqIcon className="h-4" />
          <span className="display mt-1 text-xs tracking-wider text-white">Party DJ</span>
          <span className="text-[8px] font-semibold tracking-[0.2em] text-lime/90 uppercase">Live Deck</span>
        </div>
      </div>

      {/* Floating hardware readout badges */}
      <span className="absolute -top-1 right-2 rounded-full border border-lime/40 bg-ink/95 px-2.5 py-1 text-[10px] font-bold tracking-wider text-lime uppercase shadow-lg">
        ● On Air
      </span>
      <span className="absolute bottom-3 -left-2 rounded-full border border-white/15 bg-ink/95 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white/80 uppercase shadow-lg tabular-nums">
        60 FPS Mix
      </span>
      <span className="absolute -right-2 bottom-9 rounded-full border border-white/15 bg-ink/95 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white/80 uppercase shadow-lg">
        Hook-First
      </span>
    </div>
  );
}

export default function Login() {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const back = useLocation().state?.from ?? '/';
  const [mode, setMode] = useState('login');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'register';

  useEffect(() => {
    document.title = `${isNew ? 'Create account' : 'Sign in'} · Party DJ`;
  }, [isNew]);

  const switchMode = (next) => {
    if (next === mode) return;
    setMode(next);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authenticate(mode, Object.fromEntries(new FormData(e.target)));
      navigate(back, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const { score, hasLen, hasCase, hasSym } = evaluatePassword(password);
  const strength = STRENGTH_META[score];

  return (
    <div className="auth-bg flex min-h-dvh flex-col">
      {/* Sleek minimal top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/12 bg-black/50 px-3 py-1 text-[11px] font-semibold tracking-wider text-white/70 uppercase sm:inline-flex">
            <span className="size-1.5 rounded-full bg-lime shadow-[0_0_8px_var(--accent)]" />
            Live Studio Ready
          </span>
          <Link
            to="/"
            className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-white/80 transition hover:border-lime hover:text-lime"
          >
            ← Set builder
          </Link>
        </div>
      </header>

      {/* Main split showcase & auth stage */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 pt-2 pb-12 md:px-8">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/12 bg-[#0e1015]/95 shadow-[0_40px_120px_-24px_rgba(0,0,0,0.95)] lg:grid-cols-[1.08fr_1fr]">
          {/* LEFT: Cinematic DJ Turntable Showcase */}
          <section className="relative flex flex-col justify-between gap-8 overflow-hidden border-b border-white/10 bg-[#08090c] p-7 sm:p-10 lg:border-r lg:border-b-0">
            {/* Ambient corner lime glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -left-24 size-72 rounded-full bg-lime/12 blur-3xl"
            />
            <div className="relative flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-lime/35 bg-lime/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-lime uppercase">
                <EqIcon className="h-3" />
                Studio Booth Access
              </span>
              <span className="text-[11px] font-semibold tracking-widest text-white/35 uppercase tabular-nums">
                Deck 01 / 02
              </span>
            </div>

            <div className="relative my-2">
              <TurntableDeck />
            </div>

            <div className="relative space-y-5">
              <div>
                <h1 className="display text-4xl leading-[0.98] text-white sm:text-5xl">
                  Drop straight into{' '}
                  <span className="text-lime">the best part.</span>
                </h1>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/55">
                  Save unlimited party mixes, add custom YouTube tracks, and remember every song’s exact hook point across sessions.
                </p>
              </div>

              {/* Animated live waveform strip */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/50 px-4 py-3">
                <div
                  aria-hidden="true"
                  className="auth-scan pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-lime/18 to-transparent"
                />
                <div className="relative flex h-9 items-center gap-[3px]" aria-hidden="true">
                  {WAVE_BARS.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${h}%`,
                        animationDelay: `${(i % 9) * 0.14}s`,
                      }}
                      className={`auth-wave-bar flex-1 rounded-full ${
                        i >= 6 && i <= 17 ? 'bg-lime' : 'bg-white/20'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Crisp hardware stats trio */}
              <div className="grid grid-cols-3 gap-2.5">
                {STATS.map((s) => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center">
                    <p className="display text-2xl leading-none text-white tabular-nums">{s.value}</p>
                    <p className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* RIGHT: Precision Auth Console */}
          <section className="relative flex flex-col justify-center bg-[#12141a] p-7 sm:p-10 lg:p-12">
            {/* Subtle top bevel highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/40 to-transparent"
            />

            <div className="mx-auto w-full max-w-md">
              {/* Sliding segmented mode switcher */}
              <div
                role="tablist"
                aria-label="Account mode"
                className="relative mb-8 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/55 p-1"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-lime shadow-[0_6px_22px_-6px_rgb(var(--accent-rgb)/0.75)] transition-transform duration-300 ease-out ${
                    isNew ? 'translate-x-[calc(100%+4px)]' : 'translate-x-1'
                  }`}
                />
                {[
                  { id: 'login', label: 'Sign in' },
                  { id: 'register', label: 'Sign up' },
                ].map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchMode(tab.id)}
                      className={`relative z-10 rounded-xl py-2.5 text-sm font-bold tracking-wide transition-colors ${
                        active ? 'text-ink' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div key={mode} className="animate-pop">
                <div className="mb-6">
                  <p className="mb-1.5 text-[11px] font-semibold tracking-[0.16em] text-lime uppercase">
                    {isNew ? 'New DJ Profile' : 'Member Login'}
                  </p>
                  <h2 className="display text-4xl leading-none text-white sm:text-5xl">
                    {isNew ? 'Join the booth' : 'Welcome back'}
                  </h2>
                  <p className="mt-2 text-sm text-white/55">
                    {isNew
                      ? 'Takes 10 seconds. Save sets and add your own YouTube tracks.'
                      : 'Sign in to load your saved sets and personal library.'}
                  </p>
                </div>

                <form onSubmit={submit} className="space-y-4">
                  {isNew && (
                    <StudioInput
                      id="auth-name"
                      label="DJ / Display name"
                      name="name"
                      placeholder="e.g. DJ Jay"
                      autoComplete="name"
                      required
                      maxLength={60}
                      icon={
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 20a8 8 0 0 1 16 0" />
                        </svg>
                      }
                    />
                  )}

                  <StudioInput
                    id="auth-email"
                    label="Email address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    icon={
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                    }
                  />

                  <div>
                    <StudioInput
                      id="auth-password"
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={isNew ? 'Create a strong password' : 'Enter your password'}
                      required
                      minLength={isNew ? 8 : undefined}
                      autoComplete={isNew ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      icon={
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="5" y="11" width="14" height="10" rx="2" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                      }
                      right={
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="shrink-0 rounded-lg p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
                        >
                          {showPassword ? (
                            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
                              <path d="m1 1 22 22" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      }
                    />

                    {isNew && (
                      <div className="mt-3 space-y-2 rounded-xl border border-white/[0.07] bg-black/35 p-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold tracking-wider text-white/45 uppercase">Security</span>
                          <span className={`font-bold ${strength.text}`}>{strength.label}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                          {[1, 2, 3, 4].map((level) => (
                            <span
                              key={level}
                              className={`h-1.5 rounded-full transition-colors duration-200 ${
                                password.length > 0 && score >= level ? strength.bar : 'bg-white/10'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {[
                            { ok: hasLen, label: '8+ chars' },
                            { ok: hasCase, label: 'Aa case' },
                            { ok: hasSym, label: '123 / !@#' },
                          ].map((rule) => (
                            <span
                              key={rule.label}
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                rule.ok
                                  ? 'border-lime/40 bg-lime/12 text-lime'
                                  : 'border-white/10 bg-white/[0.03] text-white/40'
                              }`}
                            >
                              {rule.ok ? '✓ ' : ''}{rule.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <ErrorText>{error}</ErrorText>

                  <button
                    type="submit"
                    disabled={busy}
                    className="display mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-lime text-2xl text-ink shadow-[0_14px_38px_-10px_rgb(var(--accent-rgb)/0.65)] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-40"
                  >
                    {busy ? (
                      <>
                        <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
                        {isNew ? 'Creating…' : 'Signing in…'}
                      </>
                    ) : isNew ? (
                      'Launch my account →'
                    ) : (
                      'Sign in to booth →'
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="my-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-white/30 uppercase">
                  <span className="h-px flex-1 bg-white/10" />
                  or
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                {/* Guest access pill */}
                <Link
                  to="/"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-3 text-sm font-semibold text-white/85 transition hover:border-lime/55 hover:bg-white/[0.08] hover:text-lime"
                >
                  Continue as guest — mix right now →
                </Link>

                <p className="mt-5 text-center text-xs text-white/45">
                  {isNew ? 'Already have a DJ account? ' : 'Don’t have an account yet? '}
                  <button
                    type="button"
                    onClick={() => switchMode(isNew ? 'login' : 'register')}
                    className="font-semibold text-lime underline-offset-4 hover:underline"
                  >
                    {isNew ? 'Sign in' : 'Sign up free'}
                  </button>
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
