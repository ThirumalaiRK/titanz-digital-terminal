import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Upload, Image as ImageIcon, Timer, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { MenuItem } from '@/data/menuData';
import { supabase } from '@/lib/supabase';
import { useCategories } from '@/hooks/useCategories';
import { toast } from 'sonner';

interface EditMenuItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    item: MenuItem | null;
}

interface Variant {
    name: string;
    price: number;
}

interface Customization {
    name: string;
    price: number;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const EditMenuItemModal = ({ isOpen, onClose, onSuccess, item }: EditMenuItemModalProps) => {
    const { categories: serverCategories } = useCategories();
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        description: '',
        price: '',
        category_id: '',
        badge: '',
        image_url: '',
        base_prep_time: '',
        batch_threshold: '',
        batch_buffer: '',
    });
    const [simulateQty, setSimulateQty] = useState(1);
    const [variants, setVariants] = useState<Variant[]>([]);
    const [newVariant, setNewVariant] = useState({ name: '', price: '' });
    const [customizations, setCustomizations] = useState<Customization[]>([]);
    const [newCustomization, setNewCustomization] = useState({ name: '', price: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadError, setUploadError] = useState<string>('');

    // Load item data when modal opens
    useEffect(() => {
        if (item && isOpen) {
            setFormData({
                id: item.id,
                name: item.name,
                description: item.description || '',
                price: item.price.toString(),
                category_id: item.category,
                badge: item.badge || '',
                image_url: item.image || '',
                base_prep_time: item.basePrepTime ? item.basePrepTime.toString() : '',
                batch_threshold: item.batchSettings?.threshold ? item.batchSettings.threshold.toString() : '',
                batch_buffer: item.batchSettings?.buffer ? item.batchSettings.buffer.toString() : '',
            });
            setVariants(item.variants || []);
            setCustomizations(item.customizations || []);
            setImagePreview(item.image || '');
        }
    }, [item, isOpen]);

    if (!isOpen || !item) return null;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setUploadError('');

        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            setUploadError(`File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
            return;
        }

        if (!file.type.startsWith('image/')) {
            setUploadError('Please select a valid image file');
            return;
        }

        setImageFile(file);

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return null;

        try {
            setUploadProgress(10);

            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `menu-items/${fileName}`;

            setUploadProgress(30);

            const { error } = await supabase.storage
                .from('menu-images')
                .upload(filePath, imageFile, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) throw error;

            setUploadProgress(70);

            const { data: { publicUrl } } = supabase.storage
                .from('menu-images')
                .getPublicUrl(filePath);

            setUploadProgress(100);
            return publicUrl;
        } catch (error: any) {
            console.error('Upload error:', error);
            setUploadError(error.message || 'Failed to upload image');
            return null;
        }
    };

    const handleAddVariant = () => {
        if (newVariant.name && newVariant.price) {
            setVariants([...variants, { name: newVariant.name, price: parseFloat(newVariant.price) }]);
            setNewVariant({ name: '', price: '' });
        }
    };

    const handleRemoveVariant = (index: number) => {
        setVariants(variants.filter((_, i) => i !== index));
    };

    const handleAddCustomization = () => {
        if (newCustomization.name && newCustomization.price) {
            setCustomizations([...customizations, { name: newCustomization.name, price: parseFloat(newCustomization.price) }]);
            setNewCustomization({ name: '', price: '' });
        }
    };

    const handleRemoveCustomization = (index: number) => {
        setCustomizations(customizations.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setUploadError('');

        try {
            let imageUrl = formData.image_url;

            if (imageFile) {
                const uploadedUrl = await uploadImage();
                if (!uploadedUrl) {
                    throw new Error('Image upload failed');
                }
                imageUrl = uploadedUrl;
            }

            // Update menu item
            const { error } = await supabase.from('menu_items').update({
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                category_id: formData.category_id,
                badge: formData.badge || null,
                image_url: imageUrl || null,
                variants: variants.length > 0 ? variants : [],
                base_prep_time: formData.base_prep_time ? parseInt(formData.base_prep_time) : null,
                batch_settings: {
                    threshold: parseInt(formData.batch_threshold) || 0,
                    buffer: parseFloat(formData.batch_buffer) || 0
                }
            }).eq('id', item.id);

            if (error) throw error;

            // Delete existing customizations
            await supabase
                .from('item_customizations')
                .delete()
                .eq('menu_item_id', item.id);

            // Insert new customizations
            if (customizations.length > 0) {
                const customizationRecords = customizations.map(custom => ({
                    menu_item_id: item.id,
                    name: custom.name,
                    price: custom.price,
                }));

                const { error: customError } = await supabase
                    .from('item_customizations')
                    .insert(customizationRecords);

                if (customError) {
                    console.error('Failed to update customizations:', customError);
                }
            }

            toast.success('Menu item updated successfully!');
            onSuccess();
            handleClose();
        } catch (error: any) {
            toast.error('Failed to update menu item', {
                description: error.message,
            });
        } finally {
            setIsSubmitting(false);
            setUploadProgress(0);
        }
    };

    const handleClose = () => {
        setFormData({
            id: '',
            name: '',
            description: '',
            price: '',
            category_id: '',
            badge: '',
            image_url: '',
            base_prep_time: '',
            batch_threshold: '',
            batch_buffer: '',
        });
        setSimulateQty(1);
        setVariants([]);
        setNewVariant({ name: '', price: '' });
        setCustomizations([]);
        setNewCustomization({ name: '', price: '' });
        setImageFile(null);
        setImagePreview('');
        setUploadProgress(0);
        setUploadError('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2a2a] bg-gradient-to-r from-[#181515] to-[#0f0f0f]">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Edit Menu Item</h2>
                        <p className="text-sm text-gray-400 mt-1">Update the details of {item.name}</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
                        {/* Left Column - Image Upload */}
                        <div className="lg:col-span-1 space-y-4">
                            <div>
                                <Label className="text-white text-sm font-semibold mb-3 block">Product Image</Label>

                                <div className="relative w-full aspect-square bg-[#181515] border-2 border-dashed border-[#2a2a2a] rounded-xl overflow-hidden group hover:border-[#ff4444]/50 transition-colors">
                                    {imagePreview ? (
                                        <>
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageFile(null);
                                                    setImagePreview('');
                                                    setUploadError('');
                                                }}
                                                className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-colors shadow-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </>
                                    ) : (
                                        <label
                                            htmlFor="image-upload-edit"
                                            className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
                                        >
                                            <div className="w-16 h-16 bg-[#ff4444]/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-[#ff4444]/20 transition-colors">
                                                <ImageIcon className="w-8 h-8 text-[#ff4444]" />
                                            </div>
                                            <p className="text-white font-medium mb-1">Upload Image</p>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Recommended: 1000x1000 (HD Square)</p>
                                            <p className="text-[9px] text-gray-600 mt-1">Max 5MB</p>
                                        </label>
                                    )}
                                    <input
                                        id="image-upload-edit"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </div>

                                {uploadProgress > 0 && uploadProgress < 100 && (
                                    <div className="space-y-2 mt-3">
                                        <div className="flex items-center justify-between text-xs text-gray-400">
                                            <span className="flex items-center gap-2">
                                                <Upload className="w-3 h-3 animate-pulse" />
                                                Uploading...
                                            </span>
                                            <span className="font-semibold text-[#ff4444]">{uploadProgress}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-[#181515] rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-[#ff4444] to-[#ff6666] transition-all duration-300"
                                                style={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                {uploadError && (
                                    <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {uploadError}
                                    </p>
                                )}

                                <div className="mt-4">
                                    <div className="relative mb-3">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-[#2a2a2a]"></div>
                                        </div>
                                        <div className="relative flex justify-center text-xs">
                                            <span className="bg-[#0f0f0f] px-2 text-gray-500">or paste URL</span>
                                        </div>
                                    </div>
                                    <Input
                                        value={formData.image_url}
                                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                        placeholder="https://example.com/image.jpg"
                                        className="bg-[#181515] border-[#2a2a2a] text-white text-sm"
                                        disabled={!!imageFile}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Form Fields */}
                        <div className="lg:col-span-2 space-y-5">
                            {/* Basic Info Section */}
                            <div className="bg-[#181515] rounded-xl p-5 border border-[#2a2a2a]">
                                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                                    <div className="w-1 h-5 bg-[#ff4444] rounded-full"></div>
                                    Basic Information
                                </h3>

                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="name-edit" className="text-gray-300 text-sm mb-2 block">
                                            Item Name <span className="text-red-400">*</span>
                                        </Label>
                                        <Input
                                            id="name-edit"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g., Spicy Chicken Wings"
                                            className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="description-edit" className="text-gray-300 text-sm mb-2 block">
                                            Description
                                        </Label>
                                        <Textarea
                                            id="description-edit"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe the item..."
                                            className="bg-[#0f0f0f] border-[#2a2a2a] text-white resize-none min-h-[80px]"
                                            rows={3}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="price-edit" className="text-gray-300 text-sm mb-2 block">
                                                Base Price (₹) <span className="text-red-400">*</span>
                                            </Label>
                                            <Input
                                                id="price-edit"
                                                type="number"
                                                step="0.01"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                placeholder="99.00"
                                                className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="category-edit" className="text-gray-300 text-sm mb-2 block">
                                                Category <span className="text-red-400">*</span>
                                            </Label>
                                            <Select
                                                value={formData.category_id}
                                                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                                                required
                                            >
                                                <SelectTrigger className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11">
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-[#181515] border-[#2a2a2a] max-h-[300px]">
                                                    {serverCategories.map((cat) => (
                                                        <SelectItem
                                                            key={cat.id}
                                                            value={cat.id}
                                                            className="text-white hover:bg-[#2a2a2a]"
                                                        >
                                                            <span className="flex items-center gap-2">
                                                                <span>{cat.icon}</span>
                                                                <span>{cat.name}</span>
                                                            </span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="badge-edit" className="text-gray-300 text-sm mb-2 block">
                                                Badge
                                            </Label>
                                            <Select
                                                value={formData.badge}
                                                onValueChange={(value) => setFormData({ ...formData, badge: value })}
                                            >
                                                <SelectTrigger className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11">
                                                    <SelectValue placeholder="None" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-[#181515] border-[#2a2a2a]">
                                                    <SelectItem value="hot" className="text-white hover:bg-[#2a2a2a]">
                                                        🔥 Hot
                                                    </SelectItem>
                                                    <SelectItem value="spicy" className="text-white hover:bg-[#2a2a2a]">
                                                        🌶️ Spicy
                                                    </SelectItem>
                                                    <SelectItem value="best-seller" className="text-white hover:bg-[#2a2a2a]">
                                                        ⭐ Best Seller
                                                    </SelectItem>
                                                    <SelectItem value="new" className="text-white hover:bg-[#2a2a2a]">
                                                        ✨ New
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label className="text-gray-300 text-sm mb-2 block">
                                                Item ID
                                            </Label>
                                            <Input
                                                value={formData.id}
                                                disabled
                                                className="bg-[#0f0f0f] border-[#2a2a2a] text-gray-500 h-11"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-6 mt-6 border-t border-[#2a2a2a] space-y-6">
                                        <h3 className="text-white font-semibold flex items-center gap-2">
                                            <Timer className="w-5 h-5 text-green-500" />
                                            Preparation Logic
                                        </h3>

                                        <div>
                                            <Label htmlFor="prep-time-edit" className="text-gray-300 text-sm mb-2 block">
                                                Base Prep Time (Minutes) <span className="text-red-400">*</span>
                                            </Label>
                                            <div className="relative">
                                                <Timer className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                                <Input
                                                    id="prep-time-edit"
                                                    type="number"
                                                    value={formData.base_prep_time}
                                                    onChange={(e) => setFormData({ ...formData, base_prep_time: e.target.value })}
                                                    placeholder="e.g. 15"
                                                    className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11 pl-10"
                                                    required
                                                />
                                            </div>
                                            <p className="text-[10px] text-gray-500 mt-2 italic">Time for a single unit under normal conditions.</p>
                                        </div>

                                        <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-4 space-y-4">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-white text-sm font-bold flex items-center gap-2">
                                                    <Zap className="w-4 h-4 text-green-500" />
                                                    Batch Adjustment Logic
                                                </Label>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wider">Threshold (Qty)</Label>
                                                    <Input
                                                        type="number"
                                                        value={formData.batch_threshold}
                                                        onChange={(e) => setFormData({ ...formData, batch_threshold: e.target.value })}
                                                        placeholder="e.g. 2"
                                                        className="bg-[#181515] border-[#2a2a2a] text-white"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wider">Buffer (Mins)</Label>
                                                    <Input
                                                        type="number"
                                                        value={formData.batch_buffer}
                                                        onChange={(e) => setFormData({ ...formData, batch_buffer: e.target.value })}
                                                        placeholder="e.g. 5"
                                                        className="bg-[#181515] border-[#2a2a2a] text-white"
                                                    />
                                                </div>
                                            </div>

                                            <div className="p-3 bg-green-500/5 border border-green-500/10 rounded-lg">
                                                <p className="text-[10px] text-green-500/70 font-mono">
                                                    Logic: Base + ((Qty - Threshold) * Buffer)
                                                </p>
                                            </div>
                                        </div>

                                        {/* Logic Preview */}
                                        <div className="bg-gradient-to-br from-[#181515] to-[#0f0f0f] border border-green-500/20 rounded-xl p-5 space-y-4 shadow-xl">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Logic Preview</span>
                                                <span className="text-[10px] font-bold text-gray-500 italic uppercase">Live Test</span>
                                            </div>

                                            <div className="flex items-center justify-between gap-4">
                                                <span className="text-sm text-gray-400">Simulate Order Size</span>
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSimulateQty(Math.max(1, simulateQty - 1))}
                                                        className="w-8 h-8 rounded-lg bg-[#2a2a2a] text-white flex items-center justify-center hover:bg-[#3a3a3a]"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="text-white font-bold w-4 text-center">{simulateQty}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSimulateQty(simulateQty + 1)}
                                                        className="w-8 h-8 rounded-lg bg-green-500 text-black flex items-center justify-center hover:bg-green-400"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-center justify-center py-2">
                                                <p className="text-xs text-gray-500 mb-1">{simulateQty} × {formData.name || 'Item'} →</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-4xl font-black text-white italic tracking-tighter">
                                                        ~{(() => {
                                                            const base = parseInt(formData.base_prep_time) || 0;
                                                            const threshold = parseInt(formData.batch_threshold) || 0;
                                                            const buffer = parseFloat(formData.batch_buffer) || 0;
                                                            let total = base;
                                                            if (threshold > 0 && simulateQty > threshold) {
                                                                total += (simulateQty - threshold) * buffer;
                                                            }
                                                            return total;
                                                        })()}
                                                    </span>
                                                    <span className="text-sm font-bold text-green-500">mins</span>
                                                </div>
                                                {parseInt(formData.batch_threshold) > 0 && simulateQty > parseInt(formData.batch_threshold) && (
                                                    <p className="text-[9px] text-gray-500 mt-2">Includes {Math.round((simulateQty - parseInt(formData.batch_threshold)) * parseFloat(formData.batch_buffer))}m buffer for {simulateQty - parseInt(formData.batch_threshold)} extra unit(s)</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Variants Section */}
                            <div className="bg-[#181515] rounded-xl p-5 border border-[#2a2a2a]">
                                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                                    <div className="w-1 h-5 bg-[#ff4444] rounded-full"></div>
                                    Variants (Optional)
                                </h3>

                                {variants.length > 0 && (
                                    <div className="space-y-2 mb-4">
                                        {variants.map((variant, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center gap-3 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg p-3 hover:border-[#3a3a3a] transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <p className="text-white text-sm font-medium">{variant.name}</p>
                                                    <p className="text-[#ff4444] text-sm font-semibold">₹{variant.price.toFixed(2)}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveVariant(index)}
                                                    className="text-red-400 hover:text-red-300 transition-colors p-2 hover:bg-red-400/10 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <Input
                                        value={newVariant.name}
                                        onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
                                        placeholder="Variant name (e.g., 3 pcs)"
                                        className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11"
                                    />
                                    <Input
                                        type="number"
                                        step="0.01"
                                        value={newVariant.price}
                                        onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
                                        placeholder="Price"
                                        className="bg-[#0f0f0f] border-[#2a2a2a] text-white w-32 h-11"
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleAddVariant}
                                        className="bg-[#ff4444] hover:bg-[#d63a3a] text-white h-11 px-4"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Customizations Section */}
                            <div className="bg-[#181515] rounded-xl p-5 border border-[#2a2a2a]">
                                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                                    <div className="w-1 h-5 bg-[#ff4444] rounded-full"></div>
                                    Customization Options (Optional)
                                </h3>
                                <p className="text-gray-400 text-xs mb-4">Add customization options like "Extra Cheese", "Extra Spicy", etc.</p>

                                {customizations.length > 0 && (
                                    <div className="space-y-2 mb-4">
                                        {customizations.map((custom, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center gap-3 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg p-3 hover:border-[#3a3a3a] transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <p className="text-white text-sm font-medium">{custom.name}</p>
                                                    <p className="text-[#ff4444] text-sm font-semibold">+₹{custom.price.toFixed(2)}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveCustomization(index)}
                                                    className="text-red-400 hover:text-red-300 transition-colors p-2 hover:bg-red-400/10 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <Input
                                        value={newCustomization.name}
                                        onChange={(e) => setNewCustomization({ ...newCustomization, name: e.target.value })}
                                        placeholder="Customization name (e.g., Extra Cheese)"
                                        className="bg-[#0f0f0f] border-[#2a2a2a] text-white h-11"
                                    />
                                    <Input
                                        type="number"
                                        step="0.01"
                                        value={newCustomization.price}
                                        onChange={(e) => setNewCustomization({ ...newCustomization, price: e.target.value })}
                                        placeholder="Price"
                                        className="bg-[#0f0f0f] border-[#2a2a2a] text-white w-32 h-11"
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleAddCustomization}
                                        className="bg-[#ff4444] hover:bg-[#d63a3a] text-white h-11 px-4"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#2a2a2a] bg-[#181515]">
                    <p className="text-sm text-gray-400">
                        <span className="text-red-400">*</span> Required fields
                    </p>
                    <div className="flex items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="border-[#2a2a2a] bg-transparent text-gray-300 hover:bg-[#2a2a2a] hover:text-white h-11 px-6"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="bg-[#ff4444] hover:bg-[#d63a3a] text-white h-11 px-8 font-semibold shadow-lg shadow-red-900/20"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Updating...
                                </span>
                            ) : (
                                'Update Menu Item'
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditMenuItemModal;
