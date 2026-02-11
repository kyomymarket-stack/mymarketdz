import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, ShoppingCart, ExternalLink, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function Apps() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const apps = [
        {
            id: 'google-sheets',
            title: t('apps.google_sheets.title'),
            description: t('apps.google_sheets.description'),
            icon: FileSpreadsheet,
            iconColor: 'text-green-600',
            bgColor: 'bg-green-50',
            status: 'available'
        },
        {
            id: 'abandoned-cart',
            title: t('apps.abandoned_cart.title'),
            description: t('apps.abandoned_cart.description'),
            icon: ShoppingCart,
            iconColor: 'text-purple-600',
            bgColor: 'bg-purple-50',
            status: 'available'
        },
        {
            id: 'whatsapp-recovery',
            title: t('whatsapp_recovery.title'),
            description: t('whatsapp_recovery.description'),
            icon: MessageCircle,
            iconColor: 'text-green-600',
            bgColor: 'bg-green-50',
            status: 'available'
        }
    ];

    return (
        <div className="flex flex-col gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                    {t('apps.title')}
                </h1>
                <p className="text-gray-500 max-w-2xl font-medium">
                    {t('apps.subtitle')}
                </p>
            </div>

            {/* Apps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {apps.map((app) => (
                    <div key={app.id} className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 p-8 flex flex-col gap-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-2xl ${app.bgColor} flex items-center justify-center ${app.iconColor} shadow-sm`}>
                                    <app.icon size={28} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 leading-tight">
                                        {app.title}
                                    </h3>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Available Now</span>
                                    </div>
                                </div>
                            </div>
                            <Button
                                className="rounded-full px-6 py-2 h-auto text-sm font-black bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-none shadow-none"
                                onClick={() => {
                                    if (app.id === 'abandoned-cart') navigate('/abandoned-orders');
                                    if (app.id === 'google-sheets') navigate('/google-sheets');
                                    if (app.id === 'whatsapp-recovery') navigate('/whatsapp-recovery');
                                }}
                            >
                                {t('apps.install')}
                            </Button>
                        </div>

                        <p className="text-gray-500 font-medium leading-relaxed">
                            {app.description}
                        </p>
                    </div>
                ))}

                {/* Coming Soon Card */}
                <div className="bg-gray-50 rounded-[1.5rem] border-2 border-dashed border-gray-200 p-8 flex flex-col justify-center text-center gap-4 opacity-50">
                    <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 mx-auto">
                        <ExternalLink size={20} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Custom Integrations</h3>
                        <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">Need a specific tool? We're building more integrations soon.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
