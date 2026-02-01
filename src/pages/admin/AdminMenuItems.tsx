
import { useState, useMemo, useEffect } from 'react';
import { Plus, Search, SlidersHorizontal, AlertCircle } from 'lucide-react';
import MenuItemRow from '@/components/admin/MenuItemRow';
import AddMenuItemModal from '@/components/admin/AddMenuItemModal';
import EditMenuItemModal from '@/components/admin/EditMenuItemModal';
import PullToRefresh from '@/components/PullToRefresh';
import { MenuItem } from '@/data/menuData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import AdminLayout from '@/components/admin/AdminLayout';
import { useMenu } from '@/hooks/useMenu';
import { useCategories } from '@/hooks/useCategories';
import AddCategoryModal from '@/components/admin/AddCategoryModal';
import { supabase } from '@/lib/supabase';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const AdminMenuItems = () => {
  const { items: serverItems, loading, refetch } = useMenu();
  const { categories: serverCategories, loading: catLoading, refetch: refetchCategories } = useCategories();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [categoryEnabled, setCategoryEnabled] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (serverCategories.length > 0) {
      setCategoryEnabled(
        Object.fromEntries(serverCategories.map((cat) => [cat.id, true]))
      );
    }
  }, [serverCategories]);

  useEffect(() => {
    if (serverItems.length > 0) {
      setItems(serverItems);
      setAvailability(
        Object.fromEntries(serverItems.map((item) => [item.id, item.isAvailable ?? true]))
      );
    }
  }, [serverItems]);

  const handleRefresh = () => {
    refetch();
  };

  // Group items by category
  const groupedItems = useMemo(() => {
    const filtered = items.filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const groups: Record<string, MenuItem[]> = {};
    serverCategories.forEach((cat) => {
      const categoryItems = filtered.filter((item) => item.category === cat.id);
      if (categoryItems.length > 0) {
        groups[cat.id] = categoryItems;
      }
    });
    return groups;
  }, [items, searchQuery, serverCategories]);

  const handleToggleAvailability = async (id: string, available: boolean) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: available })
        .eq('id', id);

      if (error) throw error;

      setAvailability((prev) => ({ ...prev, [id]: available }));
      const item = items.find((i) => i.id === id);
      toast.success(
        available ? `${item?.name} is now available` : `${item?.name} marked as sold out`,
        { description: 'Menu updated for customers' }
      );
    } catch (error: any) {
      toast.error('Failed to update availability', {
        description: error.message,
      });
    }
  };

  const handleEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setIsEditModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      // Delete customizations first (foreign key constraint)
      await supabase
        .from('item_customizations')
        .delete()
        .eq('menu_item_id', itemToDelete);

      // Delete menu item
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemToDelete);

      if (error) throw error;

      const deletedItem = items.find((i) => i.id === itemToDelete);
      toast.success(`${deletedItem?.name} deleted successfully`);
      refetch();
    } catch (error: any) {
      toast.error('Failed to delete item', {
        description: error.message,
      });
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleToggleCategory = async (categoryId: string) => {
    const newState = !categoryEnabled[categoryId];
    setCategoryEnabled((prev) => ({ ...prev, [categoryId]: newState }));

    // Update availability for all items in category
    const categoryItems = items.filter((item) => item.category === categoryId);

    try {
      for (const item of categoryItems) {
        await supabase
          .from('menu_items')
          .update({ is_available: newState })
          .eq('id', item.id);
      }

      // CRITICAL FIX: Also update the category's own active status
      const { error: catError } = await supabase
        .from('categories')
        .update({ is_active: newState })
        .eq('id', categoryId);

      if (catError) throw catError;

      // Update UI state
      const newAvailability = { ...availability };
      categoryItems.forEach((item) => {
        newAvailability[item.id] = newState;
      });
      setAvailability(newAvailability);

      // Refresh categories to sync state
      refetchCategories();

      const category = serverCategories.find((c) => c.id === categoryId);
      toast.success(
        newState ? `${category?.name} enabled` : `${category?.name} disabled`,
        { description: `${categoryItems.length} items updated` }
      );
    } catch (error: any) {
      toast.error('Failed to update category', {
        description: error.message,
      });
    }
  };

  const totalItems = items.length;
  const availableItems = Object.values(availability).filter(Boolean).length;

  return (
    <AdminLayout title="Menu Management">
      <PullToRefresh onRefresh={async () => { await refetch(); toast.success('List updated'); }}>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Menu Manager</h1>
              <p className="text-gray-400">
                {totalItems} items • {availableItems} available
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsCategoryModalOpen(true)}
                className="border-[#2a2a2a] text-gray-400 hover:text-white hover:bg-white/5"
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Categories
              </Button>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#ff4444] hover:bg-[#d63a3a] text-white shadow-lg shadow-red-900/20 px-6 font-bold"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-[#181515] border-[#2a2a2a] text-white h-12 text-base rounded-xl"
            />
          </div>

          {/* Loading State */}
          {(loading || catLoading) && (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-[#ff4444] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Empty State */}
          {!loading && items.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 bg-[#181515] rounded-xl border border-[#2a2a2a]">
              <div className="w-16 h-16 bg-[#ff4444]/10 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-[#ff4444]" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No menu items yet</h3>
              <p className="text-gray-400 mb-6">Get started by adding your first menu item</p>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#ff4444] hover:bg-[#d63a3a] text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Menu Item
              </Button>
            </div>
          )}

          {/* Menu Items by Category */}
          {!loading && Object.entries(groupedItems).map(([categoryId, categoryItems]) => {
            const category = serverCategories.find((c) => c.id === categoryId);
            if (!category) return null;

            return (
              <div key={categoryId} className="space-y-4">
                {/* Category Header */}
                <div className="flex items-center justify-between py-3 px-4 bg-[#181515] rounded-lg border border-[#2a2a2a]">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{category.icon}</span>
                    <div>
                      <h2 className="text-lg font-bold text-white uppercase tracking-wide">
                        {category.name}
                      </h2>
                      <p className="text-xs text-gray-500">
                        {categoryItems.length} item{categoryItems.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleCategory(categoryId)}
                    className={cn(
                      'border-[#2a2a2a] h-10 px-4 font-bold text-xs tracking-widest',
                      categoryEnabled[categoryId]
                        ? 'bg-[#22c55e]/10 text-[#22c55e] hover:bg-[#22c55e]/20'
                        : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    )}
                  >
                    <span className="md:hidden">{categoryEnabled[categoryId] ? 'OFF' : 'ON'}</span>
                    <span className="hidden md:inline">{categoryEnabled[categoryId] ? 'DISABLE CATEGORY' : 'ENABLE CATEGORY'}</span>
                  </Button>
                </div>

                {/* Category Items */}
                <div className="grid grid-cols-1 gap-3">
                  {categoryItems.map((item) => (
                    <MenuItemRow
                      key={item.id}
                      item={item}
                      isAvailable={availability[item.id] ?? true}
                      onToggleAvailability={handleToggleAvailability}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </PullToRefresh>

      <AddMenuItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleRefresh}
      />

      <AddCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          refetch();
        }}
      />

      <EditMenuItemModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedItem(null);
        }}
        onSuccess={handleRefresh}
        item={selectedItem}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-[#181515] border-[#2a2a2a]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white font-bold uppercase italic">Delete Security Protocol</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to permanently remove this item from the Titanz Core Database? This action is irreversible.
              {itemToDelete && <span className="block mt-2 font-bold text-white italic">"{items.find((i) => i.id === itemToDelete)?.name}"</span>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10">Abort</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold">Confirm Deletion</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminMenuItems;
