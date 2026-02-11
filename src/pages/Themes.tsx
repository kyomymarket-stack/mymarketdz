import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Palette,
    Eye,
    Settings,
    Sparkles,
    ExternalLink,
    MoreHorizontal,
    Trash2,
    Copy,
    Download,
    History,
    CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import ThemeEditor from '../components/themes/ThemeEditor';
import ShopifyImportModal from '../components/themes/ShopifyImportModal';

export default function Themes() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isActionsOpen, setIsActionsOpen] = useState(false);
    const [isShopifyImportOpen, setIsShopifyImportOpen] = useState(false);

    // Editor State
    const [isCustomizing, setIsCustomizing] = useState(false);
    const [localSettings, setLocalSettings] = useState(settings);
    const [isSaving, setIsSaving] = useState(false);

    // Initialize localSettings from store
    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    // Check query param for direct access to customizer
    useEffect(() => {
        if (searchParams.get('action') === 'customize') {
            setIsCustomizing(true);
        }
    }, [searchParams]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings(localSettings);
            toast('Theme saved successfully', 'success');
            setIsCustomizing(false);
            navigate('/themes'); // Clear query params if any
        } catch (error) {
            console.error(error);
            toast('Failed to save theme', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setLocalSettings(settings); // Reset changes
        setIsCustomizing(false);
        navigate('/themes');
    };

    const handleShopifyImport = (data: any) => {
        console.log('Imported Shopify data:', data);
        // Process the imported theme data here
        // You could update settings, create a new theme, etc.
        toast('Shopify theme imported successfully!', 'success');
    };

    const themes = [
        {
            id: 'current',
            name: 'Ultra Premium (Current)',
            version: '2.4.1',
            lastSaved: '2 hours ago',
            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
            status: 'Live',
            isCurrent: true
        },
        {
            id: 'minimal',
            name: 'Minimalist Clean',
            version: '1.0.5',
            lastSaved: '3 days ago',
            image: 'https://images.unsplash.com/photo-1522542550221-31fd19251a00?auto=format&fit=crop&q=80&w=800',
            status: 'Draft',
            isCurrent: false
        },
        {
            id: 'modern',
            name: 'Modern Dark',
            version: '1.2.0',
            lastSaved: 'Jan 15, 2024',
            image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800',
            status: 'Draft',
            isCurrent: false
        }
    ];

    if (isCustomizing) {
        return (
            <ThemeEditor
                localSettings={localSettings}
                setLocalSettings={setLocalSettings}
                onSave={handleSave}
                isSaving={isSaving}
                onCancel={handleCancel}
            />
        );
    }

    return (
        <div className="flex flex-col gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                        <Palette size={16} />
                        {t('common.online_store')}
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">
                        {t('common.themes')}
                    </h1>
                    <p className="text-gray-500 max-w-md font-medium">
                        Manage your store's appearance. Customize your live theme or explore our premium library.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={() => window.open('/shop', '_blank')}
                        className="gap-2 font-bold"
                    >
                        <ExternalLink size={16} /> View Store
                    </Button>
                    <Button
                        className="gap-2 font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                        onClick={() => setIsCustomizing(true)}
                    >
                        <Settings size={16} /> {t('common.themes_customize')}
                    </Button>
                </div>
            </div>

            {/* Live Theme Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        Live theme
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wider">
                            <CheckCircle2 size={10} className="mr-1" /> Active
                        </span>
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-medium">Auto-saved 5m ago</span>
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden group">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3">
                        {/* Preview */}
                        <div className="lg:col-span-2 relative aspect-[16/10] bg-gray-50 overflow-hidden border-r border-gray-100">
                            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{ backgroundImage: `url(${themes[0].image})` }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6 text-white">
                                <p className="text-sm font-bold opacity-80 mb-1">Theme v2.4.1</p>
                                <h3 className="text-2xl font-black tracking-tight">{themes[0].name}</h3>
                            </div>
                        </div>

                        {/* Actions Panel */}
                        <div className="p-8 flex flex-col justify-between bg-white">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-1">{themes[0].name}</h3>
                                    <p className="text-xs text-gray-500 flex items-center gap-1.5 font-medium">
                                        <History size={12} /> Last saved: {themes[0].lastSaved}
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <Button
                                        className="w-full justify-center gap-2 h-12 rounded-xl font-bold bg-gray-900 hover:bg-black"
                                        onClick={() => setIsCustomizing(true)}
                                    >
                                        <Palette size={18} /> Customize Store
                                    </Button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            variant="outline"
                                            className="justify-center gap-2 h-11 rounded-xl text-xs font-bold"
                                            onClick={() => window.open('/shop', '_blank')}
                                        >
                                            <Eye size={16} /> Preview
                                        </Button>
                                        <div className="relative">
                                            <Button
                                                variant="outline"
                                                className="w-full justify-center gap-2 h-11 rounded-xl text-xs font-bold"
                                                onClick={() => setIsActionsOpen(!isActionsOpen)}
                                            >
                                                Actions <MoreHorizontal size={16} />
                                            </Button>

                                            {isActionsOpen && (
                                                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-10 animate-in fade-in slide-in-from-top-2">
                                                    <button className="w-full px-4 py-2 text-left text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                        <Copy size={14} /> Duplicate theme
                                                    </button>
                                                    <button className="w-full px-4 py-2 text-left text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                        <Download size={14} /> Download theme file
                                                    </button>
                                                    <div className="h-px bg-gray-50 my-1" />
                                                    <button className="w-full px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                        <Trash2 size={14} /> Remove theme
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-50 mt-auto">
                                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                    <div className="flex items-center gap-2 text-indigo-700 font-bold text-[10px] uppercase tracking-widest mb-1">
                                        <Sparkles size={12} /> AI Design Assistant
                                    </div>
                                    <p className="text-[11px] text-indigo-600/80 leading-relaxed font-medium">
                                        Let our AI expert optimize your layout for maximum conversions.
                                    </p>
                                    <button className="mt-2 text-[11px] font-black text-indigo-700 hover:underline">
                                        Boost My Conversion →
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Theme Library Section */}
            <div className="space-y-6 pt-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Theme library</h2>
                        <p className="text-sm text-gray-500 font-medium">Switch between your saved themes or explore new ones.</p>
                    </div>
                    <Button variant="outline" className="text-xs font-bold h-9">Explore Theme Store</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {themes.slice(1).map((theme) => (
                        <div key={theme.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
                            <div className="aspect-[4/3] relative overflow-hidden bg-gray-100">
                                <img
                                    src={theme.image}
                                    alt={theme.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <Button size="sm" className="bg-white text-black hover:bg-gray-100 font-bold">
                                        Publish
                                    </Button>
                                </div>
                            </div>
                            <div className="p-4 border-t border-gray-50 flex items-center justify-between">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900">{theme.name}</h4>
                                    <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{theme.lastSaved}</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="sm" className="px-2 h-8">
                                        <Eye size={14} />
                                    </Button>
                                    <Button variant="ghost" size="sm" className="px-2 h-8">
                                        <MoreHorizontal size={14} />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Add Theme Card */}
                    <button
                        onClick={() => setIsShopifyImportOpen(true)}
                        className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-8 gap-3 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                    >
                        <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors">
                            <Palette size={24} />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-bold text-gray-900">Add Theme</p>
                            <p className="text-xs text-gray-500 font-medium">Upload or select from store</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Bottom Info */}
            <div className="mt-10 p-6 rounded-[2rem] bg-gray-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] -mr-32 -mt-32" />
                <div className="relative z-10 space-y-2 text-center md:text-left">
                    <h3 className="text-xl font-black italic tracking-tighter">PREMIUM DESIGN CLUB</h3>
                    <p className="text-gray-400 text-sm max-w-sm font-medium">Get access to exclusive themes designed by conversion experts.</p>
                </div>
                <Button className="relative z-10 bg-white text-black hover:bg-gray-100 font-black px-8 py-6 rounded-2xl text-lg shadow-xl hover:scale-105 transition-transform">
                    UPGRADE NOW
                </Button>
            </div>

            {/* Shopify Import Modal */}
            <ShopifyImportModal
                isOpen={isShopifyImportOpen}
                onClose={() => setIsShopifyImportOpen(false)}
                onImport={handleShopifyImport}
            />
        </div>
    );
}
