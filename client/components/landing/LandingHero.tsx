'use client';

import React from 'react';
import Link from 'next/link';

export const LandingHero = () => {
    return (
        <section className="relative pt-40 pb-24 px-8 overflow-hidden min-h-screen flex items-center justify-center">
            {/* Background Orbs */}
            <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-fixed/30 rounded-full blur-[100px] animate-pulse"></div>
            <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-tertiary-fixed/30 rounded-full blur-[100px] animate-pulse delay-700"></div>

            <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center relative z-10">
                <div className="text-center md:text-left space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary-container text-sm font-semibold tracking-wide border border-primary/10">
                        <span className="material-symbols-outlined text-sm">memory</span>
                        Built for Engineers. Accessible to Everyone.
                    </div>
                    <h1 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tighter text-on-surface leading-[1.1]">
                        The AI Mentor for <span className="bg-clip-text text-transparent bg-luminous-gradient">Engineering Excellence</span>.
                    </h1>
                    <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-xl mx-auto md:mx-0">
                        From mastering <span className="font-semibold text-on-surface">Data Structures</span> to acing <span className="font-semibold text-on-surface">K-12 STEM</span>, Adapti-Tutor evolves with your neural rhythm. Built for engineers, accessible to everyone.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-4">
                        <Link href="/signup" className="bg-luminous-gradient text-white px-10 py-5 rounded-full font-body text-lg font-bold shadow-2xl shadow-primary/30 hover:scale-105 hover:shadow-primary/40 active:scale-95 transition-all duration-300 inline-block text-center">
                            Start Your Engineering Journey
                        </Link>
                        <a href="#audience" className="bg-transparent border-2 border-on-surface/15 text-on-surface px-10 py-5 rounded-full font-body text-lg font-bold hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 inline-block text-center">
                            Explore School Path
                        </a>
                    </div>
                </div>

                <div className="relative flex justify-center items-center">
                    {/* Glow effect behind mascot */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-tertiary-fixed/20 blur-3xl scale-75 animate-pulse"></div>
                    <div className="relative w-full aspect-square max-w-lg">
                        <iframe
                            src="https://my.spline.design/genkubgreetingrobot-yRzrDetSbdROZggthjPFINpN/"
                            frameBorder="0"
                            width="100%"
                            height="100%"
                            className="w-full h-full drop-shadow-[0_20px_50px_rgba(168,159,240,0.35)] animate-float pointer-events-auto"
                            title="AI Mascot Spline 3D Design"
                        ></iframe>
                    </div>
                </div>
            </div>

            <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
        </section>
    );
};
