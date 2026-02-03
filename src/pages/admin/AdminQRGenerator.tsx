import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    QrCode, Link as LinkIcon, Download, Printer,
    MapPin, MessageCircle, Instagram, Globe, CreditCard,
    CheckCircle2, AlertTriangle, ChevronLeft,
    Smartphone, History, Edit, Trash, ExternalLink, Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
    DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import {
    Table, TableBody, TableCell, TableHead,
    TableHeader, TableRow
} from "@/components/ui/table";

const AdminQRGenerator = () => {
    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const [selectedTab, setSelectedTab] = useState('order');
    const [tableNumber, setTableNumber] = useState('');
    const [baseUrl, setBaseUrl] = useState(window.location.origin);
    const [customUrl, setCustomUrl] = useState('');
    const [error, setError] = useState('');
    const [showPrintPreview, setShowPrintPreview] = useState(false);
    const [exportFormat, setExportFormat] = useState<'pdf' | 'png'>('pdf');

    // Smart QR State
    const [smartQRs, setSmartQRs] = useState<any[]>([]);
    const [isLoadingSmartQRs, setIsLoadingSmartQRs] = useState(false);
    const [isSmartQRModalOpen, setIsSmartQRModalOpen] = useState(false);
    const [editingQR, setEditingQR] = useState<any>(null);
    const [smartQRForm, setSmartQRForm] = useState({ label: '', target_url: '' });

    // Pre-defined Quick Chips
    const quickChips = [
        { icon: MapPin, label: 'Google Maps', prefix: 'https://maps.google.com/?q=' },
        { icon: MessageCircle, label: 'WhatsApp', prefix: 'https://wa.me/' },
        { icon: Instagram, label: 'Instagram', prefix: 'https://instagram.com/' },
        { icon: Globe, label: 'Website', prefix: 'https://' },
        { icon: CreditCard, label: 'Payment', prefix: 'https://pay.google.com/' },
    ];

    // Fetch Smart QRs
    const fetchSmartQRs = async () => {
        setIsLoadingSmartQRs(true);
        const { data, error } = await supabase
            .from('qr_codes')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching QRs:', error);
            toast.error("Failed to load Smart QRs");
        } else {
            setSmartQRs(data || []);
        }
        setIsLoadingSmartQRs(false);
    };

    useEffect(() => {
        if (selectedTab === 'smart') {
            fetchSmartQRs();
        }
    }, [selectedTab]);

    const handleSaveSmartQR = async () => {
        if (!smartQRForm.label || !smartQRForm.target_url) {
            toast.error("Label and Target URL are required");
            return;
        }

        const isEditing = !!editingQR;
        const payload = {
            label: smartQRForm.label,
            target_url: smartQRForm.target_url,
            // If editing, we simply keep the ID, else it's auto-generated
        };

        try {
            if (isEditing) {
                const { error } = await supabase
                    .from('qr_codes')
                    .update(payload)
                    .eq('id', editingQR.id);
                if (error) throw error;
                toast.success("Smart QR Updated Successfully");
            } else {
                const { error } = await supabase
                    .from('qr_codes')
                    .insert([payload]);
                if (error) throw error;
                toast.success("New Smart QR Created");
            }
            setIsSmartQRModalOpen(false);
            setSmartQRForm({ label: '', target_url: '' });
            setEditingQR(null);
            fetchSmartQRs();
        } catch (err) {
            console.error(err);
            toast.error("Operation failed");
        }
    };

    const handleDeleteSmartQR = async (id: string) => {
        if (!confirm("Are you sure? This will break any existing printed codes.")) return;

        const { error } = await supabase.from('qr_codes').delete().eq('id', id);
        if (error) {
            toast.error("Failed to delete");
        } else {
            toast.success("QR Code Deleted");
            fetchSmartQRs();
        }
    };

    // Derived QR Value
    const getQrValue = () => {
        if (selectedTab === 'custom') return (customUrl || baseUrl);
        if (editingQR) return `${window.location.origin}/q/${editingQR.id}`; // Preview for smart QR
        return `${baseUrl}/${selectedTab}${tableNumber ? `?table=${tableNumber}` : ''}`;
    };

    const qrValue = getQrValue();

    // Dynamic Footer Text based on Tab
    const footerText = {
        menu: "SCAN FOR MENU",
        order: "SCAN TO ORDER\nVIA WEBSITE/APP",
        rewards: "JOIN REWARDS",
        custom: "SCAN LINK",
        smart: editingQR ? editingQR.label.toUpperCase() : "MANAGED QR"
    }[selectedTab] || "SCAN TO ORDER";

    const handleDownload = async (format: 'png' | 'pdf', qrContent: string, footer: string) => {
        toast.info("Preparing download...");

        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // Same generation logic as before, refactored slightly for reusability if needed
            const width = 1200;
            const height = 1600;
            canvas.width = width;
            canvas.height = height;

            // 1. White Background
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);

            // 2. Red Crop Marks
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 8;
            const markLen = 40;
            const pad = 20;

            // Corners
            ctx.beginPath(); ctx.moveTo(pad + markLen, pad); ctx.lineTo(pad, pad); ctx.lineTo(pad, pad + markLen); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(width - pad - markLen, pad); ctx.lineTo(width - pad, pad); ctx.lineTo(width - pad, pad + markLen); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(pad + markLen, height - pad); ctx.lineTo(pad, height - pad); ctx.lineTo(pad, height - pad - markLen); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(width - pad - markLen, height - pad); ctx.lineTo(width - pad, height - pad); ctx.lineTo(width - pad, height - pad - markLen); ctx.stroke();

            // 3. Header Text
            ctx.fillStyle = '#000000';
            ctx.font = 'italic 900 100px "Inter", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('TITANZ', width / 2, 200);

            // 4. QR Code Box
            const qrBoxSize = 750;
            const qrY = 300;
            ctx.fillStyle = '#111111';
            ctx.fillRect((width - qrBoxSize) / 2, qrY, qrBoxSize, qrBoxSize);

            // 5. Load QR
            const qrImg = new Image();
            qrImg.crossOrigin = "Anonymous";
            qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${encodeURIComponent(qrContent)}&color=FFFFFF&bgcolor=111111&margin=20&ecc=H`;
            await new Promise((resolve) => { qrImg.onload = resolve; qrImg.onerror = resolve; });
            ctx.drawImage(qrImg, (width - qrBoxSize) / 2, qrY, qrBoxSize, qrBoxSize);

            // 6. Logo Overlay
            try {
                const logoImg = new Image();
                logoImg.src = "/pwa-icon.png";
                await new Promise((resolve, reject) => {
                    logoImg.onload = resolve;
                    logoImg.onerror = () => { console.warn("Logo load failed, skipping overlay"); resolve(null); };
                });

                const centerX = width / 2;
                const centerY = qrY + (qrBoxSize / 2);
                const logoSize = 180;

                ctx.beginPath();
                ctx.arc(centerX, centerY, (logoSize / 2) + 10, 0, 2 * Math.PI);
                ctx.fillStyle = '#111111';
                ctx.fill();
                ctx.stroke();

                ctx.save();
                ctx.beginPath();
                ctx.arc(centerX, centerY, logoSize / 2, 0, 2 * Math.PI);
                ctx.closePath();
                ctx.clip();
                ctx.drawImage(logoImg, centerX - logoSize / 2, centerY - logoSize / 2, logoSize, logoSize);
                ctx.restore();
            } catch (e) { console.warn(e); }

            // 7. Footer Text
            ctx.fillStyle = '#000000';
            ctx.font = '900 70px "Inter", sans-serif';
            const lines = footer.split('\n');
            if (lines.length > 1) {
                ctx.fillText(lines[0], width / 2, qrY + qrBoxSize + 110);
                ctx.fillText(lines[1], width / 2, qrY + qrBoxSize + 200);
            } else {
                ctx.fillText(lines[0], width / 2, qrY + qrBoxSize + 150);
            }

            const url = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = url;
            link.download = `titanz-qr-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success("Download Complete");

        } catch (e) {
            console.error(e);
            toast.error("Download Failed");
        }
    };

    return (
        <AdminLayout title="QR Generator">
            <div className="max-w-6xl mx-auto pb-40">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="ghost" className="rounded-full w-10 h-10 p-0 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10" onClick={() => window.history.back()}>
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">QR Generator</h1>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Create & Manage Entry Points</p>
                    </div>
                </div>

                <div className={cn("grid lg:grid-cols-3 gap-8", selectedTab === 'smart' ? "lg:grid-cols-1" : "")}>

                    {/* LEFT PANEL / MAIN CONTENT */}
                    <div className={cn("lg:col-span-2 space-y-8", selectedTab === 'smart' ? "lg:col-span-1" : "")}>

                        {/* Tabs */}
                        <div className="space-y-4">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">QR Type</Label>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                {[
                                    { id: 'menu', label: 'Menu', icon: QrCode },
                                    { id: 'order', label: 'Order', icon: Smartphone },
                                    { id: 'rewards', label: 'Rewards', icon: CheckCircle2 },
                                    { id: 'custom', label: 'Static', icon: LinkIcon },
                                    { id: 'smart', label: 'Smart QR', icon: History },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setSelectedTab(item.id)}
                                        className={cn(
                                            "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all h-28",
                                            selectedTab === item.id
                                                ? "bg-[#ff4444] border-[#ff4444] text-black shadow-lg shadow-red-900/20 scale-[1.02]"
                                                : "bg-[#181515] border-white/5 text-gray-400 hover:bg-white/5 hover:border-white/10"
                                        )}
                                    >
                                        <item.icon className={cn("w-5 h-5", selectedTab === item.id ? "text-black" : "text-gray-500")} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* SMART QRS INTERFACE */}
                        {selectedTab === 'smart' ? (
                            <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8 animate-in fade-in slide-in-from-bottom-4">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Managed Codes</h3>
                                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Dynamic QRs • Edit Targets Later</p>
                                    </div>
                                    <Button
                                        onClick={() => {
                                            setEditingQR(null);
                                            setSmartQRForm({ label: '', target_url: '' });
                                            setIsSmartQRModalOpen(true);
                                        }}
                                        className="bg-blue-600 hover:bg-blue-500 text-white"
                                    >
                                        <Plus className="w-4 h-4 mr-2" /> New Smart QR
                                    </Button>
                                </div>

                                <div className="border border-white/10 rounded-2xl overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-black/50">
                                            <TableRow className="border-white/10 hover:bg-transparent">
                                                <TableHead className="text-gray-400 font-bold uppercase tracking-wider text-xs">Label</TableHead>
                                                <TableHead className="text-gray-400 font-bold uppercase tracking-wider text-xs hidden md:table-cell">Target URL</TableHead>
                                                <TableHead className="text-gray-400 font-bold uppercase tracking-wider text-xs text-center">Scans</TableHead>
                                                <TableHead className="text-gray-400 font-bold uppercase tracking-wider text-xs text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {smartQRs.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="h-32 text-center text-gray-500">
                                                        No Smart QRs created yet. Make one to get started!
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                smartQRs.map((qr) => (
                                                    <TableRow key={qr.id} className="border-white/10 hover:bg-white/5 transition-colors">
                                                        <TableCell className="font-medium text-white">{qr.label}</TableCell>
                                                        <TableCell className="text-gray-400 text-xs max-w-[200px] truncate hidden md:table-cell">
                                                            {qr.target_url}
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20">
                                                                {qr.scan_count || 0}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    onClick={() => handleDownload('png', `${window.location.origin}/q/${qr.id}`, qr.label.toUpperCase())}
                                                                    className="h-8 w-8 hover:bg-blue-500/20 hover:text-blue-500"
                                                                >
                                                                    <Download className="w-4 h-4" />
                                                                </Button>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    onClick={() => {
                                                                        setEditingQR(qr);
                                                                        setSmartQRForm({ label: qr.label, target_url: qr.target_url });
                                                                        setIsSmartQRModalOpen(true);
                                                                    }}
                                                                    className="h-8 w-8 hover:bg-orange-500/20 hover:text-orange-500"
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                </Button>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    onClick={() => handleDeleteSmartQR(qr.id)}
                                                                    className="h-8 w-8 hover:bg-red-500/20 hover:text-red-500"
                                                                >
                                                                    <Trash className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        ) : (
                            // STANDARD CONFIGURATION (Menu, Order, Static)
                            <div className="space-y-6">
                                {/* Base Domain/Table Inputs */}
                                {selectedTab !== 'custom' && (
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="bg-[#181515] border border-white/10 rounded-2xl p-6">
                                            <Label className="text-white text-xs font-bold uppercase tracking-widest mb-2 block">Website URL</Label>
                                            <Input
                                                value={baseUrl}
                                                onChange={(e) => setBaseUrl(e.target.value)}
                                                className="bg-[#0a0a0a] border-white/10 text-white font-mono"
                                            />
                                        </div>
                                        {(selectedTab === 'order' || selectedTab === 'menu') && (
                                            <div className="bg-[#181515] border border-white/10 rounded-2xl p-6">
                                                <Label className="text-white text-xs font-bold uppercase tracking-widest mb-2 block">Table # (Optional)</Label>
                                                <Input
                                                    value={tableNumber}
                                                    onChange={(e) => setTableNumber(e.target.value)}
                                                    placeholder="e.g. 12"
                                                    className="bg-[#0a0a0a] border-white/10 text-white font-mono"
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Custom URL Input */}
                                {selectedTab === 'custom' && (
                                    <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8">
                                        <Label className="text-white text-sm font-bold mb-2 block">Destination URL</Label>
                                        <Input
                                            value={customUrl}
                                            onChange={(e) => setCustomUrl(e.target.value)}
                                            placeholder="https://example.com"
                                            className="h-14 bg-[#0a0a0a] border-white/10 text-white font-mono"
                                        />

                                        <div className="mt-6">
                                            <Label className="text-gray-500 text-[10px] font-bold uppercase tracking-widest block mb-2">Templates</Label>
                                            <div className="flex flex-wrap gap-2">
                                                {quickChips.map((chip, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() => setCustomUrl(chip.prefix)}
                                                        className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-all"
                                                    >
                                                        <chip.icon className="w-3 h-3 text-gray-400" />
                                                        <span className="text-[10px] font-bold text-gray-300 uppercase">{chip.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* RIGHT PANEL - PREVIEW (Hidden in Smart List mode unless creating/previewing logic added, but let's show it for static) */}
                    {selectedTab !== 'smart' && (
                        <div className="space-y-6">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block">Live Preview</Label>

                            <div className="bg-black border border-white/10 rounded-[32px] p-8 aspect-square flex flex-col items-center justify-center relative shadow-2xl group">
                                <div className="absolute top-6 left-0 right-0 text-center">
                                    <h3 className="text-white font-black italic uppercase tracking-tighter text-2xl">TITANZ</h3>
                                </div>

                                <div className="bg-white p-3 rounded-xl relative z-10 shadow-xl">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrValue)}&color=000000&bgcolor=FFFFFF&ecc=H`}
                                        alt="QR Preview"
                                        className="w-40 h-40 mix-blend-multiply opacity-90"
                                    />
                                </div>

                                <div className="absolute bottom-8 left-0 right-0 text-center space-y-1">
                                    <p className="text-white font-black uppercase tracking-widest text-sm whitespace-pre-line leading-tight">
                                        {footerText}
                                    </p>
                                    {tableNumber && (selectedTab === 'order' || selectedTab === 'menu') && (
                                        <p className="text-gray-500 font-bold text-[10px] uppercase tracking-widest mt-1">Table #{tableNumber}</p>
                                    )}
                                </div>
                            </div>

                            <Button
                                onClick={() => handleDownload('png', qrValue, footerText)}
                                className="w-full h-14 bg-[#ff4444] hover:bg-[#ff3333] text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-red-900/20"
                            >
                                <Download className="w-5 h-5 mr-2" /> Download PNG
                            </Button>
                        </div>
                    )}
                </div>

                {/* CREATE/EDIT SMART QR MODAL */}
                <Dialog open={isSmartQRModalOpen} onOpenChange={setIsSmartQRModalOpen}>
                    <DialogContent className="bg-[#181515] border-white/10 text-white sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-black italic uppercase tracking-tighter">
                                {editingQR ? 'Edit Smart QR' : 'Create Smart QR'}
                            </DialogTitle>
                            <DialogDescription className="text-gray-400">
                                This QR code will point to a dynamic link. You can change the "Target URL" at any time without re-printing the QR code.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Label (For your reference)</Label>
                                <Input
                                    placeholder="e.g. Table 5, Front Door Poster"
                                    value={smartQRForm.label}
                                    onChange={(e) => setSmartQRForm({ ...smartQRForm, label: e.target.value })}
                                    className="bg-[#0a0a0a] border-white/10"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Target URL (Where it scans to)</Label>
                                <Input
                                    placeholder="https://your-site.com/menu"
                                    value={smartQRForm.target_url}
                                    onChange={(e) => setSmartQRForm({ ...smartQRForm, target_url: e.target.value })}
                                    className="bg-[#0a0a0a] border-white/10 font-mono text-sm"
                                />
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <Badge
                                        variant="outline"
                                        className="cursor-pointer hover:bg-white/10 text-gray-500"
                                        onClick={() => setSmartQRForm({ ...smartQRForm, target_url: `${window.location.origin}/menu` })}
                                    >
                                        /menu
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="cursor-pointer hover:bg-white/10 text-gray-500"
                                        onClick={() => setSmartQRForm({ ...smartQRForm, target_url: `${window.location.origin}/order` })}
                                    >
                                        /order
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setIsSmartQRModalOpen(false)}>Cancel</Button>
                            <Button onClick={handleSaveSmartQR} className="bg-[#ff4444] text-white">
                                {editingQR ? 'Update Link' : 'Create & Generate'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

            </div>
        </AdminLayout>
    );
};

export default AdminQRGenerator;
