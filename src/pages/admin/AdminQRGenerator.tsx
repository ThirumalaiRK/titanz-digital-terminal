import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import {
    QrCode, Link as LinkIcon, Download, Printer,
    MapPin, MessageCircle, Instagram, Globe, CreditCard,
    CheckCircle2, AlertTriangle, ArrowRight, Smartphone,
    ChevronLeft, Copy, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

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

    // Pre-defined Quick Chips
    const quickChips = [
        { icon: MapPin, label: 'Google Maps', prefix: 'https://maps.google.com/?q=' },
        { icon: MessageCircle, label: 'WhatsApp', prefix: 'https://wa.me/' },
        { icon: Instagram, label: 'Instagram', prefix: 'https://instagram.com/' },
        { icon: Globe, label: 'Website', prefix: 'https://' },
        { icon: CreditCard, label: 'Payment', prefix: 'https://pay.google.com/' },
    ];

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.trim();
        setCustomUrl(val);

        if (val && !val.startsWith('https://')) {
            setError('URL must start with https://');
        } else {
            setError('');
        }
    };

    const handleChipClick = (prefix: string) => {
        setCustomUrl(prefix);
        setError('');
    };

    const handleDownload = (format: 'png' | 'pdf' | 'svg') => {
        if (!customUrl || error) {
            // For custom tab, validate URL. For others, it's auto-generated.
            if (selectedTab === 'custom') {
                toast.error("Invalid URL");
                return;
            }
        }
        toast.success(`Downloading QR Code as ${format.toUpperCase()}`);
        // In a real app, this would trigger a download of the generated image
    };

    const qrValue = selectedTab === 'custom' ? (customUrl || baseUrl) : `${baseUrl}/${selectedTab}${tableNumber ? `?table=${tableNumber}` : ''}`;

    // Dynamic Footer Text based on Tab
    const footerText = {
        menu: "SCAN FOR MENU",
        order: "SCAN TO ORDER\nVIA WEBSITE/APP",
        rewards: "JOIN REWARDS",
        custom: "SCAN LINK"
    }[selectedTab] || "SCAN TO ORDER";

    return (
        <AdminLayout title="QR Generator">
            <div className="max-w-5xl mx-auto pb-40">
                {/* Header with Back Navigation */}
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="ghost" className="rounded-full w-10 h-10 p-0 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10" onClick={() => window.history.back()}>
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter">QR Generator</h1>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Create Brand-Safe Entry Points</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* LEFT PANEL - CONFIGURATION */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* 1. Purpose Selection */}
                        <div className="space-y-4">
                            <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">QR Purpose</Label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { id: 'menu', label: 'Menu', icon: QrCode },
                                    { id: 'order', label: 'Order Now', icon: Smartphone },
                                    { id: 'rewards', label: 'Rewards', icon: CheckCircle2 },
                                    { id: 'custom', label: 'Custom URL', icon: LinkIcon },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setSelectedTab(item.id)}
                                        className={cn(
                                            "flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border transition-all h-32",
                                            selectedTab === item.id
                                                ? "bg-[#ff4444] border-[#ff4444] text-black shadow-[0_0_30px_rgba(255,68,68,0.2)] scale-[1.02]"
                                                : "bg-[#181515] border-white/5 text-gray-400 hover:bg-white/5 hover:border-white/10"
                                        )}
                                    >
                                        <item.icon className={cn("w-6 h-6", selectedTab === item.id ? "text-black" : "text-gray-500")} />
                                        <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 1.25 Base Domain Input (Visible for Non-Custom Tabs) */}
                        {selectedTab !== 'custom' && (
                            <div className="bg-[#181515] border border-white/10 rounded-2xl p-6 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <Label className="text-white text-xs font-bold uppercase tracking-widest mb-1.5 block">Your Website URL</Label>
                                    <Input
                                        value={baseUrl}
                                        onChange={(e) => setBaseUrl(e.target.value)}
                                        placeholder="https://your-restaurant.com"
                                        className="bg-[#0a0a0a] border-white/10 text-white font-mono"
                                    />
                                    <p className="text-[10px] text-gray-500 mt-2">The QR code will point to <span className="text-white font-mono">{baseUrl}/{selectedTab}</span></p>
                                </div>
                            </div>
                        )}

                        {/* 1.5 Table Number Input (Visible for Order/Menu) */}
                        {(selectedTab === 'order' || selectedTab === 'menu') && (
                            <div className="bg-[#181515] border border-white/10 rounded-2xl p-6 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
                                    <Label className="text-white font-black text-lg">#</Label>
                                </div>
                                <div className="flex-1">
                                    <Label className="text-white text-xs font-bold uppercase tracking-widest mb-1.5 block">Table Number (Optional)</Label>
                                    <Input
                                        value={tableNumber}
                                        onChange={(e) => setTableNumber(e.target.value)}
                                        placeholder="e.g. 12"
                                        className="bg-[#0a0a0a] border-white/10 text-white font-mono"
                                    />
                                </div>
                            </div>
                        )}

                        {/* 2. Main Config Area (Conditional) */}
                        <div className="bg-[#181515] border border-white/10 rounded-[32px] p-8 min-h-[400px]">
                            {selectedTab === 'custom' ? (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20">
                                            <LinkIcon className="w-6 h-6 text-blue-500" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Custom URL</h3>
                                            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Redirect to any external link</p>
                                        </div>
                                    </div>

                                    {/* Input Field */}
                                    <div className="space-y-4">
                                        <Label className="text-white text-sm font-bold">Destination URL</Label>
                                        <div className="relative">
                                            <Input
                                                value={customUrl}
                                                onChange={handleUrlChange}
                                                placeholder="https://example.com"
                                                className={cn(
                                                    "h-14 bg-[#0a0a0a] border-white/10 text-white pl-4 pr-12 rounded-xl font-mono text-sm transition-all focus:ring-0 focus:border-blue-500",
                                                    error ? "border-red-500 focus:border-red-500" : ""
                                                )}
                                            />
                                            {customUrl && !error && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500">
                                                    <CheckCircle2 className="w-5 h-5" />
                                                </div>
                                            )}
                                        </div>
                                        {error && (
                                            <div className="flex items-center gap-2 text-red-500 text-xs font-bold animate-pulse">
                                                <AlertTriangle className="w-3 h-3" />
                                                {error}
                                            </div>
                                        )}
                                    </div>

                                    {/* Smart Chips */}
                                    <div className="space-y-3">
                                        <Label className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Quick Templates</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {quickChips.map((chip, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleChipClick(chip.prefix)}
                                                    className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-all group"
                                                >
                                                    <chip.icon className="w-3 h-3 text-gray-400 group-hover:text-white" />
                                                    <span className="text-[10px] font-bold text-gray-300 group-hover:text-white uppercase tracking-wide">{chip.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Safety Note */}
                                    {/* Direct Link Note */}
                                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 flex gap-4">
                                        <div className="w-1 bg-blue-500 rounded-full" />
                                        <div>
                                            <h4 className="text-blue-400 font-bold text-xs uppercase mb-1">Direct Link Mode Active</h4>
                                            <p className="text-[10px] text-gray-400 leading-relaxed">
                                                The generated QR will point directly to your custom URL.
                                                <span className="text-white font-mono block mt-1">{customUrl || 'https://...'}</span>
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                                    <QrCode className="w-16 h-16 text-gray-700" />
                                    <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Select 'Custom URL' to Configure</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT PANEL - PREVIEW */}
                    <div className="space-y-6">
                        <Label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Live Preview</Label>

                        <div className="bg-black border border-white/10 rounded-[32px] p-12 aspect-square flex flex-col items-center justify-center shadow-2xl relative overflow-hidden group">
                            {/* Decorative corner accents if needed, or just cleaner black look */}
                            {/* Brand Header inside QR Card */}
                            <div className="absolute top-8 left-0 right-0 text-center">
                                <h3 className="text-white font-black italic uppercase tracking-tighter text-3xl">TITANZ</h3>
                            </div>

                            {/* QR Code */}
                            <div className="bg-white p-2 rounded-xl relative z-10">
                                {/* Using API for QR generation for reliability without extra deps */}
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrValue)}&color=000000&bgcolor=FFFFFF&ecc=H`}
                                    alt="QR Preview"
                                    className="w-48 h-48 mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-500"
                                />
                                {/* Logo Overlay Mockup */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-white">
                                        <img src="/pwa-icon.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
                                    </div>
                                </div>
                            </div>

                            <div className="absolute bottom-10 left-0 right-0 text-center space-y-1">
                                <p className="text-white font-black uppercase tracking-widest text-base whitespace-pre-line leading-tight">
                                    {footerText}
                                </p>
                                {tableNumber && (selectedTab === 'order' || selectedTab === 'menu') && (
                                    <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Table #{tableNumber}</p>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-4">
                            <Button
                                onClick={() => handleDownload('png')}
                                className="h-14 bg-[#ff4444] hover:bg-[#ff3333] text-white font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-red-900/20"
                            >
                                <Download className="w-5 h-5 mr-2" /> Download
                            </Button>
                            <Button
                                variant="outline"
                                className="h-14 bg-[#111] border-[#222] hover:bg-[#222] text-white font-bold text-xs md:text-sm uppercase tracking-wide rounded-2xl hover:text-white px-2 md:px-4"
                                onClick={() => setShowPrintPreview(true)}
                            >
                                <Printer className="w-4 h-4 md:w-5 md:h-5 mr-2 shrink-0" /> Print Preview
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Print Preview Modal - Mobile Optimized */}
                {showPrintPreview && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 md:p-4 animate-in fade-in duration-200">
                        <div className="bg-[#181515] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[24px] md:rounded-[32px] border border-white/10 p-5 md:p-8 relative shadow-2xl no-scrollbar">
                            {/* Close Button - High Visibility */}
                            <button
                                onClick={() => setShowPrintPreview(false)}
                                className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 md:w-10 md:h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all group z-50"
                            >
                                <X className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:scale-110 transition-transform" />
                            </button>

                            <div className="flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-12">
                                <div className="space-y-6 order-2 md:order-1">
                                    <div className="pr-8">
                                        <h2 className="text-xl md:text-2xl font-black text-white italic uppercase tracking-tighter leading-none">Export Preview</h2>
                                        <p className="text-gray-400 text-xs md:text-sm leading-relaxed mt-2">
                                            High-fidelity print export for table stickers, counter stands, or posters.
                                        </p>
                                    </div>

                                    <div className="space-y-4 pt-2">
                                        <Label className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Configuration</Label>
                                        <div className="grid grid-cols-2 gap-3 md:gap-4">
                                            <div
                                                onClick={() => setExportFormat('pdf')}
                                                className={cn(
                                                    "p-3 md:p-4 border rounded-xl flex items-center gap-3 cursor-pointer transition-colors",
                                                    exportFormat === 'pdf'
                                                        ? "bg-[#0a0a0a] border-blue-500/50"
                                                        : "bg-[#0a0a0a] border-white/5 hover:bg-white/5 opacity-50"
                                                )}
                                            >
                                                <div className={cn("w-3 h-3 md:w-4 md:h-4 rounded-full border-[3px] md:border-[4px] shrink-0", exportFormat === 'pdf' ? "border-blue-500" : "border-gray-600")} />
                                                <span className={cn("font-bold text-xs md:text-sm truncate", exportFormat === 'pdf' ? "text-white" : "text-gray-400")}>Vector PDF</span>
                                            </div>
                                            <div
                                                onClick={() => setExportFormat('png')}
                                                className={cn(
                                                    "p-3 md:p-4 border rounded-xl flex items-center gap-3 cursor-pointer transition-colors",
                                                    exportFormat === 'png'
                                                        ? "bg-[#0a0a0a] border-blue-500/50"
                                                        : "bg-[#0a0a0a] border-white/5 hover:bg-white/5 opacity-50"
                                                )}
                                            >
                                                <div className={cn("w-3 h-3 md:w-4 md:h-4 rounded-full border-[3px] md:border-[4px] shrink-0", exportFormat === 'png' ? "border-blue-500" : "border-gray-600")} />
                                                <span className={cn("font-bold text-xs md:text-sm truncate", exportFormat === 'png' ? "text-white" : "text-gray-400")}>High-Res PNG</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mt-6 md:mt-8">
                                        <Button
                                            onClick={async () => {
                                                if (exportFormat === 'pdf') {
                                                    toast.info("PDF Export coming soon. Downloading PNG instead.");
                                                }

                                                const createDownload = async () => {
                                                    try {
                                                        const canvas = document.createElement('canvas');
                                                        const ctx = canvas.getContext('2d');
                                                        if (!ctx) return;

                                                        // Ultra High Resolution for Print (300 DPI approx)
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

                                                        // Top Left
                                                        ctx.beginPath(); ctx.moveTo(pad + markLen, pad); ctx.lineTo(pad, pad); ctx.lineTo(pad, pad + markLen); ctx.stroke();
                                                        // Top Right
                                                        ctx.beginPath(); ctx.moveTo(width - pad - markLen, pad); ctx.lineTo(width - pad, pad); ctx.lineTo(width - pad, pad + markLen); ctx.stroke();
                                                        // Bottom Left
                                                        ctx.beginPath(); ctx.moveTo(pad + markLen, height - pad); ctx.lineTo(pad, height - pad); ctx.lineTo(pad, height - pad - markLen); ctx.stroke();
                                                        // Bottom Right
                                                        ctx.beginPath(); ctx.moveTo(width - pad - markLen, height - pad); ctx.lineTo(width - pad, height - pad); ctx.lineTo(width - pad, height - pad - markLen); ctx.stroke();

                                                        // 3. Header Text
                                                        ctx.fillStyle = '#000000';
                                                        ctx.font = 'italic 900 100px "Inter", sans-serif';
                                                        ctx.textAlign = 'center';
                                                        ctx.fillText('TITANZ', width / 2, 200);

                                                        // 4. QR Code Container (Black Box)
                                                        const qrBoxSize = 750;
                                                        const qrY = 300;
                                                        ctx.fillStyle = '#111111';
                                                        ctx.fillRect((width - qrBoxSize) / 2, qrY, qrBoxSize, qrBoxSize);

                                                        // 5. Load QR code
                                                        const qrImg = new Image();
                                                        qrImg.crossOrigin = "Anonymous";
                                                        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${encodeURIComponent(qrValue)}&color=FFFFFF&bgcolor=111111&margin=20&ecc=H`;
                                                        await new Promise((resolve) => { qrImg.onload = resolve; qrImg.onerror = resolve; });

                                                        ctx.drawImage(qrImg, (width - qrBoxSize) / 2, qrY, qrBoxSize, qrBoxSize);

                                                        // 6. Logo Overlay
                                                        const logoImg = new Image();
                                                        logoImg.src = "/pwa-icon.png";
                                                        await new Promise((resolve) => { logoImg.onload = resolve; logoImg.onerror = resolve; });

                                                        const centerX = width / 2;
                                                        const centerY = qrY + (qrBoxSize / 2);
                                                        const logoSize = 180;

                                                        // Circle bg for logo
                                                        ctx.beginPath();
                                                        ctx.arc(centerX, centerY, (logoSize / 2) + 10, 0, 2 * Math.PI);
                                                        ctx.fillStyle = '#111111';
                                                        ctx.fill();
                                                        ctx.lineWidth = 8;
                                                        ctx.strokeStyle = '#111111';
                                                        ctx.stroke();

                                                        // Draw Logo
                                                        ctx.save();
                                                        ctx.beginPath();
                                                        ctx.arc(centerX, centerY, logoSize / 2, 0, 2 * Math.PI);
                                                        ctx.closePath();
                                                        ctx.clip();
                                                        ctx.drawImage(logoImg, centerX - logoSize / 2, centerY - logoSize / 2, logoSize, logoSize);
                                                        ctx.restore();

                                                        // 7. Bottom Text
                                                        ctx.fillStyle = '#000000';
                                                        ctx.font = '900 70px "Inter", sans-serif'; // Slightly smaller to fit 2 lines if needed

                                                        const lines = footerText.split('\n');
                                                        if (lines.length > 1) {
                                                            ctx.fillText(lines[0], width / 2, qrY + qrBoxSize + 110);
                                                            ctx.fillText(lines[1], width / 2, qrY + qrBoxSize + 200);
                                                        } else {
                                                            ctx.fillText(lines[0], width / 2, qrY + qrBoxSize + 150);
                                                        }

                                                        // Table Number
                                                        if (tableNumber && (selectedTab === 'order' || selectedTab === 'menu')) {
                                                            ctx.fillStyle = '#6b7280';
                                                            ctx.font = 'bold 45px "Inter", sans-serif';
                                                            ctx.fillText(`Table #${tableNumber}`, width / 2, qrY + qrBoxSize + 290);
                                                        }

                                                        // Download
                                                        const url = canvas.toDataURL('image/png');
                                                        const link = document.createElement('a');
                                                        link.href = url;
                                                        link.download = `titanz-table-sticker-${Date.now()}.png`;
                                                        document.body.appendChild(link);
                                                        link.click();
                                                        document.body.removeChild(link);
                                                        toast.success("High-Res Print File Downloaded");
                                                    } catch (e) {
                                                        console.error(e);
                                                        toast.error("Generation failed");
                                                    }
                                                };
                                                createDownload();
                                            }}
                                            className="w-full h-12 md:h-14 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest rounded-xl text-sm md:text-lg shadow-lg shadow-blue-900/20"
                                        >
                                            Download File
                                        </Button>
                                        <Button
                                            onClick={() => setShowPrintPreview(false)}
                                            variant="ghost"
                                            className="w-full text-gray-500 hover:text-white uppercase tracking-widest text-xs h-10"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>

                                {/* Mockup Area */}
                                <div className="bg-gray-200 rounded-2xl md:rounded-3xl p-6 md:p-8 flex items-center justify-center relative overflow-hidden min-h-[300px] md:min-h-[400px] order-1 md:order-2">
                                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-10" />

                                    {/* The Sticker Mockup */}
                                    <div className="bg-white p-4 md:p-6 shadow-2xl relative w-full max-w-[250px] aspect-[3/4] flex flex-col items-center transform md:hover:scale-[1.02] transition-transform duration-500">
                                        {/* Crop Marks */}
                                        <div className="absolute top-0 left-0 w-3 h-3 md:w-4 md:h-4 border-t-2 border-l-2 border-red-500 -translate-x-1 -translate-y-1" />
                                        <div className="absolute top-0 right-0 w-3 h-3 md:w-4 md:h-4 border-t-2 border-r-2 border-red-500 translate-x-1 -translate-y-1" />
                                        <div className="absolute bottom-0 left-0 w-3 h-3 md:w-4 md:h-4 border-b-2 border-l-2 border-red-500 -translate-x-1 translate-y-1" />
                                        <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 border-b-2 border-r-2 border-red-500 translate-x-1 translate-y-1" />

                                        <div className="flex-1 w-full flex flex-col items-center justify-center space-y-3 md:space-y-4">
                                            <h3 className="text-black font-black italic uppercase tracking-tighter text-xl md:text-2xl">TITANZ</h3>
                                            <div className="bg-gray-900 p-1 relative">
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrValue)}&color=FFFFFF&bgcolor=000000&ecc=H`}
                                                    className="w-24 h-24 md:w-32 md:h-32"
                                                    alt="Print Preview"
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="w-8 h-8 md:w-10 md:h-10 bg-black rounded-full flex items-center justify-center border-2 border-black">
                                                        <img src="/pwa-icon.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <h4 className="text-black font-black uppercase tracking-tighter text-lg md:text-xl leading-none whitespace-pre-line">
                                                    {footerText}
                                                </h4>
                                                {tableNumber && (selectedTab === 'order' || selectedTab === 'menu') && (
                                                    <p className="text-gray-400 font-bold text-[8px] md:text-[10px] mt-1 md:mt-2">Table #{tableNumber}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="absolute bottom-4 left-0 right-0 text-center">
                                        <span className="bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[8px] md:text-[10px] font-bold text-gray-600 border border-gray-300">
                                            Scale 1:1 • CMYK Profile
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </AdminLayout>
    );
};

export default AdminQRGenerator;
