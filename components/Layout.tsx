// File: components/Layout.tsx
import React, { useState, useEffect, useRef } from "react";
import { getUserName, getApiKey } from "../services/db";
import { ProfileDropdown } from "./ProfileDropdown";
import logo from "@/assets/logo_transparent.png";

interface LayoutProps {
  children: React.ReactNode;
  onGoHome: () => void;
  currentView: string;
  title?: string;
  saveDeckTitle: (title: string) => void;
  headerActions?: React.ReactNode;
  onOpenSettings: () => void;
  isWorking: boolean;
  showToast: (msg: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  onGoHome,
  currentView,
  title,
  saveDeckTitle,
  headerActions,
  onOpenSettings,
  isWorking,
  showToast,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userName, setUserName] = useState("Guest");
  const [hasCustomKey, setHasCustomKey] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadUserData = async () => {
      const storedName = await getUserName();
      setUserName(storedName || "Guest");

      const storedApiKey = await getApiKey();
      setHasCustomKey(!!storedApiKey);
    };

    loadUserData();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-luxury-canvas overflow-hidden h-screen font-sans">
      <header
        className={`${currentView === "deck" ? "bg-white/80 backdrop-blur-xl border-b border-luxury-accent/10 shadow-sm" : "bg-transparent"
          } flex-none z-30 h-16 fixed w-full transition-all duration-500`}
      >
        <div className="max-w-[1920px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-6">
            <div
              className="flex items-center gap-1 sm:gap-2 cursor-pointer group py-1 transition-all"
              onClick={onGoHome}
            >
              <img src={logo} className="h-8 sm:h-10 opacity-90 group-hover:opacity-100 transition-opacity no-loader" />
              <span className="hidden sm:inline-block text-[0.65rem] text-luxury-accent px-2 py-0.5 bg-luxury-accent/5 border border-luxury-accent/20 rounded-full mt-2 font-medium tracking-wider">BETA</span>
            </div>
            {title && (
              <>
                <div className="hidden sm:block h-6 w-[1px] bg-luxury-accent/20 -ml-1"></div>
                <input
                  className="font-display font-medium text-luxury-ink text-sm sm:text-base bg-transparent border-none outline-none focus:ring-0 w-20 sm:w-64 truncate"
                  value={title}
                  onChange={(e) => saveDeckTitle(e.target.value)}
                  placeholder="Untitled Masterpiece"
                ></input>
              </>
            )}
          </div>

          <div id="deck-header-actions" className="flex items-center gap-1 sm:gap-4">
              {headerActions}
            <div className="h-8 w-[1px] bg-luxury-accent/10 mx-2"></div>

            <div ref={profileRef} className="relative">
              <button
                onClick={() => {
                  if (isWorking) {
                    showToast("Please wait while AI is working");
                    return;
                  }
                  setIsProfileOpen(!isProfileOpen);
                }}
                className={`w-9 h-9 rounded-full bg-gradient-to-br from-luxury-accent/80 to-luxury-accent border-2 border-white shadow-md overflow-hidden transition-all duration-500 ${isProfileOpen
                  ? "ring-2 ring-offset-2 ring-luxury-accent scale-105"
                  : "hover:ring-2 hover:ring-offset-2 hover:ring-luxury-accent/50"
                  }`}
              >
                <img
                  src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${userName}`}
                  alt="Avatar"
                  className="no-loader"
                />
              </button>

              <ProfileDropdown
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                userName={userName}
                setUserName={setUserName}
                hasCustomKey={hasCustomKey}
                onOpenSettings={() => {
                  onOpenSettings();
                  setIsProfileOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {children}
      </main>
    </div>
  );
};
