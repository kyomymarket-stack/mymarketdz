import { supabase } from './supabase';

export type EntityType = 'lead' | 'order' | 'ticket';

export interface KanbanColumn {
    id: string;
    entity_type: EntityType;
    title: string;
    status_value: string;
    position: number;
    color: string;
    created_at: string;
    updated_at: string;
}

export interface Lead {
    id: string;
    title: string;
    company?: string;
    contact_name?: string;
    email?: string;
    phone?: string;
    value?: number;
    status: string;
    position: number;
    user_id?: string;
    created_at: string;
    updated_at: string;
}

export interface Order {
    id: number;
    orderNumber: string;
    totalAmount: number;
    status: string;
    position: number;
    paymentMethod?: string;
    customerId: number;
    createdAt: string;
    updated_at?: string;
}

export interface Ticket {
    id: number;
    title: string;
    description: string;
    status: string;
    position: number;
    priority: string;
    customerId: number;
    assignedTo?: number;
    createdAt: string;
    updatedAt: string;
}

export type KanbanItem = Lead | Order | Ticket;

// Fetch columns for a specific entity type
export async function fetchKanbanColumns(entityType: EntityType): Promise<KanbanColumn[]> {
    const { data, error } = await supabase
        .from('kanban_columns')
        .select('*')
        .eq('entity_type', entityType)
        .order('position', { ascending: true });

    if (error) throw error;
    return data || [];
}

// Fetch items (leads, orders, or tickets)
export async function fetchKanbanItems(entityType: EntityType): Promise<KanbanItem[]> {
    const tableName = entityType === 'lead' ? 'leads' : entityType === 'order' ? 'Order' : 'Ticket';

    const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('position', { ascending: true });

    if (error) throw error;
    return data || [];
}

// Update item status and position (optimistic update)
export async function updateItemStatusAndPosition(
    entityType: EntityType,
    itemId: string | number,
    newStatus: string,
    newPosition: number
): Promise<void> {
    const tableName = entityType === 'lead' ? 'leads' : entityType === 'order' ? 'Order' : 'Ticket';

    const { error } = await supabase
        .from(tableName)
        .update({
            status: newStatus,
            position: newPosition,
            updated_at: new Date().toISOString()
        })
        .eq('id', itemId);

    if (error) throw error;
}

// Reorder items within the same column
export async function reorderItems(
    entityType: EntityType,
    items: Array<{ id: string | number; position: number }>
): Promise<void> {
    const tableName = entityType === 'lead' ? 'leads' : entityType === 'order' ? 'Order' : 'Ticket';

    // Batch update positions
    const updates = items.map(item =>
        supabase
            .from(tableName)
            .update({ position: item.position })
            .eq('id', item.id)
    );

    const results = await Promise.all(updates);
    const errors = results.filter(r => r.error);

    if (errors.length > 0) {
        throw new Error('Failed to reorder items');
    }
}

// Create a new lead
export async function createLead(lead: Partial<Lead>): Promise<Lead> {
    const { data, error } = await supabase
        .from('leads')
        .insert([lead])
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Delete an item
export async function deleteItem(entityType: EntityType, itemId: string | number): Promise<void> {
    const tableName = entityType === 'lead' ? 'leads' : entityType === 'order' ? 'Order' : 'Ticket';

    const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', itemId);

    if (error) throw error;
}
