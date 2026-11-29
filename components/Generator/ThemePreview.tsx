import React from 'react';
import { Theme } from '../../types';

interface ThemePreviewProps {
    colors: string[];
    name?: string;
    className?: string;
    isSmall?: boolean;
}

export const ThemePreview: React.FC<ThemePreviewProps> = ({
    colors,
    name,
    className = "",
    isSmall = false
}) => {
    // Map colors based on the design system defined in prompts.ts
    // Color 1: Canvas (Dominant BG)
    // Color 2: Surface (Card BG)
    // Color 3: Primary Accent (Border/Icon/Button)
    // Color 4: Text Primary (Headline)
    // Color 5: Text Secondary (Body Text)

    const c1 = colors?.[0] || '#ffffff';
    const c2 = colors?.[1] || '#f8fafc';
    const c3 = colors?.[2] || '#4f46e5';
    const c4 = colors?.[3] || '#0f172a';
    const c5 = colors?.[4] || '#64748b';

    return (
        <div
            className={`w-full h-full flex items-center justify-center overflow-hidden transition-colors duration-300 relative ${className}`}
            style={{ backgroundColor: c1 }}
        >
            <div
                className="w-[800px] h-[500px] rounded-[40px] p-12 flex flex-col justify-between shadow-2xl absolute top-1/2 left-1/2 overflow-hidden border transition-all duration-300"
                style={{
                    backgroundColor: c2,
                    borderColor: `${c3}44`,
                    transform: `translate(-50%, -50%) ${isSmall ? 'scale(0.22)' : 'scale(0.4)'}`,
                }}
            >
                {/* Abstract Decor */}
                <div className="absolute top-0 right-0 w-48 h-48 rounded-bl-full opacity-10 transition-colors duration-300" style={{ backgroundColor: c3 }}></div>

                {/* Content */}
                <div>
                    <div className="w-20 h-20 rounded-2xl mb-10 flex items-center justify-center shadow-lg transition-colors duration-300" style={{ backgroundColor: c3 }}>
                        <div className="w-10 h-10 bg-white rounded-full opacity-50"></div>
                    </div>
                    <h1 className="text-7xl font-black tracking-tighter mb-6 transition-colors duration-300" style={{ color: c4 }}>{name || "Aa"}</h1>
                    <div className="space-y-4">
                        <div className="w-[90%] h-4 rounded-full opacity-20 transition-colors duration-300" style={{ backgroundColor: c5 }}></div>
                        <div className="w-[70%] h-4 rounded-full opacity-20 transition-colors duration-300" style={{ backgroundColor: c5 }}></div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center gap-4">
                    <div className="w-5 h-5 rounded-full transition-colors duration-300" style={{ backgroundColor: c3 }}></div>
                    <span className="text-xl font-bold tracking-[0.3em] uppercase opacity-60 transition-colors duration-300" style={{ color: c5 }}>
                        Design System Preview
                    </span>
                </div>
            </div>
        </div>
    );
};
