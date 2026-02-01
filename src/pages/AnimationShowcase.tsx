import {
    useFadeIn,
    useStaggerFadeIn,
    useSlideInLeft,
    useSlideInRight,
    useScrollReveal,
    useScaleIn,
    useHoverScale,
    useMagneticEffect,
    useTextReveal,
    useCountUp,
} from '@/hooks/useGsapAnimations';
import { Flame, Zap, Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const AnimationShowcase = () => {
    // Animation Refs
    const titleRef = useTextReveal(1, 0.2);
    const fadeInRef = useFadeIn(0.8, 0.3);
    const slideLeftRef = useSlideInLeft(0.8, 0.4);
    const slideRightRef = useSlideInRight(0.8, 0.4);
    const scaleInRef = useScaleIn(0.6, 0.5);
    const staggerRef = useStaggerFadeIn(0.15, 0.6);
    const scrollRevealRef = useScrollReveal();
    const hoverScaleRef = useHoverScale(1.1);
    const magneticRef = useMagneticEffect(0.3);
    const counterRef = useCountUp(1000, 2, 0.5);

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <div className="pt-20 pb-16">
                {/* Hero Section */}
                <section className="relative py-20 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-dark" />
                    <div className="absolute inset-0 pattern-diagonal opacity-30" />

                    <div className="relative container mx-auto px-4 text-center">
                        <h1 ref={titleRef} className="font-display font-bold text-5xl md:text-7xl mb-6 text-gradient-fire">
                            GSAP Animations
                        </h1>
                        <p ref={fadeInRef} className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Experience premium interactions powered by GreenSock Animation Platform
                        </p>
                    </div>
                </section>

                {/* Animation Demos */}
                <section className="py-16">
                    <div className="container mx-auto px-4">
                        {/* Slide Animations */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Slide Animations</h2>
                            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                                <div ref={slideLeftRef} className="card-glow p-8 rounded-xl">
                                    <Zap className="w-12 h-12 text-primary mb-4" />
                                    <h3 className="font-display font-bold text-xl mb-2">Slide In Left</h3>
                                    <p className="text-muted-foreground">
                                        Smooth entrance from the left side with fade effect
                                    </p>
                                </div>
                                <div ref={slideRightRef} className="card-glow p-8 rounded-xl">
                                    <Sparkles className="w-12 h-12 text-accent mb-4" />
                                    <h3 className="font-display font-bold text-xl mb-2">Slide In Right</h3>
                                    <p className="text-muted-foreground">
                                        Smooth entrance from the right side with fade effect
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Scale Animation */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Scale Animation</h2>
                            <div className="flex justify-center">
                                <div ref={scaleInRef} className="card-glow p-12 rounded-xl max-w-md text-center">
                                    <Flame className="w-16 h-16 text-primary mx-auto mb-4" />
                                    <h3 className="font-display font-bold text-2xl mb-2">Scale In</h3>
                                    <p className="text-muted-foreground">
                                        Bouncy scale effect with elastic easing
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Stagger Animation */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Stagger Animation</h2>
                            <div ref={staggerRef} className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                                    <div key={i} className="bg-card border border-border rounded-xl p-6 text-center">
                                        <Star className="w-8 h-8 text-accent mx-auto mb-2" />
                                        <p className="font-bold">Item {i}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Scroll Reveal */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Scroll Reveal</h2>
                            <div ref={scrollRevealRef} className="card-glow p-12 rounded-xl max-w-2xl mx-auto text-center">
                                <h3 className="font-display font-bold text-2xl mb-4">Scroll Down to See This</h3>
                                <p className="text-muted-foreground">
                                    This section animates when it enters the viewport
                                </p>
                            </div>
                        </div>

                        {/* Hover Effects */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Hover Effects</h2>
                            <div className="flex justify-center gap-8">
                                <div ref={hoverScaleRef} className="card-glow p-8 rounded-xl cursor-pointer">
                                    <h3 className="font-display font-bold text-xl mb-2">Hover Scale</h3>
                                    <p className="text-muted-foreground text-sm">Hover over me!</p>
                                </div>
                            </div>
                        </div>

                        {/* Magnetic Button */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Magnetic Effect</h2>
                            <div className="flex justify-center">
                                <div ref={magneticRef}>
                                    <Button className="btn-fire text-primary-foreground px-12 py-8 text-xl font-bold">
                                        Magnetic Button
                                    </Button>
                                </div>
                            </div>
                            <p className="text-center text-muted-foreground mt-4">
                                Move your mouse over the button to see the magnetic effect
                            </p>
                        </div>

                        {/* Counter Animation */}
                        <div className="mb-20">
                            <h2 className="font-display font-bold text-3xl mb-8 text-center">Counter Animation</h2>
                            <div className="text-center">
                                <div className="inline-block card-glow p-12 rounded-xl">
                                    <p className="text-muted-foreground mb-2">Orders Completed</p>
                                    <p className="font-display font-bold text-6xl text-accent">
                                        <span ref={counterRef}>0</span>+
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="bg-card border border-border rounded-xl p-8 max-w-3xl mx-auto">
                            <h2 className="font-display font-bold text-2xl mb-4 text-center">
                                11 Animation Types Implemented
                            </h2>
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Fade In</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Stagger Fade In</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Slide In Left/Right</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Scale In</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Scroll Reveal</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Hover Scale</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Magnetic Effect</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Parallax</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Text Reveal</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-primary rounded-full" />
                                    <span>Count Up</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
};

export default AnimationShowcase;
