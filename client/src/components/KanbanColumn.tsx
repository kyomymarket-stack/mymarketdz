import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanCard from './KanbanCard';
import type { KanbanItem, KanbanColumn as ColumnType, EntityType } from '../lib/kanbanService';

interface KanbanColumnProps {
    column: ColumnType;
    items: KanbanItem[];
    entityType: EntityType;
    className?: string;
}

export default function KanbanColumn({ column, items, entityType, className = '' }: KanbanColumnProps) {
    const { setNodeRef } = useDroppable({
        id: column.status_value,
        data: {
            type: 'Column',
            column,
        },
    });

    return (
        <div className={`flex flex-col w-72 h-full ${className}`}>
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                    <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: column.color }}
                    />
                    <h3 className="font-semibold text-gray-700 text-sm uppercas">
                        {column.title}
                    </h3>
                    <span className="text-xs text-gray-400 font-medium">
                        {items.length}
                    </span>
                </div>
            </div>

            {/* Droppable Area */}
            <div
                ref={setNodeRef}
                className="
          flex-1 bg-gray-50 rounded-xl p-2 
          border border-transparent
          transition-colors duration-200
        "
            >
                <SortableContext
                    items={items.map((item) => item.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="flex flex-col gap-2 min-h-[100px]">
                        {items.map((item) => (
                            <KanbanCard
                                key={item.id}
                                item={item}
                                entityType={entityType}
                            />
                        ))}
                    </div>
                </SortableContext>
            </div>
        </div>
    );
}
