import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import {
    Store, Volume2, Bell, Shield, Smartphone, QrCode, Power,
    CloudLightning, Zap, Timer, Speaker, CreditCard, Layers,
    MapPin, Phone, Flame, ShieldCheck
} from "lucide-react";
import DataSecuritySection from "@/components/admin/DataSecuritySection";
import { requestNotificationPermission } from "@/lib/pwa";

interface TitanSettings {
    store_name: string;
    upi_id: string;
    phone: string;
    address: string;
    is_store_online: boolean;
    current_load_mode: 'normal' | 'busy' | 'limited';
    notifications_enabled: boolean;
    sound_enabled: boolean;
    voice_volume: number;
    prep_time_constant: number;
    smart_batching: boolean;
    load_shedding_active: boolean;
    load_limit: number;
    order_sequence_seed: number;
    loyalty_enabled: boolean;
    announce_order_number: boolean;
    announce_items: boolean;
    announce_notes: boolean;
}

const AdminSettings = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<TitanSettings>({
        store_name: "TITANZ FRIED CHICKEN",
        upi_id: "",
        phone: "",
        address: "Main Road, Gurgaon",
        is_store_online: true,
        current_load_mode: 'normal',
        notifications_enabled: true,
        sound_enabled: true,
        voice_volume: 80,
        prep_time_constant: 6,
        smart_batching: true,
        load_shedding_active: false,
        load_limit: 15,
        order_sequence_seed: 500,
        loyalty_enabled: true,
        announce_order_number: true,
        announce_items: true,
        announce_notes: false
    });

    const handleTestVoice = () => {
        if (!('speechSynthesis' in window)) {
            toast.error("Speech Synthesis not supported in this browser");
            return;
        }
        const utterance = new SpeechSynthesisUtterance("Test announcement. Ready for orders.");
        utterance.volume = settings.voice_volume / 100;
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
        toast.success("Playing Voice Test...");
    };

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // 1. Fetch Cloud Settings
                const { data: storeData } = await supabase
                    .from('store_settings')
                    .select('*')
                    .single();

                // 2. Fetch Local Device Prefs
                const localPrefs = JSON.parse(localStorage.getItem("titan_advanced_prefs") || "{}");

                setSettings(prev => ({
                    ...prev,
                    ...(storeData || {}),
                    ...localPrefs
                }));

            } catch (error) {
                console.error("Error loading settings:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            // 1. Save Critical Business Data to Cloud
            const { error } = await supabase
                .from('store_settings')
                .update({
                    store_name: settings.store_name,
                    upi_id: settings.upi_id,
                    is_store_online: settings.is_store_online,
                    current_load_mode: settings.load_shedding_active ? 'limited' : 'normal'
                })
                .eq('id', 1);

            if (error) throw error;

            // 2. Save Advanced & Local Prefs
            localStorage.setItem("titan_advanced_prefs", JSON.stringify({
                notifications_enabled: settings.notifications_enabled,
                sound_enabled: settings.sound_enabled,
                voice_volume: settings.voice_volume,
                prep_time_constant: settings.prep_time_constant,
                smart_batching: settings.smart_batching,
                load_shedding_active: settings.load_shedding_active,
                load_limit: settings.load_limit,
                order_sequence_seed: settings.order_sequence_seed,
                loyalty_enabled: settings.loyalty_enabled,
                address: settings.address,
                phone: settings.phone,
                announce_order_number: settings.announce_order_number,
                announce_items: settings.announce_items,
                announce_notes: settings.announce_notes
            }));

            toast.success("System Configuration Updated", {
                description: "All engines and cloud protocols synced."
            });
        } catch (error) {
            toast.error("Save Failed", { description: error instanceof Error ? error.message : 'Unknown error occurred' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return null;

    return (
        <AdminLayout title="System Configuration">
            <div className="w-full max-w-5xl mx-auto space-y-6 pb-40 px-4 md:px-0">

                {/* --- 1. Header & Live Status --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
                    <div>
                        <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                            <Shield className="w-6 h-6 text-[#ff4444]" />
                            System Architecture
                        </h2>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1 ml-9 md:ml-0">
                            Titanz OS • v2.4.0 (Stabilized)
                        </p>
                    </div>
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="w-full md:w-auto h-12 px-6 rounded-xl bg-[#ff4444] hover:bg-[#ff3333] text-white font-black italic uppercase tracking-widest shadow-lg shadow-red-900/20"
                    >
                        {saving ? "Syncing..." : "Save Changes"}
                    </Button>
                </div>

                {/* --- 2. Data Security (Imported Component) --- */}
                <DataSecuritySection />

                {/* --- 3. Cooking Intelligence --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center border border-orange-500/20">
                            <CloudLightning className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Cooking Intelligence</h3>
                            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Decision Engine Tuning</p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div className="flex justify-between">
                                <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Base Prep Constant (Minutes)</Label>
                                <span className="text-white font-bold text-xs">{settings.prep_time_constant}m</span>
                            </div>
                            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                                <Timer className="w-5 h-5 text-gray-500" />
                                <Slider
                                    value={[settings.prep_time_constant]}
                                    onValueChange={([v]) => setSettings({ ...settings, prep_time_constant: v })}
                                    max={30}
                                    step={1}
                                    className="flex-1"
                                />
                            </div>
                        </div>

                        <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h4 className="text-white font-bold italic mb-1 flex items-center gap-2">
                                        Smart Batching Logic <Zap className="w-3 h-3 text-yellow-500" fill="currentColor" />
                                    </h4>
                                    <p className="text-[10px] text-gray-400 leading-relaxed max-w-[200px]">
                                        Automatically groups similar items (e.g., 3 separate Wings orders) into a single fryer batch to optimize throughput.
                                    </p>
                                </div>
                                <Switch
                                    checked={settings.smart_batching}
                                    onCheckedChange={(c) => setSettings({ ...settings, smart_batching: c })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- 4. Active Load Shedding --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                        <Shield className="w-32 h-32 text-red-500" />
                    </div>

                    <div className="flex items-center gap-4 mb-8 relative z-10">
                        <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center border border-red-500/20">
                            <Power className="w-5 h-5 text-[#ff4444]" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Active Load Shedding</h3>
                            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Automatic Traffic Control</p>
                        </div>
                        <div className="ml-auto">
                            <Switch
                                checked={settings.load_shedding_active}
                                onCheckedChange={(c) => setSettings({ ...settings, load_shedding_active: c })}
                            />
                        </div>
                    </div>

                    <div className="bg-[#0a0a0a] rounded-2xl p-6 border border-white/5 relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Max Active Orders</Label>
                            <span className="text-[#ff4444] font-black text-sm">{settings.load_limit} Orders</span>
                        </div>
                        <Slider
                            value={[settings.load_limit]}
                            onValueChange={([v]) => setSettings({ ...settings, load_limit: v })}
                            max={50}
                            step={5}
                            className="py-4"
                        />
                        <div className="mt-4 flex items-center gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                            <Shield className="w-4 h-4 text-[#ff4444]" />
                            <p className="text-[10px] text-red-200 leading-tight">
                                <strong>Mass Protocol:</strong> When active orders exceed {settings.load_limit}, the system will automatically hide complex menu items and switch to "Simplified Menu" mode for new customers.
                            </p>
                        </div>
                    </div>
                </div>


                {/* --- 5. Voice & Audio --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] overflow-hidden">
                    {/* Header */}
                    <div className="p-8 pb-6 border-b border-white/5 bg-gradient-to-r from-green-900/10 to-transparent relative">
                        <div className="absolute right-0 top-0 p-6 opacity-5 pointer-events-none">
                            <Volume2 className="w-32 h-32 text-green-500" />
                        </div>
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
                                <Volume2 className="w-6 h-6 text-green-500" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Voice & Audio</h3>
                                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Announcement Configuration</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 space-y-8">

                        {/* GENERAL SETTINGS */}
                        <div>
                            <h4 className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-4">General Settings</h4>
                            <div className="p-6 bg-[#0a0a0a] rounded-2xl border border-white/5 space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-white font-bold text-sm">Order Announcements</p>
                                        <p className="text-[11px] text-gray-500">Read incoming orders aloud</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications_enabled}
                                        onCheckedChange={async (c) => {
                                            if (c) {
                                                const granted = await requestNotificationPermission();
                                                if (granted) {
                                                    setSettings({ ...settings, notifications_enabled: true });
                                                    toast.success("Notifications Active", { description: "You will receive alerts for new orders." });
                                                } else {
                                                    setSettings({ ...settings, notifications_enabled: false });
                                                    toast.error("Permission Denied", { description: "Please enable notifications in your browser settings." });
                                                }
                                            } else {
                                                setSettings({ ...settings, notifications_enabled: false });
                                            }
                                        }}
                                        className="data-[state=checked]:bg-[#ff4444]"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold text-gray-400">Volume</span>
                                        <span className="text-white font-black text-xs">{settings.voice_volume}%</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Volume2 className="w-4 h-4 text-gray-600" />
                                        <Slider
                                            value={[settings.voice_volume]}
                                            onValueChange={([v]) => setSettings({ ...settings, voice_volume: v })}
                                            max={100}
                                            step={1}
                                            className="flex-1"
                                        />
                                        <Volume2 className="w-4 h-4 text-gray-400" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ANNOUNCEMENT CONTENT */}
                        <div>
                            <h4 className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-4">Announcement Content</h4>
                            <div className="bg-[#0a0a0a] rounded-2xl border border-white/5 divide-y divide-white/5">

                                {/* Item Summary */}
                                <div className="p-5 flex items-center justify-between">
                                    <span className="text-sm font-bold text-white">Include Order Number</span>
                                    <Switch
                                        checked={settings.announce_order_number}
                                        onCheckedChange={(c) => setSettings({ ...settings, announce_order_number: c })}
                                        className="data-[state=checked]:bg-[#ff4444]"
                                    />
                                </div>

                                <div className="p-5 flex items-center justify-between">
                                    <span className="text-sm font-bold text-white">Include Item Summary</span>
                                    <Switch
                                        checked={settings.announce_items}
                                        onCheckedChange={(c) => setSettings({ ...settings, announce_items: c })}
                                        className="data-[state=checked]:bg-[#ff4444]"
                                    />
                                </div>

                                <div className="p-5 flex items-center justify-between">
                                    <span className="text-sm font-bold text-white">Read Special Notes (Short)</span>
                                    <Switch
                                        checked={settings.announce_notes}
                                        onCheckedChange={(c) => setSettings({ ...settings, announce_notes: c })}
                                        className="data-[state=checked]:bg-[#ff4444]"
                                    />
                                </div>

                                <div className="p-4 bg-white/[0.02]">
                                    <p className="text-[10px] text-gray-600 italic">Keep announcements concise during busy periods.</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center -mb-2">
                            <Button
                                onClick={handleTestVoice}
                                variant="outline"
                                className="h-10 px-6 rounded-full border-green-500/20 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white font-black text-xs uppercase tracking-widest transition-all"
                            >
                                <Volume2 className="w-3 h-3 mr-2" />
                                Test Voice
                            </Button>
                        </div>

                    </div>
                </div>

                {/* --- 6. Shop Profile --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                            <Store className="w-5 h-5 text-[#ff4444]" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Shop Profile</h3>
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                            <Label className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Visible</Label>
                            <Switch
                                checked={settings.is_store_online}
                                onCheckedChange={(c) => setSettings({ ...settings, is_store_online: c })}
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase">Store Name</Label>
                            <Input
                                value={settings.store_name}
                                onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                                className="bg-white/5 border-white/10 text-white font-bold h-12 rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase">Owner's Phone</Label>
                            <Input
                                value={settings.phone || ''}
                                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                                className="bg-white/5 border-white/10 text-white h-12 rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase">Store Address</Label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-4 w-4 h-4 text-gray-500" />
                                <Input
                                    value={settings.address}
                                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                                    className="bg-white/5 border-white/10 text-white pl-10 h-12 rounded-xl"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- 7. Payment Settings --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-[#ff4444]" />
                        </div>
                        <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Payment Settings</h3>
                    </div>

                    <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-4 mb-4">
                            <Smartphone className="w-8 h-8 text-orange-500" />
                            <div>
                                <h4 className="text-white font-bold">UPI Configuration</h4>
                                <p className="text-[10px] text-gray-400">Direct-to-bank instant settlements</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[#ff4444] text-[10px] font-bold uppercase tracking-widest">Your UPI ID (VPA)</Label>
                            <div className="relative">
                                <QrCode className="absolute left-4 top-3.5 w-5 h-5 text-white/50" />
                                <Input
                                    value={settings.upi_id || ''}
                                    onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                                    className="bg-black/40 border-orange-500/30 text-white pl-12 h-12 rounded-xl font-mono text-sm"
                                    placeholder="your-shop@upi"
                                />
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                                <Zap className="w-3 h-3 text-yellow-500" fill="currentColor" />
                                <p className="text-[10px] text-gray-500">
                                    Funds are transferred directly by Google Pay / PhonePe apps to this ID. Titanz takes 0% commission.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- 8. Order Sequence --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] overflow-hidden">
                    <div className="p-8 pb-6 border-b border-white/5 bg-gradient-to-r from-blue-900/10 to-transparent">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                                <Layers className="w-5 h-5 text-blue-500" />
                            </div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Order Sequence Protocol</h3>
                        </div>
                    </div>

                    <div className="p-8 grid md:grid-cols-2 gap-8 items-end">
                        {/* Prefix Section */}
                        <div className="space-y-2">
                            <Label className="text-[#3b82f6] text-[10px] font-bold uppercase tracking-widest">Transaction Prefix</Label>
                            <div className="flex gap-4">
                                <div className="flex-1 bg-[#0a0a0a] border border-white/5 rounded-2xl h-14 flex items-center px-4">
                                    <span className="text-white font-bold tracking-widest">TNZ</span>
                                </div>
                                <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl h-14 px-6 flex items-center justify-center">
                                    <span className="text-blue-400 font-black italic">TNZ-{String(settings.order_sequence_seed).padStart(3, '0')}</span>
                                </div>
                            </div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase italic mt-2">Example Generated ID Shown Above</p>
                        </div>

                        {/* Reset Section */}
                        <div className="bg-[#0a0a0a] border border-blue-500/10 rounded-2xl p-6">
                            <div className="mb-4">
                                <h4 className="text-white font-bold text-sm">Sequence Reset</h4>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Restart the counter for a new business day.</p>
                            </div>
                            <Button
                                onClick={async () => {
                                    try {
                                        // Update the server-side seed directly
                                        const { error } = await supabase.from('store_settings')
                                            .update({ order_sequence_seed: 0 })
                                            .eq('id', 1);

                                        if (error) throw error;

                                        setSettings({ ...settings, order_sequence_seed: 0 });
                                        toast.success("Sequence Reset", { description: "Next order will start from TNZ-001" });
                                    } catch (err) {
                                        console.error(err);
                                        toast.error("Reset Failed");
                                    }
                                }}
                                className="w-full h-12 bg-black border border-white/10 hover:border-blue-500 text-blue-500 hover:text-white hover:bg-blue-600 font-black uppercase tracking-widest rounded-xl transition-all"
                            >
                                Reset to 001
                            </Button>
                        </div>
                    </div>
                </div>

                {/* --- 9. Loyalty System --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] overflow-hidden">
                    {/* Header */}
                    <div className="p-8 pb-6 border-b border-white/5 bg-gradient-to-r from-orange-900/10 to-transparent flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center border border-orange-500/20">
                                <Flame className="w-5 h-5 text-orange-500" />
                            </div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Loyalty System</h3>
                        </div>
                        <div className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-full border border-white/10">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enable Frictionless Rewards</span>
                            <Switch
                                checked={settings.loyalty_enabled}
                                onCheckedChange={(c) => setSettings({ ...settings, loyalty_enabled: c })}
                                className="data-[state=checked]:bg-[#ff4444]"
                            />
                        </div>
                    </div>

                    <div className="p-8 grid md:grid-cols-2 gap-6">
                        {/* Identity-Light Model Card */}
                        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                                <ShieldCheck className="w-24 h-24 text-orange-500" />
                            </div>
                            <div className="flex items-start gap-4 relative z-10">
                                <ShieldCheck className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-white font-bold text-sm mb-2">Identity-Light Model</h4>
                                    <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
                                        Customers are identified by their phone number. No login or password required. A masked <span className="text-orange-500 font-bold">Titanz ID</span> is shown to the user for trust and tracking.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* WhatsApp Marketing Card */}
                        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                                <Smartphone className="w-24 h-24 text-green-500" />
                            </div>
                            <div className="flex items-start gap-4 relative z-10">
                                <Smartphone className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-white font-bold text-sm mb-2">WhatsApp Marketing</h4>
                                    <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
                                        Integrated opt-in for "Secret Menu Drops". Consent is recorded during order completion. Data remains safe even if loyalty is disabled.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- 10. Growth Tools --- */}
                <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8 mt-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                            <QrCode className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Growth Tools</h3>
                            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Marketing & Expansion</p>
                        </div>
                    </div>

                    <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[#ff4444]/50 transition-colors group cursor-pointer" onClick={() => navigate('/admin/qr')}>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-[#ff4444]/20 transition-colors">
                                <QrCode className="w-6 h-6 text-gray-400 group-hover:text-[#ff4444] transition-colors" />
                            </div>
                            <div>
                                <h4 className="text-white font-bold text-sm group-hover:text-[#ff4444] transition-colors">QR Code Generator</h4>
                                <p className="text-[11px] text-gray-500 leading-relaxed font-medium mt-1">
                                    Create custom branded QR codes for menus, ordering, or external links like Maps/IG.
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            className="bg-white/5 hover:bg-[#ff4444] hover:text-white text-gray-400 rounded-xl h-10 px-6 font-bold uppercase tracking-widest text-[10px]"
                        >
                            Open Generator
                        </Button>
                    </div>
                </div>

            </div>
        </AdminLayout>
    );
};

export default AdminSettings;
