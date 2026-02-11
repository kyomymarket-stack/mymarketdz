import React, { useEffect, useState } from 'react';
import { KanbanBoard } from '../components/kanban/Board';
import type { ColumnData } from '../components/kanban/Board';
import type { KanbanItemData } from '../components/kanban/Item';
import { ItemForm } from '../components/kanban/ItemForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { kanbanService } from '../lib/kanbanService';
import { Loader2, Plus } from 'lucide-react';

const KanbanPage: React.FC = () => {
    const [columns, setColumns] = useState<ColumnData[]>([]);
    const [items, setItems] = useState<KanbanItemData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<KanbanItemData | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Try to fetch from real service, otherwise use mock
                let cols, fetchedItems;
                try {
                    cols = await kanbanService.getColumns();
                    fetchedItems = await kanbanService.getItems();
                } catch (e) {
                    console.warn('Real service failed, using mock data for demo', e);
                    cols = [
                        { id: 'new', title: 'New' },
                        { id: 'in_progress', title: 'In Progress' },
                        { id: 'completed', title: 'Completed' },
                    ];
                    fetchedItems = [
                        { id: 1, title: 'Lead: John Doe', description: 'Interested in Premium Plan', status: 'new', position: 0 },
                        { id: 2, title: 'Order: #1234', description: 'Pending Payment', status: 'in_progress', position: 0 },
                        { id: 3, title: 'Ticket: UI Bug', description: 'Broken alignment in Arabic', status: 'completed', position: 0 },
                    ];
                }
                setColumns(cols);
                setItems(fetchedItems);
            } catch {
                setError('Failed to load board data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleUpdateItem = async (updatedItem: KanbanItemData, newStatus: string, newPosition: number) => {
        try {
            await kanbanService.updateItemStatus(updatedItem.id, newStatus, newPosition);
            setItems(prev => prev.map(item =>
                item.id === updatedItem.id
                    ? { ...item, status: newStatus, position: newPosition }
                    : item
            ));
        } catch (err) {
            console.error('Persistence failed', err);
            throw err; // Re-throw for optimistic rollback in Board component
        }
    };

    const handleDeleteItem = async (itemId: string | number) => {
        if (!confirm('Are you sure you want to delete this item?')) return;

        // Optimistically remove from state
        const originalItems = [...items];
        setItems(prev => prev.filter(i => i.id !== itemId));

        try {
            await kanbanService.deleteItem(itemId);
        } catch (err) {
            console.error('Delete failed', err);
            // Revert state if failed
            setItems(originalItems);
            alert('Failed to delete item');
        }
    };

    const handleEditItem = (item: KanbanItemData) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const handleSaveItem = async (data: Omit<KanbanItemData, 'id'>) => {
        try {
            if (editingItem) {
                // Optimistically update local state
                setItems(prev => prev.map(i => i.id === editingItem.id ? { ...i, ...data, id: editingItem.id } : i));

                await kanbanService.updateItem(editingItem.id, data);
            } else {
                const newItem = await kanbanService.addItem(data);
                setItems(prev => [...prev, newItem]);
            }
            setIsModalOpen(false);
            setEditingItem(null);
        } catch (err) {
            console.error('Failed to save item', err);
            alert('Failed to save item');
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#f8fafc]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
                <h1 className="text-xl font-bold text-gray-800">Kanban Board</h1>
                <Button
                    onClick={() => {
                        setEditingItem(null);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                >
                    <Plus size={16} />
                    Add Task
                </Button>
            </div>

            <div style={{ height: 'calc(100vh - 180px)', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Loader2 className="animate-spin text-gray-400" size={48} />
                    </div>
                ) : error ? (
                    <div style={{ padding: '2rem', color: '#ef4444' }}>{error}</div>
                ) : (
                    <KanbanBoard
                        initialColumns={columns}
                        initialItems={items}
                        onItemUpdate={handleUpdateItem}
                        onItemDelete={handleDeleteItem}
                        onItemEdit={handleEditItem}
                    />
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingItem ? 'Edit Task' : 'New Task'}
            >
                <ItemForm
                    initialData={editingItem || undefined}
                    columns={columns}
                    onSubmit={handleSaveItem}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default KanbanPage;
