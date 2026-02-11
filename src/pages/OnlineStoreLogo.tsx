import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
    Image as ImageIcon,
    Sparkles,
    ArrowRight,
    Loader2,
    ShieldCheck,
    Zap,
    Layout,
    Maximize2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ImageUpload } from '../components/ui/ImageUpload';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

export default function OnlineStoreLogo() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);

    const [formData, setFormData] = useState({
        logoUrl: settings.logoUrl || '',
        coverImageUrl: settings.coverImageUrl || ''
    });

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
                                Visual Identity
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
                                Brand <span className="text-primary italic">DNA</span>
                            </h1>
                            <p className="text-lg text-gray-500 font-medium max-w-xl">
                                Define the visual signature of your store across all customer touchpoints.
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

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Brand Identity / Logo */}
                    <div className="xl:col-span-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <Card delay={0.1} className="lg:col-span-1">
                                <SectionHeader
                                    icon={ImageIcon}
                                    title="Store Logo"
                                    description="The primary face of your brand."
                                    badge="Required"
                                />

                                <div className="space-y-6">
                                    <ImageUpload
                                        value={formData.logoUrl}
                                        onChange={(url) => setFormData(prev => ({ ...prev, logoUrl: url }))}
                                        onRemove={() => setFormData(prev => ({ ...prev, logoUrl: '' }))}
                                        label="Corporate Emblem"
                                        bucket="avatars"
                                        pathPrefix="store-logo"
                                        aspectRatio="square"
                                        className="pro-shadow rounded-[2rem]"
                                    />

                                    <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                                        <div className="flex items-center gap-3 mb-2">
                                            <ShieldCheck size={16} className="text-primary" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Recommendations</span>
                                        </div>
                                        <ul className="text-xs text-gray-500 font-medium space-y-2">
                                            <li className="flex items-center gap-2">
                                                <div className="w-1 h-1 rounded-full bg-primary" />
                                                Transparent PNG or SVG
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-1 h-1 rounded-full bg-primary" />
                                                Min. resolution: 512x512px
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </Card>

                            <Card delay={0.2} className="lg:col-span-2">
                                <SectionHeader
                                    icon={Layout}
                                    title="Cover Artwork"
                                    description="Cinematic backdrop for your storefront hero section."
                                />

                                <div className="space-y-8">
                                    <ImageUpload
                                        value={formData.coverImageUrl}
                                        onChange={(url) => setFormData(prev => ({ ...prev, coverImageUrl: url }))}
                                        onRemove={() => setFormData(prev => ({ ...prev, coverImageUrl: '' }))}
                                        label="Hero Background"
                                        bucket="product-images"
                                        pathPrefix="store-cover"
                                        aspectRatio="video"
                                        className="pro-shadow rounded-[2.5rem]"
                                    />

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="p-2 bg-white rounded-xl text-primary shadow-sm">
                                                <Maximize2 size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 leading-none mb-1">High Impact</p>
                                                <p className="text-[11px] text-gray-500 font-medium">Use high-resolution 16:9 images for maximum resonance.</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="p-2 bg-white rounded-xl text-primary shadow-sm">
                                                <Zap size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 leading-none mb-1">Optimized</p>
                                                <p className="text-[11px] text-gray-500 font-medium">Automatic cloud compression for rapid page loads.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
