import { useCallback, useState } from 'react';

export function useCopy(resetMs = 1600) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback(
    async (text: string, id = text) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback for insecure contexts / older browsers
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(id);
      window.setTimeout(() => setCopied((c) => (c === id ? null : c)), resetMs);
    },
    [resetMs],
  );
  return { copied, copy };
}
