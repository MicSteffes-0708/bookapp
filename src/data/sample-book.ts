import { BookDetails, Playlist, Recipe, Trope } from '@/types/book';
import data from '../../9-7-data.json';

type RawResult = any;

function pickFirst<T>(arr: T[] | undefined): T | undefined {
  return Array.isArray(arr) && arr.length > 0 ? arr[0] : undefined;
}

function toCoverByGenre(genre?: string): string {
  // Use Unsplash remote pattern already configured
  const base = 'https://images.unsplash.com';
  switch ((genre || '').toLowerCase()) {
    case 'romance':
      return `${base}/photo-1519681393784-d120267933ba?w=400&h=600&fit=crop`;
    case 'fantasy':
    case 'paranormal':
      return `${base}/photo-1500530855697-b586d89ba3ee?w=400&h=600&fit=crop`;
    case 'romantic comedy':
    case 'contemporary':
      return `${base}/photo-1516979187457-637abb4f9353?w=400&h=600&fit=crop`;
    default:
      return `${base}/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop`;
  }
}

function mapTropes(raw: any): Trope[] {
  const names: string[] = raw?.primary || [];
  const defs: Record<string, string> = {};
  (raw?.definitions || []).forEach((d: any) => {
    if (d?.trope) defs[(d.trope as string).toLowerCase()] = d.short_def || '';
  });
  return names.map((name: string, i: number) => ({
    id: String(i + 1),
    name,
    definition: defs[name.toLowerCase()] || '',
    isSpoiler: false,
  }));
}

function mapPlaylist(raw: any, title: string): Playlist[] {
  const tracks = (raw?.tracks || []).map((t: any, i: number) => ({
    id: String(i + 1),
    title: t?.title || 'Untitled',
    artist: t?.artist || 'Unknown',
    album: '',
    duration: '3:00',
  }));
  return [
    {
      id: '1',
      platform: 'spotify',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX5OUjSS1OMgV',
      fallbackUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX5OUjSS1OMgV',
      title: `Vibes for ${title}`,
      description: raw?.vibe_summary || undefined,
      songs: tracks,
    },
  ];
}

function mapRecipes(raw: any): Recipe[] {
  const items: any[] = raw?.items || [];
  return items.map((r: any, i: number) => ({
    id: String(i + 1),
    name: r?.name || 'Recipe',
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=400&fit=crop',
    tags: r?.type ? [r.type] : [],
    prepTime: typeof r?.time_minutes === 'number' ? `${r.time_minutes} min` : '0 min',
    cookTime: '0 min',
    servings: r?.servings ?? 0,
    description: raw?.notes || '',
    ingredients: r?.ingredients || [],
    instructions: r?.steps || [],
  }));
}

function firstBuyLink(raw: any, labelIncludes: string): string | undefined {
  const links: any[] = raw?.buy_links || [];
  const match = links.find((l) => (l?.label || '').toLowerCase().includes(labelIncludes));
  return (match?.url as string) || undefined;
}

const rawFirst: RawResult | undefined = pickFirst<any>((data as any)?.results);

// Fallback to a minimal object if the JSON is missing or malformed
const title = rawFirst?.title || 'Untitled';
const genres: string[] = rawFirst?.genres || [];
const primaryGenre = genres[0] || 'General';

export const sampleBook: BookDetails = {
  id: rawFirst?.id || 'unknown',
  title,
  authors: rawFirst?.author ? [rawFirst.author] : [],
  series: rawFirst?.series?.name || undefined,
  seriesNumber: rawFirst?.series?.number_in_series || undefined,
  coverImage: toCoverByGenre(primaryGenre),
  rating: typeof rawFirst?.average_rating?.value === 'number' ? rawFirst.average_rating.value : 0,
  primaryGenre,
  genres,
  synopsis: rawFirst?.Overview?.synopsis || '',
  keyFacts: [
    rawFirst?.publication_year ? `Published: ${rawFirst.publication_year}` : undefined,
    rawFirst?.pages ? `${rawFirst.pages} pages` : undefined,
    rawFirst?.Overview?.key_facts?.setting ? `Setting: ${rawFirst.Overview.key_facts.setting}` : undefined,
    rawFirst?.Overview?.key_facts?.pov ? `POV: ${rawFirst.Overview.key_facts.pov}` : undefined,
    rawFirst?.Overview?.key_facts?.romance_arc ? `Romance arc: ${rawFirst.Overview.key_facts.romance_arc}` : undefined,
    rawFirst?.heat_level ? `Heat: ${rawFirst.heat_level}` : undefined,
  ].filter(Boolean) as string[],
  publishedDate: rawFirst?.publication_year ? String(rawFirst.publication_year) : '',
  pageCount: rawFirst?.pages || 0,
  isbn: rawFirst?.id || '',
  buyLinks: {
    amazon: firstBuyLink(rawFirst, 'amazon') || firstBuyLink(rawFirst, 'publisher') || firstBuyLink(rawFirst, 'barnes') || firstBuyLink(rawFirst, 'bookshop'),
    barnes: firstBuyLink(rawFirst, 'barnes') || undefined,
    bookshop: firstBuyLink(rawFirst, 'bookshop') || undefined,
  },
  tropes: mapTropes(rawFirst?.Tropes),
  moodBoard: {
    images: [
      { id: '1', imageUrl: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=400&fit=crop', alt: 'Cozy reading nook' },
      { id: '2', imageUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=500&fit=crop', alt: 'Open book with flowers' },
      { id: '3', imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=300&fit=crop', alt: 'Soft romantic light' },
      { id: '4', imageUrl: 'https://images.unsplash.com/photo-1491841573634-28140fc7ced7?w=400&h=400&fit=crop', alt: 'Vinyl and coffee' },
      { id: '5', imageUrl: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?w=400&h=500&fit=crop', alt: 'Sunset over water' },
      { id: '6', imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400&h=300&fit=crop', alt: 'Dreamy night sky' },
    ],
    colorPalette: (rawFirst?.MoodBoard?.color_palette_hex || []).map((hex: string, i: number) => ({
      name: `Color ${i + 1}`,
      hex,
    })),
  },
  playlists: mapPlaylist(rawFirst?.Playlists, title),
  recipes: mapRecipes(rawFirst?.Recipes),
};
