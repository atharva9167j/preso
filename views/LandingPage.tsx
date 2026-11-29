// File: views/LandingPage.tsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Layers, Download, Star, Zap, ChevronDown, ExternalLink, Github } from "lucide-react";
import logo from "@/assets/logo_transparent.png";
import pageShot2 from "@/assets/pageShot2.jpeg";
import slideDemo1 from "@/assets/slideDemo1.jpeg";
import slideDemo2 from "@/assets/slideDemo2.jpeg";
import slideDemo3 from "@/assets/slideDemo3.png";
import slideDemo4 from "@/assets/slideDemo4.png";

// ─── Animated Architectural Grid ──────────────────────────────────────────
const GRID_CSS = `
  @keyframes travel-down {
    0%   { transform: translateY(-120px); opacity: 0; }
    8%   { opacity: 1; }
    92%  { opacity: 1; }
    100% { transform: translateY(120vh); opacity: 0; }
  }
  @keyframes travel-up {
    0%   { transform: translateY(120vh); opacity: 0; }
    8%   { opacity: 1; }
    92%  { opacity: 1; }
    100% { transform: translateY(-120px); opacity: 0; }
  }
  @keyframes travel-right {
    0%   { transform: translateX(-60px); opacity: 0; }
    8%   { opacity: 1; }
    92%  { opacity: 1; }
    100% { transform: translateX(110vw); opacity: 0; }
  }
  @keyframes shimmer-line {
    0%   { opacity: 0; }
    20%  { opacity: 1; }
    80%  { opacity: 1; }
    100% { opacity: 0; }
  }
  .ag-particle-down  { animation: travel-down  var(--dur,7s) var(--delay,0s) ease-in-out infinite; }
  .ag-particle-up    { animation: travel-up    var(--dur,9s) var(--delay,0s) ease-in-out infinite; }
  .ag-particle-right { animation: travel-right var(--dur,8s) var(--delay,0s) ease-in-out infinite; }
  .ag-shimmer        { animation: shimmer-line var(--dur,6s) var(--delay,0s) ease-in-out infinite; }
`;

interface Particle {
    id: string;
    x: string;           // left position (for vertical particles)
    y?: string;          // top position (for horizontal particles)
    dur: string;
    delay: string;
    dir: "down" | "up" | "right";
    color: string;
    size: number;
    blur: number;
}

const VLINES = ["8%", "20%", "33%", "50%", "67%", "80%", "92%"];
const HLINES = ["18%", "42%", "65%", "88%"];

const PARTICLES: Particle[] = [
    // vertical — down
    { id: "p1", x: "8%", dur: "6.5s", delay: "0s", dir: "down", color: "#A68B5B", size: 3, blur: 4 },
    { id: "p2", x: "20%", dur: "8.2s", delay: "1.4s", dir: "down", color: "#C4A46B", size: 2, blur: 3 },
    { id: "p3", x: "33%", dur: "7s", delay: "3s", dir: "down", color: "#A68B5B", size: 2, blur: 4 },
    { id: "p4", x: "50%", dur: "9s", delay: "0.5s", dir: "down", color: "#C4A46B", size: 3, blur: 5 },
    { id: "p5", x: "67%", dur: "7.8s", delay: "2.1s", dir: "down", color: "#A68B5B", size: 2, blur: 3 },
    { id: "p6", x: "80%", dur: "6s", delay: "4s", dir: "down", color: "#C4A46B", size: 2, blur: 4 },
    { id: "p7", x: "92%", dur: "8.5s", delay: "1s", dir: "down", color: "#A68B5B", size: 2, blur: 3 },
    // vertical — up (opposite direction for depth)
    { id: "p8", x: "33%", dur: "10s", delay: "5s", dir: "up", color: "#A68B5B", size: 1.5, blur: 3 },
    { id: "p9", x: "67%", dur: "11s", delay: "2.5s", dir: "up", color: "#C4A46B", size: 1.5, blur: 3 },
    { id: "p10", x: "50%", dur: "12s", delay: "7s", dir: "up", color: "#A68B5B", size: 2, blur: 4 },
    // horizontal
    { id: "h1", x: "0", y: "18%", dur: "8s", delay: "1s", dir: "right", color: "#A68B5B", size: 2, blur: 4 },
    { id: "h2", x: "0", y: "42%", dur: "10s", delay: "3.5s", dir: "right", color: "#C4A46B", size: 1.5, blur: 3 },
    { id: "h3", x: "0", y: "65%", dur: "9s", delay: "6s", dir: "right", color: "#A68B5B", size: 2, blur: 4 },
    { id: "h4", x: "0", y: "88%", dur: "11s", delay: "0.8s", dir: "right", color: "#C4A46B", size: 1.5, blur: 3 },
];

