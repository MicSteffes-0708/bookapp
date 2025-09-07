import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { sampleBook } from "@/data/sample-book";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Bookshelf
        </h1>
        <p className="text-center text-muted-foreground mb-12">
          Click on a book to explore its world
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <Link href="/book/1">
            <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group">
              <div className="relative aspect-[2/3]">
                <Image
                  src={sampleBook.coverImage}
                  alt={sampleBook.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="p-4">
                <h2 className="font-semibold text-lg mb-1 line-clamp-1">
                  {sampleBook.title}
                </h2>
                <p className="text-sm text-muted-foreground mb-2">
                  {sampleBook.authors.join(', ')}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(sampleBook.rating)
                            ? 'fill-primary text-primary'
                            : 'text-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {sampleBook.primaryGenre}
                  </Badge>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}