import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Smartphone, Monitor, Tablet, Wifi, WifiOff, RefreshCcw, AlertTriangle, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Mock Device Data
const initialDevices = [
    { id: '1', name: 'Kitchen Screen', type: 'screen', status: 'online', lastSynced: 'Just now' },
    { id: '2', name: 'Admin Tablet', type: 'tablet', status: 'syncing', lastSynced: 'Updating inventory...' },
    { id: '3', name: 'Backup Phone', type: 'mobile', status: 'offline', lastSynced: '2 hours ago' },
];

interface Device {
    id: string;
    name: string;
    type: string;
    status: string;
    lastSynced: string;
}

const AdminDevices = () => {
    const [devices, setDevices] = useState<Device[]>(initialDevices);

    // Simulate real-time sync
    useEffect(() => {
        const interval = setInterval(() => {
            setDevices(prev => prev.map(dev => {
                if (dev.status === 'syncing') {
                    // Randomly finish syncing
                    return Math.random() > 0.5 ? { ...dev, status: 'online', lastSynced: 'Just now' } : dev;
                }
                if (dev.status === 'online' && Math.random() > 0.8) {
                    // Randomly start syncing
                    return { ...dev, status: 'syncing', lastSynced: 'Syncing new orders...' };
                }
                return dev;
            }));
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleRetry = (id: string) => {
        toast.info("Attempting connection...");
        setDevices(prev => prev.map(d => d.id === id ? { ...d, status: 'syncing', lastSynced: 'Connecting...' } : d));
        setTimeout(() => {
            setDevices(prev => prev.map(d => d.id === id ? { ...d, status: 'online', lastSynced: 'Just now' } : d));
            toast.success("Device Reconnected");
        }, 2000);
    };

    return (
        <AdminLayout title="Connected Devices">
            <div className="max-w-4xl space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tight">Synced Devices</h1>
                        <p className="text-gray-500 text-sm">Manage your connected hardware</p>
                    </div>
                    <button className="bg-[#1f1b1b] hover:bg-[#2a2a2a] text-white p-2 rounded-full transition-colors">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                {/* Alert Banner if any device offline */}
                {devices.some(d => d.status === 'offline') && (
                    <div className="bg-orange-900/10 border border-orange-500/20 rounded-xl p-4 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                        <span className="text-orange-500 text-xs font-bold uppercase tracking-wide">1 Device Offline - Check Connectivity</span>
                    </div>
                )}

                {/* Device List */}
                <div className="space-y-4">
                    {devices.map(device => (
                        <DeviceCard key={device.id} device={device} onRetry={() => handleRetry(device.id)} />
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
};

const DeviceCard = ({ device, onRetry }: { device: Device, onRetry: () => void }) => {
    let StatusIcon = Wifi;
    let statusColor = 'text-green-500';
    let label = 'ONLINE';
    let borderColor = 'border-green-500/20';

    if (device.status === 'syncing') {
        StatusIcon = RefreshCcw;
        statusColor = 'text-blue-500';
        label = 'SYNCING...';
        borderColor = 'border-blue-500/20';
    } else if (device.status === 'offline') {
        StatusIcon = WifiOff;
        statusColor = 'text-orange-500';
        label = 'OFFLINE - WILL SYNC AUTO';
        borderColor = 'border-orange-500/20';
    }

    const DeviceIcon = {
        screen: Monitor,
        tablet: Tablet,
        mobile: Smartphone
    }[device.type as string] || Monitor;

    return (
        <div className={cn(
            "relative overflow-hidden bg-[#181515] rounded-3xl p-6 border transition-all",
            device.status === 'offline' ? "border-orange-500/30" : "border-[#2a2a2a]"
        )}>
            {device.status === 'offline' && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
            )}

            <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                    <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center border",
                        borderColor,
                        statusColor === 'text-green-500' ? "bg-green-500/10" :
                            statusColor === 'text-blue-500' ? "bg-blue-500/10" : "bg-orange-500/10"
                    )}>
                        <DeviceIcon className={cn("w-6 h-6", statusColor)} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={cn("w-1.5 h-1.5 rounded-full", statusColor.replace('text-', 'bg-'), device.status === 'syncing' && "animate-spin")} />
                            <span className={cn("text-[10px] font-black uppercase tracking-widest", statusColor)}>
                                {label}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-1">{device.name}</h3>
                        <p className="text-xs text-gray-500">{device.lastSynced}</p>
                    </div>
                </div>

                {/* Visual Mockup (Right Side) */}
                <div className="hidden md:block w-32 h-20 bg-[#1f1b1b] rounded-xl border border-[#2a2a2a] relative overflow-hidden">
                    {/* Just a visual representation */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
                    {device.type === 'screen' && (<div className="absolute inset-2 bg-[#2a2a2a] rounded shadow-inner flex items-center justify-center"><div className="w-3/4 h-2 bg-green-500/20 rounded-full" /></div>)}
                    {device.type === 'tablet' && (<div className="absolute inset-x-4 bottom-0 top-4 bg-[#2a2a2a] rounded-t-lg border-t border-l border-r border-[#333]" />)}
                </div>
            </div>

            {device.status === 'offline' && (
                <div className="mt-4 pt-4 border-t border-[#2a2a2a] flex justify-end">
                    <button onClick={onRetry} className="text-xs font-bold text-orange-500 hover:text-orange-400 flex items-center gap-2 transition-colors">
                        <RefreshCcw className="w-3 h-3" /> Retry Connection
                    </button>
                </div>
            )}

            {device.status === 'syncing' && (
                <div className="absolute bottom-0 left-0 h-0.5 bg-blue-500 animate-progress w-full" />
            )}
        </div>
    );
};

export default AdminDevices;
