
import { useState, useRef } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { usePromoBanners, PromoBanner } from '@/hooks/usePromoBanners';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Plus,
    Pencil,
    Trash2,
    Calendar,
    Image as ImageIcon,
    Loader2,
    MoveUp,
    MoveDown
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const AdminPromoManager = () => {
    const { banners, loading, createBanner, updateBanner, deleteBanner } = usePromoBanners();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        headline: '',
        subtext: '',
        image_url: '',
        promo_code: '',
        is_active: true,
        expires_at: '',
        display_order: 0
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleOpenCreate = () => {
        setEditingBanner(null);
        setFormData({
            headline: '',
            subtext: '',
            image_url: '',
            promo_code: '',
            is_active: true,
            expires_at: '',
            display_order: banners.length + 1
        });
        setImageFile(null);
        setUploadProgress(0);
        setIsDialogOpen(true);
    };

    const handleOpenEdit = (banner: PromoBanner) => {
        setEditingBanner(banner);
        setFormData({
            headline: banner.headline,
            subtext: banner.subtext || '',
            image_url: banner.image_url || '',
            promo_code: banner.promo_code || '',
            is_active: banner.is_active,
            expires_at: banner.expires_at ? new Date(banner.expires_at).toISOString().split('T')[0] : '',
            display_order: banner.display_order
        });
        setImageFile(null);
        setUploadProgress(0);
        setIsDialogOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error("File is too large. Max 5MB allowed.");
                return;
            }
            setImageFile(file);
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return formData.image_url;

        try {
            setIsUploading(true);
            setUploadProgress(10);

            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
            const filePath = `promos/${fileName}`;

            setUploadProgress(30);

            const { error: uploadError } = await supabase.storage
                .from('promos')
                .upload(filePath, imageFile);

            if (uploadError) throw uploadError;

            setUploadProgress(70);

            const { data: { publicUrl } } = supabase.storage
                .from('promos')
                .getPublicUrl(filePath);

            setUploadProgress(100);
            return publicUrl;
        } catch (error) {
            console.error('Upload error:', error);
            toast.error("Failed to upload image: " + (error instanceof Error ? error.message : 'Unknown error'));
            return null;
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.headline) {
            toast.error("Headline is required");
            return;
        }

        setIsUploading(true);
        let finalImageUrl = formData.image_url;

        if (imageFile) {
            const uploadedUrl = await uploadImage();
            if (!uploadedUrl) {
                setIsUploading(false);
                return;
            }
            finalImageUrl = uploadedUrl;
        }

        const payload = {
            ...formData,
            image_url: finalImageUrl,
            expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null
        };

        let success = false;
        if (editingBanner) {
            success = await updateBanner(editingBanner.id, payload);
        } else {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            success = await createBanner(payload as any);
        }

        if (success) {
            setIsDialogOpen(false);
            setImageFile(null);
            setUploadProgress(0);
        }
        setIsUploading(false);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this specific promo slide?')) {
            await deleteBanner(id);
        }
    };

    const handleReorder = async (banner: PromoBanner, direction: 'up' | 'down') => {
        const currentOrder = banner.display_order;
        const newOrder = direction === 'up' ? currentOrder - 1 : currentOrder + 1;
        await updateBanner(banner.id, { display_order: newOrder });
    };

    return (
        <AdminLayout title="Promo Banner Manager">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-3xl font-black italic font-display text-white">Promo Carousel Control</h2>
                        <p className="text-gray-400 mt-1">Manage rotating offers, scheduling, and promo codes for the Menu page.</p>
                    </div>
                    <Button
                        onClick={handleOpenCreate}
                        className="bg-[#ff4444] hover:bg-[#d63a3a] text-white rounded-xl font-bold uppercase tracking-wide gap-2"
                    >
                        <Plus className="w-5 h-5" /> Add New Slide
                    </Button>
                </div>

                {/* Banner List */}
                {loading ? (
                    <div className="flex justify-center p-12">
                        <Loader2 className="w-8 h-8 text-[#ff4444] animate-spin" />
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {banners.length === 0 ? (
                            <div className="text-center p-12 border border-dashed border-white/10 rounded-3xl">
                                <p className="text-gray-500">No promo slides active. Create one to get started.</p>
                            </div>
                        ) : (
                            banners.map((banner) => (
                                <div
                                    key={banner.id}
                                    className="group bg-[#1a1616] border border-white/5 rounded-3xl p-4 flex flex-col md:flex-row gap-6 items-center hover:border-white/10 transition-all"
                                >
                                    {/* Preview Image */}
                                    <div className="w-full md:w-64 h-32 md:h-40 rounded-2xl overflow-hidden relative shrink-0 bg-black/50">
                                        <img
                                            src={banner.image_url || 'https://images.unsplash.com/photo-1513639776629-7b611312e9b3?q=80&w=2068'}
                                            alt={banner.headline}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        {!banner.is_active && (
                                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                <span className="bg-red-500/20 text-red-500 border border-red-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-sm">Inactive</span>
                                            </div>
                                        )}
                                        {banner.promo_code && banner.is_active && (
                                            <div className="absolute top-2 right-2">
                                                <span className="bg-[#ff4444] text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg">
                                                    {banner.promo_code}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Content Info */}
                                    <div className="flex-1 space-y-2 w-full text-center md:text-left">
                                        <div className="flex items-center justify-center md:justify-start gap-2">
                                            <span className="text-[#ff4444] font-black italic text-xs uppercase tracking-wider">
                                                Slide #{banner.display_order}
                                            </span>
                                            {banner.expires_at && (
                                                <span className="text-gray-500 text-xs flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    Expires {format(new Date(banner.expires_at), 'MMM d, yyyy')}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-xl font-bold text-white">{banner.headline}</h3>
                                        <p className="text-gray-400 text-sm">{banner.subtext || 'No subtext'}</p>
                                        <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                                            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#2a2a2a] rounded-lg">
                                                <span className="text-xs text-gray-400 uppercase font-bold">Code:</span>
                                                <span className="text-white font-mono text-sm">{banner.promo_code || 'NONE'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-row md:flex-col gap-2 shrink-0">
                                        <div className="flex items-center gap-2">
                                            <Button
                                                onClick={() => updateBanner(banner.id, { is_active: !banner.is_active })}
                                                className={cn(
                                                    "w-10 h-10 rounded-xl p-0 transition-colors",
                                                    banner.is_active ? "bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30" : "bg-gray-800 text-gray-500 hover:bg-gray-700"
                                                )}
                                            >
                                                <div className={cn("w-3 h-3 rounded-full", banner.is_active ? "bg-emerald-500" : "bg-gray-500")} />
                                            </Button>
                                            <Button
                                                onClick={() => handleOpenEdit(banner)}
                                                className="w-10 h-10 bg-white/5 hover:bg-white/10 text-white rounded-xl p-0"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                onClick={() => handleDelete(banner.id)}
                                                className="w-10 h-10 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl p-0"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center justify-center gap-1 mt-0 md:mt-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleReorder(banner, 'up')} className="h-6 w-8 text-gray-500 hover:text-white"><MoveUp className="w-3 h-3" /></Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleReorder(banner, 'down')} className="h-6 w-8 text-gray-500 hover:text-white"><MoveDown className="w-3 h-3" /></Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Edit/Create Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="bg-[#121212] border border-white/10 text-white rounded-[32px] sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold italic font-display">
                                {editingBanner ? 'Edit Promo Slide' : 'New Promo Slide'}
                            </DialogTitle>
                        </DialogHeader>

                        <div className="space-y-6 py-4">
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="aspect-video bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden relative group cursor-pointer hover:border-[#ff4444]/50 transition-all"
                            >
                                {formData.image_url ? (
                                    <img src={formData.image_url} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                        <ImageIcon className="w-10 h-10 mb-2" />
                                        <span className="text-xs uppercase font-bold tracking-widest text-center px-4">No Image Preview</span>
                                        <p className="text-[10px] text-gray-500 mt-2 font-black uppercase tracking-tighter">Recommended: 1920x1080 (HD Output)</p>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ImageIcon className="w-8 h-8 text-white mb-2" />
                                    <p className="text-white text-xs font-bold uppercase tracking-widest text-center px-4">Click to Upload Image from Device</p>
                                    <p className="text-[9px] text-gray-400 mt-1 uppercase font-black tracking-tighter">Recommended: 1920x1080 (HD Output)</p>
                                </div>
                                {isUploading && (
                                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                                        <Loader2 className="w-10 h-10 text-[#ff4444] animate-spin mb-4" />
                                        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                                            <div className="h-full bg-[#ff4444] transition-all" style={{ width: `${uploadProgress}%` }} />
                                        </div>
                                        <span className="text-[10px] text-white font-black uppercase tracking-[0.2em] mt-3">Uploading Asset... {uploadProgress}%</span>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Headline</label>
                                    <Input
                                        value={formData.headline}
                                        onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                                        placeholder="e.g. Summer Bucket Deal"
                                        className="bg-[#1a1a1a] border-white/5 text-white h-12 rounded-xl"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Subtext / Description</label>
                                    <Textarea
                                        value={formData.subtext}
                                        onChange={(e) => setFormData({ ...formData, subtext: e.target.value })}
                                        placeholder="Details about the offer..."
                                        className="bg-[#1a1a1a] border-white/5 text-white min-h-[80px] rounded-xl"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Promo Code</label>
                                        <Input
                                            value={formData.promo_code}
                                            onChange={(e) => setFormData({ ...formData, promo_code: e.target.value.toUpperCase() })}
                                            placeholder="SUMMER20"
                                            className="bg-[#1a1a1a] border-white/5 text-white h-12 rounded-xl font-mono"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Auto-Expire</label>
                                        <Input
                                            type="date"
                                            value={formData.expires_at}
                                            onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                            className="bg-[#1a1a1a] border-white/5 text-white h-12 rounded-xl"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs uppercase font-bold text-gray-500 tracking-widest ml-1">Image URL (Optional)</label>
                                    <Input
                                        value={formData.image_url.startsWith('data:') ? '' : formData.image_url}
                                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                        placeholder="https://..."
                                        className="bg-[#1a1a1a] border-white/5 text-white h-12 rounded-xl text-xs font-mono"
                                    />
                                </div>

                                <div className="flex items-center justify-between bg-[#1a1a1a] p-4 rounded-xl border border-white/5">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-white">Active Status</span>
                                        <span className="text-xs text-gray-500">Visible on menu page immediately</span>
                                    </div>
                                    <Switch
                                        checked={formData.is_active}
                                        onCheckedChange={(c) => setFormData({ ...formData, is_active: c })}
                                    />
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="text-gray-400 hover:text-white">Cancel</Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isUploading}
                                className="bg-[#ff4444] hover:bg-[#d63a3a] text-white rounded-xl font-bold min-w-[120px]"
                            >
                                {isUploading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    editingBanner ? 'Save Changes' : 'Create Slide'
                                )}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
};

export default AdminPromoManager;
