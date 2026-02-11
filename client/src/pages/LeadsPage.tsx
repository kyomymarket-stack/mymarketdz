import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Filter } from 'lucide-react';
import KanbanBoard from '../components/KanbanBoard';

export default function LeadsPage() {
    const { t } = useTranslation();

    return (
        <div className="h-[calc(100vh-theme(spacing.32))] flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('leads.title', 'Leads Pipeline')}</h1>
                    <p className="text-gray-500 text-sm mt-1">{t('leads.subtitle', 'Manage your sales pipeline and track deals.')}</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                        <Filter className="w-4 h-4 mr-2" />
                        {t('common.filter', 'Filter')}
                    </button>
                    <button className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors">
                        <Plus className="w-4 h-4 mr-2" />
                        {t('leads.new', 'New Lead')}
                    </button>
                </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
                <KanbanBoard entityType="lead" />
            </div>
        </div>
    );
}
