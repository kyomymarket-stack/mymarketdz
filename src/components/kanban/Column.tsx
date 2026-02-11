import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import styles from './Kanban.module.css';
import { KanbanItem } from './Item';
import type { KanbanItemData } from './Item';

interface ColumnProps {
    id: string;
    title: string;
    items: KanbanItemData[];
    onItemDelete?: (id: string | number) => void;
    onItemEdit?: (item: KanbanItemData) => void;
}

export const KanbanColumn: React.FC<ColumnProps> = ({ id, title, items, onItemDelete, onItemEdit }) => {
    const { setNodeRef } = useDroppable({ id });

    return (
        <div className={styles.column}>
            <div className={styles.columnHeader}>
                <h2 className={styles.columnTitle}>{title}</h2>
                <span className={styles.columnCount}>{items.length}</span>
            </div>

            <SortableContext
                id={id}
                items={items.map(item => item.id)}
                strategy={verticalListSortingStrategy}
            >
                <div ref={setNodeRef} className={styles.itemList}>
                    {items.map((item) => (
                        <KanbanItem
                            key={item.id}
                            item={item}
                            onDelete={onItemDelete}
                            onEdit={onItemEdit}
                        />
                    ))}
                    {items.length === 0 && <div className={styles.placeholder} />}
                </div>
            </SortableContext>
        </div>
    );
};
