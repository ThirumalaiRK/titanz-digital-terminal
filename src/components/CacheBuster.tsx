import { useEffect } from 'react';
import { toast } from 'sonner';
import { APP_VERSION } from '@/lib/version';

/**
 * CacheManager Utility
 * Automatically clears stale caches when a new version of the app is deployed.
 * Logic:
 * 1. Checks localStorage for 'app_version'.
 * 2. If it differs from APP_VERSION or doesn't exist:
 *    - Clears all localStorage (except specific preserved keys).
 *    - Clears Service Worker Caches.
 *    - Updates 'app_version' to current.
 *    - Reloads the page to ensure fresh assets are loaded.
 */
export const useCacheManager = () => {
    useEffect(() => {
        const checkVersionAndClearCache = async () => {
            const storedVersion = localStorage.getItem('app_version');

            // If version matches, do nothing
            if (storedVersion === APP_VERSION) return;

            console.warn(`[CacheManager] New version detected: ${APP_VERSION} (Old: ${storedVersion}). Purging cache...`);

            // 1. Clear critical localStorage data (Preserve auth/identity)
            // We preserve 'titanz_customer_phone' and 'titanz_customer_id' to keep users logged in.
            // These keys contain encrypted data from the secureStorage utility.
            const preserveKeys = [
                'titanz_customer_phone',
                'titanz_customer_id',
                'titanz_audio_enabled',
                'pwa_prompt_dismissed',
                'supabase.auth.token'
            ];
            const preservedData: Record<string, string | null> = {};

            preserveKeys.forEach(key => {
                preservedData[key] = localStorage.getItem(key);
            });

            // Clear everything
            localStorage.clear();

            // Restore preserved data
            Object.entries(preservedData).forEach(([key, value]) => {
                if (value) localStorage.setItem(key, value);
            });

            // 2. Clear Session Storage
            sessionStorage.clear();

            // 3. Clear Service Worker Caches (if any)
            if ('caches' in window) {
                try {
                    const keys = await caches.keys();
                    await Promise.all(keys.map(key => caches.delete(key)));
                    console.log('[CacheManager] Service Worker caches cleared.');
                } catch (err) {
                    console.error('[CacheManager] Error clearing SW caches:', err);
                }
            }

            // 4. Update Version
            localStorage.setItem('app_version', APP_VERSION);

            // 5. Notify & Reload (Only if it was an upgrade, not a fresh install)
            if (storedVersion) {
                toast.info("Update Complete", {
                    description: `Titanz App upgraded to ${APP_VERSION}. Reloading for best experience...`,
                    duration: 3000
                });

                // Short delay to let the toast show, then hard reload
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                // First install logic
                console.log(`[CacheManager] Fresh Install v${APP_VERSION}`);
            }
        };

        checkVersionAndClearCache();
    }, []);
};

// Component Wrapper for easier usage in App.tsx
export const CacheBuster = () => {
    useCacheManager();
    return null;
};
