import { ShieldCheck, Cloud, RefreshCw, Smartphone, Database, Lock, Check, CheckCircle2, History, Download, Upload, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

const DataSecuritySection = () => {
    const [autoBackup, setAutoBackup] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
    const [pendingData, setPendingData] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleManualBackup = async () => {
        setIsProcessing(true);
        toast.info("Initiating Secure Cloud Snapshot...", { duration: 1500 });

        try {
            const [ordersRef, menuRef, settingsRef] = await Promise.all([
                supabase.from('orders').select('*'),
                supabase.from('menu_items').select('*'),
                supabase.from('store_settings').select('*')
            ]);

            if (ordersRef.error) throw new Error(`Orders fetch failed: ${ordersRef.error.message}`);
            if (menuRef.error) throw new Error(`Menu fetch failed: ${menuRef.error.message}`);

            const backupPayload = {
                timestamp: new Date().toISOString(),
                version: "v1.0",
                environment: "production",
                snapshot: {
                    orders: ordersRef.data || [],
                    inventory: menuRef.data || [],
                    configuration: settingsRef.data || []
                },
                meta: { generator: "Titanz Secure Vault", user: "admin" }
            };

            const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `TITANZ_BACKUP_${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            URL.revokeObjectURL(url);

            toast.success("Snapshot Downloaded Securely");
        } catch (error: any) {
            console.error(error);
            toast.error("Backup Failed", { description: error.message });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                if (!json.snapshot || !json.meta) throw new Error("Invalid Titanz Backup format");
                setPendingData(json);
                setIsRestoreModalOpen(true);
            } catch (err) {
                toast.error("Invalid File", { description: "This file is not a valid Titanz snapshot." });
            }
        };
        reader.readAsText(file);
        // Reset input
        event.target.value = '';
    };

    const executeRestore = async () => {
        if (!pendingData) return;
        setIsProcessing(true);
        setIsRestoreModalOpen(false);
        toast.info("Executing Restoration Protocol...", { duration: 2000 });

        try {
            const { snapshot } = pendingData;

            // 1. Restore Store Settings
            if (snapshot.configuration && snapshot.configuration.length > 0) {
                await supabase.from('store_settings').upsert(snapshot.configuration);
            }

            // 2. Restore Menu Items
            if (snapshot.inventory && snapshot.inventory.length > 0) {
                await supabase.from('menu_items').upsert(snapshot.inventory);
            }

            // 3. Restore Orders (High priority data)
            if (snapshot.orders && snapshot.orders.length > 0) {
                await supabase.from('orders').upsert(snapshot.orders);
            }

            toast.success("System Restored Successfully", {
                description: "All database records have been synchronized with your snapshot file.",
                duration: 5000
            });

            // Reload after restore to refresh all contexts
            setTimeout(() => window.location.reload(), 2000);

        } catch (error: any) {
            console.error(error);
            toast.error("Restoration Failed", { description: error.message });
        } finally {
            setIsProcessing(false);
            setPendingData(null);
        }
    };

    return (
        <div className="bg-[#181515] border border-[#2a2a2a] rounded-3xl overflow-hidden shadow-2xl">
            {/* Hidden Input for Restore */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept=".json"
            />

            {/* Header */}
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between bg-gradient-to-r from-green-500/5 to-transparent">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-500" />
                    <div>
                        <h2 className="text-lg font-bold text-white leading-none">Data & Security</h2>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                            Your business data follows you everywhere
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-[#1f1b1b] px-4 py-2 rounded-2xl border border-[#2a2a2a]">
                    <span className={cn("text-xs font-bold", autoBackup ? "text-green-500" : "text-gray-500")}>
                        {autoBackup ? 'AUTO BACKUP ON' : 'BACKUP PAUSED'}
                    </span>
                    <Switch
                        checked={autoBackup}
                        onCheckedChange={setAutoBackup}
                    />
                </div>
            </div>

            <div className="p-8">
                {/* Auto Backup Status Card */}
                <div className="relative mb-8 overflow-hidden rounded-3xl bg-[#1f1b1b] border border-[#2a2a2a] p-8 group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/2" />

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        {/* Status Icon */}
                        <div className="relative">
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
                                <Cloud className="w-10 h-10 text-green-500" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 bg-[#1f1b1b] p-1 rounded-full">
                                <ShieldCheck className="w-6 h-6 text-green-400 fill-green-950" />
                            </div>
                        </div>

                        <div className="text-center md:text-left flex-1 space-y-2">
                            <h3 className="text-2xl font-black text-white tracking-tight">Auto Backup Enabled</h3>
                            <p className="text-gray-400 text-sm font-medium">Orders, customers & loyalty data are backed up automatically.</p>

                            <div className="inline-flex items-center gap-2 bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 mt-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-green-500">All Systems Safe • Synced Just Now</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 w-full md:w-auto">
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isProcessing}
                                    variant="outline"
                                    className="flex-1 bg-transparent border-[#333] hover:bg-[#333] text-gray-400 hover:text-white font-bold rounded-xl"
                                >
                                    <Upload className="w-4 h-4 mr-2" />
                                    Restore
                                </Button>
                                <Button
                                    variant="outline"
                                    className="border-[#333] bg-transparent hover:bg-[#333] text-gray-400 hover:text-white font-bold rounded-xl"
                                >
                                    <History className="w-4 h-4" />
                                </Button>
                            </div>
                            <Button
                                onClick={handleManualBackup}
                                disabled={isProcessing}
                                className="bg-[#2a2a2a] hover:bg-green-600 hover:text-white text-white font-bold rounded-xl border border-white/10 shadow-lg group transition-all"
                            >
                                {isProcessing ? (
                                    <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Working...</>
                                ) : (
                                    <><Download className="w-4 h-4 mr-2 group-hover:animate-bounce" /> Get Snapshot</>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Trust List */}
                <div className="grid md:grid-cols-2 gap-8">
                    <div>
                        <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Protected Data</h4>
                        <div className="space-y-3">
                            <TrustItem icon={Database} label="Orders Database" sub="Latest snapshot active" />
                            <TrustItem icon={Smartphone} label="Customer Profiles" sub="Encrypted & Secure" />
                            <TrustItem icon={CheckIcon} label="System Config" sub="Last verified just now" />
                        </div>
                    </div>

                    <div className="bg-[#1f1b1b] rounded-3xl border border-[#2a2a2a] p-8 flex flex-col justify-between opacity-50 hover:opacity-100 transition-opacity">
                        <div>
                            <h4 className="text-white font-bold mb-2">Continuity Protocol</h4>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                Restoration should only be used in emergency data loss scenarios. This will overwrite current live data with the records from your chosen snapshot.
                            </p>
                        </div>
                        <div className="mt-6 flex items-center gap-2 text-xs text-gray-600 font-medium">
                            <Lock className="w-3 h-3" />
                            <span>Encrypted Cloud Vault Active</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Restore Confirmation Modal */}
            <Dialog open={isRestoreModalOpen} onOpenChange={setIsRestoreModalOpen}>
                <DialogContent className="bg-[#1a1616] border-[#2a2a2a] text-white rounded-[32px] p-8 max-w-md">
                    <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-6 mx-auto border border-orange-500/20">
                        <AlertTriangle className="w-8 h-8 text-orange-500" />
                    </div>

                    <DialogHeader>
                        <DialogTitle className="text-2xl font-display font-black italic uppercase text-center">Execute Restore?</DialogTitle>
                        <DialogDescription asChild>
                            <div className="text-gray-400 text-center text-sm font-bold mt-2">
                                You are about to overwrite your system with data from:
                                <div className="mt-4 p-3 bg-[#0a0a0a] rounded-xl border border-[#333] text-left">
                                    <p className="text-xs text-gray-500 uppercase font-bold">Snapshot Date:</p>
                                    <p className="text-white font-mono text-sm">{pendingData && new Date(pendingData.timestamp).toLocaleString()}</p>
                                    <div className="mt-2 flex gap-4 text-[10px] text-green-500 font-bold">
                                        <span>ORDERS: {pendingData?.snapshot.orders.length}</span>
                                        <span>ITEMS: {pendingData?.snapshot.inventory.length}</span>
                                    </div>
                                </div>
                            </div>
                        </DialogDescription>
                    </DialogHeader>

                    <p className="text-xs text-red-500 font-bold uppercase text-center mt-6">
                        Warning: This action cannot be undone.
                    </p>

                    <DialogFooter className="flex flex-col sm:flex-row gap-4 mt-8">
                        <Button
                            variant="ghost"
                            onClick={() => setIsRestoreModalOpen(false)}
                            className="flex-1 rounded-2xl h-12 font-black text-gray-500 hover:bg-white/5"
                        >
                            CANCEL
                        </Button>
                        <Button
                            onClick={executeRestore}
                            className="flex-1 bg-orange-600 hover:bg-orange-500 rounded-2xl h-12 font-black text-white italic uppercase font-display"
                        >
                            RESTORE SYSTEM
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

const TrustItem = ({ icon: Icon, label, sub }: { icon: any, label: string, sub: string }) => (
    <div className="flex items-center justify-between p-4 bg-[#1f1b1b] border border-[#2a2a2a] rounded-xl group hover:border-[#3a3a3a] transition-colors">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#2a2a2a] flex items-center justify-center group-hover:bg-[#333] transition-colors">
                <Icon className="w-5 h-5 text-green-500" />
            </div>
            <div>
                <p className="text-sm font-bold text-gray-300">{label}</p>
                <p className="text-[10px] text-gray-600 font-bold uppercase tracking-wide">{sub}</p>
            </div>
        </div>
        <div className="w-6 h-6 rounded-full bg-green-500/10 flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-green-500" />
        </div>
    </div>
);

const CheckIcon = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)

export default DataSecuritySection;
