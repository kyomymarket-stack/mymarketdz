import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart,
    FormInput,
    User,
    Phone,
    Mail,
    MapPin,
    MessageSquare,
    Briefcase,
    Sparkles,
    Loader2,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Eye,
    ShieldCheck
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

export default function OnlineStoreCheckoutSettings() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);

    // Form Field States
    const [fieldSettings, setFieldSettings] = useState({
        requireEmail: settings.checkoutRequireEmail ?? false,
        requirePhone: settings.checkoutRequirePhone ?? true,
        requireAddress: settings.checkoutRequireAddress ?? true,
        showOrderNotes: settings.checkoutShowOrderNotes ?? true,
        showCartDrawer: settings.checkoutShowCartDrawer ?? true,
        enableHiring: settings.checkoutEnableHiring ?? false
    });

    const handleChange = (field: string, value: any) => {
        setFieldSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                checkoutRequireEmail: fieldSettings.requireEmail,
                checkoutRequirePhone: fieldSettings.requirePhone,
                checkoutRequireAddress: fieldSettings.requireAddress,
                checkoutShowOrderNotes: fieldSettings.showOrderNotes,
                checkoutShowCartDrawer: fieldSettings.showCartDrawer,
                checkoutEnableHiring: fieldSettings.enableHiring
            });
            toast(t('common.success'), 'success');
        } catch (error) {
            toast(t('common.error'), 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const SectionHeader = ({ icon: Icon, title, description, badge }: { icon: any, title: string, description: string, badge?: string }) => (
        <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                        <div className="relative p-3 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl text-primary border border-primary/20 shadow-inner">
                            <Icon size={24} strokeWidth={2.5} />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-gray-900 tracking-tight leading-none mb-1.5">{title}</h2>
                        <p className="text-sm text-gray-500 font-medium">{description}</p>
                    </div>
                </div>
                {badge && (
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                        {badge}
                    </span>
                )}
            </div>
        </div>
    );

    const Card = ({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className={cn(
                "group relative bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/40 shadow-2xl shadow-gray-200/50 p-8 sm:p-10 overflow-hidden",
                "hover:shadow-primary/5 hover:border-primary/20 transition-all duration-500",
                className
            )}
        >
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10">{children}</div>
        </motion.div>
    );

    const FieldToggle = ({ label, description, icon: Icon, value, onChange, options }: {
        label: string,
        description: string,
        icon: any,
        value: boolean,
        onChange: (v: boolean) => void,
        options?: { true: string, false: string }
    }) => (
        <div className="flex items-center justify-between p-5 bg-gray-50/50 hover:bg-white border border-gray-100 rounded-[2rem] transition-all group/field">
            <div className="flex items-center gap-4">
                <div className={cn(
                    "p-3 rounded-2xl transition-all duration-300",
                    value ? "bg-primary/10 text-primary shadow-sm" : "bg-gray-100 text-gray-400"
                )}>
                    <Icon size={20} />
                </div>
                <div>
                    <p className="text-sm font-bold text-gray-900">{label}</p>
                    <p className="text-[11px] text-gray-500 font-medium">{description}</p>
                </div>
            </div>
            <div className="flex bg-gray-100/50 p-1 rounded-xl border border-gray-100">
                <button
                    onClick={() => onChange(true)}
                    className={cn(
                        "px-4 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all",
                        value ? "bg-white shadow-md text-primary" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    {options?.true || t('checkout_settings_page.required')}
                </button>
                <button
                    onClick={() => onChange(false)}
                    className={cn(
                        "px-4 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all",
                        !value ? "bg-white shadow-md text-primary" : "text-gray-400 hover:text-gray-600"
                    )}
                >
                    {options?.false || t('checkout_settings_page.optional')}
                </button>
            </div>
        </div>
    );

    return (
        <div className="relative min-h-screen bg-[#fcfcfd]">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="relative z-10 flex flex-col gap-10 p-6 sm:p-12 max-w-7xl mx-auto pb-32">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 py-4">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg shadow-primary/20">
                                Conversion Engine
                            </div>
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center overflow-hidden">
                                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40" />
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-4">
                                Purchase <span className="text-primary italic">Flow</span>
                            </h1>
                            <p className="text-lg text-gray-500 font-medium max-w-xl">
                                Optimize the transition from visitor to customer with high-conversion checkout logic.
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-4"
                    >
                        <Button
                            onClick={handleSave}
                            disabled={isSaving}
                            className={cn(
                                "group relative overflow-hidden bg-gray-900 hover:bg-black text-white px-10 py-8 rounded-[2rem] text-lg font-black transition-all duration-500",
                                "shadow-2xl shadow-gray-200 hover:shadow-primary/20 hover:-translate-y-1 active:translate-y-0",
                                isSaving ? "opacity-90" : ""
                            )}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative flex items-center gap-3">
                                {isSaving ? (
                                    <Loader2 className="animate-spin" size={24} />
                                ) : (
                                    <Sparkles className="text-primary group-hover:scale-125 transition-transform" size={24} />
                                )}
                                <span>{isSaving ? t('common.loading') : t('common.save')}</span>
                                <ArrowRight size={20} className="ml-2 group-hover:translate-x-2 transition-transform opacity-50" />
                            </div>
                        </Button>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Data Capture Logic */}
                    <div className="xl:col-span-2 space-y-8">
                        <Card delay={0.1}>
                            <SectionHeader
                                icon={FormInput}
                                title="Data Collection Architecture"
                                description="Define which data points are mission-critical for order fulfillment."
                                badge="Conversion Fix"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FieldToggle
                                    label="Full Name"
                                    description="Primary identifier for shipping."
                                    icon={User}
                                    value={true}
                                    onChange={() => { }}
                                />
                                <FieldToggle
                                    label="Phone Number"
                                    description="Vital for delivery coordination."
                                    icon={Phone}
                                    value={fieldSettings.requirePhone}
                                    onChange={(v) => handleChange('requirePhone', v)}
                                />
                                <FieldToggle
                                    label="Mail Signature"
                                    description="Used for automated invoice flow."
                                    icon={Mail}
                                    value={fieldSettings.requireEmail}
                                    onChange={(v) => handleChange('requireEmail', v)}
                                />
                                <FieldToggle
                                    label="Geo-Location (Address)"
                                    description="Detailed shipping destination."
                                    icon={MapPin}
                                    value={fieldSettings.requireAddress}
                                    onChange={(v) => handleChange('requireAddress', v)}
                                />
                                <FieldToggle
                                    label="Order Remarques"
                                    description="Special instructions from buyer."
                                    icon={MessageSquare}
                                    value={fieldSettings.showOrderNotes}
                                    onChange={(v) => handleChange('showOrderNotes', v)}
                                    options={{ true: 'Visible', false: 'Hidden' }}
                                />

                                <div className="p-6 bg-amber-50 rounded-[2.5rem] border border-amber-100 relative group/info overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-10">
                                        <ShieldCheck size={48} />
                                    </div>
                                    <p className="text-xs text-amber-800 font-bold leading-relaxed">
                                        Pro Tip: Reducing required fields can increase conversion rates by up to 35% in regions where phone-only checkout is preferred.
                                    </p>
                                </div>
                            </div>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <Card delay={0.2}>
                                <SectionHeader
                                    icon={ShoppingCart}
                                    title="Experience Logic"
                                    description="Customize the cart behavior."
                                />

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between p-6 bg-gray-900 rounded-3xl text-white shadow-xl">
                                        <div>
                                            <p className="font-black text-sm tracking-tight mb-1">Instant Cart Drawer</p>
                                            <p className="text-[10px] text-gray-400 font-medium">Flash open side-cart on click.</p>
                                        </div>
                                        <button
                                            onClick={() => handleChange('showCartDrawer', !fieldSettings.showCartDrawer)}
                                            className={cn(
                                                "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300",
                                                fieldSettings.showCartDrawer ? "bg-primary shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "bg-white/10"
                                            )}
                                        >
                                            <span className={cn(
                                                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-300 ease-in-out mt-0.5",
                                                fieldSettings.showCartDrawer ? "translate-x-5" : "translate-x-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-4 px-4 py-3 bg-primary/5 rounded-2xl border border-primary/10">
                                        <div className="text-primary">
                                            <Sparkles size={16} />
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-600">Smoother transitions detected in v2.0</p>
                                    </div>
                                </div>
                            </Card>

                            <Card delay={0.3}>
                                <SectionHeader
                                    icon={Briefcase}
                                    title="Talent Acquisition"
                                    description="External operational settings."
                                />

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                                        <div>
                                            <p className="font-black text-sm text-gray-900 tracking-tight mb-1">Hiring Status</p>
                                            <p className="text-[10px] text-gray-500 font-medium">Display "Now Hiring" on store.</p>
                                        </div>
                                        <button
                                            onClick={() => handleChange('enableHiring', !fieldSettings.enableHiring)}
                                            className={cn(
                                                "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300",
                                                fieldSettings.enableHiring ? "bg-primary shadow-lg shadow-primary/20" : "bg-gray-200"
                                            )}
                                        >
                                            <span className={cn(
                                                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-300 mt-0.5",
                                                fieldSettings.enableHiring ? "translate-x-5" : "translate-x-0.5"
                                            )} />
                                        </button>
                                    </div>

                                    <div className="p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                                        <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-widest">Recruitment Engine OFF</p>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* Preview Column */}
                    <div className="space-y-8">
                        <Card delay={0.4} className="!p-6 bg-gray-900">
                            <div className="flex items-center justify-between mb-6">
                                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Live Blueprint</div>
                                <div className="flex gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                                    <div className="flex items-center gap-3">
                                        <User size={14} className="text-white/30" />
                                        <div className="h-2 w-24 bg-white/10 rounded" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone size={14} className={cn("transition-colors", fieldSettings.requirePhone ? "text-primary" : "text-white/30")} />
                                        <div className="h-2 w-32 bg-white/10 rounded" />
                                        {fieldSettings.requirePhone && <CheckCircle2 size={12} className="text-primary ml-auto" />}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Mail size={14} className={cn("transition-colors", fieldSettings.requireEmail ? "text-primary" : "text-white/30")} />
                                        <div className="h-2 w-40 bg-white/10 rounded" />
                                        {fieldSettings.requireEmail && <CheckCircle2 size={12} className="text-primary ml-auto" />}
                                    </div>
                                    {fieldSettings.showOrderNotes && (
                                        <div className="pt-2 border-t border-white/5 space-y-2">
                                            <div className="h-2 w-16 bg-white/20 rounded" />
                                            <div className="h-12 w-full bg-white/5 rounded-xl border border-white/5" />
                                        </div>
                                    )}
                                </div>

                                <div className="h-12 bg-primary rounded-2xl flex items-center justify-center font-black text-xs text-white shadow-2xl shadow-primary/20">
                                    COMPLETE PURCHASE
                                </div>
                            </div>
                        </Card>

                        <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                                <Sparkles size={64} />
                            </div>
                            <h3 className="text-lg font-black mb-2 flex items-center gap-2">
                                <ShieldCheck size={20} />
                                Optimized
                            </h3>
                            <p className="text-xs text-white/80 font-medium leading-relaxed">
                                Your checkout flow is currently tuned for maximum speed and data integrity.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
