import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
    Store,
    DollarSign,
    Clock,
    Languages,
    Target,
    Facebook,
    Instagram,
    MessageSquare,
    Hash,
    Youtube,
    Music,
    Ghost,
    Loader2,
    Smartphone,
    Mail,
    Globe2,
    Sparkles,
    ShieldCheck,
    ArrowRight,
    Zap,
    ExternalLink,
    Upload,
    Image as ImageIcon,
    X
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

export default function OnlineStorePreferences() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [logoPreview, setLogoPreview] = useState<string>(settings.logoUrl || '');

    // Local form state
    const [formData, setFormData] = useState({
        storeName: settings.storeName || '',
        currency: settings.currency || 'DZD',
        timezone: settings.timezone || 'Africa/Algiers',
        language: settings.language || 'fr',

        // Order Settings
        orderPrefix: settings.orderPrefix || 'ORD-',
        orderSuffix: settings.orderSuffix || '',
        startingOrderNumber: settings.startingOrderNumber || 1,

        // Marketing & Pixels
        facebookPixelId: settings.facebookPixelId || '',
        tiktokPixelId: settings.tiktokPixelId || '',
        googleAnalyticsId: settings.googleAnalyticsId || '',
        snapchatPixelId: settings.snapchatPixelId || '',

        // Contact Info
        supportPhone: settings.supportPhone || '',
        storePhone: settings.storePhone || '',
        contactEmail: settings.contactEmail || '',

        // Social Links
        contactFacebook: settings.contactFacebook || '',
        contactInstagram: settings.contactInstagram || '',
        contactTiktok: settings.contactTiktok || '',
        contactSnapchat: settings.contactSnapchat || '',
        contactYoutube: settings.contactYoutube || '',
        contactWhatsapp: settings.contactWhatsapp || '',
    });

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Update browser title and favicon when settings change
    useEffect(() => {
        // Update document title
        document.title = formData.storeName || 'Ender Online Store';

        // Update favicon if logo is available
        if (logoPreview) {
            let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = logoPreview;
        }
    }, [formData.storeName, logoPreview]);

    // Handle logo upload
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                toast('Please upload an image file', 'error');
                return;
            }

            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                toast('Image size should be less than 2MB', 'error');
                return;
            }

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setLogoPreview(result);
                handleChange('logoUrl', result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveLogo = () => {
        setLogoPreview('');
        handleChange('logoUrl', '');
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
                                Global Settings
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
                                Store <span className="text-primary">Mastery</span>
                            </h1>
                            <p className="text-lg text-gray-500 font-medium max-w-xl">
                                Precision control over your brand's digital presence (DNA), order flow, and marketing engines.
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

                {/* Main Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Left Column: DNA & Identity */}
                    <div className="xl:col-span-2 space-y-8">
                        <Card delay={0.1}>
                            <SectionHeader
                                icon={Store}
                                title={t('store_settings_page.general_identity')}
                                description="The core foundations of your digital franchise."
                                badge="Essential"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    {/* Logo Upload Section */}
                                    <div className="space-y-3">
                                        <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                            <ImageIcon size={16} className="text-primary" />
                                            Store Logo
                                        </label>
                                        <div className="relative">
                                            {logoPreview ? (
                                                <div className="relative group bg-white/50 rounded-2xl p-6 border-2 border-dashed border-gray-200 hover:border-primary/50 transition-all">
                                                    <div className="flex items-center gap-4">
                                                        <img
                                                            src={logoPreview}
                                                            alt="Store Logo"
                                                            className="w-20 h-20 object-contain rounded-lg bg-white border border-gray-200"
                                                        />
                                                        <div className="flex-1">
                                                            <p className="text-sm font-bold text-gray-900">Logo uploaded</p>
                                                            <p className="text-xs text-gray-500 mt-1">This will appear in the browser tab</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveLogo}
                                                            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleLogoUpload}
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    />
                                                    <div className="bg-white/50 rounded-2xl p-8 border-2 border-dashed border-gray-300 hover:border-primary/50 hover:bg-white transition-all cursor-pointer">
                                                        <div className="flex flex-col items-center gap-3">
                                                            <div className="p-4 bg-primary/10 rounded-full">
                                                                <Upload size={24} className="text-primary" />
                                                            </div>
                                                            <div className="text-center">
                                                                <p className="text-sm font-bold text-gray-900">Upload Store Logo</p>
                                                                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <Input
                                        label={t('settings.store.name')}
                                        value={formData.storeName}
                                        onChange={(e) => handleChange('storeName', e.target.value)}
                                        placeholder="E.g. Ender Premium"
                                        className="!py-4 !px-6 rounded-2xl bg-white/50 focus:bg-white transition-all shadow-sm"
                                        icon={<Store size={18} />}
                                        outsideIcon
                                    />

                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label={t('settings.store.currency')}
                                            value={formData.currency}
                                            onChange={(e) => handleChange('currency', e.target.value)}
                                            placeholder="DZD"
                                            className="!py-4 !px-6 rounded-2xl bg-white/50"
                                            icon={<DollarSign size={18} />}
                                            outsideIcon
                                        />
                                        <Input
                                            label="ISO Language"
                                            value={formData.language}
                                            onChange={(e) => handleChange('language', e.target.value)}
                                            placeholder="FR"
                                            className="!py-4 !px-6 rounded-2xl bg-white/50"
                                            icon={<Languages size={18} />}
                                            outsideIcon
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <Input
                                        label="Timezone Architecture"
                                        value={formData.timezone}
                                        onChange={(e) => handleChange('timezone', e.target.value)}
                                        placeholder="Africa/Algiers"
                                        className="!py-4 !px-6 rounded-2xl bg-white/50"
                                        icon={<Clock size={18} />}
                                        outsideIcon
                                    />

                                    <div className="p-6 bg-gradient-to-br from-primary/5 to-primary/0 rounded-3xl border border-primary/10 relative group/info overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/info:opacity-30 transition-opacity">
                                            <Zap size={48} />
                                        </div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <ShieldCheck size={18} className="text-primary" />
                                            <span className="text-xs font-black uppercase tracking-widest text-primary">Live Sync</span>
                                        </div>
                                        <p className="text-sm text-gray-600 font-medium leading-relaxed">
                                            Settings are synchronized across all store frontends and mobile administration apps instantly.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <Card delay={0.2}>
                                <SectionHeader
                                    icon={Hash}
                                    title="Order Sequencing"
                                    description="Customize your logistics tracking."
                                />

                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label="Prefix"
                                            value={formData.orderPrefix}
                                            onChange={(e) => handleChange('orderPrefix', e.target.value)}
                                            placeholder="ORD-"
                                            className="!py-4 bg-white/50"
                                        />
                                        <Input
                                            label="Suffix"
                                            value={formData.orderSuffix}
                                            onChange={(e) => handleChange('orderSuffix', e.target.value)}
                                            placeholder="-DZ"
                                            className="!py-4 bg-white/50"
                                        />
                                    </div>

                                    <Input
                                        type="number"
                                        label="Sequence Start"
                                        value={formData.startingOrderNumber}
                                        onChange={(e) => handleChange('startingOrderNumber', parseInt(e.target.value))}
                                        className="!py-4 bg-white/50"
                                        helpText="The next order ID generated."
                                    />

                                    <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Live Blueprint</p>
                                            <p className="text-2xl font-black text-gray-900 font-mono tracking-tighter">
                                                {formData.orderPrefix}<span className="text-primary">{formData.startingOrderNumber}</span>{formData.orderSuffix}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <Card delay={0.3}>
                                <SectionHeader
                                    icon={Target}
                                    title="Pixel Engines"
                                    description="Powering AI-driven marketing."
                                />

                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label="Facebook"
                                            value={formData.facebookPixelId}
                                            onChange={(e) => handleChange('facebookPixelId', e.target.value)}
                                            icon={<Facebook size={14} className="text-[#1877F2]" />}
                                            className="!py-3 bg-white/50 rounded-xl"
                                        />
                                        <Input
                                            label="TikTok"
                                            value={formData.tiktokPixelId}
                                            onChange={(e) => handleChange('tiktokPixelId', e.target.value)}
                                            icon={<Music size={14} />}
                                            className="!py-3 bg-white/50 rounded-xl"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label="Google GA4"
                                            value={formData.googleAnalyticsId}
                                            onChange={(e) => handleChange('googleAnalyticsId', e.target.value)}
                                            icon={<Target size={14} className="text-[#4285F4]" />}
                                            className="!py-3 bg-white/50 rounded-xl"
                                        />
                                        <Input
                                            label="Snapchat"
                                            value={formData.snapchatPixelId}
                                            onChange={(e) => handleChange('snapchatPixelId', e.target.value)}
                                            icon={<Ghost size={14} className="text-amber-400" />}
                                            className="!py-3 bg-white/50 rounded-xl"
                                        />
                                    </div>
                                    <div className="p-4 bg-gray-900 rounded-2xl flex items-center justify-between group cursor-help transition-all hover:bg-black">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white/10 rounded-lg text-white">
                                                <Target size={16} />
                                            </div>
                                            <span className="text-xs font-bold text-white">Analytics Healthy</span>
                                        </div>
                                        <ExternalLink size={14} className="text-white/30 group-hover:text-white transition-colors" />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* Right Column: Communications & Social */}
                    <div className="space-y-8">
                        <Card delay={0.4}>
                            <SectionHeader
                                icon={MessageSquare}
                                title="HQ Connect"
                                description="Customer service focal points."
                            />

                            <div className="space-y-6">
                                <Input
                                    label="Corporate Email"
                                    value={formData.contactEmail}
                                    onChange={(e) => handleChange('contactEmail', e.target.value)}
                                    icon={<Mail size={18} />}
                                    outsideIcon
                                    placeholder="hq@store.com"
                                    className="!py-4 bg-white/50"
                                />
                                <Input
                                    label="Direct Support Line"
                                    value={formData.supportPhone}
                                    onChange={(e) => handleChange('supportPhone', e.target.value)}
                                    icon={<Smartphone size={18} />}
                                    outsideIcon
                                    placeholder="+213..."
                                    className="!py-4 bg-white/50"
                                />
                                <Input
                                    label="VIP WhatsApp Pipeline"
                                    value={formData.contactWhatsapp}
                                    onChange={(e) => handleChange('contactWhatsapp', e.target.value)}
                                    icon={<MessageSquare size={18} className="text-[#25D366]" />}
                                    outsideIcon
                                    placeholder="+213..."
                                    className="!py-4 bg-white/50"
                                />
                            </div>
                        </Card>

                        <Card delay={0.5}>
                            <SectionHeader
                                icon={Globe2}
                                title="Social Grid"
                                description="Global brand resonance."
                            />

                            <div className="grid grid-cols-1 gap-4">
                                {[
                                    { f: 'contactFacebook', i: Facebook, c: 'text-[#1877F2]', l: 'Meta Presence' },
                                    { f: 'contactInstagram', i: Instagram, c: 'text-[#E4405F]', l: 'Visual Engine' },
                                    { f: 'contactTiktok', i: Music, c: 'text-black', l: 'Viral Node' },
                                    { f: 'contactYoutube', i: Youtube, c: 'text-[#FF0000]', l: 'Broadcast HQ' },
                                ].map((s) => (
                                    <div key={s.f} className="flex flex-col gap-1.5 ring-1 ring-gray-100 p-4 rounded-[1.5rem] bg-white/30 backdrop-blur-sm hover:bg-white transition-colors">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 pl-1">{s.l}</label>
                                        <div className="flex items-center gap-3">
                                            <div className={cn("p-2 rounded-xl bg-gray-50 flex-shrink-0", s.c)}>
                                                <s.i size={18} />
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    value={(formData as any)[s.f]}
                                                    onChange={(e) => handleChange(s.f, e.target.value)}
                                                    className="w-full bg-transparent text-sm font-bold text-gray-900 border-none p-0 focus:ring-0 placeholder:text-gray-300"
                                                    placeholder="Link profile URL..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
