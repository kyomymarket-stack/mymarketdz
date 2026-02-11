import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { KanbanItem, EntityType, Lead, Order, Ticket } from '../lib/kanbanService';

interface KanbanCardProps {
    item: KanbanItem;
    entityType: EntityType;
    onCardClick?: (item: KanbanItem) => void;
}

// Type guards
function isLead(item: KanbanItem): item is Lead {
    return 'title' in item && 'company' in item || 'contact_name' in item;
}

function isOrder(item: KanbanItem): item is Order {
    return 'orderNumber' in item && 'totalAmount' in item;
}

function isTicket(item: KanbanItem): item is Ticket {
    return 'priority' in item && 'description' in item;
}

export default function KanbanCard({ item, entityType, onCardClick }: KanbanCardProps) {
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
        opacity: isDragging ? 0.5 : 1,
    };

    // Extract relevant fields based on entity type
    const getCardContent = () => {
        if (entityType === 'lead' && isLead(item)) {
            return {
                title: item.title,
                subtitle: item.company || item.contact_name,
                detail: item.value ? `$${item.value.toLocaleString()}` : null,
            };
        } else if (entityType === 'order' && isOrder(item)) {
            return {
                title: item.orderNumber,
                subtitle: `Customer #${item.customerId}`,
                detail: `$${item.totalAmount.toLocaleString()}`,
            };
        } else if (entityType === 'ticket' && isTicket(item)) {
            return {
                title: item.title,
                subtitle: `Priority: ${item.priority}`,
                detail: `Customer #${item.customerId}`,
            };
        }
        // Fallback
        return {
            title: 'Unknown Item',
            subtitle: null,
            detail: null,
        };
    };

    const { title, subtitle, detail } = getCardContent();

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`
        group bg-white rounded-lg border border-gray-200 p-3 mb-2
        hover:border-gray-300 hover:shadow-sm
        transition-all duration-150 ease-out
        cursor-pointer
        ${isDragging ? 'shadow-lg ring-2 ring-blue-400 ring-opacity-50' : ''}
      `}
            onClick={() => onCardClick?.(item)}
        >
            <div className="flex items-start gap-2">
                {/* Drag Handle */}
                <button
                    {...attributes}
                    {...listeners}
                    className="
            opacity-0 group-hover:opacity-100
            text-gray-400 hover:text-gray-600
            transition-opacity cursor-grab active:cursor-grabbing
            touch-none
            flex-shrink-0 mt-0.5
          "
                    onClick={(e) => e.stopPropagation()}
                >
                    <GripVertical className="w-4 h-4" />
                </button>

                {/* Card Content */}
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                        {title}
                    </h4>
                    {subtitle && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                            {subtitle}
                        </p>
                    )}
                    {detail && (
                        <p className="text-xs font-semibold text-gray-700 mt-1">
                            {detail}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
