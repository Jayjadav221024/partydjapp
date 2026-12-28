import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

export const EqIcon = ({ paused = false, className = '' }) => (
  <span className={`inline-flex h-4 items-end gap-[2.5px] ${className}`} aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <span
        key={i}
        className="eq-bar h-full"
        style={paused ? { animationPlayState: 'paused', transform: `scaleY(${[0.35, 0.7, 0.5, 0.85][i]})` } : undefined}
      />
    ))}
  </span>
);

export const Logo = () => (
  <Link to="/" reloadDocument className="group display flex items-center gap-2.5 text-2xl whitespace-nowrap text-white md:text-3xl">
    <span className="flex size-8 items-center justify-center rounded-lg bg-lime text-ink">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M5 15v-6m4.5 9V6m5 12V8.5m4.5 6.5v-5" />
      </svg>
    </span>
    <span>
      Party <span className="text-lime">DJ</span>
    </span>
  </Link>
);

export function Header({ children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  const links = [
    { to: '/', label: 'Set builder', active: pathname === '/' },
    { to: '/songs', label: 'Song lists', active: pathname.startsWith('/songs') },
    { to: '/add', label: 'Add song', active: pathname === '/add' },
  ];

  return (
    <header className="sticky top-0 z-30 -mx-4 mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-line bg-ink/95 px-4 py-3 md:-mx-8 md:px-8">
      <Logo />
      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1.5 text-sm font-medium md:gap-2">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`rounded-lg px-3 py-1.5 whitespace-nowrap transition-colors ${
              link.active
                ? 'bg-lime font-semibold text-ink'
                : 'text-white/70 hover:bg-panel-hi hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        ))}
        {ready && (
          <Link
            to={user ? '/my-sets' : '/login'}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 whitespace-nowrap transition-colors ${
              pathname === '/my-sets' || pathname === '/login'
                ? 'border-lime bg-lime/10 text-lime'
                : 'border-line bg-panel text-white/85 hover:border-white/30 hover:text-white'
            }`}
          >
            {user && (
              <span className="flex size-5 items-center justify-center rounded-full bg-lime text-[11px] font-bold text-ink uppercase">
                {user.name?.[0] ?? 'U'}
              </span>
            )}
            {user ? 'My sets' : 'Sign in'}
          </Link>
        )}
        {children && (
          <span className="ml-1 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs font-semibold tracking-wider text-lime tabular-nums">
            {children}
          </span>
        )}
      </nav>
    </header>
  );
}

export const Page = ({ children, className = '' }) => (
  <main className={`mx-auto max-w-6xl px-4 pb-36 md:px-8 ${className}`}>{children}</main>
);

export const Title = ({ children, sub, eyebrow, className = '' }) => (
  <div className={`mb-7 ${className}`}>
    {eyebrow && (
      <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-lime uppercase">
        {eyebrow}
      </p>
    )}
    <h1 className="display text-4xl leading-[1.02] text-white sm:text-5xl md:text-6xl">
      {children}
    </h1>
    {sub && <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">{sub}</p>}
  </div>
);

export const Badge = ({ children, tone = 'default', className = '' }) => {
  const tones = {
    default: 'border-line bg-panel-hi text-white/80',
    lime: 'border-lime/50 bg-lime/10 text-lime',
    amber: 'border-amber-400/50 bg-amber-400/10 text-amber-300',
    solid: 'border-lime bg-lime text-ink',
  };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
};

export const Tile = ({ name, hint, selected, tall, delay = 0, ...props }) => (
  <button
    type="button"
    aria-pressed={selected}
    style={{ animationDelay: `${Math.min(delay, 200)}ms` }}
    className={`group flex animate-pop flex-col justify-between gap-3 rounded-2xl border p-5 text-left transition-colors ${
      tall ? 'min-h-40 md:min-h-48' : 'min-h-28'
    } ${
      selected
        ? 'border-lime bg-lime text-ink'
        : 'border-line bg-panel text-white hover:border-white/35 hover:bg-panel-hi'
    }`}
    {...props}
  >
    <div className="flex items-start justify-between gap-3">
      <span className="display text-3xl leading-none md:text-4xl">{name}</span>
      <span
        aria-hidden="true"
        className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
          selected
            ? 'border-ink/20 bg-ink text-lime'
            : 'border-white/20 text-transparent group-hover:border-white/45'
        }`}
      >
        ✓
      </span>
    </div>
    <span className={`text-sm font-medium ${selected ? 'text-ink/75' : 'text-white/55'}`}>
      {hint}
    </span>
  </button>
);

export const BigButton = ({ ghost, compact = false, className = '', ...props }) => (
  <button
    type="button"
    className={`display whitespace-nowrap transition-colors active:translate-y-px disabled:opacity-30 ${
      compact
        ? 'h-11 rounded-xl px-5 text-lg sm:text-xl'
        : 'h-14 rounded-xl px-7 text-2xl sm:h-16 sm:px-10 sm:text-3xl'
    } ${
      ghost
        ? 'border border-white/25 bg-panel text-white hover:border-white/60 hover:bg-panel-hi'
        : 'bg-lime text-ink hover:brightness-95'
    } ${className}`}
    {...props}
  />
);

export const Pill = ({ active, className = '', ...props }) => (
  <button
    type="button"
    className={`rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-30 ${
      active
        ? 'border-lime bg-lime text-ink'
        : 'border-line bg-panel text-white/80 hover:border-white/35 hover:bg-panel-hi hover:text-white'
    } ${className}`}
    {...props}
  />
);

export const Field = ({ label, ...props }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-white/70">{label}</span>
    <input
      className="w-full rounded-xl border border-line bg-ink px-4 py-2.5 text-base text-white outline-none transition-colors placeholder:text-white/35 focus:border-lime"
      {...props}
    />
  </label>
);

export const ErrorText = ({ children }) =>
  children ? (
    <p role="alert" className="my-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300">
      {children}
    </p>
  ) : null;

export const EnergyBars = ({ value, compact = false }) => (
  <span
    role="img"
    aria-label={`Energy ${value} of 10`}
    className={`flex items-end ${compact ? 'h-4 gap-[2px]' : 'h-8 gap-1'}`}
  >
    {Array.from({ length: 10 }, (_, i) => (
      <span
        key={i}
        style={{ height: `${24 + i * 7.6}%` }}
        className={`${compact ? 'w-[3px]' : 'w-1.5'} rounded-sm transition-colors ${
          i < value ? 'bg-lime' : 'bg-white/15'
        }`}
      />
    ))}
  </span>
);

export const ytThumb = (videoId) => `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

export function CoverMosaic({ videoIds = [], className = '' }) {
  const ids = videoIds.filter(Boolean).slice(0, 4);
  if (!ids.length) {
    return <div className={`bg-panel-hi ${className}`} />;
  }
  if (ids.length < 4) {
    return (
      <div className={`relative overflow-hidden bg-panel ${className}`}>
        <img src={ytThumb(ids[0])} alt="" loading="lazy" className="size-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`grid grid-cols-2 grid-rows-2 overflow-hidden bg-panel ${className}`}>
      {ids.map((id) => (
        <img key={id} src={ytThumb(id)} alt="" loading="lazy" className="size-full object-cover" />
      ))}
    </div>
  );
}
