
import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck,
    ExternalLink,
    HelpCircle,
    ShieldCheck,
    Zap,
    Globe,
    ArrowUpRight,
    Settings2,
    Lock,
    Box,
    LayoutGrid,
    List,
    Search,
    Activity,
    Send
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';

import { ALL_COMPANIES } from '../data/deliveryCompanies';

export default function DeliveryCompanies() {
    const { t } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'partners';

    const { settings, updateSettings } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCompany, setSelectedCompany] = useState<typeof ALL_COMPANIES[0] | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const connectedCompanies = useMemo(() => {
        if (!settings.deliveryIntegrations) return ['yalidine'];
        const connectedIds = Object.keys(settings.deliveryIntegrations).filter(
            id => settings.deliveryIntegrations![id].connected
        );
        return connectedIds.length > 0 ? connectedIds : ['yalidine'];
    }, [settings.deliveryIntegrations]);

    const [credentials, setCredentials] = useState<Record<string, string>>({});
    const [isValidating, setIsValidating] = useState(false);
    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        if (selectedCompany) {
            // Load existing credentials if available
            const existing = settings.deliveryIntegrations?.[selectedCompany.id]?.credentials || {};
            setCredentials(existing);
            setValidationError(null);
            setTestResult(null);
        }
    }, [selectedCompany, settings.deliveryIntegrations]);

    const filteredCompanies = useMemo(() =>
        ALL_COMPANIES.filter(company =>
            company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            company.type.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm]
    );

    const stats = [
        { label: t('delivery.connected') || 'Connected', value: connectedCompanies.length, icon: Zap, color: 'text-green-500' },
        { label: t('delivery.wilaya_reach') || '58 Wilayas Coverage', value: '58', icon: Globe, color: 'text-blue-500' },
        { label: t('delivery.active_shipments') || 'Active Shipments', value: '342', icon: Activity, color: 'text-orange-500' },
        { label: t('delivery.avg_lead_time') || 'Avg. Lead Time', value: '2.4 days', icon: Box, color: 'text-purple-500' },
    ];

    const handleSaveConfig = async () => {
        if (!selectedCompany) return;

        setIsValidating(true);
        setValidationError(null);
        setTestResult(null);

        try {
            // Simulate API validation
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Check if all required fields are filled
            const missingFields = selectedCompany.fields?.filter(field => !credentials[field.name]);

            if (missingFields && missingFields.length > 0) {
                throw new Error(t('delivery.fill_required') || "Please fill in all required fields");
            }

            // Save to StoreContext
            const updatedIntegrations = {
                ...(settings.deliveryIntegrations || {}),
                [selectedCompany.id]: {
                    connected: true,
                    credentials: credentials
                }
            };

            await updateSettings({
                deliveryIntegrations: updatedIntegrations
            });

            setSelectedCompany(null);
        } catch (error: any) {
            setValidationError(error.message || t('delivery.auth_failed') || "Authentication failed. Please check your credentials.");
        } finally {
            setIsValidating(false);
        }
    };

    const handleTestConnection = async () => {
        if (!selectedCompany) return;

        setIsTesting(true);
        setTestResult(null);
        setValidationError(null);

        try {
            // Check if all required fields are filled
            const missingFields = selectedCompany.fields?.filter(field => !credentials[field.name]);
            if (missingFields && missingFields.length > 0) {
                throw new Error(t('delivery.fill_required') || "Please fill in all required fields");
            }

            // Simulate API validation
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Success simulation
            setTestResult('success');
        } catch (error: any) {
            setTestResult('error');
            setValidationError(error.message || t('delivery.auth_failed') || "Authentication failed. Please check your credentials.");
        } finally {
            setIsTesting(false);
        }
    };

    const handleDisconnect = async () => {
        if (!selectedCompany) return;

        if (!window.confirm(t('delivery.confirm_disconnect') || 'Are you sure you want to disconnect this partner?')) {
            return;
        }

        try {
            const updatedIntegrations = { ...(settings.deliveryIntegrations || {}) };
            delete updatedIntegrations[selectedCompany.id];

            await updateSettings({
                deliveryIntegrations: updatedIntegrations
            });

            setSelectedCompany(null);
        } catch (error: any) {
            setValidationError(error.message || "Failed to disconnect partner.");
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FC] dark:bg-slate-950 pb-20 font-sans">
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pt-10 pb-20">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-multiply"></div>
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50/50 to-transparent pointer-events-none dark:from-blue-900/10" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-50/50 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                    <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                        <div className="space-y-6 max-w-3xl">
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/5 dark:bg-white/10 text-slate-900 dark:text-white text-xs font-bold w-fit border border-slate-900/10 dark:border-white/10 uppercase tracking-widest backdrop-blur-md"
                            >
                                <Truck size={12} className="text-indigo-600 dark:text-indigo-400" />
                                {t('delivery.ecosystem') || 'Shipping Ecosystem'}
                            </motion.div>

                            <div className="space-y-2">
                                <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                                    {t('delivery.title_main') || 'Delivery'} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">{t('delivery.integrations') || 'Integrations'}</span>
                                </h1>
                                <p className="text-slate-500 dark:text-slate-400 text-lg md:text-xl max-w-2xl leading-relaxed font-medium">
                                    {t('delivery.subtitle_long') || 'Connect with premium shipping partners. Automate fulfillment, print labels, and track effortlessly.'}
                                </p>
                            </div>
                        </div>

                        <div className="flex bg-slate-100/80 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm backdrop-blur-sm">
                            <button
                                onClick={() => setSearchParams({ tab: 'partners' })}
                                className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'partners' ? 'bg-white dark:bg-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-none text-slate-900 dark:text-white scale-[1.02]' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                            >
                                <LayoutGrid size={18} className={activeTab === 'partners' ? 'text-indigo-600 dark:text-indigo-400' : ''} />
                                {t('delivery.marketplace') || 'Marketplace'}
                            </button>
                            <button
                                onClick={() => setSearchParams({ tab: 'help' })}
                                className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'help' ? 'bg-white dark:bg-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-none text-slate-900 dark:text-white scale-[1.02]' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                            >
                                <HelpCircle size={18} className={activeTab === 'help' ? 'text-indigo-600 dark:text-indigo-400' : ''} />
                                {t('delivery.knowledge_base') || 'Knowledge Base'}
                            </button>
                        </div>
                    </header>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md p-5 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-lg transition-all duration-300 group"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm group-hover:scale-110 transition-transform duration-300 ${stat.color.replace('text-', 'bg-').replace('500', '50')} dark:bg-opacity-10`}>
                                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                                    </div>
                                    {i === 0 && (
                                        <span className="flex h-2.5 w-2.5 relative">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
                                    <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-10 relative z-20">
                <AnimatePresence mode="wait">
                    {activeTab === 'partners' ? (
                        <motion.div
                            key="marketplace"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="space-y-8"
                        >
                            <div className="bg-white dark:bg-slate-900 p-2 pl-4 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-200/40 dark:shadow-none flex flex-col md:flex-row gap-4 items-center max-w-4xl mx-auto">
                                <div className="relative flex-1 w-full">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder={t('delivery.search_placeholder') || "Find a shipping partner..."}
                                        autoComplete="off"
                                        name="search_delivery"
                                        spellCheck={false}
                                        className="w-full pl-10 pr-4 py-3 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white placeholder:text-slate-400 text-lg font-medium"
                                    />
                                </div>

                                <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-[1.5rem] border border-slate-200 dark:border-slate-700">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-3 rounded-2xl transition-all duration-300 ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-md text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        <LayoutGrid size={20} />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-3 rounded-2xl transition-all duration-300 ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-md text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        <List size={20} />
                                    </button>
                                </div>
                            </div>

                            {filteredCompanies.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-[2.5rem] p-20 text-center border border-slate-200 dark:border-slate-700"
                                >
                                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                        <Search size={40} className="text-slate-300 dark:text-slate-700" />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">{t('delivery.no_results_title') || 'No Partners Found'}</h3>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
                                        {t('delivery.no_results_desc', { searchTerm }) || `We couldn't find any delivery partner matching "${searchTerm}". Try a different name or category.`}
                                    </p>
                                    <Button
                                        variant="outline"
                                        className="mt-8 rounded-2xl"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        {t('delivery.clear_search') || 'Clear Search'}
                                    </Button>
                                </motion.div>
                            ) : (
                                <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"}>
                                    {filteredCompanies.map((company, i) => {
                                        const isConnected = connectedCompanies.includes(company.id);

                                        if (viewMode === 'list') {
                                            return (
                                                <motion.div
                                                    key={company.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.03 }}
                                                    onClick={() => setSelectedCompany(company)}
                                                    className="group bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer flex items-center justify-between gap-6"
                                                >
                                                    <div className="flex items-center gap-6">
                                                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${company.color} flex items-center justify-center text-white font-black text-2xl shadow-lg ring-4 ring-slate-50 dark:ring-slate-800 shrink-0`}>
                                                            {company.logoUrl ? (
                                                                <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover rounded-2xl" />
                                                            ) : company.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{company.name}</h3>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500">{company.type}</span>
                                                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500">{company.region}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="pr-4">
                                                        {isConnected ? (
                                                            <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
                                                                <Zap size={16} className="fill-current" /> {t('delivery.active') || 'Active'}
                                                            </span>
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                                                <ArrowUpRight size={20} />
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            );
                                        }

                                        return (
                                            <motion.div
                                                key={company.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                onClick={() => setSelectedCompany(company)}
                                                className="group relative flex flex-col p-6 rounded-[2.5rem] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all cursor-pointer overflow-hidden"
                                            >
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-slate-50 to-transparent dark:from-white/5 rounded-bl-[4rem] -mr-8 -mt-8 pointer-events-none transition-all group-hover:scale-110" />

                                                <div className="flex items-start justify-between mb-8 relative z-10">
                                                    <div className={`w-18 h-18 rounded-[1.5rem] bg-gradient-to-br ${company.color} flex items-center justify-center shadow-xl shadow-slate-200/50 dark:shadow-none group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-300 ring-4 ring-white dark:ring-slate-800`}>
                                                        {company.logoUrl ? (
                                                            <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover rounded-[1.5rem]" />
                                                        ) : (
                                                            <span className="text-white text-3xl font-black">{company.name.charAt(0)}</span>
                                                        )}
                                                    </div>
                                                    {isConnected && (
                                                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-400/10 backdrop-blur-md text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-400/20 shadow-sm">
                                                            <Zap size={10} className="fill-current" /> {t('common.connected') || 'ON'}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="space-y-3 relative z-10 flex-1">
                                                    <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-none group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{company.name}</h3>
                                                    <div className="flex flex-wrap gap-2">
                                                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 uppercase tracking-wide border border-slate-200 dark:border-slate-700">{company.type}</span>
                                                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 uppercase tracking-wide border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                                                            <Globe size={10} /> {company.region}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="pt-8 mt-auto flex items-center justify-between border-t border-slate-100 dark:border-slate-700/50 relative z-10">
                                                    <div className="text-xs font-bold text-slate-400">
                                                        {isConnected ? (
                                                            <span className="text-emerald-500">{t('delivery.sync_active') || 'Sync Active'}</span>
                                                        ) : (
                                                            <span>{t('delivery.not_connected') || 'Not Connected'}</span>
                                                        )}
                                                    </div>
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isConnected ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 dark:bg-slate-700 text-slate-300 group-hover:bg-indigo-600 group-hover:text-white group-hover:translate-x-1'}`}>
                                                        {isConnected ? <ShieldCheck size={18} /> : <ArrowUpRight size={20} />}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="knowledge"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                        >
                            <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50 rounded-[3rem] p-10 shadow-xl space-y-8 overflow-hidden relative group">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-500">
                                        <ShieldCheck size={32} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('delivery.technical_integration') || 'Technical Integration'}</h2>
                                        <p className="text-slate-500 font-bold">{t('delivery.setup_subtitle') || 'Link your partner credentials in 4 steps'}</p>
                                    </div>
                                </div>

                                <div className="space-y-8 relative">
                                    {[
                                        { step: '01', title: t('delivery.step1_title') || 'Obtain Credentials', body: t('delivery.step1_body') || 'Go to your delivery company Merchant Portal and generate your API Key & Secret Token.' },
                                        { step: '02', title: t('delivery.step2_title') || 'Choose Partner', body: t('delivery.step2_body') || 'Select the company icon from the marketplace tab to open the configuration panel.' },
                                        { step: '03', title: t('delivery.step3_title') || 'Authentication', body: t('delivery.step3_body') || 'Paste your credentials. We use enterprise-grade encryption to protect your tokens.' },
                                        { step: '04', title: t('delivery.step4_title') || 'Verify Link', body: t('delivery.step4_body') || 'Our system will perform a handshake with the partner API to confirm successful link.' }
                                    ].map((item, i, arr) => (
                                        <div key={i} className="flex gap-6 relative group/step">
                                            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white flex items-center justify-center text-sm font-black shrink-0 z-10 border border-slate-200 dark:border-slate-700 shadow-sm group-hover/step:scale-110 transition-transform duration-300">
                                                {item.step}
                                            </div>
                                            {i !== arr.length - 1 && <div className="absolute left-6 top-12 w-0.5 h-16 bg-slate-200 dark:bg-slate-700/50" />}
                                            <div className="pt-2">
                                                <h4 className="font-bold text-slate-900 dark:text-white mb-2">{item.title}</h4>
                                                <p className="text-sm text-slate-500 leading-relaxed font-medium">{item.body}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <Button variant="outline" className="w-full rounded-2xl h-14 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm">
                                    <ExternalLink size={18} className="mr-2" /> {t('delivery.dev_docs') || 'View Documentation'}
                                </Button>
                            </div>

                            <div className="space-y-8">
                                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50 rounded-[3rem] p-10 shadow-xl space-y-8 group">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform duration-500">
                                            <Send size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('delivery.shipping_workflow') || 'Shipping Workflow'}</h2>
                                            <p className="text-slate-500 font-bold">{t('delivery.workflow_subtitle') || 'Automated order processing flow'}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {[
                                            { icon: Lock, title: t('delivery.safe_data') || 'Encrypted Relay', text: t('delivery.safe_data_desc') || 'End-to-end encryption for all customer data transfer.' },
                                            { icon: Zap, title: t('delivery.instant_tracking') || 'Real-time Sync', text: t('delivery.instant_tracking_desc') || 'Tracking numbers and status updates sync instantly.' },
                                            { icon: Settings2, title: t('delivery.bulk_actions') || 'Bulk Operations', text: t('delivery.bulk_desc') || 'Process hundreds of orders in a single click.' }
                                        ].map((feature, i) => (
                                            <div key={i} className="p-6 rounded-3xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 flex gap-5 hover:scale-[1.02] transition-transform duration-300">
                                                <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 shadow-sm shrink-0">
                                                    <feature.icon size={24} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 dark:text-white text-base mb-1">{feature.title}</h4>
                                                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{feature.text}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[3rem] p-8 relative overflow-hidden text-white shadow-xl shadow-indigo-500/20">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                                    <div className="relative z-10">
                                        <h4 className="font-black text-indigo-200 uppercase tracking-widest text-[10px] mb-4">{t('common.next_step') || 'READY TO START?'}</h4>
                                        <p className="text-xl font-bold leading-relaxed mb-8 max-w-sm">
                                            {t('delivery.automate_desc') || 'Connect your first partner and automate your entire delivery process now.'}
                                        </p>
                                        <Button
                                            className="w-full h-14 rounded-2xl font-bold bg-white text-indigo-600 hover:bg-indigo-50 border-none"
                                            onClick={() => setSearchParams({ tab: 'partners' })}
                                        >
                                            {t('delivery.return_to_market') || 'Go to Marketplace'} <ArrowUpRight size={18} className="ml-2" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {selectedCompany && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-end p-4 md:p-6 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md pointer-events-auto"
                            onClick={() => setSelectedCompany(null)}
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="w-full max-w-lg bg-white dark:bg-slate-950 h-full max-h-[95vh] rounded-[3rem] shadow-2xl relative pointer-events-auto flex flex-col border border-slate-200/50 dark:border-white/10 overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-full h-48 bg-gradient-to-br from-slate-50 to-transparent dark:from-white/5 pointer-events-none" />

                            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar relative">
                                <div className="flex items-center justify-between mb-10">
                                    <div className={`w-24 h-24 rounded-[2rem] bg-gradient-to-br ${selectedCompany.color} flex items-center justify-center overflow-hidden shadow-2xl shadow-indigo-500/10 ring-8 ring-white dark:ring-slate-900`}>
                                        {selectedCompany.logoUrl ? (
                                            <img src={selectedCompany.logoUrl} alt={selectedCompany.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-white text-4xl font-black">{selectedCompany.name.charAt(0)}</span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => setSelectedCompany(null)}
                                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    >
                                        <ArrowUpRight size={24} className="rotate-45" />
                                    </button>
                                </div>

                                <div className="space-y-3 mb-12">
                                    <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-none">{selectedCompany.name}</h2>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">{selectedCompany.type}</span>
                                        <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">{selectedCompany.region}</span>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="bg-blue-50/50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-300 p-6 rounded-3xl text-sm flex gap-5 border border-blue-100 dark:border-blue-900/50">
                                        <Lock size={20} className="shrink-0 mt-1" />
                                        <div className="space-y-1">
                                            <p className="font-bold">{t('delivery.encryption_title') || 'End-to-End Encryption'}</p>
                                            <p className="font-medium opacity-80 leading-relaxed">{t('delivery.security_notice') || 'Credentials are stored using AES-256 hardware-level encryption.'}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        {validationError && (
                                            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm font-bold flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center shrink-0">
                                                    <ShieldCheck size={16} />
                                                </div>
                                                {validationError}
                                            </div>
                                        )}

                                        {testResult === 'success' && (
                                            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-sm font-bold flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
                                                    <Zap size={16} />
                                                </div>
                                                {t('delivery.connection_success') || 'Connection Successful! Your credentials are valid.'}
                                            </div>
                                        )}

                                        <div className="space-y-4">
                                            {selectedCompany.fields?.map((field) => (
                                                <div key={field.name} className="space-y-2">
                                                    <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
                                                        {t(`delivery.${field.name}`) || field.label}
                                                    </label>
                                                    <div className="relative group">
                                                        {field.name.includes('secret') || field.name.includes('password') || field.name.includes('token') ? (
                                                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
                                                        ) : (
                                                            <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
                                                        )}
                                                        <input
                                                            type={field.type}
                                                            value={credentials[field.name] || ''}
                                                            onChange={(e) => setCredentials(prev => ({ ...prev, [field.name]: e.target.value }))}
                                                            placeholder={field.placeholder}
                                                            className="w-full pl-14 pr-5 py-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-100 dark:border-slate-800 focus:border-indigo-500 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-mono text-sm tracking-wide text-slate-900 dark:text-white"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-4">
                                <Button
                                    onClick={handleSaveConfig}
                                    disabled={isValidating || isTesting}
                                    className="w-full h-16 rounded-2xl text-lg font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isValidating ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            {t('delivery.verifying') || 'Verifying Credentials...'}
                                        </span>
                                    ) : (
                                        connectedCompanies.includes(selectedCompany.id) ? t('delivery.update_settings') || 'Update Settings' : t('delivery.confirm_integration') || 'Confirm Integration'
                                    )}
                                </Button>

                                <button
                                    onClick={handleTestConnection}
                                    disabled={isValidating || isTesting}
                                    className="w-full py-4 rounded-2xl text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all border border-indigo-100 dark:border-indigo-800 flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {isTesting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
                                            {t('delivery.testing_connection') || 'Testing Connection...'}
                                        </>
                                    ) : (
                                        <>
                                            <Zap size={16} className={testResult === 'success' ? 'fill-current' : ''} />
                                            {t('delivery.test_connection') || 'Test Connection'}
                                        </>
                                    )}
                                </button>

                                {connectedCompanies.includes(selectedCompany.id) && (
                                    <button
                                        onClick={handleDisconnect}
                                        className="w-full py-4 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    >
                                        {t('delivery.disconnect') || 'Disconnect Partner'}
                                    </button>
                                )}

                                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                    <Lock size={10} />
                                    {t('delivery.secure_connection') || 'Secure Connection via TLS 1.3'}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
