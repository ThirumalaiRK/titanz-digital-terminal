import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ImageOff, Loader2 } from "lucide-react";

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    className?: string;
    fallbackContent?: React.ReactNode;
}

export const OptimizedImage = ({
    src,
    alt,
    className,
    fallbackContent,
    ...props
}: OptimizedImageProps) => {
    const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
    const [currentSrc, setCurrentSrc] = useState<string>("");

    useEffect(() => {
        if (!src) {
            setStatus("error");
            return;
        }

        // Reset status when src changes
        setStatus("loading");

        // Create new image object to pre-load
        const img = new Image();
        img.src = src;

        img.onload = () => {
            setCurrentSrc(src);
            setStatus("loaded");
        };

        img.onerror = () => {
            setStatus("error");
        };

        return () => {
            img.onload = null;
            img.onerror = null;
        };
    }, [src]);

    return (
        <div className={cn("relative overflow-hidden bg-gray-900 w-full h-full", className)}>

            {/* 1. Loading Skeleton */}
            {status === "loading" && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800 animate-pulse z-10">
                    <Loader2 className="w-6 h-6 text-gray-600 animate-spin" />
                </div>
            )}

            {/* 2. Success Image (Fade In) */}
            {status === "loaded" && (
                <img
                    src={currentSrc}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                        "w-full h-full object-cover transition-opacity duration-500 will-change-opacity",
                        "opacity-0 animate-in fade-in fill-mode-forwards"
                    )}
                    {...props}
                />
            )}

            {/* 3. Error Fallback */}
            {status === "error" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-gray-500 p-4 text-center">
                    {fallbackContent ? fallbackContent : (
                        <>
                            <ImageOff className="w-8 h-8 opacity-50 mb-2" />
                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">No Image</span>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
