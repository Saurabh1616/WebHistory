import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { normalizeUrl } from '../utils/url';

interface Props {
  initial?: string;
  onSubmit: (url: string) => void;
  size?: 'lg' | 'md';
  children?: ReactNode; // the submit button(s)
  autoFocus?: boolean;
  placeholder?: string;
}

/** Ledger-style URL field: inked box, mono address, validation underneath. */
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
        className={`flex flex-col gap-1.5 rounded-[3px] border bg-paper-3 p-1.5 transition-colors duration-200 sm:flex-row sm:items-stretch ${
          error ? 'border-danger' : focused ? 'border-ink' : 'border-ink/30'
        }`}
        style={focused && !error ? { boxShadow: '4px 4px 0 0 #790b13' } : undefined}
      >
        <label htmlFor={id} className="sr-only">
          Website URL
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-1 pl-3">
          <span className="shrink-0 font-mono text-[13px] text-mute">https://</span>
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
            className={`min-w-0 flex-1 bg-transparent font-mono text-ink placeholder:text-mute/70 focus:outline-none ${lg ? 'py-3 text-base sm:text-[17px]' : 'py-2 text-sm'}`}
          />
        </div>
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-err`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-2.5 flex items-center gap-2 text-[13px] text-danger"
          >
            <AlertTriangle size={14} /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
