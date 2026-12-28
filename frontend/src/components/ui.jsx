import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

export const Logo = () => (
  <Link to="/" reloadDocument className="display text-3xl text-lime">Party DJ</Link>
);

export function Header({ children }) {
  const { user, ready } = useAuth();
  return (
    <header className="mb-8 flex items-center justify-between gap-4">
      <Logo />
      <div className="display flex items-center gap-5 text-2xl text-white/60">
        {ready && (
          <Link to={user ? '/my-sets' : '/login'} className="hover:text-white">
            {user ? 'My sets' : 'Sign in'}
          </Link>
        )}
        {children}
      </div>
    </header>
  );
}

export const Page = ({ children, className = '' }) => (
  <main className={`mx-auto max-w-6xl px-5 pt-8 pb-40 md:px-10 ${className}`}>{children}</main>
);

export const Title = ({ children, sub }) => (
  <div className="mb-8">
    <h1 className="display text-5xl leading-[1.02] md:text-7xl">{children}</h1>
    {sub && <p className="mt-3 text-lg text-white/60 md:text-xl">{sub}</p>}
  </div>
);

export const Tile = ({ name, hint, selected, tall, delay = 0, ...props }) => (
  <button
    type="button"
    aria-pressed={selected}
    style={{ animationDelay: `${delay}ms` }}
    className={`flex animate-pop flex-col justify-between gap-3 rounded-3xl border-4 p-5 text-left transition-colors md:p-6 ${
      tall ? 'min-h-44 md:min-h-52' : ''
    } ${selected ? 'border-lime bg-lime text-ink' : 'border-white/20 hover:border-white/60'}`}
    {...props}
  >
    <span className="display text-3xl md:text-5xl">{name}</span>
    <span className={selected ? 'text-ink/70' : 'text-white/60'}>{hint}</span>
  </button>
);

export const BigButton = ({ ghost, className = '', ...props }) => (
  <button
    type="button"
    className={`display h-20 rounded-3xl px-6 text-3xl whitespace-nowrap transition sm:px-10 sm:text-4xl disabled:opacity-30 ${
      ghost ? 'border-4 border-white/70 hover:border-white' : 'bg-lime text-ink hover:brightness-110'
    } ${className}`}
    {...props}
  />
);

export const Pill = ({ active, className = '', ...props }) => (
  <button
    type="button"
    className={`display rounded-full border-2 px-5 py-2 text-lg whitespace-nowrap transition-colors disabled:opacity-30 ${
      active ? 'border-lime bg-lime text-ink' : 'border-white/25 hover:border-white/70'
    } ${className}`}
    {...props}
  />
);

export const Field = ({ label, ...props }) => (
  <label className="block">
    <span className="mb-2 block text-white/60">{label}</span>
    <input
      className="w-full rounded-2xl border-2 border-white/25 bg-transparent px-5 py-3 text-lg outline-none placeholder:text-white/40 focus:border-lime"
      {...props}
    />
  </label>
);

export const ErrorText = ({ children }) =>
  children ? <p role="alert" className="my-4 text-lg text-red-400">{children}</p> : null;

export const EnergyBars = ({ value }) => (
  <span role="img" aria-label={`Energy ${value} of 10`} className="flex h-9 items-end gap-1">
    {Array.from({ length: 10 }, (_, i) => (
      <span
        key={i}
        style={{ height: `${20 + i * 8}%` }}
        className={`w-1.5 rounded-full ${i < value ? 'bg-lime' : 'bg-white/15'}`}
      />
    ))}
  </span>
);
