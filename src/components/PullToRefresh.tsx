import React, { useState, useEffect, useRef } from 'react';
import { Flame } from 'lucide-react';
import gsap from 'gsap';

interface PullToRefreshProps {
    onRefresh: () => Promise<void>;
    children: React.ReactNode;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({ onRefresh, children }) => {
    const [startY, setStartY] = useState(0);
    const [pullDistance, setPullDistance] = useState(0);
    const [refreshing, setRefreshing] = useState(false);
    const [canPull, setCanPull] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);
    const iconRef = useRef<SVGSVGElement>(null);

    const PULL_THRESHOLD = 80;
    const MAX_PULL = 120;

    useEffect(() => {
        const handleScroll = () => {
            setCanPull(window.scrollY === 0);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleTouchStart = (e: React.TouchEvent) => {
        if (canPull && !refreshing) {
            setStartY(e.touches[0].pageY);
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (canPull && !refreshing && startY > 0) {
            const currentY = e.touches[0].pageY;
            const distance = Math.max(0, currentY - startY);

            if (distance > 0) {
                // Logarithmic pull resistance
                const resistance = 0.5;
                const boundedDistance = Math.min(distance * resistance, MAX_PULL);
                setPullDistance(boundedDistance);

                // Rotate icon based on pull distance
                if (iconRef.current) {
                    gsap.set(iconRef.current, {
                        rotation: boundedDistance * 3,
                        scale: 0.5 + (boundedDistance / MAX_PULL) * 0.5,
                        opacity: Math.min(boundedDistance / PULL_THRESHOLD, 1)
                    });
                }
            }
        }
    };

    const handleTouchEnd = async () => {
        if (pullDistance >= PULL_THRESHOLD && !refreshing) {
            setRefreshing(true);

            // Animate to center refresh position
            gsap.to(iconRef.current, {
                y: 10,
                rotation: "+=360",
                repeat: -1,
                duration: 1,
                ease: "none"
            });

            await onRefresh();

            // Reset
            gsap.killTweensOf(iconRef.current);
            gsap.to(iconRef.current, {
                y: -50,
                opacity: 0,
                scale: 0.5,
                duration: 0.3,
                onComplete: () => {
                    setPullDistance(0);
                    setRefreshing(false);
                    setStartY(0);
                }
            });
        } else {
            gsap.to(iconRef.current, {
                y: -50,
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    setPullDistance(0);
                    setStartY(0);
                }
            });
        }
    };

    return (
        <div
            className="relative w-full overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Pull Indicator */}
            <div
                className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none z-[60]"
                style={{ transform: `translateY(${pullDistance - 50}px)` }}
            >
                <div className="bg-[#1a1a1a] border border-[#ff4444]/30 p-3 rounded-full shadow-2xl shadow-[#ff4444]/20 backdrop-blur-md">
                    <Flame
                        ref={iconRef}
                        className={`w-6 h-6 ${pullDistance >= PULL_THRESHOLD ? 'text-[#ff4444]' : 'text-gray-400 opacity-50'}`}
                        style={{ opacity: 0 }}
                    />
                </div>
            </div>

            {/* Content wrapper with negative margin pulling up as we pull down */}
            <div
                ref={containerRef}
                style={{
                    transform: pullDistance > 0 ? `translateY(${pullDistance * 0.5}px)` : 'none',
                    transition: refreshing ? 'transform 0.3s ease' : 'none'
                }}
            >
                {children}
            </div>
        </div>
    );
};

export default PullToRefresh;
