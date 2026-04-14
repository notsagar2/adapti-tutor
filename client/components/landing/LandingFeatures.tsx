import React from 'react';

const features = [
    {
        title: 'Adaptive Learning',
        description: "Our algorithms analyze your unique cognitive patterns to restructure content in real-time, ensuring you're always in the 'Goldilocks Zone' of difficulty.",
        icon: 'psychology',
        color: 'primary',
    },
    {
        title: 'Socratic Method',
        description: "Rather than giving answers, Adapti-Tutor asks the right questions. We nudge you toward self-discovery and deep architectural understanding of any subject.",
        icon: 'forum',
        color: 'tertiary',
    },
    {
        title: 'Mastery Tracking',
        description: "Visualize your intellectual growth through beautiful, luminous data. No stress, just clear progress markers on your path to total subject dominance.",
        icon: 'analytics',
        color: 'secondary',
    },
];

export const LandingFeatures = () => {
    return (
        <section id="features" className="py-24 px-8 bg-surface-container-low rounded-xl mx-4 mb-24">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-20 space-y-4">
                    <span className="bg-secondary-container/30 text-secondary-DEFAULT px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-widest font-body">The Sanctuary Pillars</span>
                    <h2 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface">Designed for Cognitive Flow</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {features.map((feature, idx) => (
                        <div
                            key={idx}
                            className="group bg-white/80 p-10 rounded-lg hover:bg-white transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.03)] relative overflow-hidden active:scale-95 cursor-default backdrop-blur-xl border border-white/20"
                        >
                            <div className={`absolute top-0 right-0 w-32 h-32 bg-${feature.color}/5 rounded-full -mr-16 -mt-16 group-hover:bg-${feature.color}/10 transition-colors`} />
                            <div className={`w-14 h-14 bg-${feature.color}/10 rounded-2xl flex items-center justify-center mb-8`}>
                                <span className={`material-symbols-outlined text-${feature.color}-container text-3xl`} style={{ fontVariationSettings: "'FILL' 1" }}>
                                    {feature.icon}
                                </span>
                            </div>
                            <h3 className="font-headline text-2xl font-bold mb-4 text-on-surface">{feature.title}</h3>
                            <p className="font-body text-on-surface-variant leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
