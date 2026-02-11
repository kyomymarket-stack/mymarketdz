import React, { useState } from 'react';
import { Settings, Eye, EyeOff, GripVertical, RotateCcw, X } from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useColumnCustomization, type ColumnConfig } from '../context/ColumnCustomizationContext';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/utils';

interface ColumnCustomizerProps {
    tableName: string;
    defaultColumns: ColumnConfig[];
}

export const ColumnCustomizer: React.FC<ColumnCustomizerProps> = ({ tableName, defaultColumns }) => {
    const { t } = useTranslation();
    const { getColumns, updateColumns, resetColumns } = useColumnCustomization();
    const [isOpen, setIsOpen] = useState(false);

    // Get current columns or use defaults
    const currentColumns = getColumns(tableName);
    const columns = currentColumns.length > 0 ? currentColumns : defaultColumns;

    const handleToggleVisibility = (columnId: string) => {
        // Ensure at least one column remains visible
        const visibleCount = columns.filter(col => col.visible).length;
        const column = columns.find(col => col.id === columnId);

        if (visibleCount === 1 && column?.visible) {
            return; // Don't allow hiding the last visible column
        }

        const updatedColumns = columns.map(col =>
            col.id === columnId ? { ...col, visible: !col.visible } : col
        );
        updateColumns(tableName, updatedColumns);
    };

    const handleReorder = (newOrder: ColumnConfig[]) => {
        const reorderedColumns = newOrder.map((col, index) => ({
            ...col,
            order: index
        }));
        updateColumns(tableName, reorderedColumns);
    };

    const handleReset = () => {
        resetColumns(tableName);
        updateColumns(tableName, defaultColumns);
    };

    const visibleColumnsCount = columns.filter(col => col.visible).length;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-xl border transition-all font-bold text-sm",
                    isOpen
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 shadow-sm hover:shadow"
                )}
                title={t('common.customize_columns', { defaultValue: 'Customize Columns' })}
            >
                <Settings size={16} className={isOpen ? "rotate-90 transition-transform" : "transition-transform"} />
                <span className="hidden sm:inline">{t('common.columns', { defaultValue: 'Columns' })}</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-gray-100 text-[10px] font-black text-gray-600">
                    {visibleColumnsCount}
                </span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-40"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Popover */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-2xl z-50 overflow-hidden"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                                <div className="flex items-center gap-2">
                                    <Settings size={16} className="text-gray-500" />
                                    <h3 className="text-sm font-black text-gray-900">
                                        {t('common.customize_columns', { defaultValue: 'Customize Columns' })}
                                    </h3>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={handleReset}
                                        className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
                                        title={t('common.reset', { defaultValue: 'Reset' })}
                                    >
                                        <RotateCcw size={14} />
                                    </button>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Column List */}
                            <div className="p-2 max-h-96 overflow-y-auto custom-scrollbar">
                                <Reorder.Group axis="y" values={columns} onReorder={handleReorder} className="space-y-1">
                                    {columns.map((column) => (
                                        <Reorder.Item
                                            key={column.id}
                                            value={column}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-move",
                                                column.visible
                                                    ? "bg-blue-50/50 hover:bg-blue-50 border border-blue-100"
                                                    : "bg-gray-50/50 hover:bg-gray-100 border border-gray-100"
                                            )}
                                        >
                                            {/* Drag Handle */}
                                            <div className="text-gray-400 cursor-grab active:cursor-grabbing">
                                                <GripVertical size={16} />
                                            </div>

                                            {/* Column Label */}
                                            <div className="flex-1 min-w-0">
                                                <span className={cn(
                                                    "text-sm font-bold truncate block",
                                                    column.visible ? "text-gray-900" : "text-gray-400"
                                                )}>
                                                    {column.label}
                                                </span>
                                            </div>

                                            {/* Visibility Toggle */}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleToggleVisibility(column.id);
                                                }}
                                                className={cn(
                                                    "p-2 rounded-lg transition-all",
                                                    column.visible
                                                        ? "text-blue-600 hover:bg-blue-100"
                                                        : "text-gray-400 hover:bg-gray-200"
                                                )}
                                                title={column.visible ? t('common.hide', { defaultValue: 'Hide' }) : t('common.show', { defaultValue: 'Show' })}
                                            >
                                                {column.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                                            </button>
                                        </Reorder.Item>
                                    ))}
                                </Reorder.Group>
                            </div>

                            {/* Footer */}
                            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                                <p className="text-[11px] text-gray-500 font-medium flex items-center gap-1.5">
                                    <GripVertical size={12} className="text-gray-400" />
                                    {t('common.drag_to_reorder', { defaultValue: 'Drag to reorder columns' })}
                                </p>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
