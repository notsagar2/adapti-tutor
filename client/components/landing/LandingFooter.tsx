import React from 'react';
import Link from 'next/link';

type FooterLink = { label: string; href: string };

const productLinks: FooterLink[] = [
    { label: 'Neural Engine', href: '#how-it-works' },
    { label: 'Adaptive Styles', href: '#how-it-works' },
    { label: 'Smart Practice', href: '#coding-arena' },
    { label: 'Interactive Lab', href: '#coding-arena' },
];

const resourceLinks: FooterLink[] = [
    { label: 'Learning Path', href: '#skill-tree' },
    { label: 'Guided Paths', href: '#audience' },
    { label: 'Milestones', href: '#skill-tree' },
    { label: 'Our Mission', href: '#mission' },
];

const supportLinks: FooterLink[] = [
    { label: 'Help Center', href: '#' },
    { label: 'Contact Us', href: '#' },
    { label: 'Community', href: '#' },
    { label: 'Privacy & Terms', href: '#' },
];

const FooterLinkItem = ({ link }: { link: FooterLink }) => (
    <li>
        <a
            href={link.href}
            className="group relative inline-block cursor-pointer text-on-surface-variant hover:text-primary-container transition-colors duration-300"
        >
            {link.label}
            <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-primary-container transition-all duration-300 group-hover:w-full" />
        </a>
    </li>
);

export const LandingFooter = () => {
    return (
        <footer className="w-full bg-surface dark:bg-on-surface/5 rounded-t-[3rem] pt-20 pb-10 px-8 md:px-12 border-t border-surface-container">
            <div className="max-w-7xl mx-auto">
                {/* 4-column grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-10">
                    {/* Column 1: Identity */}
                    <div className="col-span-2 md:col-span-1 space-y-5">
                        <Link href="/" className="flex items-center gap-2 cursor-pointer">
                            <span
                                className="material-symbols-outlined text-primary-container"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                                school
                            </span>
                            <span className="text-lg font-bold text-on-surface font-headline">Adapti-Tutor</span>
                        </Link>
                        <p className="text-on-surface-variant font-body text-sm max-w-xs leading-[1.65]">
                            Personalized learning for every mind. Our adaptive AI evolves with you, ensuring a guided journey toward mastery.
                        </p>
                        <p className="text-on-surface font-body text-xs font-semibold italic max-w-xs leading-relaxed">
                            &ldquo;Mastery through adaptation. Precision through memory.&rdquo;
                        </p>
                    </div>

                    {/* Column 2: Product */}
                    <div className="space-y-5">
                        <h4 className="font-headline font-bold text-on-surface text-sm tracking-tight">Product</h4>
                        <ul className="space-y-3 font-body text-sm">
                            {productLinks.map((link) => (
                                <FooterLinkItem key={link.label} link={link} />
                            ))}
                        </ul>
                    </div>

                    {/* Column 3: Resources */}
                    <div className="space-y-5">
                        <h4 className="font-headline font-bold text-on-surface text-sm tracking-tight">Resources</h4>
                        <ul className="space-y-3 font-body text-sm">
                            {resourceLinks.map((link) => (
                                <FooterLinkItem key={link.label} link={link} />
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Support */}
                    <div className="space-y-5">
                        <h4 className="font-headline font-bold text-on-surface text-sm tracking-tight">Support</h4>
                        <ul className="space-y-3 font-body text-sm">
                            {supportLinks.map((link) => (
                                <FooterLinkItem key={link.label} link={link} />
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Horizontal rule */}
                <div className="mt-16 pt-6 border-t border-outline-variant flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-on-surface/50 font-body text-xs">
                        © 2026 Adapti-Tutor. All rights reserved.
                    </p>
                    <div className="flex items-center gap-5 font-body text-xs text-on-surface-variant">
                        <a href="#" className="cursor-pointer hover:text-primary-container transition-colors duration-300">Privacy Policy</a>
                        <span className="text-on-surface/20">·</span>
                        <a href="#" className="cursor-pointer hover:text-primary-container transition-colors duration-300">Terms of Service</a>
                        <span className="text-on-surface/20">·</span>
                        <a href="#" className="cursor-pointer hover:text-primary-container transition-colors duration-300">Cookie Preferences</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
