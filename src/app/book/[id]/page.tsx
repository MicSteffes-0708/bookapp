'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { sampleBook } from '@/data/sample-book';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, Share2, ShoppingCart, Plus, Eye, EyeOff, Clock, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Recipe } from '@/types/book';

export default function BookPage({ params }: { params: { id: string } }) {
  const [showSpoilers, setShowSpoilers] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [visibleSections, setVisibleSections] = useState<string[]>(['overview']);
  const [isInfiniteScroll, setIsInfiniteScroll] = useState(false);
  const book = sampleBook;
  
  const sectionsRef = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        setActiveTab(hash);
        setIsInfiniteScroll(false);
        setVisibleSections([hash]);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (activeTab === 'overview') {
      const handleScroll = () => {
        const scrollPosition = window.scrollY + window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        
        if (scrollPosition >= documentHeight - 100 && !isInfiniteScroll) {
          setIsInfiniteScroll(true);
          setVisibleSections(['overview', 'tropes', 'mood-board', 'playlists', 'recipes']);
        }
      };

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [activeTab, isInfiniteScroll]);

  useEffect(() => {
    if (isInfiniteScroll) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const sectionId = entry.target.getAttribute('data-section');
              if (sectionId) {
                window.history.replaceState(null, '', `#${sectionId}`);
                setActiveTab(sectionId);
              }
            }
          });
        },
        { threshold: 0.5 }
      );

      Object.keys(sectionsRef.current).forEach((key) => {
        if (sectionsRef.current[key]) {
          observerRef.current?.observe(sectionsRef.current[key]);
        }
      });

      return () => {
        if (observerRef.current) {
          observerRef.current.disconnect();
        }
      };
    }
  }, [isInfiniteScroll]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: book.title,
        text: `Check out "${book.title}" by ${book.authors.join(', ')}`,
        url: window.location.href,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="relative h-96 bg-gradient-to-b from-primary/20 to-background">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="container mx-auto px-4 h-full flex items-end pb-8 relative z-10">
          <div className="flex gap-8 items-end">
            <div className="relative w-48 h-72 rounded-lg overflow-hidden shadow-2xl">
              <Image
                src={book.coverImage}
                alt={book.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1 pb-4">
              <h1 className="text-4xl font-bold mb-2">{book.title}</h1>
              <p className="text-xl text-muted-foreground mb-2">
                by {book.authors.join(', ')}
              </p>
              {book.series && (
                <p className="text-muted-foreground mb-3">
                  {book.series} #{book.seriesNumber}
                </p>
              )}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(book.rating)
                          ? 'fill-primary text-primary'
                          : 'text-muted'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-semibold">{book.rating}</span>
                </div>
                <Badge variant="secondary">{book.primaryGenre}</Badge>
              </div>
              <div className="flex gap-3">
                <Button size="lg" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add to TBR
                </Button>
                <Button size="lg" variant="outline" onClick={handleShare} className="gap-2">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
                <Button size="lg" variant="outline" className="gap-2" asChild>
                  <a href={book.buyLinks.amazon} target="_blank" rel="noopener noreferrer">
                    <ShoppingCart className="w-4 h-4" />
                    Buy
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Navigation */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b z-40">
        <div className="container mx-auto px-4">
          <nav className="flex gap-8 py-4">
            {['overview', 'tropes', 'mood-board', 'playlists', 'recipes'].map((tab) => (
              <a
                key={tab}
                href={`#${tab}`}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  activeTab === tab ? 'text-primary' : 'text-muted-foreground'
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(tab);
                  window.history.pushState(null, '', `#${tab}`);
                }}
              >
                {tab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {!isInfiniteScroll ? (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="hidden">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tropes">Tropes</TabsTrigger>
              <TabsTrigger value="mood-board">Mood Board</TabsTrigger>
              <TabsTrigger value="playlists">Playlists</TabsTrigger>
              <TabsTrigger value="recipes">Recipes</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="mt-6">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                  <h2 className="text-2xl font-bold mb-4">Synopsis</h2>
                  <p className="text-lg leading-relaxed mb-6">{book.synopsis}</p>
                  
                  <Separator className="my-6" />
                  
                  <h3 className="text-xl font-bold mb-3">Genres</h3>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {book.genres.map((genre) => (
                      <Badge key={genre} variant="outline">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <Card className="p-6 h-fit">
                  <h3 className="text-xl font-bold mb-4">Key Facts</h3>
                  <ul className="space-y-2">
                    {book.keyFacts.map((fact, index) => (
                      <li key={index} className="text-sm text-muted-foreground">
                        {fact}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </TabsContent>

            {/* Tropes Tab */}
            <TabsContent value="tropes" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Tropes</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSpoilers(!showSpoilers)}
                className="gap-2"
              >
                {showSpoilers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showSpoilers ? 'Hide' : 'Show'} Spoilers
              </Button>
            </div>
            <div className="flex flex-wrap gap-3">
              {book.tropes.map((trope) => (
                <div
                  key={trope.id}
                  className={`group relative ${
                    trope.isSpoiler && !showSpoilers ? 'opacity-50' : ''
                  }`}
                >
                  <Badge
                    variant="secondary"
                    className="cursor-help text-base py-2 px-4"
                  >
                    {trope.isSpoiler && !showSpoilers ? '????' : trope.name}
                    {trope.isSpoiler && <span className="ml-2 text-xs">⚠️</span>}
                  </Badge>
                  {(!trope.isSpoiler || showSpoilers) && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                      <Card className="p-3 max-w-xs shadow-lg">
                        <p className="text-sm">{trope.definition}</p>
                      </Card>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Mood Board Tab */}
          <TabsContent value="mood-board" className="mt-6">
            <h2 className="text-2xl font-bold mb-6">Mood Board</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {book.moodBoard.images.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-square rounded-lg overflow-hidden hover:scale-105 transition-transform"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            
            <Separator className="my-8" />
            
            <h3 className="text-xl font-bold mb-4">Color Palette</h3>
            <div className="flex gap-4 flex-wrap">
              {book.moodBoard.colorPalette.map((color) => (
                <div key={color.name} className="text-center">
                  <div
                    className="w-20 h-20 rounded-lg shadow-md mb-2"
                    style={{ backgroundColor: color.hex }}
                  />
                  <p className="text-sm font-medium">{color.name}</p>
                  <p className="text-xs text-muted-foreground">{color.hex}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Playlists Tab */}
          <TabsContent value="playlists" className="mt-6">
            <h2 className="text-2xl font-bold mb-6">Playlists</h2>
            <div className="space-y-8">
              {book.playlists.map((playlist) => (
                <Card key={playlist.id} className="overflow-hidden">
                  <div className="grid md:grid-cols-2 gap-0">
                    {/* Playlist Cover - Left Side */}
                    <div className="relative h-[400px] bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-8 flex flex-col justify-between">
                      <div>
                        <h3 className="text-3xl font-bold text-white mb-2">{playlist.title}</h3>
                        <p className="text-white/90 text-sm">{playlist.description}</p>
                      </div>
                      <div className="flex items-center justify-center flex-1">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                          <svg 
                            className="w-10 h-10 text-white"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                      <div className="text-white/80 text-sm">
                        {playlist.songs.length} songs • {playlist.platform}
                      </div>
                    </div>
                    
                    {/* Song List - Right Side */}
                    <div className="bg-card p-6">
                      <div className="space-y-1 mb-4">
                        <div className="grid grid-cols-12 gap-4 px-2 py-1 text-xs text-muted-foreground font-medium">
                          <div className="col-span-1">#</div>
                          <div className="col-span-5">Song</div>
                          <div className="col-span-4">Artist</div>
                          <div className="col-span-2 text-right">Duration</div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        {playlist.songs.map((song, index) => (
                          <div 
                            key={song.id}
                            className="grid grid-cols-12 gap-4 px-2 py-2 rounded-md hover:bg-muted/50 transition-colors group"
                          >
                            <div className="col-span-1 text-muted-foreground">{index + 1}</div>
                            <div className="col-span-5">
                              <p className="font-medium truncate">{song.title}</p>
                            </div>
                            <div className="col-span-4">
                              <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                            </div>
                            <div className="col-span-2 text-right text-sm text-muted-foreground">
                              {song.duration}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 flex gap-3">
                        <Button variant="default" size="sm" className="gap-2">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          Play All
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <a href={playlist.fallbackUrl} target="_blank" rel="noopener noreferrer">
                            Open in {playlist.platform}
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Recipes Tab */}
          <TabsContent value="recipes" className="mt-6">
            <h2 className="text-2xl font-bold mb-6">Recipes</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {book.recipes.map((recipe) => (
                <Card
                  key={recipe.id}
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  <div className="relative h-48">
                    <Image
                      src={recipe.image}
                      alt={recipe.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{recipe.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {recipe.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {recipe.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {recipe.prepTime}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {recipe.servings} servings
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-16">
            {/* Overview Section */}
            <div 
              ref={(el) => { sectionsRef.current['overview'] = el; }}
              data-section="overview"
              className="scroll-mt-20"
            >
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                  <h2 className="text-2xl font-bold mb-4">Synopsis</h2>
                  <p className="text-lg leading-relaxed mb-6">{book.synopsis}</p>
                  
                  <Separator className="my-6" />
                  
                  <h3 className="text-xl font-bold mb-3">Genres</h3>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {book.genres.map((genre) => (
                      <Badge key={genre} variant="outline">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <Card className="p-6 h-fit">
                  <h3 className="text-xl font-bold mb-4">Key Facts</h3>
                  <ul className="space-y-2">
                    {book.keyFacts.map((fact, index) => (
                      <li key={index} className="text-sm text-muted-foreground">
                        {fact}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>

            <Separator className="my-8" />

            {/* Tropes Section */}
            <div 
              ref={(el) => { sectionsRef.current['tropes'] = el; }}
              data-section="tropes"
              className="scroll-mt-20"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Tropes</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSpoilers(!showSpoilers)}
                  className="gap-2"
                >
                  {showSpoilers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showSpoilers ? 'Hide' : 'Show'} Spoilers
                </Button>
              </div>
              <div className="flex flex-wrap gap-3">
                {book.tropes.map((trope) => (
                  <div
                    key={trope.id}
                    className={`group relative ${
                      trope.isSpoiler && !showSpoilers ? 'opacity-50' : ''
                    }`}
                  >
                    <Badge
                      variant="secondary"
                      className="cursor-help text-base py-2 px-4"
                    >
                      {trope.isSpoiler && !showSpoilers ? '????' : trope.name}
                      {trope.isSpoiler && <span className="ml-2 text-xs">⚠️</span>}
                    </Badge>
                    {(!trope.isSpoiler || showSpoilers) && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                        <Card className="p-3 max-w-xs shadow-lg">
                          <p className="text-sm">{trope.definition}</p>
                        </Card>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-8" />

            {/* Mood Board Section */}
            <div 
              ref={(el) => { sectionsRef.current['mood-board'] = el; }}
              data-section="mood-board"
              className="scroll-mt-20"
            >
              <h2 className="text-2xl font-bold mb-6">Mood Board</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {book.moodBoard.images.map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-square rounded-lg overflow-hidden hover:scale-105 transition-transform"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              
              <h3 className="text-xl font-bold mb-4">Color Palette</h3>
              <div className="flex gap-4 flex-wrap">
                {book.moodBoard.colorPalette.map((color) => (
                  <div key={color.name} className="text-center">
                    <div
                      className="w-20 h-20 rounded-lg shadow-md mb-2"
                      style={{ backgroundColor: color.hex }}
                    />
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="text-xs text-muted-foreground">{color.hex}</p>
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-8" />

            {/* Playlists Section */}
            <div 
              ref={(el) => { sectionsRef.current['playlists'] = el; }}
              data-section="playlists"
              className="scroll-mt-20"
            >
              <h2 className="text-2xl font-bold mb-6">Playlists</h2>
              <div className="space-y-8">
                {book.playlists.map((playlist) => (
                  <Card key={playlist.id} className="overflow-hidden">
                    <div className="grid md:grid-cols-2 gap-0">
                      {/* Playlist Cover - Left Side */}
                      <div className="relative h-[400px] bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-8 flex flex-col justify-between">
                        <div>
                          <h3 className="text-3xl font-bold text-white mb-2">{playlist.title}</h3>
                          <p className="text-white/90 text-sm">{playlist.description}</p>
                        </div>
                        <div className="flex items-center justify-center flex-1">
                          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <svg 
                              className="w-10 h-10 text-white"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                        <div className="text-white/80 text-sm">
                          {playlist.songs.length} songs • {playlist.platform}
                        </div>
                      </div>
                      
                      {/* Song List - Right Side */}
                      <div className="bg-card p-6">
                        <div className="space-y-1 mb-4">
                          <div className="grid grid-cols-12 gap-4 px-2 py-1 text-xs text-muted-foreground font-medium">
                            <div className="col-span-1">#</div>
                            <div className="col-span-5">Song</div>
                            <div className="col-span-4">Artist</div>
                            <div className="col-span-2 text-right">Duration</div>
                          </div>
                        </div>
                        <div className="space-y-1">
                          {playlist.songs.map((song, index) => (
                            <div 
                              key={song.id}
                              className="grid grid-cols-12 gap-4 px-2 py-2 rounded-md hover:bg-muted/50 transition-colors group"
                            >
                              <div className="col-span-1 text-muted-foreground">{index + 1}</div>
                              <div className="col-span-5">
                                <p className="font-medium truncate">{song.title}</p>
                              </div>
                              <div className="col-span-4">
                                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                              </div>
                              <div className="col-span-2 text-right text-sm text-muted-foreground">
                                {song.duration}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-6 flex gap-3">
                          <Button variant="default" size="sm" className="gap-2">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            Play All
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <a href={playlist.fallbackUrl} target="_blank" rel="noopener noreferrer">
                              Open in {playlist.platform}
                            </a>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <Separator className="my-8" />

            {/* Recipes Section */}
            <div 
              ref={(el) => { sectionsRef.current['recipes'] = el; }}
              data-section="recipes"
              className="scroll-mt-20"
            >
              <h2 className="text-2xl font-bold mb-6">Recipes</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {book.recipes.map((recipe) => (
                  <Card
                    key={recipe.id}
                    className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <div className="relative h-48">
                      <Image
                        src={recipe.image}
                        alt={recipe.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{recipe.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {recipe.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {recipe.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {recipe.prepTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {recipe.servings} servings
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recipe Modal */}
      <Dialog open={!!selectedRecipe} onOpenChange={() => setSelectedRecipe(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedRecipe.name}</DialogTitle>
                <DialogDescription>{selectedRecipe.description}</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 mt-6">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-semibold">Prep Time</p>
                    <p className="text-muted-foreground">{selectedRecipe.prepTime}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Cook Time</p>
                    <p className="text-muted-foreground">{selectedRecipe.cookTime}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Servings</p>
                    <p className="text-muted-foreground">{selectedRecipe.servings}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-lg mb-3">Ingredients</h3>
                  <ul className="space-y-2">
                    {selectedRecipe.ingredients.map((ingredient, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{ingredient}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-lg mb-3">Instructions</h3>
                  <ol className="space-y-3">
                    {selectedRecipe.instructions.map((instruction, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="font-semibold text-primary">{index + 1}.</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}