const FloatingLines: React.FC<{ className?: string }> = ({ className = "" }) => (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden="true">
        <style dangerouslySetInnerHTML={{ __html: GRID_CSS }} />

        {/* SVG grid structure */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="vfade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A68B5B" stopOpacity="0" />
                    <stop offset="20%" stopColor="#A68B5B" stopOpacity="0.12" />
                    <stop offset="80%" stopColor="#A68B5B" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#A68B5B" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="hfade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#A68B5B" stopOpacity="0" />
                    <stop offset="20%" stopColor="#A68B5B" stopOpacity="0.08" />
                    <stop offset="80%" stopColor="#A68B5B" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#A68B5B" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="vfade2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A68B5B" stopOpacity="0" />
                    <stop offset="15%" stopColor="#A68B5B" stopOpacity="0.07" />
                    <stop offset="85%" stopColor="#A68B5B" stopOpacity="0.07" />
                    <stop offset="100%" stopColor="#A68B5B" stopOpacity="0" />
                </linearGradient>
            </defs>

            {/* Vertical lines */}
            {VLINES.map((x, i) => (
                <line
                    key={`v${i}`}
                    x1={x} y1="0%" x2={x} y2="100%"
                    stroke={i % 2 === 0 ? "url(#vfade)" : "url(#vfade2)"}
                    strokeWidth="1"
                />
            ))}

            {/* Horizontal accent lines */}
            {HLINES.map((y, i) => (
                <line
                    key={`h${i}`}
                    x1="0%" y1={y} x2="100%" y2={y}
                    stroke="url(#hfade)"
                    strokeWidth="0.5"
                    strokeDasharray={i % 2 === 0 ? "none" : "4 8"}
                />
            ))}

            {/* Cross-hair dots at intersections */}
            {VLINES.slice(1, -1).map((x, vi) =>
                HLINES.map((y, hi) => (
                    <circle
                        key={`c${vi}${hi}`}
                        cx={x} cy={y}
                        r="1.5"
                        fill="#A68B5B"
                        fillOpacity="0.15"
                    />
                ))
            )}
        </svg>

        {/* Animated particles */}
        {PARTICLES.map(p => (
            <div
                key={p.id}
                className={`absolute ${p.dir === "right"
                    ? "ag-particle-right"
                    : p.dir === "up"
                        ? "ag-particle-up"
                        : "ag-particle-down"
                    }`}
                style={{
                    left: p.dir === "right" ? "0" : p.x,
                    top: p.dir === "right" ? p.y : "0",
                    "--dur": p.dur,
                    "--delay": p.delay,
                    width: `${p.size}px`,
                    height: p.dir === "right" ? `${p.size * 0.6}px` : "60px",
                    background: p.dir === "right"
                        ? `linear-gradient(to right, transparent, ${p.color}88, transparent)`
                        : `linear-gradient(to bottom, transparent, ${p.color}cc, transparent)`,
                    borderRadius: "9999px",
                    filter: `blur(${p.blur * 0.5}px)`,
                    opacity: 0,
                } as React.CSSProperties}
            />
        ))}

        {/* Corner accent marks — architectural detail */}
        <div className="absolute top-0 left-0 w-12 h-12">
            <div className="absolute top-4 left-4 w-5 h-px bg-luxury-accent/25" />
            <div className="absolute top-4 left-4 w-px h-5 bg-luxury-accent/25" />
        </div>
        <div className="absolute top-0 right-0 w-12 h-12">
            <div className="absolute top-4 right-4 w-5 h-px bg-luxury-accent/25" />
            <div className="absolute top-4 right-4 w-px h-5 bg-luxury-accent/25" />
        </div>
        <div className="absolute bottom-0 left-0 w-12 h-12">
            <div className="absolute bottom-4 left-4 w-5 h-px bg-luxury-accent/20" />
            <div className="absolute bottom-4 left-4 w-px h-5 bg-luxury-accent/20" />
        </div>
        <div className="absolute bottom-0 right-0 w-12 h-12">
            <div className="absolute bottom-4 right-4 w-5 h-px bg-luxury-accent/20" />
            <div className="absolute bottom-4 right-4 w-px h-5 bg-luxury-accent/20" />
        </div>
    </div>
);

// ─── Animated counter for hero stats ──────────────────────────────────────
const AnimatedNumber = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                let start = 0;
                const duration = 1400;
                const step = target / (duration / 16);
                const timer = setInterval(() => {
                    start = Math.min(start + step, target);
                    setCount(Math.floor(start));
                    if (start >= target) clearInterval(timer);
                }, 16);
                observer.disconnect();
            }
        });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [target]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

