
/**
 * Titanz CDN Resolver
 * This utility handles asset delivery and prefixing with an external CDN provider
 * if configured in environment variables.
 */

const CDN_URL = import.meta.env.VITE_CDN_BASE_URL || "";

/**
 * Resolves a local asset path to a CDN-prefixed URL if the CDN is active.
 * @param path The relative or absolute path to the asset
 */
export const getAssetUrl = (path: string): string => {
    if (!CDN_URL) return path;

    // If the path is already a full URL, return it
    if (path.startsWith('http') || path.startsWith('//')) return path;

    // Ensure we don't double slash
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    const cleanCdn = CDN_URL.endsWith('/') ? CDN_URL : `${CDN_URL}/`;

    return `${cleanCdn}${cleanPath}`;
};

/**
 * Helper for image optimization via CDN (if using ImageKit, Cloudinary, etc.)
 * @param path Base asset path
 * @param width desired width
 * @param quality desired quality
 */
export const getOptimizedImageUrl = (path: string, width?: number, quality?: number): string => {
    const url = getAssetUrl(path);

    // Example for ImageKit (one of the easiest to set up as a proxy)
    if (CDN_URL.includes('imagekit.io')) {
        const params = [];
        if (width) params.push(`w-${width}`);
        if (quality) params.push(`q-${quality}`);

        if (params.length === 0) return url;

        const queryChar = url.includes('?') ? '&' : '?';
        return `${url}${queryChar}tr=${params.join(',')}`;
    }

    return url;
};
