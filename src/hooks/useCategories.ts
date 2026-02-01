
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface Category {
    id: string;
    name: string;
    icon?: string;
    sort_order?: number;
    is_active?: boolean;
}

export const useCategories = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('sort_order', { ascending: true });

            if (error) throw error;
            setCategories(data || []);
        } catch (err: any) {
            console.error('Error fetching categories:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addCategory = async (category: Omit<Category, 'id' | 'is_active' | 'created_at'>) => {
        const id = category.name.toLowerCase().replace(/\s+/g, '_');
        const { data, error } = await supabase
            .from('categories')
            .insert([{ ...category, id, is_active: true }])
            .select()
            .single();

        if (error) throw error;
        await fetchCategories();
        return data;
    };

    const updateCategory = async (id: string, updates: Partial<Category>) => {
        const { error } = await supabase
            .from('categories')
            .update(updates)
            .eq('id', id);

        if (error) throw error;
        await fetchCategories();
    };

    const deleteCategory = async (id: string) => {
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id);

        if (error) throw error;
        await fetchCategories();
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    return { categories, loading, error, refetch: fetchCategories, addCategory, updateCategory, deleteCategory };
};
