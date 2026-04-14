'use client';

import React from 'react';
import Link from 'next/link';

export const LandingCTA = () => {
    return (
        <section className="py-32 px-8 overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <div className="bg-luminous-gradient rounded-xl p-12 md:p-24 text-white relative flex flex-col md:flex-row items-center justify-between gap-12 overflow-hidden shadow-2xl shadow-primary/20">
                    <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                        {/* Minimal SVG pattern for texture */}
                        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#grid)" />
                        </svg>
                    </div>

                    <div className="relative z-10 max-w-2xl text-center md:text-left">
                        <h2 className="font-headline text-4xl md:text-6xl font-extrabold tracking-tighter leading-tight mb-8">
                            Ready to evolve your intellect?
                        </h2>
                        <p className="font-body text-lg text-primary-fixed opacity-90 leading-relaxed">
                            Join 20,000+ learners who have rediscovered the joy of learning in our digital sanctuary.
                        </p>
                    </div>

                    <div className="relative z-10 shrink-0">
                        <Link href="/signup" className="bg-white text-primary px-12 py-6 rounded-full font-body text-xl font-bold shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 inline-block">
                            Join the Waitlist
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};
