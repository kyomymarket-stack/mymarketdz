import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styles from './Kanban.module.css';
import { clsx } from 'clsx';
import { Trash2, Pencil } from 'lucide-react';

export interface KanbanItemData {
    id: string | number;
    title: string;
    description?: string;
    status: string;
    position: number;
    statusColor?: string;
}

interface ItemProps {
    item: KanbanItemData;
    onDelete?: (id: string | number) => void;
    onEdit?: (item: KanbanItemData) => void;
}

export const KanbanItem: React.FC<ItemProps> = ({ item, onDelete, onEdit }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={clsx(styles.card, isDragging && styles.cardDragging)}
        >
            {item.statusColor && (
                <div
                    className={styles.statusIndicator}
                    style={{ backgroundColor: item.statusColor }}
                />
            )}
            <div className={styles.cardTitle}>{item.title}</div>
            {item.description && (
                <div className={styles.cardField}>{item.description}</div>
            )}
            <div className={styles.cardActions}>
                {onEdit && (
                    <button
                        className={styles.editButton}
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(item);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        aria-label="Edit item"
                    >
                        <Pencil size={14} />
                    </button>
                )}
                {onDelete && (
                    <button
                        className={styles.deleteButton}
                        onClick={(e) => {
                            e.stopPropagation();
                            // prevent drag start if that's bound to click
                            onDelete(item.id);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        aria-label="Delete item"
                    >
                        <Trash2 size={14} />
                    </button>
                )}
            </div>
        </div>
    );
};
