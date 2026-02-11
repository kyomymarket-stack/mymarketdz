
import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
    Truck,
    Search,
    Edit2,
    CheckCircle2,
    XCircle,
    MoreHorizontal,
    TrendingUp,
    Globe,
    Activity,
    SearchX,
    Save,
    RotateCcw,
    Building2,
    Home
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ALGERIA_WILAYAS } from '../data/algeria_cities';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export default function ShippingRates() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { user } = useAuth();
    const { toast } = useToast();

    const [searchTerm, setSearchTerm] = useState('');
    const [filterState, setFilterState] = useState<'all' | 'active' | 'inactive'>('all');
    const [shippingTypeFilter, setShippingTypeFilter] = useState<'all' | 'home' | 'desk'>('all');
    const [wilayaOrderCounts, setWilayaOrderCounts] = useState<Record<string, number>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    // Local state for editing to avoid constant context updates
    const [localRates, setLocalRates] = useState<Record<string, { home: number; desk: number; active?: boolean }>>(
        settings.wilayaShippingRates || {}
    );

    useEffect(() => {
        const fetchStats = async () => {
            if (!user) return;
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .select('wilaya');

                if (error) throw error;

                const counts: Record<string, number> = {};
                data?.forEach((order: any) => {
                    if (order.wilaya) {
                        counts[order.wilaya] = (counts[order.wilaya] || 0) + 1;
                    }
                });
                setWilayaOrderCounts(counts);
            } catch (err) {
                console.error("Error fetching wilaya stats", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user]);

    const filteredWilayas = useMemo(() => {
        return ALGERIA_WILAYAS.filter(w => {
            const matchesSearch = w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.id.includes(searchTerm) ||
                w.ar_name.includes(searchTerm);

            const rate = localRates[w.name] || { home: settings.flatRateShipping, desk: settings.flatRateShippingDesk || settings.flatRateShipping, active: true };
            const isActive = rate.active !== false;

            const matchesFilter = filterState === 'all' ||
                (filterState === 'active' && isActive) ||
                (filterState === 'inactive' && !isActive);

            return matchesSearch && matchesFilter;
        });
    }, [searchTerm, filterState, localRates, settings]);

    const stats = useMemo(() => {
        const active = ALGERIA_WILAYAS.filter(w => (localRates[w.name]?.active !== false)).length;
        return {
            total: ALGERIA_WILAYAS.length,
            active: active,
            inactive: ALGERIA_WILAYAS.length - active
        };
    }, [localRates]);

    const handleRateChange = (wilayaName: string, field: 'home' | 'desk' | 'active', value: any) => {
        setLocalRates(prev => ({
            ...prev,
            [wilayaName]: {
                ...(prev[wilayaName] || {
                    home: settings.flatRateShipping,
                    desk: settings.flatRateShippingDesk || settings.flatRateShipping,
                    active: true
                }),
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({ wilayaShippingRates: localRates });
            toast(t('settings.shipping.saved_success') || 'Shipping rates updated successfully', 'success');
        } catch (err) {
            toast(t('common.error') || 'An error occurred', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        if (confirm(t('settings.shipping.reset_confirm') || 'Are you sure you want to reset all rates to default?')) {
            const reset: Record<string, any> = {};
            ALGERIA_WILAYAS.forEach(w => {
                reset[w.name] = {
                    home: settings.flatRateShipping,
                    desk: settings.flatRateShippingDesk || settings.flatRateShipping,
                    active: true
                };
            });
            setLocalRates(reset);
        }
    };

    if (loading && !user) return null;

    return (
        <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0f172a] pb-20">
            {/* Header Section */}
            <div className="bg-white dark:bg-[#1e293b] border-b border-gray-200 dark:border-gray-800 pt-8 pb-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-red-500/5 to-transparent pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 md:px-6 relative">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold w-fit border border-red-200 dark:border-red-800 uppercase tracking-widest mb-4">
                                <Truck size={14} />
                                Configuration Logistique
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                                Gestion des <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-black dark:from-red-500 dark:to-white">Wilayas de livraison</span>
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">
                                Personnalisez les tarifs et l'accessibilité de livraison pour chaque province algérienne.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                variant="secondary"
                                onClick={handleReset}
                                className="bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700 font-bold"
                            >
                                <RotateCcw size={18} className="mr-2" />
                                Réinitialiser
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-600/20"
                            >
                                {isSaving ? <Activity size={18} className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                                Enregistrer les modifications
                            </Button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12">
                        {[
                            { label: 'Total des wilayas', value: stats.total, icon: Globe, color: 'text-gray-600', bg: 'bg-gray-50' },
                            { label: 'Wilayas actives', value: stats.active, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
                            { label: 'Wilayas inactives', value: stats.inactive, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={cn(
                                    "p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4 transition-all hover:shadow-md",
                                    "bg-white dark:bg-slate-800/50"
                                )}
                            >
                                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg, "dark:bg-slate-900")}>
                                    <stat.icon size={24} className={stat.color} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{stat.value}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-8 relative z-10">
                <div className="bg-white dark:bg-[#1e293b] rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                    {/* Filters Bar */}
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Rechercher par nom ou code..."
                                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 focus:ring-2 focus:ring-red-500 outline-none transition-all font-medium"
                            />
                        </div>

                        <div className="flex flex-wrap gap-3 w-full md:w-auto">
                            <div className="flex items-center gap-2 p-1 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800">
                                <span className="text-xs font-bold text-gray-400 px-3 uppercase">État:</span>
                                {(['all', 'active', 'inactive'] as const).map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setFilterState(s)}
                                        className={cn(
                                            "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                                            filterState === s
                                                ? "bg-white dark:bg-slate-800 shadow-sm text-red-600"
                                                : "text-gray-500 hover:text-gray-700"
                                        )}
                                    >
                                        {s === 'all' ? 'Tous' : s === 'active' ? 'Actives' : 'Inactives'}
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center gap-2 p-1 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800">
                                <span className="text-xs font-bold text-gray-400 px-3 uppercase">Livraison:</span>
                                {(['all', 'home', 'desk'] as const).map(s => (
                                    <button
                                        key={s}
                                        onClick={() => setShippingTypeFilter(s)}
                                        className={cn(
                                            "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                                            shippingTypeFilter === s
                                                ? "bg-white dark:bg-slate-800 shadow-sm text-red-600"
                                                : "text-gray-500 hover:text-gray-700"
                                        )}
                                    >
                                        {s === 'all' ? 'Tous' : s === 'home' ? 'Domicile' : 'Bureau'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50 dark:bg-slate-900/50 text-gray-400 text-xs font-black uppercase tracking-widest border-b border-gray-100 dark:border-gray-800">
                                    <th className="px-6 py-4">Wilaya</th>
                                    <th className="px-6 py-4">Prix à domicile</th>
                                    <th className="px-6 py-4">Prix au bureau</th>
                                    <th className="px-6 py-4">Commandes reçues</th>
                                    <th className="px-6 py-4">État</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {filteredWilayas.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <div className="flex flex-col items-center gap-4 text-gray-400">
                                                <SearchX size={48} strokeWidth={1} />
                                                <p className="font-bold">Aucune wilaya trouvée correspondant à vos critères.</p>
                                                <Button variant="secondary" onClick={() => { setSearchTerm(''); setFilterState('all'); }}>Effacer les filtres</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredWilayas.map((w) => {
                                        const rate = localRates[w.name] || {
                                            home: settings.flatRateShipping,
                                            desk: settings.flatRateShippingDesk || settings.flatRateShipping,
                                            active: true
                                        };
                                        const orderCount = wilayaOrderCounts[w.name] || 0;

                                        return (
                                            <motion.tr
                                                key={w.id}
                                                layout
                                                className="group hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-900 flex items-center justify-center font-black text-gray-400 text-sm group-hover:scale-110 group-hover:bg-red-50 group-hover:text-red-600 transition-all">
                                                            {w.id.padStart(2, '0')}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                                {w.name}
                                                                <span className="text-gray-400 font-medium text-xs font-arabic">{w.ar_name}</span>
                                                            </div>
                                                            <button className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-tighter flex items-center gap-1 hover:underline mt-1">
                                                                <Edit2 size={10} />
                                                                gestion des bureaux de livraison
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="relative w-32 group/input">
                                                        <input
                                                            type="number"
                                                            value={rate.home}
                                                            onChange={(e) => handleRateChange(w.name, 'home', parseFloat(e.target.value) || 0)}
                                                            className="w-full pl-8 pr-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-transparent group-hover/input:border-gray-200 dark:group-hover/input:border-slate-700 focus:border-red-500/50 outline-none text-sm font-bold text-gray-900 dark:text-white transition-all transition-colors"
                                                        />
                                                        <Home size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">{settings.currency}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="relative w-32 group/input">
                                                        <input
                                                            type="number"
                                                            value={rate.desk}
                                                            onChange={(e) => handleRateChange(w.name, 'desk', parseFloat(e.target.value) || 0)}
                                                            className="w-full pl-8 pr-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-transparent group-hover/input:border-gray-200 dark:group-hover/input:border-slate-700 focus:border-red-500/50 outline-none text-sm font-bold text-gray-900 dark:text-white transition-all transition-colors"
                                                        />
                                                        <Building2 size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-300 uppercase">{settings.currency}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-black">
                                                            {orderCount}
                                                        </div>
                                                        {orderCount > 0 && <TrendingUp size={14} className="text-green-500 animate-bounce" />}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={rate.active ? 'active' : 'inactive'}
                                                        onChange={(e) => handleRateChange(w.name, 'active', e.target.value === 'active')}
                                                        className={cn(
                                                            "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border-2 outline-none transition-all cursor-pointer",
                                                            rate.active !== false
                                                                ? "bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                                                                : "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
                                                        )}
                                                    >
                                                        <option value="active">Active</option>
                                                        <option value="inactive">Inactive</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-900 transition-colors">
                                                        <MoreHorizontal size={20} />
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination or Summary */}
                    <div className="p-6 bg-gray-50/50 dark:bg-slate-900/50 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            Affichage de {filteredWilayas.length} wilayas sur {ALGERIA_WILAYAS.length}
                        </p>
                        <div className="flex gap-2">
                            <Button variant="secondary" size="sm" className="bg-white border-gray-200 text-xs font-bold">Précédent</Button>
                            <Button variant="secondary" size="sm" className="bg-white border-gray-200 text-xs font-bold">Suivant</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
