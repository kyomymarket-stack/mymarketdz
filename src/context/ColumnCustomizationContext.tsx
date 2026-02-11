import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface ColumnConfig {
    id: string;
    label: string;
    visible: boolean;
    order: number;
    width?: string;
}

export interface TableColumnConfig {
    [tableName: string]: ColumnConfig[];
}

interface ColumnCustomizationContextType {
    getColumns: (tableName: string) => ColumnConfig[];
    updateColumns: (tableName: string, columns: ColumnConfig[]) => void;
    resetColumns: (tableName: string) => void;
    toggleColumnVisibility: (tableName: string, columnId: string) => void;
    reorderColumns: (tableName: string, columnIds: string[]) => void;
}

const ColumnCustomizationContext = createContext<ColumnCustomizationContextType | undefined>(undefined);

export const useColumnCustomization = () => {
    const context = useContext(ColumnCustomizationContext);
    if (!context) {
        throw new Error('useColumnCustomization must be used within a ColumnCustomizationProvider');
    }
    return context;
};

interface ColumnCustomizationProviderProps {
    children: ReactNode;
}

export const ColumnCustomizationProvider: React.FC<ColumnCustomizationProviderProps> = ({ children }) => {
    const [columnConfigs, setColumnConfigs] = useState<TableColumnConfig>(() => {
        try {
            const savedConfigs = localStorage.getItem('tableColumnConfigs');
            return savedConfigs ? JSON.parse(savedConfigs) : {};
        } catch (error) {
            console.error('Failed to parse saved column configs:', error);
            return {};
        }
    });

    // Save column configurations to localStorage whenever they change
    useEffect(() => {
        if (Object.keys(columnConfigs).length > 0) {
            localStorage.setItem('tableColumnConfigs', JSON.stringify(columnConfigs));
        }
    }, [columnConfigs]);

    const getColumns = (tableName: string): ColumnConfig[] => {
        return columnConfigs[tableName] || [];
    };

    const updateColumns = (tableName: string, columns: ColumnConfig[]) => {
        setColumnConfigs(prev => ({
            ...prev,
            [tableName]: columns
        }));
    };

    const resetColumns = (tableName: string) => {
        setColumnConfigs(prev => {
            const newConfigs = { ...prev };
            delete newConfigs[tableName];
            return newConfigs;
        });
        // We don't need to manually remove from localStorage here because the useEffect 
        // will update the entire 'tableColumnConfigs' item with the new state
    };

    const toggleColumnVisibility = (tableName: string, columnId: string) => {
        setColumnConfigs(prev => {
            const currentColumns = prev[tableName] || [];
            const updatedColumns = currentColumns.map(col =>
                col.id === columnId ? { ...col, visible: !col.visible } : col
            );
            return {
                ...prev,
                [tableName]: updatedColumns
            };
        });
    };

    const reorderColumns = (tableName: string, columnIds: string[]) => {
        setColumnConfigs(prev => {
            const currentColumns = prev[tableName] || [];
            const reorderedColumns = columnIds.map((id, index) => {
                const col = currentColumns.find(c => c.id === id);
                return col ? { ...col, order: index } : null;
            }).filter((col): col is ColumnConfig => col !== null);

            return {
                ...prev,
                [tableName]: reorderedColumns
            };
        });
    };

    const contextValue = React.useMemo(() => ({
        getColumns,
        updateColumns,
        resetColumns,
        toggleColumnVisibility,
        reorderColumns
    }), [columnConfigs]);

    return (
        <ColumnCustomizationContext.Provider value={contextValue}>
            {children}
        </ColumnCustomizationContext.Provider>
    );
};
