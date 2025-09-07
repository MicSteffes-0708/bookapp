export interface Book {
  id: string;
  title: string;
  authors: string[];
  series?: string;
  seriesNumber?: number;
  coverImage: string;
  rating: number;
  primaryGenre: string;
  genres: string[];
  synopsis: string;
  keyFacts: string[];
  publishedDate: string;
  pageCount: number;
  isbn: string;
  buyLinks: {
    amazon?: string;
    barnes?: string;
    bookshop?: string;
  };
}

export interface Trope {
  id: string;
  name: string;
  definition: string;
  isSpoiler?: boolean;
}

export interface MoodBoardItem {
  id: string;
  imageUrl: string;
  alt: string;
}

export interface ColorPalette {
  name: string;
  hex: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverUrl?: string;
}

export interface Playlist {
  id: string;
  platform: 'spotify' | 'youtube' | 'apple';
  embedUrl: string;
  fallbackUrl: string;
  title: string;
  description?: string;
  songs: Song[];
}

export interface Recipe {
  id: string;
  name: string;
  image: string;
  tags: string[];
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: string[];
  instructions: string[];
  description: string;
}

export interface BookDetails extends Book {
  tropes: Trope[];
  moodBoard: {
    images: MoodBoardItem[];
    colorPalette: ColorPalette[];
  };
  playlists: Playlist[];
  recipes: Recipe[];
}