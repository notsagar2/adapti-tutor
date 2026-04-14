'use client';

import React from 'react';
import Link from 'next/link';

export const LandingNavbar = () => {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-3 bg-white/80 backdrop-blur-3xl rounded-full mt-4 mx-auto w-[90%] max-w-5xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-300">
            <Link href="/" className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
                <span className="text-2xl font-bold tracking-tighter text-on-surface font-headline">Adapti-Tutor</span>
            </Link>
            <div className="hidden md:flex items-center gap-8 font-body text-sm font-medium tracking-tight">
                <a className="text-primary-container font-semibold transition-all duration-300" href="#features">Features</a>
                <a className="text-on-surface/60 hover:text-primary-container transition-all duration-300" href="#roadmap">Roadmap</a>
                <a className="text-on-surface/60 hover:text-primary-container transition-all duration-300" href="#pricing">Pricing</a>
            </div>
            <div className="flex items-center gap-4">
                <Link href="/login" className="text-on-surface/60 font-semibold text-sm hover:text-on-surface transition-colors">Sign In</Link>
                <Link href="/signup" className="bg-luminous-gradient text-white px-6 py-2.5 rounded-full font-body text-sm font-semibold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 inline-block">
                    Get Started
                </Link>
            </div>
        </nav>
    );
};
