import { supabase } from './supabase';
import type { KanbanItemData } from '../components/kanban/Item';

export const kanbanService = {
    async getColumns(type: string = 'lead') {
        const { data, error } = await supabase
            .from('kanban_columns')
            .select('*')
            .eq('type', type)
            .order('position', { ascending: true });

        if (error) throw error;
        return data;
    },

    async getItems(_type: string = 'lead') {
        // This is a generic fetch. In a real app, logic would differ per type.
        // For now, let's assume kanban_items table exists as proposed.
        const { data, error } = await supabase
            .from('kanban_items')
            .select('*')
            .order('position', { ascending: true });

        if (error) throw error;
        return data as KanbanItemData[];
    },

    async updateItemStatus(itemId: string | number, newStatus: string, newPosition: number) {
        const { error } = await supabase
            .from('kanban_items')
            .update({
                column_id: newStatus, // Assuming status matches column_id
                position: newPosition,
                updated_at: new Date().toISOString()
            })
            .eq('id', itemId);

        if (error) throw error;
    },

    async deleteItem(itemId: string | number) {
        const { error } = await supabase
            .from('kanban_items')
            .delete()
            .eq('id', itemId);

        if (error) throw error;
    },

    async addItem(item: Omit<KanbanItemData, 'id'>) {
        const { data, error } = await supabase
            .from('kanban_items')
            .insert({
                title: item.title,
                description: item.description,
                status: item.status,
                position: item.position
            })
            .select()
            .single();

        if (error) throw error;
        return data as KanbanItemData;
    },

    async updateItem(itemId: string | number, updates: Partial<Omit<KanbanItemData, 'id'>>) {
        const { error } = await supabase
            .from('kanban_items')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('id', itemId);

        if (error) throw error;
    }
};
