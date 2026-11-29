import React, { useState, useEffect } from "react";
import { Search, Loader2, X, ChevronDown } from "lucide-react";

interface PexelsImage {
  id: number;
  src: { medium: string; large: string };
  photographer: string;
  alt: string;
}

export const ImageLibrary: React.FC<{
  onSelect: (url: string) => void;
  onClose: () => void;
}> = ({ onSelect, onClose }) => {
  const [query, setQuery] = useState("");
  const [images, setImages] = useState<PexelsImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchImages = async (searchTerm: string, pageNum: number) => {
    // Only clear images if it's a new search (page 1)
    if (pageNum === 1) {
      setImages([]);
    }

    setLoading(true);

    try {
      // Use the current query or default to "business" if empty
      const queryTerm = searchTerm || "business";

      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${queryTerm}&per_page=40&page=${pageNum}`,
        {
          headers: {
            Authorization: process.env.PEXELS_API_KEY || "",
          },
        }
      );

      if (!res.ok) throw new Error("Failed to fetch");

      const data = await res.json();
      const newPhotos = data.photos || [];

      // If page 1, replace. If page > 1, append.
      setImages((prev) => (pageNum === 1 ? newPhotos : [...prev, ...newPhotos]));

      // If we got fewer photos than requested, we reached the end
      setHasMore(newPhotos.length === 40);

    } catch (err) {
      console.error("Pexels error", err);
    } finally {
      setLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchImages("business", 1);
  }, []);

  const handleSearch = () => {
    setPage(1); // Reset page
    fetchImages(query, 1);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(query, nextPage);
  };

  return (
    <div className="relative z-10 w-80 h-full bg-white shadow-2xl md:shadow-none border-l border-luxury-accent/10 flex flex-col pointer-events-auto animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-6 border-b border-luxury-accent/5 flex justify-between items-center">
        <h3 className="font-bold text-[0.65rem] uppercase tracking-[0.2em] text-luxury-accent">
          Curation Library
        </h3>
        <button
          onClick={onClose}
          className="p-2 hover:bg-luxury-surface rounded-full transition-colors duration-300 text-luxury-umber/40 hover:text-luxury-ink"
        >
          <X size={20} />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-6">
        <div className="relative group">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-luxury-accent opacity-40 group-focus-within:opacity-100 transition-opacity duration-300"
            size={18}
          />
          <input
            className="w-full bg-luxury-surface border border-luxury-accent/5 rounded-2xl py-4 pl-12 pr-6 text-xs font-medium text-luxury-ink placeholder:text-luxury-umber/30 focus:outline-none focus:ring-4 focus:ring-luxury-accent/5 focus:border-luxury-accent/20 transition-all duration-500"
            placeholder="Search Cinematic Visuals..."
            value={query}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Image Grid */}
      <div className="flex-1 overflow-y-auto p-6 pt-0 custom-scrollbar">
        {/* Only show full page loader if searching new term (page 1) */}
        {loading && page === 1 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
            <Loader2 className="animate-spin text-luxury-accent" size={32} />
            <span className="text-[0.65rem] font-bold uppercase tracking-widest text-luxury-umber">Assembling Assets...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              {images.map((img) => (
                <div key={img.id} className="relative group overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 bg-luxury-surface aspect-square">
                  <img
                    src={img.src.medium}
                    alt={img.alt}
                    className="cursor-pointer transition-transform duration-700 group-hover:scale-110 object-cover w-full h-full"
                    onClick={() => onSelect(img.src.large)}
                  />
                  <div className="absolute inset-0 bg-luxury-ink/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none flex items-end p-3">
                    <span className="text-[10px] text-white font-medium truncate opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100">{img.photographer}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {!loading && images.length === 0 && (
              <div className="text-center py-20 flex flex-col items-center opacity-30">
                <div className="text-4xl mb-4">🖼️</div>
                <h4 className="text-[0.65rem] font-bold uppercase tracking-widest text-luxury-umber">No Artefacts Found</h4>
              </div>
            )}

            {/* Load More Button */}
            {images.length > 0 && hasMore && (
              <div className="py-8 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="flex items-center gap-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] bg-luxury-surface hover:bg-white text-luxury-accent border border-luxury-accent/10 px-8 py-4 rounded-xl transition-all duration-500 disabled:opacity-50 shadow-sm hover:shadow-md active:scale-[0.98]"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ChevronDown size={16} className="animate-bounce" />
                  )}
                  <span>{loading ? "Synching..." : "Unfold More"}</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 text-[0.6rem] font-bold uppercase tracking-widest text-center text-luxury-umber/20 border-t border-luxury-accent/5">
        <span>Visuals Distilled by </span>
        <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline hover:text-luxury-accent transition-colors duration-300">
          Pexels
        </a>
      </div>
    </div>
  );
};