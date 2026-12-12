import type { CategoryId, CuratedSite } from '../types';

export const CATEGORIES: { id: CategoryId | 'all'; label: string; blurb: string }[] = [
  { id: 'all', label: 'All eras', blurb: 'Every curated destination.' },
  { id: 'early-internet', label: 'Early Internet', blurb: 'The web before broadband: portals, directories and hand-coded HTML.' },
  { id: 'social', label: 'Social Media Evolution', blurb: 'From profile pages to infinite feeds.' },
  { id: 'search', label: 'Search Engine History', blurb: 'How we learned to find things.' },
  { id: 'gaming', label: 'Gaming Websites', blurb: 'Portals, flash arcades and launchers.' },
  { id: 'tech-giants', label: 'Tech Giants', blurb: 'The homepages of companies that shaped computing.' },
  { id: 'forgotten', label: 'Forgotten Websites', blurb: 'Once enormous, now mostly memories.' },
  { id: 'retro', label: 'Retro Web Design', blurb: 'Tables, GIFs, marquees and visitor counters.' },
];

export const CURATED_SITES: CuratedSite[] = [
  { name: 'Google', url: 'google.com', glyph: 'G', color: '#4c8dff', founded: 1998, categories: ['search', 'tech-giants'], description: 'Started as a sparse search box on a white page in 1998 and barely changed its minimalist homepage in nearly three decades.' },
  { name: 'YouTube', url: 'youtube.com', glyph: '▶', color: '#ff4d5e', founded: 2005, categories: ['social', 'tech-giants'], description: 'Launched in 2005 with the tagline "Broadcast Yourself" — a tiny video-sharing site that Google bought a year later.' },
  { name: 'Facebook', url: 'facebook.com', glyph: 'f', color: '#5b7cff', founded: 2004, categories: ['social', 'tech-giants'], description: 'Began as "thefacebook.com" for Harvard students in 2004; facebook.com captures start in 2005.' },
  { name: 'Apple', url: 'apple.com', glyph: '⌘', color: '#d7dce6', founded: 1996, categories: ['tech-giants', 'early-internet'], description: 'Apple\'s web presence predates the iMac — watch it evolve from 90s clip-art to glossy product theatre.' },
  { name: 'Amazon', url: 'amazon.com', glyph: 'a', color: '#ffad33', founded: 1995, categories: ['tech-giants', 'early-internet'], description: '"Earth\'s Biggest Bookstore" in the 1990s, before it became the everything store.' },
  { name: 'Wikipedia', url: 'wikipedia.org', glyph: 'W', color: '#e8e8e8', founded: 2001, categories: ['early-internet', 'retro'], description: 'The free encyclopedia launched in 2001 and kept its famously functional design.' },
  { name: 'Yahoo', url: 'yahoo.com', glyph: 'Y!', color: '#9a5cff', founded: 1996, categories: ['search', 'early-internet', 'retro'], description: 'A hand-curated directory turned portal giant — the front page of the 90s internet.' },
  { name: 'Microsoft', url: 'microsoft.com', glyph: '⊞', color: '#38c9ff', founded: 1996, categories: ['tech-giants', 'retro'], description: 'From Windows 95 announcements to cloud-first: three decades of corporate web design.' },
  { name: 'Reddit', url: 'reddit.com', glyph: 'r/', color: '#ff6a2b', founded: 2005, categories: ['social'], description: '"The front page of the internet" launched in 2005 with a link list that barely needed CSS.' },
  { name: 'MySpace', url: 'myspace.com', glyph: 'M', color: '#4d7bff', founded: 2003, categories: ['social', 'forgotten', 'retro'], description: 'The biggest social network on earth in 2006 — glitter, autoplaying music, and Top 8 friends.' },
  { name: 'GeoCities', url: 'geocities.com', glyph: '★', color: '#ffd84d', founded: 1996, categories: ['forgotten', 'retro', 'early-internet'], description: 'Millions of homemade pages organised into "neighborhoods". Shut down in 2009.' },
  { name: 'AltaVista', url: 'altavista.com', glyph: 'AV', color: '#5ad8a6', founded: 1996, categories: ['search', 'forgotten'], description: 'The dominant search engine before Google, and one of the first to index the full web.' },
  { name: 'Ask Jeeves', url: 'ask.com', glyph: '?', color: '#ff5ca8', founded: 1997, categories: ['search', 'forgotten'], description: 'Ask a question in plain English and a butler would find the answer.' },
  { name: 'Miniclip', url: 'miniclip.com', glyph: 'mc', color: '#ffc93c', founded: 2001, categories: ['gaming', 'retro'], description: 'A Flash-games playground that ate countless school computer-lab hours.' },
  { name: 'IGN', url: 'ign.com', glyph: 'IGN', color: '#ff3b3b', founded: 1996, categories: ['gaming'], description: 'Gaming news since 1996 — browse the era of screenshots measured in kilobytes.' },
  { name: 'Newgrounds', url: 'newgrounds.com', glyph: 'NG', color: '#ff8a1f', founded: 1996, categories: ['gaming', 'retro'], description: 'The home of Flash animation and indie games for an entire generation.' },
  { name: 'Space Jam', url: 'spacejam.com', glyph: '✦', color: '#a3121e', founded: 1996, categories: ['retro', 'early-internet'], description: 'The 1996 movie site that stayed online unchanged for decades — a living fossil.' },
  { name: 'Netscape', url: 'netscape.com', glyph: 'N', color: '#2fd0c4', founded: 1996, categories: ['early-internet', 'forgotten'], description: 'The browser company that kicked off the dot-com boom.' },
];

/** Sites featured in the homepage "evolution" showcase. */
export const SHOWCASE = [
  { name: 'Google', url: 'google.com', years: [1998, 2004, 2010, 2016, 2024] },
  { name: 'YouTube', url: 'youtube.com', years: [2005, 2008, 2012, 2017, 2024] },
  { name: 'Apple', url: 'apple.com', years: [1997, 2001, 2007, 2014, 2024] },
  { name: 'Facebook', url: 'facebook.com', years: [2005, 2008, 2012, 2018, 2024] },
];

export function findCurated(url: string): CuratedSite | undefined {
  return CURATED_SITES.find((s) => s.url === url);
}