// ─── Feature card ─────────────────────────────────────────────────────────
const FeatureCard = ({
    icon: Icon,
    title,
    description,
    delay,
}: {
    icon: any;
    title: string;
    description: string;
    delay: string;
}) => (
    <div
        className="group p-8 bg-white rounded-[2rem] border border-luxury-accent/10 hover:border-luxury-accent/25 shadow-sm hover:shadow-[0_30px_60px_rgba(166,139,91,0.08)] transition-all duration-700 animate-in fade-in slide-in-from-bottom-4 z-[10]"
        style={{ animationDelay: delay, animationFillMode: "both" }}
    >
        <div className="w-14 h-14 rounded-[1.25rem] bg-luxury-accent/5 flex items-center justify-center mb-6 group-hover:bg-luxury-accent/10 transition-all duration-500 shadow-inner">
            <Icon size={22} className="text-luxury-accent" />
        </div>
        <h3 className="font-display font-bold text-luxury-ink text-xl mb-3 tracking-tight">{title}</h3>
        <p className="text-luxury-umber/60 text-sm leading-relaxed">{description}</p>
    </div>
);

// ─── Step card ────────────────────────────────────────────────────────────
const StepCard = ({ number, title, desc }: { number: string; title: string; desc: string }) => (
    <div className="flex items-start gap-6 group">
        <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-luxury-ink flex items-center justify-center shadow-lg shadow-luxury-ink/20 group-hover:bg-luxury-accent transition-all duration-500">
            <span className="text-white text-xs font-bold uppercase tracking-widest">{number}</span>
        </div>
        <div className="pt-1">
            <h4 className="font-display font-bold text-luxury-ink text-lg tracking-tight mb-1">{title}</h4>
            <p className="text-luxury-umber/60 text-sm leading-relaxed">{desc}</p>
        </div>
    </div>
);

