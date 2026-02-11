import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Truck, Eye, EyeOff, Layout, Save, Loader2,
    Search, Shield, Palette, Smartphone, Calendar,
    MapPin, Clock, MessageSquare, AlertCircle, CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

type TabType = 'general' | 'display' | 'search' | 'statuses';

export default function OnlineStoreTracking() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('general');

    const [formData, setFormData] = useState({
        trackingPageEnabled: settings.trackingPageEnabled ?? true,
        trackingShowTotal: settings.trackingShowTotal ?? true,
        trackingShowItems: settings.trackingShowItems ?? true,
        trackingTitle: settings.trackingTitle || 'Track Your Order',
        trackingSubtitle: settings.trackingSubtitle || 'Enter your details to see the current status of your orders.',
        trackingSearchMethod: settings.trackingSearchMethod || 'phone',
        trackingShowTimeline: settings.trackingShowTimeline ?? true,
        trackingShowShippingAddress: settings.trackingShowShippingAddress ?? true,
        trackingShowEstimatedDelivery: settings.trackingShowEstimatedDelivery ?? false,
        trackingAllowSupportContact: settings.trackingAllowSupportContact ?? true,
        trackingSupportNumber: settings.trackingSupportNumber || '',
        trackingHideStatuses: settings.trackingHideStatuses || [],
    });

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings(formData);
            toast(t('common.success'), 'success');
        } catch (error) {
            toast(t('common.error'), 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const SectionHeader = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
        <div className="mb-6">
            <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-sm">
                    <Icon size={22} />
                </div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">{title}</h2>
            </div>
            <p className="text-sm text-gray-500 ml-12 font-medium">{description}</p>
        </div>
    );

    const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn("bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 p-6 sm:p-10 overflow-hidden relative", className)}
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/10 to-transparent" />
            <div className="relative z-10">{children}</div>
        </motion.div>
    );

    const ToggleRow = ({ enabled, onClick, label, description, icon: Icon }: { enabled: boolean, onClick: () => void, label: string, description: string, icon?: any }) => (
        <div className="flex items-center justify-between p-5 bg-gray-50/50 hover:bg-gray-50 rounded-2xl border border-gray-100 transition-colors group">
            <div className="flex items-center gap-4">
                {Icon && (
                    <div className={cn("p-2 rounded-lg transition-colors", enabled ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-400 group-hover:bg-gray-200/80")}>
                        <Icon size={18} />
                    </div>
                )}
                <div>
                    <p className="font-bold text-gray-900">{label}</p>
                    <p className="text-xs text-gray-500 font-medium">{description}</p>
                </div>
            </div>
            <button
                onClick={onClick}
                className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ring-offset-2 focus:ring-2 focus:ring-primary/20",
                    enabled ? "bg-primary" : "bg-gray-200"
                )}
            >
                <span className={cn(
                    "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out",
                    enabled ? "translate-x-5" : "translate-x-0"
                )} />
            </button>
        </div>
    );

    const tabs: { id: TabType, label: string, icon: any }[] = [
        { id: 'general', label: 'General', icon: Truck },
        { id: 'display', label: 'Interface', icon: Palette },
        { id: 'search', label: 'Search & Logic', icon: Search },
        { id: 'statuses', label: 'Statuses', icon: Clock },
    ];

    return (
        <div className="flex flex-col gap-8 p-4 sm:p-8 max-w-5xl mx-auto pb-32">
            {/* Premium Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">Storefront</span>
                        <div className="h-px w-8 bg-primary/20" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">
                        Order <span className="text-primary italic">Tracking</span>
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">Design a professional multi-method tracking experience for your customers.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        className="rounded-2xl h-12 px-6 font-bold text-gray-500 hover:text-gray-900"
                        onClick={() => window.open('/track', '_blank')}
                    >
                        <Eye size={18} className="mr-2" />
                        Preview
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all px-8 h-14 rounded-[1.25rem] text-base font-bold gap-2 min-w-[140px]"
                    >
                        {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                        {isSaving ? t('common.loading') : t('common.save')}
                    </Button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-1 p-1 bg-gray-100/80 rounded-2xl w-fit self-center sm:self-start">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap",
                            activeTab === tab.id
                                ? "bg-white text-primary shadow-sm"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                        )}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <AnimatePresence mode="wait">
                        {activeTab === 'general' && (
                            <Card key="general">
                                <SectionHeader
                                    icon={Truck}
                                    title="Core Feature"
                                    description="Toggle visibility and basic functionality of the tracking module."
                                />
                                <div className="space-y-4">
                                    <ToggleRow
                                        enabled={formData.trackingPageEnabled}
                                        onClick={() => handleChange('trackingPageEnabled', !formData.trackingPageEnabled)}
                                        label="Enable Public Tracking"
                                        description="Makes the tracking page accessible via your store header and direct URL."
                                        icon={Truck}
                                    />
                                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 text-amber-700">
                                        <AlertCircle className="shrink-0" size={20} />
                                        <p className="text-xs font-medium leading-relaxed">
                                            When enabled, a tracking icon will automatically appear in your store's navigation bar.
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {activeTab === 'display' && (
                            <Card key="display">
                                <SectionHeader
                                    icon={Palette}
                                    title="Interface Customization"
                                    description="Craft the visual narrative of your tracking page."
                                />
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <Input
                                                label="Page Hero Title"
                                                value={formData.trackingTitle}
                                                onChange={(e) => handleChange('trackingTitle', e.target.value)}
                                                placeholder="Track Your Order"
                                                icon={<Layout size={18} />}
                                                className="h-12 rounded-xl"
                                            />
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-black text-gray-500 uppercase tracking-wider ml-1">Hero Subtitle</label>
                                                <textarea
                                                    value={formData.trackingSubtitle}
                                                    onChange={(e) => handleChange('trackingSubtitle', e.target.value)}
                                                    className="w-full min-h-[100px] p-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm font-medium"
                                                    placeholder="Enter your details..."
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-xs font-black text-gray-500 uppercase tracking-wider ml-1">Element Visibility</label>
                                            <div className="space-y-3">
                                                <ToggleRow
                                                    enabled={formData.trackingShowTotal}
                                                    onClick={() => handleChange('trackingShowTotal', !formData.trackingShowTotal)}
                                                    label="Show Order Price"
                                                    description="Display total amount."
                                                    icon={CheckCircle2}
                                                />
                                                <ToggleRow
                                                    enabled={formData.trackingShowItems}
                                                    onClick={() => handleChange('trackingShowItems', !formData.trackingShowItems)}
                                                    label="Show Item List"
                                                    description="Display products ordered."
                                                    icon={CheckCircle2}
                                                />
                                                <ToggleRow
                                                    enabled={formData.trackingShowTimeline}
                                                    onClick={() => handleChange('trackingShowTimeline', !formData.trackingShowTimeline)}
                                                    label="Status Timeline"
                                                    description="Show progressive steps."
                                                    icon={Clock}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-px w-full bg-gray-100" />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <ToggleRow
                                            enabled={formData.trackingShowShippingAddress}
                                            onClick={() => handleChange('trackingShowShippingAddress', !formData.trackingShowShippingAddress)}
                                            label="Show Address"
                                            description="Display Wilaya and Commune."
                                            icon={MapPin}
                                        />
                                        <ToggleRow
                                            enabled={formData.trackingShowEstimatedDelivery}
                                            onClick={() => handleChange('trackingShowEstimatedDelivery', !formData.trackingShowEstimatedDelivery)}
                                            label="Est. Delivery Date"
                                            description="Show predicted arrival."
                                            icon={Calendar}
                                        />
                                    </div>
                                </div>
                            </Card>
                        )}

                        {activeTab === 'search' && (
                            <Card key="search">
                                <SectionHeader
                                    icon={Search}
                                    title="Search & Security"
                                    description="Define how customers find their orders."
                                />
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="text-xs font-black text-gray-500 uppercase tracking-wider ml-1">Search Method</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            {[
                                                { id: 'phone', label: 'Phone Number', icon: Smartphone, desc: 'Easiest for mobile users' },
                                                { id: 'order_number', label: 'Order ID', icon: Layout, desc: 'Professional & Secure' },
                                                { id: 'both', label: 'Flexible (Both)', icon: Search, desc: 'Max convenience' },
                                            ].map(method => (
                                                <button
                                                    key={method.id}
                                                    onClick={() => handleChange('trackingSearchMethod', method.id)}
                                                    className={cn(
                                                        "p-4 rounded-2xl border-2 text-left transition-all group",
                                                        formData.trackingSearchMethod === method.id
                                                            ? "border-primary bg-primary/5 shadow-md shadow-primary/5"
                                                            : "border-gray-100 hover:border-gray-200"
                                                    )}
                                                >
                                                    <method.icon className={cn("mb-3", formData.trackingSearchMethod === method.id ? "text-primary" : "text-gray-400")} size={24} />
                                                    <p className={cn("font-bold text-sm", formData.trackingSearchMethod === method.id ? "text-primary" : "text-gray-900")}>{method.label}</p>
                                                    <p className="text-[10px] text-gray-500 font-medium mt-1 leading-tight">{method.desc}</p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="h-px w-full bg-gray-100" />

                                    <div className="space-y-6">
                                        <ToggleRow
                                            enabled={formData.trackingAllowSupportContact}
                                            onClick={() => handleChange('trackingAllowSupportContact', !formData.trackingAllowSupportContact)}
                                            label="Support Quick-Link"
                                            description="Add a 'Talk to Support' button to orders."
                                            icon={MessageSquare}
                                        />
                                        <AnimatePresence>
                                            {formData.trackingAllowSupportContact && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <Input
                                                        label="WhatsApp / Support Phone"
                                                        value={formData.trackingSupportNumber}
                                                        onChange={(e) => handleChange('trackingSupportNumber', e.target.value)}
                                                        placeholder="0560..."
                                                        className="h-12 rounded-xl"
                                                        icon={<Smartphone size={18} />}
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {activeTab === 'statuses' && (
                            <Card key="statuses">
                                <SectionHeader
                                    icon={Clock}
                                    title="Status Management"
                                    description="Control which order states are exposed to the public."
                                />
                                <div className="space-y-6">
                                    <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-4">
                                        <div className="p-2 bg-blue-500/10 text-blue-600 rounded-lg shrink-0">
                                            <Shield size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-blue-900 text-sm">Status Visibility control</p>
                                            <p className="text-xs text-blue-700/80 font-medium leading-relaxed mt-1">
                                                By default, all statuses are shown. Uncheck statuses if you wish to hide internal processing steps from your customers.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map(status => {
                                            const isHidden = formData.trackingHideStatuses.includes(status);
                                            return (
                                                <button
                                                    key={status}
                                                    onClick={() => {
                                                        const newHidden = isHidden
                                                            ? formData.trackingHideStatuses.filter(s => s !== status)
                                                            : [...formData.trackingHideStatuses, status];
                                                        handleChange('trackingHideStatuses', newHidden);
                                                    }}
                                                    className={cn(
                                                        "flex items-center justify-between p-4 rounded-xl border transition-all",
                                                        isHidden
                                                            ? "bg-gray-100/50 border-gray-200 text-gray-400"
                                                            : "bg-white border-gray-100 text-gray-900 shadow-sm hover:border-primary/30"
                                                    )}
                                                >
                                                    <span className="text-xs font-bold uppercase tracking-wider">{status}</span>
                                                    {isHidden ? <EyeOff size={16} /> : <Eye size={16} className="text-primary" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </Card>
                        )}
                    </AnimatePresence>
                </div>

                {/* Live Tracking Page Preview (Simplified) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-8">
                        <div className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4 text-center">Live Preview</div>
                        <div className="bg-[#0a0a0a] rounded-[2.5rem] border-[8px] border-gray-900 shadow-2xl overflow-hidden aspect-[9/19] flex flex-col pt-12 relative">
                            {/* Phone Notch/Island */}
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-gray-900 rounded-full z-20" />

                            <div className="flex-1 overflow-y-auto px-4 custom-scrollbar">
                                <div className="mt-8 text-center pb-8 border-b border-white/5">
                                    <h3 className="text-xl font-black text-white leading-tight">{formData.trackingTitle}</h3>
                                    <p className="text-[10px] text-gray-500 mt-2 line-clamp-2 px-4">{formData.trackingSubtitle}</p>
                                </div>

                                <div className="mt-6 space-y-3">
                                    <div className="h-10 bg-white/5 rounded-xl border border-white/10 flex items-center px-3">
                                        <div className="w-3 h-3 rounded-full bg-white/20 mr-2" />
                                        <div className="h-2 w-20 bg-white/10 rounded" />
                                    </div>
                                    <div className="h-10 bg-primary rounded-xl flex items-center justify-center font-bold text-xs text-white shadow-lg shadow-primary/20">
                                        Track Order
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <div className="bg-white/5 rounded-2xl border border-white/5 p-4 relative overflow-hidden">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <div className="h-2 w-12 bg-white/20 rounded mb-2" />
                                                <div className="h-3 w-20 bg-white/50 rounded" />
                                            </div>
                                            {formData.trackingShowTotal && <div className="h-4 w-16 bg-primary/20 rounded" />}
                                        </div>

                                        {formData.trackingShowTimeline && (
                                            <div className="space-y-4 mt-6">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="flex gap-3">
                                                        <div className="relative flex flex-col items-center">
                                                            <div className={cn("w-2 h-2 rounded-full", i === 1 ? "bg-primary" : "bg-white/10")} />
                                                            {i < 3 && <div className="w-px flex-1 bg-white/5 my-1" />}
                                                        </div>
                                                        <div className="h-2 w-24 bg-white/5 rounded" />
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {formData.trackingAllowSupportContact && (
                                            <div className="mt-6 h-8 w-full bg-white/10 rounded-lg flex items-center justify-center gap-2">
                                                <MessageSquare size={12} className="text-white/40" />
                                                <span className="text-[10px] text-white/60 font-medium">Contact Support</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Home Indicator */}
                            <div className="h-1 w-24 bg-white/20 rounded-full mx-auto my-4" />
                        </div>
                        <p className="text-[10px] text-gray-500 text-center mt-6 font-medium uppercase tracking-widest bg-gray-50 py-2 rounded-full border border-gray-100 mx-8">
                            Render Engine v2.0
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
