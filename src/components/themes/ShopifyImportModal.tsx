import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    X,
    Upload,
    Link as LinkIcon,
    FileJson,
    Loader2,
    ShieldCheck,
    ArrowRight,
    ArrowLeft,
    Layers,
    Palette,
    Type,
    Layout,
    Code2,
    CloudDownload,
    Settings
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/utils';

interface ShopifyImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (data: any) => void;
}

export default function ShopifyImportModal({ isOpen, onClose, onImport }: ShopifyImportModalProps) {
    const { t, i18n } = useTranslation();
    const { toast } = useToast();
    const [importMethod, setImportMethod] = useState<'file' | 'url' | 'api'>('file');
    const [isImporting, setIsImporting] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [shopifyUrl, setShopifyUrl] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [apiPassword, setApiPassword] = useState('');
    const [storeName, setStoreName] = useState('');

    const isRTL = i18n.language === 'ar';

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            if (isRTL) document.documentElement.dir = 'rtl';
            else document.documentElement.dir = 'ltr';
        } else {
            document.body.style.overflow = 'unset';
            // Don't reset dir here as it might affect the whole app
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen, isRTL]);

    if (!isOpen) return null;

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        setImportProgress(0);

        try {
            const interval = setInterval(() => {
                setImportProgress(prev => {
                    if (prev >= 90) {
                        clearInterval(interval);
                        return prev;
                    }
                    return prev + 5;
                });
            }, 100);

            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const json = JSON.parse(event.target?.result as string);
                    clearInterval(interval);
                    setImportProgress(100);

                    setTimeout(() => {
                        onImport(json);
                        toast(t('shopify_import.success_file'), 'success');
                        onClose();
                    }, 800);
                } catch (error) {
                    clearInterval(interval);
                    toast(t('shopify_import.error_invalid_file'), 'error');
                    setIsImporting(false);
                    setImportProgress(0);
                }
            };
            reader.readAsText(file);
        } catch (error) {
            toast(t('shopify_import.error_import'), 'error');
            setIsImporting(false);
            setImportProgress(0);
        }
    };

    const handleUrlImport = async () => {
        if (!shopifyUrl) {
            toast(t('shopify_import.error_url'), 'error');
            return;
        }

        setIsImporting(true);
        setImportProgress(0);

        try {
            for (let i = 0; i <= 100; i += 5) {
                await new Promise(resolve => setTimeout(resolve, 100));
                setImportProgress(i);
            }

            toast(t('shopify_import.success_url'), 'success');
            onImport({ url: shopifyUrl });
            onClose();
        } catch (error) {
            toast(t('shopify_import.error_import_url'), 'error');
        } finally {
            setIsImporting(false);
            setImportProgress(0);
        }
    };

    const handleApiImport = async () => {
        if (!storeName || !apiKey || !apiPassword) {
            toast(t('shopify_import.error_api'), 'error');
            return;
        }

        setIsImporting(true);
        setImportProgress(0);

        try {
            for (let i = 0; i <= 100; i += 4) {
                await new Promise(resolve => setTimeout(resolve, 120));
                setImportProgress(i);
            }

            toast(t('shopify_import.success_api'), 'success');
            onImport({ storeName, apiKey });
            onClose();
        } catch (error) {
            toast(t('shopify_import.error_import_api'), 'error');
        } finally {
            setIsImporting(false);
            setImportProgress(0);
        }
    };

    const importFeatures = [
        { icon: Settings, label: t('shopify_import.theme_settings'), color: 'text-blue-500', bg: 'bg-blue-50' },
        { icon: Palette, label: t('shopify_import.color_schemes'), color: 'text-purple-500', bg: 'bg-purple-50' },
        { icon: Type, label: t('shopify_import.typography'), color: 'text-amber-500', bg: 'bg-amber-50' },
        { icon: Layout, label: t('shopify_import.layout_config'), color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { icon: Layers, label: t('shopify_import.section_templates'), color: 'text-rose-500', bg: 'bg-rose-50' },
        { icon: Code2, label: t('shopify_import.custom_code'), color: 'text-indigo-500', bg: 'bg-indigo-50' }
    ];

    return (
        <div className={cn("fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6", isRTL && "rtl")}>
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-2xl max-h-[95vh] overflow-hidden bg-white rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] flex flex-col border border-gray-100 animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="relative px-8 pt-10 pb-6 flex items-start justify-between z-10 border-b border-gray-50">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-[1.25rem] bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-200">
                            <CloudDownload className="text-white" size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-2">
                                {t('shopify_import.title')}
                            </h2>
                            <p className="text-gray-500 font-medium tracking-wide">
                                {t('shopify_import.subtitle')}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-400 hover:text-gray-900 transition-all"
                        aria-label={t('common.close')}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content Scroll Area */}
                <div className="flex-1 overflow-y-auto px-8 pb-10">
                    <div className="space-y-10 pt-8">
                        {/* Import Method Selection */}
                        <div className="space-y-4">
                            <label className="text-[11px] font-black text-emerald-600 uppercase tracking-[0.2em] px-1">
                                {t('shopify_import.import_method')}
                            </label>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: 'file', icon: Upload, label: t('shopify_import.upload_file') },
                                    { id: 'url', icon: LinkIcon, label: t('shopify_import.store_url') },
                                    { id: 'api', icon: FileJson, label: t('shopify_import.api_import') }
                                ].map((method) => (
                                    <button
                                        key={method.id}
                                        onClick={() => setImportMethod(method.id as any)}
                                        className={cn(
                                            "p-5 rounded-3xl border-2 transition-all duration-300 flex flex-col items-center gap-3",
                                            importMethod === method.id
                                                ? "border-emerald-500 bg-emerald-50"
                                                : "border-gray-100 hover:border-gray-200"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-12 h-12 rounded-2xl flex items-center justify-center",
                                            importMethod === method.id ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-400"
                                        )}>
                                            <method.icon size={24} />
                                        </div>
                                        <p className={cn(
                                            "text-xs font-black tracking-tight",
                                            importMethod === method.id ? "text-emerald-700" : "text-gray-500"
                                        )}>
                                            {method.label}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Import Method Content */}
                        <div className="space-y-8">
                            {importMethod === 'file' && (
                                <div className="space-y-6">
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept=".json,.zip"
                                            onChange={handleFileUpload}
                                            className="hidden"
                                            id="theme-file"
                                            disabled={isImporting}
                                        />
                                        <label
                                            htmlFor="theme-file"
                                            className="cursor-pointer flex flex-col items-center justify-center gap-4 py-16 px-8 rounded-[2rem] border-2 border-dashed border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all bg-gray-50/30"
                                        >
                                            <div className="w-20 h-20 rounded-[1.5rem] bg-white shadow-xl flex items-center justify-center">
                                                <Upload className="text-emerald-500" size={36} />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xl font-black text-gray-900 mb-2">
                                                    {t('shopify_import.upload_shopify_theme')}
                                                </p>
                                                <p className="text-sm text-gray-500 font-medium max-w-[280px] mx-auto">
                                                    {t('shopify_import.drop_file_here')}
                                                </p>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            )}

                            {importMethod === 'url' && (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">
                                                {t('shopify_import.shopify_store_url')}
                                            </label>
                                            <input
                                                type="text"
                                                value={shopifyUrl}
                                                onChange={(e) => setShopifyUrl(e.target.value)}
                                                placeholder={t('shopify_import.placeholder_url')}
                                                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 focus:bg-white focus:outline-none font-bold text-gray-900"
                                                disabled={isImporting}
                                            />
                                        </div>
                                        <Button
                                            onClick={handleUrlImport}
                                            disabled={isImporting || !shopifyUrl}
                                            className="w-full h-16 rounded-2xl font-black text-lg bg-emerald-600 hover:bg-emerald-700"
                                        >
                                            {isImporting ? (
                                                <span className="flex items-center gap-2">
                                                    <Loader2 className="animate-spin" size={24} />
                                                    {t('shopify_import.importing')} {importProgress}%
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    <CloudDownload size={22} />
                                                    {t('shopify_import.import_theme')}
                                                    {isRTL ? <ArrowLeft className="mr-2" size={20} /> : <ArrowRight className="ml-2" size={20} />}
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {importMethod === 'api' && (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">
                                                    {t('shopify_import.store_name')}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={storeName}
                                                    onChange={(e) => setStoreName(e.target.value)}
                                                    placeholder={t('shopify_import.placeholder_store')}
                                                    className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 font-bold"
                                                    disabled={isImporting}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">
                                                    {t('shopify_import.api_key')}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={apiKey}
                                                    onChange={(e) => setApiKey(e.target.value)}
                                                    placeholder={t('shopify_import.placeholder_api_key')}
                                                    className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 font-bold text-xs"
                                                    disabled={isImporting}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">
                                                {t('shopify_import.api_password')}
                                            </label>
                                            <input
                                                type="password"
                                                value={apiPassword}
                                                onChange={(e) => setApiPassword(e.target.value)}
                                                placeholder={t('shopify_import.placeholder_api_password')}
                                                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-emerald-500 font-bold"
                                                disabled={isImporting}
                                            />
                                        </div>
                                        <Button
                                            onClick={handleApiImport}
                                            disabled={isImporting || !storeName || !apiKey || !apiPassword}
                                            className="w-full h-16 rounded-2xl font-black text-xl bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            {isImporting ? (
                                                <span className="flex items-center gap-2">
                                                    <Loader2 className="animate-spin" size={24} />
                                                    {t('shopify_import.importing')} {importProgress}%
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    <CloudDownload size={22} />
                                                    {t('shopify_import.connect_import')}
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Progress Bar */}
                        {isImporting && (
                            <div className="space-y-2 pt-4 border-t border-gray-100">
                                <div className="flex justify-between items-end mb-2 px-1">
                                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{t('shopify_import.importing')}</span>
                                    <span className="text-2xl font-black text-emerald-600 leading-none">{importProgress}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500 transition-all duration-300 rounded-full animate-shimmer"
                                        style={{ width: `${importProgress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* What will be imported */}
                        <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <ShieldCheck size={18} className="text-emerald-500" />
                                {t('shopify_import.what_imported')}
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {importFeatures.map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", feature.bg, feature.color)}>
                                            <feature.icon size={20} />
                                        </div>
                                        <span className="text-[11px] font-bold text-gray-700">
                                            {feature.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
