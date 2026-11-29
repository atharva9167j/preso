import React from 'react';
import { AnimationMode } from '../../types';

interface AnimationModeOption {
  mode: AnimationMode;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const NoneIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-luxury-umber/40">
    <rect x="4" y="10" width="24" height="3" rx="1.5" fill="currentColor" opacity="0.4" />
    <rect x="4" y="16" width="16" height="3" rx="1.5" fill="currentColor" opacity="0.25" />
    <rect x="4" y="22" width="20" height="3" rx="1.5" fill="currentColor" opacity="0.15" />
  </svg>
);

const AnimationsIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <rect x="3" y="8" width="18" height="4" rx="2" fill="currentColor" opacity="0.2" />
    <rect x="3" y="14" width="12" height="4" rx="2" fill="currentColor" opacity="0.2" />
    <rect x="3" y="20" width="15" height="4" rx="2" fill="currentColor" opacity="0.2" />
    {/* Animated fly-in arrow */}
    <path d="M26 16 L20 11 M26 16 L20 21 M26 16 L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="26" cy="16" r="3" fill="currentColor" opacity="0.15" />
  </svg>
);

const TransitionsIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    {/* Left slide */}
    <rect x="2" y="7" width="14" height="18" rx="3" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="1.5" />
    {/* Right slide (slightly offset / overlapping) */}
    <rect x="12" y="9" width="14" height="18" rx="3" fill="currentColor" opacity="0.08" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
    {/* Transition arrow */}
    <path d="M16 18 L20 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M19 15 L22 18 L19 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BothIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    {/* Slide transition lines */}
    <rect x="2" y="6" width="13" height="17" rx="2.5" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.5" />
    <rect x="11" y="9" width="13" height="17" rx="2.5" fill="currentColor" opacity="0.07" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
    {/* Element animation sparkle */}
    <path d="M24 5 L25.2 8.8 L29 10 L25.2 11.2 L24 15 L22.8 11.2 L19 10 L22.8 8.8 Z" fill="currentColor" opacity="0.8" />
  </svg>
);

const ANIMATION_OPTIONS: AnimationModeOption[] = [
  {
    mode: 'none',
    label: 'None',
    description: 'Clean static slides',
    icon: <NoneIcon />,
  },
  {
    mode: 'animations',
    label: 'Animations',
    description: 'Entrance effects per element',
    icon: <AnimationsIcon />,
  },
  {
    mode: 'transitions',
    label: 'Transitions',
    description: 'Slide-to-slide effects',
    icon: <TransitionsIcon />,
  },
  {
    mode: 'both',
    label: 'Full Motion',
    description: 'Animations + transitions',
    icon: <BothIcon />,
  },
];

interface AnimationModeCardProps {
  selectedMode: AnimationMode;
  onSelect: (mode: AnimationMode) => void;
}

export const AnimationModeSelector: React.FC<AnimationModeCardProps> = ({ selectedMode, onSelect }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {ANIMATION_OPTIONS.map((opt) => {
        const isSelected = selectedMode === opt.mode;
        return (
          <button
            key={opt.mode}
            onClick={() => onSelect(opt.mode)}
            className={`relative flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-5 rounded-[1.2rem] sm:rounded-[1.5rem] border transition-all duration-300 text-center group
              ${isSelected
                ? 'border-luxury-accent bg-luxury-accent/5 ring-4 ring-luxury-accent/10 shadow-[0_8px_30px_rgba(166,139,91,0.12)]'
                : 'border-luxury-accent/10 bg-white/40 hover:border-luxury-accent/30 hover:shadow-md hover:bg-white/60'
              }`}
          >
            {/* Selected checkmark */}
            {isSelected && (
              <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-luxury-accent flex items-center justify-center shadow-sm">
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}

            {/* Icon */}
            <div className={`transition-all duration-300 ${isSelected ? 'text-luxury-accent' : 'text-luxury-umber/50 group-hover:text-luxury-umber/70'}`}>
              {opt.icon}
            </div>

            {/* Label */}
            <div>
              <p className={`text-[0.7rem] sm:text-[0.75rem] font-bold tracking-wider uppercase transition-colors duration-300
                ${isSelected ? 'text-luxury-accent' : 'text-luxury-ink/70'}`}>
                {opt.label}
              </p>
              <p className={`text-[0.55rem] sm:text-[0.6rem] font-medium mt-0.5 leading-snug transition-colors duration-300
                ${isSelected ? 'text-luxury-accent/70' : 'text-luxury-umber/40'}`}>
                {opt.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