// ─── Main Landing Page ─────────────────────────────────────────────────────
export const LandingPage: React.FC = () => {
    const navigate = useNavigate();
    const [heroVisible, setHeroVisible] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setHeroVisible(true), 100);
        return () => clearTimeout(t);
    }, []);

    const handleEnterApp = () => navigate("/app");

    return (
        <div className="min-h-screen bg-luxury-canvas font-sans overflow-x-hidden">
            {/* ── NAV ──────────────────────────────────────────────────────────── */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-luxury-canvas/80 backdrop-blur-xl border-b border-luxury-accent/8">
                <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src={logo} className="h-9 opacity-90 no-loader" alt="Preso logo" />
                        <span className="text-[0.5rem] text-luxury-accent px-2 py-0.5 bg-luxury-accent/5 border border-luxury-accent/20 rounded-full mt-2 font-medium tracking-wider">BETA</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <a
                            href="https://github.com/atharva9167j/preso"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-widest text-luxury-umber/50 hover:text-luxury-accent transition-colors duration-300"
                        >
                            <Github size={14} /> <span>GitHub</span>
                        </a>
                        <button
                            onClick={handleEnterApp}
                            className="flex items-center gap-2 bg-luxury-ink text-white text-[0.65rem] font-bold uppercase tracking-widest px-5 py-2.5 rounded-xl hover:bg-luxury-accent transition-all duration-500 shadow-lg shadow-luxury-ink/20"
                        >
                            <span>Open App</span> <ArrowRight size={13} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── HERO ─────────────────────────────────────────────────────────── */}
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 pb-24 px-8 text-center overflow-hidden">
                <FloatingLines />

                {/* Radial glow backdrop */}
                <div className="absolute inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_60%,rgba(166,139,91,0.06),transparent)]" />
                </div>

                {/* Badge */}
                <div
                    className={`relative z-10 inline-flex items-center gap-2 px-4 py-2 bg-luxury-accent/5 border border-luxury-accent/20 rounded-full mb-10 transition-all duration-700 ${heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
                    style={{ transitionDelay: "0ms" }}
                >
                    <Sparkles size={12} className="text-luxury-accent" />
                    <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-luxury-accent">AI-Powered Presentations</span>
                </div>

                {/* Headline */}
                <h1
                    className={`relative z-10 font-display font-bold text-luxury-ink text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[1.05] tracking-tight max-w-5xl mb-6 transition-all duration-1000 ${heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                    style={{ transitionDelay: "100ms" }}
                >
                    The Premium <br/>
                    <span
                        className="relative inline-block"
                        style={{
                            background: "linear-gradient(135deg, #A68B5B 0%, #C4A46B 50%, #A68B5B 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                        }}
                    >
                        AI Presentation Builder
                    </span>
                </h1>

                {/* Sub-headline */}
                <p
                    className={`relative z-10 text-luxury-umber/60 text-lg sm:text-xl max-w-2xl leading-relaxed mb-12 transition-all duration-1000 ${heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                    style={{ transitionDelay: "200ms" }}
                >
                    Preso uses AI to generate beautiful, fully-editable presentation slides in seconds.
                    No design experience required.
                </p>

                {/* CTAs */}
                <div
                    className={`relative z-10 flex items-center gap-4 flex-wrap justify-center transition-all duration-1000 ${heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                    style={{ transitionDelay: "350ms" }}
                >
                    <button
                        onClick={handleEnterApp}
                        className="group flex items-center gap-3 bg-luxury-ink text-white text-sm font-bold uppercase tracking-widest px-8 py-4 rounded-2xl hover:bg-luxury-accent transition-all duration-500 shadow-[0_20px_60px_rgba(31,31,31,0.25)] hover:shadow-[0_20px_60px_rgba(166,139,91,0.3)]"
                    >
                        <span>Start Creating Free</span>
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
                    </button>
                    <a
                        href="https://github.com/atharva9167j/preso"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-luxury-umber/60 text-sm font-bold hover:text-luxury-accent transition-colors duration-300 px-4 py-4"
                    >
                        <Github size={16} /> <span>View Source</span>
                    </a>
                </div>

                {/* Scroll hint */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-30">
                    <ChevronDown size={20} className="text-luxury-umber" />
                </div>
            </section>

            {/* ── STATS STRIP ──────────────────────────────────────────────────── */}
            <section className="bg-white border-y border-luxury-accent/8 py-12 px-8 z-[10]">
                <div className="max-w-5xl mx-auto grid grid-cols-3 gap-8 text-center">
                    {[
                        { target: 10, suffix: "s", label: "Seconds to first slide" },
                        { target: 100, suffix: "%", label: "Free to use" },
                        { target: 12, suffix: "+", label: "Beautiful themes" },
                    ].map((stat) => (
                        <div key={stat.label}>
                            <p className="font-display font-bold text-4xl text-luxury-ink tracking-tight mb-1">
                                <AnimatedNumber target={stat.target} suffix={stat.suffix} />
                            </p>
                            <p className="text-[0.65rem] font-bold uppercase tracking-widest text-luxury-umber/60">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FEATURES ─────────────────────────────────────────────────────── */}
            <section className="relative py-32 px-8">
                <FloatingLines />
                <div className="relative z-10 max-w-6xl mx-auto">
                    <div className="text-center mb-20 z-[10]">
                        <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-luxury-accent block mb-4">AI for PowerPoint & More</span>
                        <h2 className="font-display font-bold text-luxury-ink text-4xl sm:text-5xl tracking-tight max-w-2xl mx-auto">
                            The ultimate AI presentation tool for modern creators
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FeatureCard
                            icon={Sparkles}
                            title="AI-Generated Slides"
                            description="Type your topic, pick a style, and watch Preso's AI generate a full, professional deck in seconds. Powered by Google Gemini."
                            delay="0ms"
                        />
                        <FeatureCard
                            icon={Layers}
                            title="Rich Visual Editor"
                            description="Drag, resize, rotate, and style every element. Edit text inline, replace images with Pexels stock photos, and remix content with AI."
                            delay="100ms"
                        />
                        <FeatureCard
                            icon={Download}
                            title="One-Click Export"
                            description="Export to PDF or PowerPoint in seconds. Present directly in the browser with a full-screen presentation mode."
                            delay="200ms"
                        />
                    </div>
                </div>

                {/* Secondary Feature Shot */}
                <div className="relative z-10 max-w-6xl mx-auto mt-24">
                    <div className="rounded-[2rem] border border-luxury-accent/15 overflow-hidden shadow-[0_40px_80px_rgba(166,139,91,0.08)] bg-luxury-surface p-2">
                        <img
                            src={pageShot2}
                            alt="Preso AI Presentation Editor Interface - Multi-slide management and AI tools"
                            className="w-full h-auto rounded-[1.5rem] object-cover border border-luxury-accent/10"
                        />
                    </div>
                </div>
            </section>

            {/* ── HOW TO USE ───────────────────────────────────────────────────── */}
            <section className="bg-white py-32 px-8 z-[10]">
                <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <span className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-luxury-accent block mb-6">Free AI Presentations</span>
                        <h2 className="font-display font-bold text-luxury-ink text-4xl tracking-tight mb-12">
                            Transform prompts into slide decks in minutes
                        </h2>
                        <div className="space-y-10">
                            <StepCard number="01" title="Describe your topic" desc="Enter a topic or paste your content. Preso's AI understands context and crafts a structured outline." />
                            <StepCard number="02" title="Pick your style" desc="Choose from 12+ premium themes curated by designers. Adjust colors, fonts, and density to your taste." />
                            <StepCard number="03" title="Edit & present" desc="Fine-tune each slide with the rich editor. Replace images, adjust layouts, and present directly in the browser." />
                        </div>
                    </div>
                    <div className="relative">
                        <div className="bg-luxury-canvas rounded-[2.5rem] border border-luxury-accent/10 p-8 shadow-[0_50px_100px_rgba(0,0,0,0.06)]">
                            <div className="aspect-video bg-luxury-surface rounded-2xl border border-luxury-accent/10 flex items-center justify-center mb-4 overflow-hidden relative group">
                                {/* Application screenshot */}
                                <img
                                    src={slideDemo4}
                                    alt="Preso AI Presentation Builder Editor Preview - Real-time slide generation"
                                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-luxury-ink/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            </div>
                            <div className="flex gap-2">
                                {[slideDemo3, slideDemo2, slideDemo1].map((slideSrc, i) => (
                                    <div key={i} className={`flex-1 aspect-video rounded-lg overflow-hidden border transition-all duration-300 hover:border-luxury-accent/40 ${i === 0 ? 'border-luxury-accent/40 shadow-inner' : 'border-luxury-accent/10'}`}>
                                        <img
                                            src={slideSrc}
                                            alt={`Preso AI Slide Template Demo ${i + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className={`absolute inset-0 bg-luxury-accent/10 ${i === 0 ? 'opacity-100' : 'opacity-0'} mix-blend-overlay`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-luxury-accent/5 rounded-full border border-luxury-accent/10 blur-xl" />
                    </div>
                </div>
            </section>

            {/* ── FREE & OPEN ──────────────────────────────────────────────────── */}
            <section className="relative py-32 px-8 overflow-hidden">
                <FloatingLines />
                <div className="relative z-10 max-w-3xl mx-auto text-center">
                    <div className="w-16 h-16 bg-luxury-accent/5 rounded-[1.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <Zap size={24} className="text-luxury-accent" />
                    </div>
                    <h2 className="font-display font-bold text-luxury-ink text-4xl sm:text-5xl tracking-tight mb-6 z-[10]">
                        100% Free. No account needed.
                    </h2>
                    <p className="text-luxury-umber/60 text-lg leading-relaxed mb-12 max-w-xl mx-auto z-[10]">
                        Preso runs entirely in your browser. Bring your own Gemini API key for AI features — no subscriptions, no data collection, no compromises.
                    </p>
                    <button
                        onClick={handleEnterApp}
                        className="group inline-flex items-center gap-3 bg-luxury-ink text-white text-sm font-bold uppercase tracking-widest px-10 py-5 rounded-2xl hover:bg-luxury-accent transition-all duration-500 shadow-[0_20px_60px_rgba(31,31,31,0.25)] hover:shadow-[0_20px_60px_rgba(166,139,91,0.3)] z-[10]"
                    >
                        <span>Open Preso — It's Free</span>
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300 z-[10]" />
                    </button>
                </div>
            </section>

            {/* ── FOOTER ───────────────────────────────────────────────────────── */}
            <footer className="bg-white border-t border-luxury-accent/10 py-12 px-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <img src={logo} className="h-8 opacity-70 no-loader" alt="Preso" />
                        <span className="text-[0.6rem] font-bold uppercase tracking-widest text-luxury-umber/60">Open Source · MIT Licensed</span>
                    </div>

                    <a
                        href="https://github.com/atharva9167j/preso"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2 bg-luxury-surface hover:bg-luxury-ink hover:text-white text-luxury-ink text-[0.65rem] font-bold uppercase tracking-widest px-5 py-2.5 rounded-xl transition-all duration-300 border border-luxury-accent/15"
                    >
                        <Github size={14} />
                        <span>Star on GitHub</span>
                        <ExternalLink size={11} className="opacity-50 group-hover:opacity-80 transition-opacity" />
                    </a>
                </div>

                <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-luxury-accent/5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <p className="text-[0.6rem] text-luxury-umber/30 font-medium">
                            © {new Date().getFullYear()} Preso. Built for creators who value elegance.
                        </p>
                        <div className="flex items-center gap-4">
                            <button onClick={() => navigate("/terms")} className="text-[0.6rem] text-luxury-umber/60 hover:text-luxury-accent font-bold uppercase tracking-wider transition-colors">Terms</button>
                            <button onClick={() => navigate("/privacy")} className="text-[0.6rem] text-luxury-umber/60 hover:text-luxury-accent font-bold uppercase tracking-wider transition-colors">Privacy</button>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(i => (
                            <Star key={i} size={10} className="text-luxury-accent fill-luxury-accent" />
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
};
