import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { KanbanItemData } from './Item';
import type { ColumnData } from './Board';

interface ItemFormProps {
    initialData?: Partial<KanbanItemData>;
    columns: ColumnData[];
    onSubmit: (data: Omit<KanbanItemData, 'id'>) => void;
    onCancel: () => void;
}

export const ItemForm: React.FC<ItemFormProps> = ({ initialData, columns, onSubmit, onCancel }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [status, setStatus] = useState(initialData?.status || columns[0]?.id || 'new');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            title,
            description,
            status,
            position: initialData?.position || 0, // Default to top
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. Call Client"
            />

            <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-white/70">Description</label>
                <textarea
                    className="w-full px-3 py-2 bg-[#2a2a2a] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-h-[80px]"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Details about this task..."
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-white/70">Status</label>
                <select
                    className="w-full px-3 py-2 bg-[#2a2a2a] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    {columns.map(col => (
                        <option key={col.id} value={col.id}>{col.title}</option>
                    ))}
                </select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="ghost" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" variant="primary">
                    {initialData ? 'Update' : 'Create'}
                </Button>
            </div>
        </form>
    );
};
