
import { useState } from 'react';
import { X, Plus, Trash2, Smile, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCategories, Category } from '@/hooks/useCategories';
import { toast } from 'sonner';

interface AddCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AddCategoryModal = ({ isOpen, onClose }: AddCategoryModalProps) => {
    const { categories, addCategory, updateCategory, deleteCategory, loading } = useCategories();
    const [newCategory, setNewCategory] = useState({ name: '', icon: '🍗', sort_order: 0 });
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategory.name) return;

        setIsSubmitting(true);
        try {
            await addCategory({
                name: newCategory.name,
                icon: newCategory.icon,
                sort_order: Number(newCategory.sort_order)
            });
            toast.success('Category added successfully');
            setNewCategory({ name: '', icon: '🍗', sort_order: 0 });
        } catch (error: any) {
            toast.error('Failed to add category', { description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggle = async (cat: Category) => {
        try {
            const newState = !(cat.is_active !== false); // default to true if undefined
            await updateCategory(cat.id, { is_active: newState });
            toast.success(newState ? 'Category Visible' : 'Category Hidden');
        } catch (error: any) {
            toast.error('Failed to update category', { description: error.message });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure? This may affect items in this category.')) return;
        try {
            await deleteCategory(id);
            toast.success('Category removed');
        } catch (error: any) {
            toast.error('Failed to remove category', { description: error.message });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl">
                <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2a2a]">
                    <h2 className="text-xl font-bold text-white">Manage Categories</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Add Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/5">
                        <div className="grid grid-cols-4 gap-3">
                            <div className="col-span-1">
                                <Label className="text-gray-400 text-[10px] uppercase font-black mb-1.5 block">Icon</Label>
                                <Input
                                    value={newCategory.icon}
                                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                                    className="bg-[#0a0a0a] border-[#2a2a2a] text-center text-lg"
                                    placeholder="🍗"
                                />
                            </div>
                            <div className="col-span-3">
                                <Label className="text-gray-400 text-[10px] uppercase font-black mb-1.5 block">Category Name</Label>
                                <Input
                                    value={newCategory.name}
                                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                    className="bg-[#0a0a0a] border-[#2a2a2a]"
                                    placeholder="e.g. New Specials"
                                />
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={isSubmitting || !newCategory.name}
                            className="w-full bg-[#ff4444] hover:bg-[#d63a3a] text-white font-bold h-10 rounded-xl"
                        >
                            {isSubmitting ? 'Adding...' : 'Create Category'}
                        </Button>
                    </form>

                    {/* List */}
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest px-1">Active Categories</p>
                        {loading ? (
                            <div className="py-8 text-center text-gray-500 animate-pulse">Loading categories...</div>
                        ) : categories.map((cat) => (
                            <div
                                key={cat.id}
                                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${(cat.is_active !== false)
                                        ? 'bg-white/5 border-white/5'
                                        : 'bg-red-900/10 border-red-900/20 opacity-60'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-xl opacity-80">{cat.icon}</span>
                                    <span className={`text-sm font-bold ${(cat.is_active !== false) ? 'text-white' : 'text-gray-500 line-through'
                                        }`}>
                                        {cat.name}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleToggle(cat)}
                                        className={`p-2 rounded-lg transition-all ${(cat.is_active !== false)
                                                ? 'text-gray-400 hover:text-white hover:bg-white/10'
                                                : 'text-red-400 hover:text-red-300 hover:bg-red-500/20'
                                            }`}
                                        title={cat.is_active !== false ? "Disable Category" : "Enable Category"}
                                    >
                                        {cat.is_active !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cat.id)}
                                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                        title="Delete Permanently"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-6 py-4 border-t border-[#2a2a2a] bg-[#181515] flex justify-end">
                    <Button onClick={onClose} variant="outline" className="border-[#2a2a2a] text-gray-400">Close</Button>
                </div>
            </div>
        </div>
    );
};

export default AddCategoryModal;
