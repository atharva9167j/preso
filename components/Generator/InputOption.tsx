import React from "react";
import { LucideIcon } from "lucide-react";

interface InputOptionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
  comingSoon?: boolean;
  badge?: string;
  className?: string;
}

export const InputOption: React.FC<InputOptionProps> = ({ icon: Icon, title, description, onClick, comingSoon, badge, className = "" }) => (
  <button
    disabled={comingSoon}
    onClick={comingSoon ? undefined : onClick}
    className={`w-full h-full flex flex-col items-center p-6 sm:p-10 bg-white/60 backdrop-blur-md border border-luxury-accent/10 rounded-[1.8rem] sm:rounded-[2.5rem] transition-all group duration-500 relative overflow-hidden ${comingSoon
        ? "opacity-60 cursor-not-allowed saturate-50"
        : "hover:border-luxury-accent hover:shadow-[0_20px_50px_rgba(166,139,91,0.08)] hover:-translate-y-1"
      } ${className}`}
  >
    <div className={`w-14 h-14 sm:w-20 sm:h-20 bg-luxury-surface rounded-[1.1rem] sm:rounded-[1.5rem] flex items-center justify-center mb-4 sm:mb-8 transition-all duration-500 shadow-sm ${comingSoon ? "" : "group-hover:bg-luxury-accent group-hover:text-white"
      }`}>
      <Icon className={`text-luxury-accent transition-colors w-7 h-7 sm:w-9 sm:h-9 ${comingSoon ? "" : "group-hover:text-white"
        }`} />
    </div>
    <h3 className="font-display font-bold text-lg sm:text-2xl text-luxury-ink mb-2 sm:mb-3 tracking-tight">{title}</h3>
    <p className="text-center text-luxury-umber/80 text-xs sm:text-sm leading-relaxed font-medium">{description}</p>
    {badge && (
      <div className="mt-4 sm:mt-6 bg-luxury-accent/10 text-luxury-accent text-[0.55rem] sm:text-[0.6rem] font-bold uppercase tracking-[0.2em] px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border border-luxury-accent/20">
        {badge}
      </div>
    )}
  </button>
);