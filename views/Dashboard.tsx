// File: views/Dashboard.tsx
import React, { useEffect, useState, useRef } from 'react';
import { Button } from '../components/Button';
import { ScaledPreview } from '../components/ScaledPreview';
import { Deck } from '../types';
import { getDecks, deleteDeck } from '../services/db';
import Aurora from '@/components/Aurora';
import { Upload, Plus } from 'lucide-react';
import { importProject } from '../services/projectService';

interface DashboardProps {
  onCreateNew: () => void;
  onOpenDeck: (deckId: string) => void;
}

// Internal Sub-Component: Confirmation Modal
const DeleteDeckModal = ({
  isOpen,
  onCancel,
  onConfirm
}: {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-luxury-ink/80 z-[99999] flex items-center justify-center p-4 animate-in fade-in backdrop-blur-sm duration-500"
      onClick={onCancel}
    >
      <div
        className="bg-luxury-canvas rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.4)] w-full max-w-sm p-10 animate-in zoom-in-95 duration-500 border border-luxury-accent/10 text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="mx-auto w-16 h-16 bg-red-50 text-red-400 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </div>
        <h2 className="text-2xl font-display font-bold text-luxury-ink mb-2 tracking-tight">Destroy Permanent?</h2>
        <p className="text-luxury-umber text-sm font-medium opacity-60 mb-10 leading-relaxed">
          This deck and its entire narrative history will be removed from your studio.
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="w-full bg-red-500 text-white font-bold py-4 rounded-xl hover:bg-red-600 transition-all duration-300 shadow-lg shadow-red-500/10 uppercase tracking-widest text-xs"
          >
            Confirm Removal
          </button>
          <button
            onClick={onCancel}
            className="w-full bg-luxury-surface text-luxury-ink/60 font-bold py-4 rounded-xl hover:bg-white border border-luxury-accent/5 transition-all duration-300 uppercase tracking-widest text-xs"
          >
            Preserve Original
          </button>
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ onCreateNew, onOpenDeck }) => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [deckToDelete, setDeckToDelete] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadDecks = async () => {
    setLoading(true);
    try {
      const loadedDecks = await getDecks();
      setDecks(loadedDecks.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error("Failed to load decks", error);
      showToast("Could not load decks. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDecks();
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeckToDelete(id);
  };

  const confirmDelete = async () => {
    if (!deckToDelete) return;
    try {
      await deleteDeck(deckToDelete);
      await loadDecks();
      showToast("Deck deleted successfully.");
    } catch (error) {
      console.error("Failed to delete deck", error);
      showToast("Error: Could not delete the deck.");
    } finally {
      setDeckToDelete(null);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        try {
          const importedDeck = await importProject(text, (msg) => {
            showToast(msg);
          });
          showToast(`Successfully imported: ${importedDeck.title}`);
          await loadDecks();
        } catch (err: any) {
          showToast(`Import error: ${err.message || err}`);
        } finally {
          setLoading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.onerror = () => {
        showToast("Error reading the project file.");
        setLoading(false);
      };
      reader.readAsText(file);
    } catch (err: any) {
      showToast(`Import error: ${err.message || err}`);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <Aurora
          colorStops={["#FDFCFA", "#F8F5F2", "#E5E0D8"]}
          blend={0.6}
          amplitude={1.2}
          speed={1.5}
        />
      </div>

      <div className="max-w-7xl mx-auto w-full mt-20 px-4 sm:px-6 lg:px-12 py-10 relative">

        <DeleteDeckModal
          isOpen={!!deckToDelete}
          onCancel={() => setDeckToDelete(null)}
          onConfirm={confirmDelete}
        />

        {toast && (
          <div className="fixed top-8 right-8 z-[99999]">
            <div className="bg-luxury-ink/95 text-white text-xs font-medium px-6 py-3 rounded-full shadow-2xl animate-in fade-in slide-in-from-top-4 tracking-widest uppercase">
              {toast}
            </div>
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".presotx"
          className="hidden"
        />

        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 justify-between mb-10 sm:mb-16 z-10 relative">
          <div>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-luxury-ink tracking-tight mb-2">My Decks</h1>
            <p className="text-luxury-umber font-medium text-xs sm:text-sm tracking-wide opacity-80 uppercase">The Architecture of your stories.</p>
          </div>
          
          {/* Improved Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Button
              onClick={handleImportClick}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto rounded-full px-6 border-luxury-accent/20 text-luxury-accent hover:bg-luxury-accent/5 flex items-center justify-center gap-2 font-semibold transition-all duration-300"
              disabled={loading}
            >
              <Upload size={18} strokeWidth={2.5} className='inline'/> 
              <span>&nbsp;&nbsp;Import Project</span>
            </Button>
            <Button
              onClick={onCreateNew}
              size="lg"
              className="w-full sm:w-auto rounded-full px-7 shadow-lg shadow-luxury-accent/15 flex items-center justify-center gap-2 font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-luxury-accent/25"
              disabled={loading}
            >
              <Plus size={20} strokeWidth={2.5} className='inline'/> 
              <span>&nbsp;&nbsp;Create New</span>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-luxury-surface/50 border border-luxury-accent/5 rounded-[2rem] animate-pulse"></div>
            ))}
          </div>
        ) : decks.length === 0 ? (
          <div className="text-center py-20 sm:py-32 bg-white/40 backdrop-blur-md rounded-[2.5rem] border border-luxury-accent/10 z-10 relative shadow-sm px-4">
            <div className="text-5xl mb-6 opacity-30">✨</div>
            <h3 className="text-2xl font-display font-bold text-luxury-ink mb-2">Your Studio is Empty</h3>
            <p className="text-luxury-umber mb-8 max-w-xs mx-auto text-sm">Start by crafting your first institutional-grade presentation.</p>
            
            {/* Improved Empty State Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-4">
              <Button 
                onClick={onCreateNew} 
                size="lg" 
                className="rounded-full px-7 shadow-lg shadow-luxury-accent/15 flex items-center gap-2 font-semibold hover:-translate-y-0.5 hover:shadow-luxury-accent/25 transition-all duration-300"
              >
                <Plus size={20} strokeWidth={2.5} className='inline mr-2 -mt-1'/> 
                <span>Begin Creation</span>
              </Button>
              <Button
                onClick={handleImportClick}
                variant="outline"
                size="lg"
                className="rounded-full px-7 border-luxury-accent/20 text-luxury-accent hover:bg-luxury-accent/5 flex items-center gap-2 font-semibold transition-all duration-300"
              >
                <Upload size={18} strokeWidth={2.5} className='inline mr-2 -mt-1'/> 
                <span>Import Project</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-10 pb-20 z-10 max-h-[75dvh] overflow-y-auto px-1 -mx-1">
            {decks.map((deck) => (
              <div
                key={deck.id}
                onClick={() => onOpenDeck(deck.id)}
                className="group bg-white/60 backdrop-blur-sm rounded-[1.25rem] sm:rounded-[2rem] border border-luxury-accent/10 shadow-[0_10px_40px_rgba(166,139,91,0.03)] hover:shadow-[0_20px_60px_rgba(166,139,91,0.08)] hover:border-luxury-accent/30 transition-all duration-500 cursor-pointer overflow-hidden flex flex-col h-[9rem] sm:h-[18rem]"
              >
                {/* Thumbnail Container */}
                <div id="thumbnail-container" className="flex-1 bg-luxury-surface/30 relative overflow-hidden m-1.5 sm:m-3 rounded-[0.75rem] sm:rounded-[1.5rem]">
                    <ScaledPreview html={deck.slides[0]?.content || ""} />
                  <div className="absolute inset-0 bg-luxury-accent/0 group-hover:bg-luxury-accent/[0.02] transition-colors duration-500"></div>
                </div>

                <div className="p-3 pt-1 sm:p-5 sm:pt-2 flex justify-between items-center bg-transparent relative z-10">
                  <div className="overflow-hidden min-w-0">
                    <h3 className="font-display font-bold text-luxury-ink truncate text-sm sm:text-xl tracking-tight leading-tight notranslate" translate="no" title={deck.title}>{deck.title}</h3>
                    <p className="text-[0.55rem] sm:text-[0.65rem] text-luxury-umber mt-0.5 sm:mt-1.5 font-bold uppercase tracking-[0.1em] sm:tracking-[0.15em] opacity-60">
                      {new Date(deck.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {deck.slides.length} slides
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, deck.id)}
                    className="text-luxury-accent/40 hover:text-red-600 p-2 sm:p-2.5 rounded-full hover:bg-red-50 transition-all duration-300 ml-1.5 sm:ml-2 flex-shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transform-none sm:translate-x-2 sm:group-hover:translate-x-0 min-w-[36px] min-h-[36px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center"
                    title="Delete Deck"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-[14px] h-[14px] sm:w-[18px] sm:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};