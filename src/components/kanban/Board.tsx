import React, { useState, useEffect } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import type {
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import styles from './Kanban.module.css';
import { KanbanColumn } from './Column';
import { KanbanItem } from './Item';
import type { KanbanItemData } from './Item';

export interface ColumnData {
    id: string;
    title: string;
}

interface BoardProps {
    initialColumns: ColumnData[];
    initialItems: KanbanItemData[];
    onItemUpdate: (item: KanbanItemData, newStatus: string, newPosition: number) => Promise<void>;
    onItemDelete?: (id: string | number) => Promise<void>;
    onItemEdit?: (item: KanbanItemData) => void;
}

export const KanbanBoard: React.FC<BoardProps> = ({
    initialColumns,
    initialItems,
    onItemUpdate,
    onItemDelete,
    onItemEdit
}) => {
    const [items, setItems] = useState<KanbanItemData[]>(initialItems);
    const [activeId, setActiveId] = useState<string | number | null>(null);

    // Update internal state when initialItems change (e.g. after a delete in parent)
    useEffect(() => {
        setItems(initialItems);
    }, [initialItems]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const findColumn = (id: string | number) => {
        // If id matches a column id directly
        if (initialColumns.find(col => col.id === id)) return id as string;

        // Find item's column
        const item = items.find(i => i.id === id);
        return item ? item.status : null;
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeColumn = findColumn(activeId);
        const overColumn = findColumn(overId);

        if (!activeColumn || !overColumn || activeColumn === overColumn) {
            return;
        }

        setItems((prev) => {
            const activeItem = prev.find(i => i.id === activeId);
            if (!activeItem) return prev;

            // const overItems = prev.filter(i => i.status === overColumn);

            // Update the item status and move it in the list (this is a simplified optimistic move)
            return prev.map(item => {
                if (item.id === activeId) {
                    return { ...item, status: overColumn };
                }
                return item;
            });
        });
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeColumn = findColumn(activeId);
        const overColumn = findColumn(overId);

        if (!activeColumn || !overColumn) return;

        const activeIndex = items.findIndex(i => i.id === activeId);
        const overIndex = items.findIndex(i => i.id === overId);

        if (activeId !== overId) {
            setItems((prev) => {
                const result = arrayMove(prev, activeIndex, overIndex);
                // Persist change
                const movedItem = result[overIndex];
                onItemUpdate(movedItem, overColumn, overIndex).catch(() => {
                    // Rollback on failure (simplified: just log and reload or alert)
                    console.error('Failed to update item position');
                    setItems(initialItems);
                });
                return result;
            });
        } else if (activeColumn !== findColumn(activeId)) {
            // Item was moved to an empty column
            const movedItem = items[activeIndex];
            onItemUpdate(movedItem, overColumn, 0);
        }
    };

    const activeItem = activeId ? items.find(i => i.id === activeId) : null;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className={styles.boardContainer}>
                {initialColumns.map((col) => (
                    <KanbanColumn
                        key={col.id}
                        id={col.id}
                        title={col.title}
                        items={items
                            .filter((item) => item.status === col.id)
                            .sort((a, b) => a.position - b.position)}
                        onItemDelete={onItemDelete}
                        onItemEdit={onItemEdit}
                    />
                ))}
            </div>

            <DragOverlay dropAnimation={{
                sideEffects: defaultDropAnimationSideEffects({
                    styles: {
                        active: {
                            opacity: '0.5',
                        },
                    },
                }),
            }}>
                {activeItem ? <KanbanItem item={activeItem} /> : null}
            </DragOverlay>
        </DndContext>
    );
};
