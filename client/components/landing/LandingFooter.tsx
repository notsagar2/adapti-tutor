import React from 'react';

export const LandingFooter = () => {
    return (
        <footer className="w-full bg-surface dark:bg-on-surface/5 rounded-t-[3rem] py-16 px-10 border-t border-surface-container">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-12">
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
                        <span className="text-lg font-bold text-on-surface font-headline">Adapti-Tutor</span>
                    </div>
                    <p className="text-on-surface-variant font-body text-sm max-w-xs leading-[1.6]">
                        Crafting an intelligent haven for modern minds. Your journey to mastery begins in the sanctuary.
                    </p>
                    <p className="text-on-surface/40 font-body text-xs">
                        © 2026 Adapti-Tutor. The Digital Sanctuary Experience.
                    </p>
                </div>

                <div className="flex flex-wrap gap-x-12 gap-y-6 font-body text-sm">
                    <div className="space-y-4">
                        <h4 className="font-bold text-on-surface">Platform</h4>
                        <ul className="space-y-3">
                            <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Features</a></li>
                            <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Roadmap</a></li>
                            <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Pricing</a></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h4 className="font-bold text-on-surface">Legal</h4>
                        <ul className="space-y-3">
                            <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Privacy</a></li>
                            <li><a className="text-on-surface-variant hover:text-on-surface transition-colors" href="#">Terms</a></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h4 className="font-bold text-on-surface">Connect</h4>
                        <div className="flex gap-4">
                            <a className="w-10 h-10 bg-surface-container-low rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary-container transition-colors" href="#">
                                <span className="material-symbols-outlined">public</span>
                            </a>
                            <a className="w-10 h-10 bg-surface-container-low rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary-container transition-colors" href="#">
                                <span className="material-symbols-outlined">alternate_email</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
