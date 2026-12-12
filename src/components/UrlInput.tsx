import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Globe } from 'lucide-react';
import { normalizeUrl } from '../utils/url';

interface Props {
  initial?: string;
  onSubmit: (url: string) => void;
  size?: 'lg' | 'md';
  children?: ReactNode; // the submit button(s)
  autoFocus?: boolean;
  placeholder?: string;
}

/** Command-console style URL field with validation and focus glow. */
export function UrlInput({ initial = '', onSubmit, size = 'lg', children, autoFocus, placeholder = 'Enter any website URL...' }: Props) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const id = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError(value.trim() ? 'That doesn’t look like a website address. Try something like apple.com' : 'Enter a website URL to begin.');
      return;
    }
    setError(null);
    setValue(url);
    onSubmit(url);
  };

  const lg = size === 'lg';
  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div
        className={`relative flex flex-col gap-2 rounded-[28px] border p-2 transition-all duration-500 sm:flex-row sm:items-center ${
          focused ? 'border-cyan/70 bg-black/70 shadow-[0_0_0_4px_rgba(56,189,248,.14),0_0_80px_-10px_rgba(99,102,241,.6)]' : 'border-line-2 bg-black/50'
        } ${error ? '!border-danger/70' : ''} backdrop-blur-xl`}
      >
        {/* animated focus beam */}
        <span
          className={`pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-violet-2 to-transparent transition-opacity duration-500 ${
            focused ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <label htmlFor={id} className="sr-only">
          Website URL
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-3 pl-3">
          <Globe size={lg ? 20 : 16} className={`shrink-0 transition-colors ${focused ? 'text-violet-2' : 'text-mute'}`} aria-hidden="true" />
          <span className="hidden shrink-0 font-mono text-mute sm:inline">https://</span>
          <input
            id={id}
            value={value}
            autoFocus={autoFocus}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            autoComplete="url"
            inputMode="url"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-err` : undefined}
            className={`min-w-0 flex-1 bg-transparent font-mono text-white placeholder:text-mute/70 focus:outline-none ${lg ? 'py-3 text-base sm:text-lg' : 'py-2 text-sm'}`}
          />
        </div>
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-err`}
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-3 flex items-center gap-2 pl-4 text-xs text-danger"
          >
            <AlertTriangle size={14} /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
