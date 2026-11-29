import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import logo from "@/assets/logo_transparent.png";

export const TermsOfService: React.FC = () => {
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
                        <Shield className="text-luxury-accent w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight">Terms of Service</h1>
                </div>

                <div className="prose prose-luxury max-w-none space-y-6 sm:space-y-8 text-luxury-umber/80 leading-relaxed text-sm sm:text-base animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">1. Acceptance of Terms</h2>
                        <p>
                            By accessing or using Preso, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use our services. Preso provides an AI-powered presentation generation tool that operates entirely in your browser.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">2. Description of Service</h2>
                        <p>
                            Preso is a client-side application. We do not store your presentations on our servers; they are stored locally in your browser's IndexedDB. AI features are powered by external providers using your own API keys. To ensure platform reliability, the service includes automated diagnostic reporting that captures technical logs in the event of an application error.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">3. User Responsibilities</h2>
                        <p>
                            You are responsible for the content you generate and for maintaining the security of your API keys. You agree not to use the service for any illegal or unauthorized purpose.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">4. Intellectual Property</h2>
                        <p>
                            The content you generate using Preso belongs to you. The Preso application, including its design, logos, and source code, is the property of the Preso team and is protected by intellectual property laws.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">5. Limitation of Liability</h2>
                        <p>
                            Preso is provided "as is" without any warranties. We are not liable for any damages arising from your use of the service, including data loss or API costs incurred from third-party providers.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-luxury-ink mb-4">6. Changes to Terms</h2>
                        <p>
                            We reserve the right to modify these terms at any time. Your continued use of the service after changes are made constitutes your acceptance of the new terms.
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
