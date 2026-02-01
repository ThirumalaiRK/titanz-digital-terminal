
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MenuItem } from '@/data/menuData'; // We keep the interface, but not the data

export const useMenu = () => {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchMenu = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('menu_items')
                .select(`
            *,
            categories(name)
        `);
            // Note: customizations are separate likely, but simplified for now. 
            // If structure is different, we map it.
            // Current MenuItem interface has customizations as array. 
            // Our DB schema has item_customizations table.

            if (error) throw error;

            // Map DB response to MenuItem interface
            // We need to fetch customizations too if we want them.
            // For simplicity in step 1, we might skip customizations or include them in query.

            const { data: customizationsData } = await supabase.from('item_customizations').select('*');

            const formattedItems: MenuItem[] = (data || []).map(dbItem => {
                const itemCustomizations = customizationsData?.filter(c => c.menu_item_id === dbItem.id)
                    .map(c => ({ name: c.name, price: Number(c.price) })) || [];

                return {
                    id: dbItem.id,
                    name: dbItem.name,
                    description: dbItem.description,
                    price: Number(dbItem.price), // ensure number
                    image: dbItem.image_url || '',
                    category: dbItem.category_id as any, // casting strict type
                    badge: dbItem.badge as any,
                    heatLevel: dbItem.heat_level,
                    isAvailable: dbItem.is_available,
                    basePrepTime: dbItem.prep_time,
                    batchSettings: dbItem.batch_settings,
                    variants: dbItem.variants, // JSONB auto-parsed by Supabase
                    customizations: itemCustomizations
                };
            });

            setItems(formattedItems);
        } catch (err: any) {
            console.error('Error fetching menu:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMenu();
    }, []);

    return { items, loading, error, refetch: fetchMenu };
};
