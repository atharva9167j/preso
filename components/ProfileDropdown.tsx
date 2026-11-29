// File: components/ProfileDropdown.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Edit, KeyRound, LogOut, Shield, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { saveUserName, resetDatabase } from '../services/db';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  setUserName: (name: string) => void;
  hasCustomKey: boolean;
  onOpenSettings: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  userName,
  setUserName,
  hasCustomKey,
  onOpenSettings,
}) => {
  const navigate = useNavigate();
  const [isEditingName, setIsEditingName] = useState(false);
  const [editableName, setEditableName] = useState(userName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setEditableName(userName); }, [userName]);

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  const handleNameSave = async () => {
    if (editableName.trim()) {
      const newName = editableName.trim();
      setUserName(newName);
      await saveUserName(newName);
    }
    setIsEditingName(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleNameSave();
    else if (e.key === 'Escape') { setEditableName(userName); setIsEditingName(false); }
  };

  const handleReset = async () => {
    if (window.confirm("Are you sure you want to reset all your data? This will remove your name, API key, and delete all presentations. This action cannot be undone.")) {
      await resetDatabase();
      window.location.reload();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay for mobile to dismiss on click */}
      <div 
        className="fixed inset-0 sm:hidden z-40 animate-in fade-in duration-300"
        onClick={onClose}
      />
      <div
        className="fixed inset-x-4 top-16 bottom-auto w-auto max-w-md mx-auto sm:absolute sm:top-12 sm:right-0 sm:w-96 sm:inset-x-auto bg-luxury-canvas/95 border  border-luxury-accent/30 backdrop-blur-xl rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] border border-luxury-accent/10 z-50 p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-500"
        onClick={(e) => e.stopPropagation()}
      >
        {/* User Info Section */}
        <div className="flex items-center gap-4 sm:gap-5 mb-6 sm:mb-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-[1.25rem] bg-luxury-surface/50 border border-luxury-accent/20 shadow-inner overflow-hidden flex-shrink-0 p-0.5 sm:p-1">
            <img
              src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${userName}`}
              alt="Avatar"
              className="w-full h-full rounded-lg no-loader"
            />
          </div>
          <div className="flex-1 min-w-0">
            {isEditingName ? (
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={editableName}
                  onChange={(e) => setEditableName(e.target.value)}
                  onBlur={handleNameSave}
                  onKeyDown={handleKeyDown}
                  className="w-full bg-luxury-surface border border-luxury-accent/30 rounded-xl px-3 py-1.5 sm:py-2 text-sm sm:text-base font-display font-bold text-luxury-ink outline-none ring-4 ring-luxury-accent/5"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3 group">
                <h3 className="text-lg sm:text-xl font-display font-bold text-luxury-ink truncate tracking-tight" title={userName}>
                  {userName}
                </h3>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="opacity-0 group-hover:opacity-100 text-luxury-accent hover:text-luxury-accent/80 transition-all duration-300"
                >
                  <Edit size={14} />
                </button>
              </div>
            )}
            <p className="text-[0.55rem] sm:text-[0.65rem] font-bold text-luxury-umber uppercase tracking-widest opacity-50">Local Workspace</p>
          </div>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {/* API Settings */}
          <div
            className="bg-luxury-surface/50 border border-luxury-accent/10 rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 transition-all duration-300 cursor-pointer hover:bg-white hover:border-luxury-accent/30 hover:shadow-lg"
            onClick={onOpenSettings}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${hasCustomKey ? 'bg-luxury-accent/10 text-luxury-accent' : 'bg-luxury-parchment text-luxury-umber/60'}`}>
                <KeyRound className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-luxury-ink tracking-tight">
                  API Settings
                </p>
                <p className="text-[0.55rem] sm:text-[0.65rem] font-medium text-luxury-umber opacity-60">
                  {hasCustomKey ? 'Custom Key Active' : 'Configure Gemini / Image Keys'}
                </p>
              </div>
            </div>
            <Button size="sm" onClick={onOpenSettings} className="rounded-lg sm:rounded-xl px-3 sm:px-4 text-[0.55rem] sm:text-[0.65rem] uppercase tracking-widest h-7 sm:h-8">
              Configure
            </Button>
          </div>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="w-full flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2 sm:py-3 text-left text-[0.55rem] sm:text-[0.65rem] font-bold uppercase tracking-[0.2em] text-luxury-umber/60 hover:bg-red-50 hover:text-red-500 rounded-xl sm:rounded-2xl transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            <span>Clear Data</span>
          </button>

          {/* Legal Links */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-2 border-t border-luxury-accent/5">
            <button
              onClick={() => { navigate("/terms"); onClose(); }}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-widest text-luxury-umber/60 hover:text-luxury-accent hover:bg-luxury-surface rounded-lg sm:rounded-xl transition-all duration-300 group"
            >
              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
              <span>Terms</span>
            </button>
            <button
              onClick={() => { navigate("/privacy"); onClose(); }}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-widest text-luxury-umber/60 hover:text-luxury-accent hover:bg-luxury-surface rounded-lg sm:rounded-xl transition-all duration-300 group"
            >
              <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
              <span>Privacy</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};