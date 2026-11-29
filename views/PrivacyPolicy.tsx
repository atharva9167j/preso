import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import logo from "@/assets/logo_transparent.png";

export const PrivacyPolicy: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-luxury-canvas font-sans text-luxury-ink">
            {/* Header */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-luxury-canvas/80 backdrop-blur-xl border-b border-luxury-accent/8">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <img src={logo} className="h-9 opacity-90 no-loader" alt="Preso logo" />
                        <span className="text-[0.5rem] text-luxury-accent px-2 py-0.5 bg-luxury-accent/5 border border-luxury-accent/20 rounded-full mt-2 font-medium tracking-wider">BETA</span>
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto pt-24 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-8">
                <button
                    onClick={() => navigate(-1)}
                    className="group flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-widest text-luxury-umber/40 hover:text-luxury-accent transition-all duration-300 mb-6 sm:mb-8"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to previous</span>
                </button>

                <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-luxury-accent/10 flex items-center justify-center">
                        <Lock className="text-luxury-accent w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight">Privacy Policy</h1>
                </div>

                <div className="prose prose-luxury max-w-none space-y-6 sm:space-y-8 text-luxury-umber/80 leading-relaxed text-sm sm:text-base animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">1. Commitment to Privacy</h2>
                        <p>
                            At Preso, we believe your data belongs to you. Our architecture is designed to be "privacy-first," meaning we minimize data collection and prioritize local storage.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">2. Data Storage</h2>
                        <p>
                            All presentations, themes, and settings you create are stored locally in your browser using IndexedDB. We do not transmit your slide content to our servers for storage or analysis.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">3. Third-Party AI Services</h2>
                        <p>
                            When you use AI features, the necessary data (prompts and context) is sent to external AI providers (such as Google Gemini). This data transmission occurs directly from your browser to the provider using the API key you provide. We recommend reviewing the privacy policies of these providers.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">4. Zero Analytics & Telemetry</h2>
                        <p>
                            Preso AI does not include third-party analytics, user tracking, fingerprinting, or automated crash-reporting telemetry. All presentations, themes, and API keys remain strictly in your browser&apos;s local storage.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">5. Your Controls</h2>
                        <p>
                            You have full control over your data. You can clear all stored data at any time via the &quot;Clear Data&quot; option in the profile menu, which will permanently delete all local records.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">6. Contact & Issues</h2>
                        <p>
                            If you have any questions or discover a security or privacy issue, please open an issue on the <a href="https://github.com/atharva9167j/preso/issues" target="_blank" rel="noopener noreferrer" className="text-luxury-accent underline">GitHub repository</a>.
                        </p>
                    </section>
                </div>

                <div className="mt-16 pt-8 border-t border-luxury-accent/10 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-luxury-umber/40">
                    Last Updated: May 13, 2026
                </div>
            </main>
        </div>
    );
};
