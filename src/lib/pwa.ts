export const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            console.log('SW registered:', registration);
            return registration;
        } catch (error) {
            // Check for SSL/Security Error common in Development
            if (error instanceof DOMException && error.name === 'SecurityError') {
                console.warn('SW Registration Warn: SSL certificate is untrusted (common in localhost). PWA features may be limited.');
            } else {
                console.error('SW registration failed:', error);
            }
        }
    }
};

export const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
        console.warn('Notifications not supported');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
};

export const showLocalNotification = async (title: string, body: string, url?: string) => {
    if (Notification.permission === 'granted') {
        // robust fallback: try SW first, else use standard API
        try {
            if ('serviceWorker' in navigator) {
                const registration = await navigator.serviceWorker.getRegistration();
                if (registration && registration.active) {
                    registration.showNotification(title, {
                        body,
                        icon: '/pwa-icon.png',
                        badge: '/pwa-icon.png',
                        vibrate: [200, 100, 200],
                        tag: 'order-status',
                        renotify: true,
                        data: {
                            url: url || window.location.href
                        }
                    } as any);
                    return;
                }
            }
        } catch (e) {
            console.warn("SW Notification failed, falling back to standard API", e);
        }

        // Fallback to standard Notification API
        new Notification(title, {
            body,
            icon: '/pwa-icon.png',
            tag: 'order-status',
            data: { url: url || window.location.href }
        });
    }
};
