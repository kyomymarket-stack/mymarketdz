import { render, screen, fireEvent } from '@testing-library/react';
import { KanbanBoard } from './Board';
import type { ColumnData } from './Board';
import type { KanbanItemData } from './Item';
import { describe, it, expect, vi } from 'vitest';

describe('KanbanBoard', () => {
    const mockColumns: ColumnData[] = [
        { id: 'todo', title: 'To Do' },
        { id: 'done', title: 'Done' }
    ];

    const mockItems: KanbanItemData[] = [
        { id: '1', title: 'Task 1', status: 'todo', position: 0 },
        { id: '2', title: 'Task 2', status: 'done', position: 0 }
    ];

    it('renders columns and items', () => {
        render(
            <KanbanBoard
                initialColumns={mockColumns}
                initialItems={mockItems}
                onItemUpdate={async () => { }}
            />
        );

        expect(screen.getByText('To Do')).toBeInTheDocument();
        expect(screen.getByText('Done')).toBeInTheDocument();
        expect(screen.getByText('Task 1')).toBeInTheDocument();
        expect(screen.getByText('Task 2')).toBeInTheDocument();
    });

    it('calls onItemDelete when delete button is clicked', () => {
        const handleDelete = vi.fn();

        render(
            <KanbanBoard
                initialColumns={mockColumns}
                initialItems={mockItems}
                onItemUpdate={async () => { }}
                onItemDelete={handleDelete}
            />
        );

        // Find delete buttons. Since they might be hidden by CSS (opacity 0), we might need to check how to query them.
        // But functionally in JSDOM opacity doesn't prevent clicking usually unless hidden=true
        // The aria-label is "Delete item"
        const deleteButtons = screen.getAllByLabelText('Delete item');
        expect(deleteButtons).toHaveLength(2);

        // Click the first one (Task 1)
        fireEvent.click(deleteButtons[0]);

        expect(handleDelete).toHaveBeenCalledTimes(1);
        expect(handleDelete).toHaveBeenCalledWith('1');
    });

    it('does not render delete buttons if onItemDelete is not provided', () => {
        render(
            <KanbanBoard
                initialColumns={mockColumns}
                initialItems={mockItems}
                onItemUpdate={async () => { }}
            />
        );

        const deleteButtons = screen.queryAllByLabelText('Delete item');
        expect(deleteButtons).toHaveLength(0);
    });
});
