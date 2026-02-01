
import { useState, useEffect, useRef } from 'react';
import { Bell, Check, Trash2, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// --- Sound Utility ---
const playNotificationSound = () => {
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5
        oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1); // Drop to A4

        gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.5);
    } catch (e) {
        console.error("Audio play failed", e);
    }
};

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    time: Date;
    read: boolean;
    type: 'order' | 'system' | 'alert';
}

export const AdminNotifications = () => {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [open, setOpen] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Initial Permission Request
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Supabase Realtime Listener
    useEffect(() => {
        const channel = supabase
            .channel('admin-notifications')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'orders' },
                (payload) => {
                    const newOrder = payload.new as any;
                    const notif: NotificationItem = {
                        id: crypto.randomUUID(),
                        title: 'New Order Received!',
                        message: `Order #${newOrder.id.slice(0, 8)} - ${newOrder.customer_name || 'Guest'}`,
                        time: new Date(),
                        read: false,
                        type: 'order'
                    };

                    addNotification(notif);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const addNotification = (notif: NotificationItem) => {
        setNotifications(prev => [notif, ...prev]);

        // 1. Play Sound
        playNotificationSound();

        // 2. System Notification (background support)
        if (Notification.permission === 'granted') {
            try {
                // Check if Service Worker is ready for "native-like" notification
                if (navigator.serviceWorker && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.ready.then(registration => {
                        registration.showNotification(notif.title, {
                            body: notif.message,
                            icon: '/pwa-icon.png',
                            vibrate: [200, 100, 200],
                            tag: 'new-order',
                            renotify: true
                        } as any);
                    });
                } else {
                    // Fallback to standard Notification API
                    const n = new Notification(notif.title, {
                        body: notif.message,
                        icon: '/pwa-icon.png',
                        silent: false,
                    });
                }
            } catch (e) {
                console.error("Notification Error", e);
            }
        }

        // 3. Toast
        toast.success(notif.title, { description: notif.message });
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        "relative p-2 md:p-3 rounded-2xl transition-all border border-[#2a2a2a] group active:scale-95 outline-none",
                        open ? "bg-[#1f1f1f] border-white/20" : "hover:bg-[#1f1f1f]"
                    )}
                >
                    <Bell className={cn(
                        "w-4 h-4 md:w-5 md:h-5 transition-colors",
                        open ? "text-white" : "text-gray-500 group-hover:text-white"
                    )} />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-[#ff4444] rounded-full border-2 border-[#0a0a0a] animate-pulse" />
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[380px] p-0 bg-[#181515] border-[#2a2a2a] shadow-2xl rounded-2xl overflow-hidden mt-2">
                {/* Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#1f1f1f]/50">
                    <div>
                        <h4 className="font-black text-white uppercase italic tracking-tighter">Notifications</h4>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                            {unreadCount} Unread Alerts
                        </p>
                    </div>
                    {notifications.length > 0 && (
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={markAllRead}
                                className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                                title="Mark all read"
                            >
                                <Check className="w-4 h-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={clearAll}
                                className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-500/10"
                                title="Clear all"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* List */}
                <ScrollArea className="h-[400px]">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 gap-3">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                                <Bell className="w-6 h-6 opacity-50" />
                            </div>
                            <p className="text-xs font-bold uppercase tracking-widest">No New Alerts</p>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {notifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    className={cn(
                                        "p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-default relative group",
                                        !notif.read ? "bg-blue-500/5" : ""
                                    )}
                                >
                                    <div className="flex gap-3">
                                        <div className={cn(
                                            "w-2 h-2 rounded-full mt-1.5 shrink-0",
                                            !notif.read ? "bg-blue-500" : "bg-transparent"
                                        )} />
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-start justify-between">
                                                <p className={cn("text-sm font-bold text-gray-200", !notif.read && "text-white")}>
                                                    {notif.title}
                                                </p>
                                                <span className="text-[10px] text-gray-500 font-mono">
                                                    {notif.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-400 leading-relaxed">
                                                {notif.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>

                {/* Permission Prompter (if likely blocked or unset) */}
                {Notification.permission === 'default' && (
                    <div className="p-3 bg-blue-500/10 border-t border-blue-500/20">
                        <Button
                            onClick={() => Notification.requestPermission()}
                            variant="ghost"
                            className="w-full text-blue-400 text-xs font-bold hover:text-blue-300 hover:bg-blue-500/20 h-8"
                        >
                            Enable Desktop Notifications
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
};
