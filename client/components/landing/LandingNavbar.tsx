'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';

const navLinks = [
    { label: 'University Journey', href: '#skill-tree' },
    { label: 'School Path', href: '#audience' },
    { label: 'The Arena', href: '#coding-arena' },
    { label: 'Neural Engine', href: '#how-it-works' },
];

export const LandingNavbar = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-8 py-3 bg-white/70 backdrop-blur-md rounded-full mt-4 mx-auto w-[92%] max-w-5xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-300">
                <Link href="/" className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
                    <span className="text-xl md:text-2xl font-bold tracking-tighter text-on-surface font-headline">Adapti-Tutor</span>
                </Link>

                <div className="hidden md:flex items-center gap-8 font-body text-sm font-medium tracking-tight">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="text-on-surface/60 hover:text-primary-container transition-all duration-300"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <Link href="/login" className="text-on-surface/60 font-semibold text-sm hover:text-on-surface transition-colors">Sign In</Link>
                    <Link href="/signup" className="bg-luminous-gradient text-white px-6 py-2.5 rounded-full font-body text-sm font-semibold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 inline-block">
                        Get Started
                    </Link>
                </div>

                <button
                    className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface"
                    onClick={() => setOpen((o) => !o)}
                    aria-label="Toggle menu"
                    aria-expanded={open}
                >
                    <span className="material-symbols-outlined">{open ? 'close' : 'menu'}</span>
                </button>
            </nav>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="fixed top-20 left-4 right-4 z-40 md:hidden bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_30px_80px_-20px_rgba(11,13,20,0.2)] border border-white/80 p-6"
                    >
                        <div className="flex flex-col gap-2 font-body">
                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setOpen(false)}
                                    className="px-4 py-3 rounded-xl text-on-surface font-semibold hover:bg-primary/5 transition-colors"
                                >
                                    {link.label}
                                </a>
                            ))}
                            <div className="h-px bg-outline-variant my-3" />
                            <Link
                                href="/login"
                                onClick={() => setOpen(false)}
                                className="px-4 py-3 rounded-xl text-on-surface/70 font-semibold hover:bg-primary/5 transition-colors"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/signup"
                                onClick={() => setOpen(false)}
                                className="mt-2 bg-luminous-gradient text-white text-center px-6 py-3 rounded-full font-semibold shadow-lg shadow-primary/20"
                            >
                                Get Started
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
