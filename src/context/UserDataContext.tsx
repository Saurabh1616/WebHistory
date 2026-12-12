import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { FavoriteSite, FavoriteSnapshot, HistoryEntry } from '../types';

const MAX_HISTORY = 60;

interface UserData {
  history: HistoryEntry[];
  favoriteSites: FavoriteSite[];
  favoriteSnapshots: FavoriteSnapshot[];
  recentSites: string[];
  recordVisit: (entry: Omit<HistoryEntry, 'visitedAt'>) => void;
  clearHistory: () => void;
  removeHistory: (visitedAt: number) => void;
  isFavoriteSite: (url: string) => boolean;
  toggleFavoriteSite: (url: string) => void;
  isFavoriteSnapshot: (url: string, ts: string) => boolean;
  toggleFavoriteSnapshot: (url: string, ts: string) => void;
}

const Ctx = createContext<UserData | null>(null);

export function UserDataProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('itm.history', []);
  const [favoriteSites, setFavoriteSites] = useLocalStorage<FavoriteSite[]>('itm.favSites', []);
  const [favoriteSnapshots, setFavoriteSnapshots] = useLocalStorage<FavoriteSnapshot[]>('itm.favSnapshots', []);

  const recordVisit = useCallback(
    (entry: Omit<HistoryEntry, 'visitedAt'>) =>
      setHistory((h) => {
        // Collapse repeated visits to the same url+year into the most recent one.
        const rest = h.filter((x) => !(x.url === entry.url && x.year === entry.year));
        return [{ ...entry, visitedAt: Date.now() }, ...rest].slice(0, MAX_HISTORY);
      }),
    [setHistory],
  );

  const value = useMemo<UserData>(() => {
    const recentSites = [...new Set(history.map((h) => h.url))].slice(0, 8);
    return {
      history,
      favoriteSites,
      favoriteSnapshots,
      recentSites,
      recordVisit,
      clearHistory: () => setHistory([]),
      removeHistory: (at) => setHistory((h) => h.filter((x) => x.visitedAt !== at)),
      isFavoriteSite: (url) => favoriteSites.some((f) => f.url === url),
      toggleFavoriteSite: (url) =>
        setFavoriteSites((f) => (f.some((x) => x.url === url) ? f.filter((x) => x.url !== url) : [{ url, addedAt: Date.now() }, ...f])),
      isFavoriteSnapshot: (url, ts) => favoriteSnapshots.some((f) => f.url === url && f.timestamp === ts),
      toggleFavoriteSnapshot: (url, ts) =>
        setFavoriteSnapshots((f) =>
          f.some((x) => x.url === url && x.timestamp === ts)
            ? f.filter((x) => !(x.url === url && x.timestamp === ts))
            : [{ url, timestamp: ts, addedAt: Date.now() }, ...f],
        ),
    };
  }, [history, favoriteSites, favoriteSnapshots, recordVisit, setHistory, setFavoriteSites, setFavoriteSnapshots]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUserData(): UserData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUserData must be used inside <UserDataProvider>');
  return v;
}
