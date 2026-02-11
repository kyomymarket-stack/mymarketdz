import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
    Loader2, ShieldCheck, Truck, Star,
    Timer, ArrowRight, Zap, Gift, Brain,
    ChevronDown,
    Facebook, Instagram, MessageCircle, Twitter, Linkedin, Youtube, Music2, Ghost, Image as ImageIcon
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { formatCurrency } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { LeadForm } from '../components/LeadForm';
import { Button } from '../components/ui/Button';

import type { Product, ProductVariant } from '../types';

interface LandingPageProps {
    previewData?: Product;
}

export default function LandingPage({ previewData }: LandingPageProps) {
    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { settings, loadPublicSettings } = useStore();
    const [product, setProduct] = useState<Product | null>(previewData || null);
    const [loading, setLoading] = useState(!previewData);
    const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);
    const [activeImage, setActiveImage] = useState<string>('');
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);

    const socialLinks = [
        { id: 'facebook', icon: Facebook, url: settings.contactFacebook, color: 'hover:text-blue-500' },
        { id: 'instagram', icon: Instagram, url: settings.contactInstagram, color: 'hover:text-pink-500' },
        { id: 'twitter', icon: Twitter, url: settings.contactTwitter, color: 'hover:text-sky-400' },
        { id: 'linkedin', icon: Linkedin, url: settings.contactLinkedin, color: 'hover:text-blue-700' },
        { id: 'youtube', icon: Youtube, url: settings.contactYoutube, color: 'hover:text-red-600' },
        { id: 'tiktok', icon: Music2, url: settings.contactTiktok, color: 'hover:text-black' },
        { id: 'snapchat', icon: Ghost, url: settings.contactSnapchat, color: 'hover:text-yellow-400' },
        { id: 'pinterest', icon: ImageIcon, url: settings.contactPinterest, color: 'hover:text-red-700' },
        { id: 'whatsapp', icon: MessageCircle, url: settings.contactWhatsapp ? `https://wa.me/${settings.contactWhatsapp.replace(/\+/g, '')}` : '', color: 'hover:text-green-500' },
    ].filter(link => link.url);

    // Sync preview data if it changes
    useEffect(() => {
        if (previewData) {
            setProduct(previewData);
            setActiveImage(prev => prev || previewData.image_url);
            setLoading(false);

            const hours = previewData.offer_timer_hours || 4;
            const minutes = previewData.offer_timer_minutes || 0;
            setTimeLeft(hours * 3600 + minutes * 60);
        }
    }, [previewData]);

    // Fetch Product Logic
    useEffect(() => {
        if (id && !previewData) fetchProduct();
    }, [id, previewData]);

    const fetchProduct = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (data) {
            setProduct(data);
            setActiveImage(data.image_url);
            if (data.user_id) await loadPublicSettings(data.user_id);
            if (data.options && data.options.length > 0) {
                const initial: Record<string, string> = {};
                data.options.forEach((opt: any) => {
                    if (opt.values && opt.values.length > 0) initial[opt.name] = opt.values[0];
                });
                setSelectedOptions(initial);
            }

            const hours = data.offer_timer_hours || 4;
            const minutes = data.offer_timer_minutes || 0;
            setTimeLeft(hours * 3600 + minutes * 60);
        }
        setLoading(false);
    };

    // Variant Selection Logic
    useEffect(() => {
        if (product?.variants && Object.keys(selectedOptions).length > 0) {
            const variant = product.variants.find(v =>
                Object.entries(selectedOptions).every(([name, value]) => v.options[name] === value)
            );
            setSelectedVariant(variant || null);
            if (variant?.image_url) setActiveImage(variant.image_url);
        } else {
            setSelectedVariant(null);
        }
    }, [selectedOptions, product]);

    // Timer Logic
    useEffect(() => {
        const timer = setInterval(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
    if (!product) return <div>Product not found</div>;

    const currentPrice = selectedVariant?.price || product.price || 0;
    const comparePrice = product.compare_at_price || (currentPrice * 1.3);

    // Customization Styles
    const offerBgColor = product.offer_bg_color || '#fff7ed';
    const offerTextColor = product.offer_text_color || '#f97316';
    const buttonBgColor = product.offer_btn_bg_color || settings.primaryColor || '#4f46e5';
    const buttonTextColor = product.offer_btn_text_color || '#ffffff';
    const pageBgColor = product.offer_page_bg_color || '#ffffff';
    const accentColor = product.offer_accent_color || '#4f46e5';

    // Typography
    const headingSize = product.offer_typography_heading || 'text-4xl';
    const bodySize = product.offer_typography_body || 'text-base';
    const fontWeight = product.offer_typography_weight || 'font-bold';

    // Animation
    const animationEnabled = product.offer_animation_enabled !== false;
    const animationSpeed = (product.offer_animation_speed || 50) / 50;

    // Section Order
    const defaultOrder = ['Hero', 'AI', 'Gallery', 'Benefits', 'Testimonials', 'FAQ', 'Checkout', 'Footer'];
    const sectionOrder = product.offer_section_order && product.offer_section_order.length > 0
        ? product.offer_section_order
        : defaultOrder;

    // Helper for Trust Badges
    const renderTrustBadges = () => {
        if (!product.offer_trust_badges || product.offer_trust_badges.length === 0) return null;

        const badgeMap: Record<string, { icon: any, label: string, color: string }> = {
            'guarantee': { icon: ShieldCheck, label: 'Money-Back Guarantee', color: 'text-green-500' },
            'shipping': { icon: Truck, label: 'Free Shipping', color: 'text-blue-500' },
            'secure': { icon: ShieldCheck, label: 'Secure Checkout', color: 'text-indigo-500' },
            'support': { icon: MessageCircle, label: '24/7 Support', color: 'text-purple-500' }
        };

        return (
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {product.offer_trust_badges.map(id => {
                    const badge = badgeMap[id];
                    if (!badge) return null;
                    return (
                        <div key={id} className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
                            <badge.icon size={16} className={badge.color} />
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">{badge.label}</span>
                        </div>
                    );
                })}
            </div>
        );
    };

    // Helper for Conversion Boosters
    const renderBoosters = () => {
        if (!product.offer_conversion_boosters) return null;
        return (
            <>
                {product.offer_conversion_boosters.includes('view_counter') && (
                    <div className="fixed bottom-24 left-6 z-40 bg-white/90 backdrop-blur shadow-lg border border-indigo-100 rounded-full px-4 py-2 flex items-center gap-2 animate-in slide-in-from-bottom-10 fade-in duration-1000">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs font-bold text-gray-700">24 people viewing this</span>
                    </div>
                )}
                {product.offer_conversion_boosters.includes('stock_counter') && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold mb-4 animate-pulse">
                        <Zap size={12} fill="currentColor" /> Only {Math.floor(Math.random() * 10) + 2} left in stock!
                    </div>
                )}
            </>
        );
    };

    const Wrapper = (condition: boolean | undefined, content: React.ReactNode) => {
        return condition !== false ? content : <></>;
    };

    const sections: Record<string, React.ReactNode> = {
        'Hero': (
            <section className="relative pt-16 pb-24 lg:pt-32 lg:pb-48">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <motion.div
                        initial={animationEnabled ? { opacity: 0, y: 30 } : {}}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 * animationSpeed }}
                        className="space-y-10 relative z-10 text-center lg:text-left"
                    >
                        <div className="space-y-6">
                            {renderBoosters()}

                            <h1 className={`font-black tracking-tight leading-[0.9] text-gray-900 ${headingSize === 'text-3xl' ? 'text-5xl lg:text-7xl' : 'text-7xl lg:text-9xl'}`}>
                                {product.title}
                            </h1>
                            <p className={`text-gray-500 leading-relaxed max-w-xl mx-auto lg:mx-0 ${fontWeight} ${bodySize}`}>
                                {product.description?.substring(0, 180)}...
                            </p>
                        </div>

                        <div className="flex flex-col items-center lg:items-start lg:flex-row gap-8">
                            {/* Price Display */}
                            <div className="space-y-1">
                                <div className="text-6xl font-black tracking-tighter" style={{ color: accentColor }}>
                                    {formatCurrency(currentPrice, settings.currency)}
                                </div>
                                {comparePrice && (
                                    <div className="text-xl text-gray-400 font-bold line-through opacity-50">
                                        {formatCurrency(comparePrice, settings.currency)}
                                    </div>
                                )}
                            </div>

                            {/* Timer */}
                            {product.offer_enabled !== false && (
                                <div
                                    className="px-8 py-4 rounded-2xl border-2 flex flex-col items-center justify-center min-w-[180px]"
                                    style={{
                                        backgroundColor: offerBgColor + '20',
                                        borderColor: offerBgColor,
                                        color: offerTextColor
                                    }}
                                >
                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mb-1">
                                        <Timer size={14} /> {product.offer_subtitle || 'Ends In'}
                                    </div>
                                    <div className="text-3xl font-black tabular-nums">{formatTime(timeLeft)}</div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4 space-y-6">
                            <Button
                                onClick={() => setIsLeadFormOpen(true)}
                                className="h-20 px-12 rounded-[2rem] text-white text-xl font-black shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-4 w-full lg:w-auto"
                                style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                            >
                                {product.offer_discount || 'Get Yours Now'} <ArrowRight strokeWidth={3} />
                            </Button>

                            {/* Shipping Message */}
                            {product.offer_shipping_message && (
                                <p className="text-xs font-bold text-green-600 flex items-center justify-center lg:justify-start gap-2">
                                    <Truck size={14} /> {product.offer_shipping_message}
                                </p>
                            )}

                            {renderTrustBadges()}
                        </div>
                    </motion.div>

                    <div className="relative">
                        <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white bg-gray-50 relative group">
                            <img src={activeImage} alt={product.title} className="w-full h-full object-cover" />
                        </div>
                        {/* Floating Social Proof */}
                        {product.offer_show_social_proof !== false && (
                            <div className="absolute -bottom-10 -left-10 bg-white p-6 rounded-[2rem] shadow-xl border border-gray-100 max-w-xs hidden lg:block animate-bounce-slow">
                                <div className="flex -space-x-3 mb-3">
                                    {[1, 2, 3].map(i => <div key={i} className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white" />)}
                                </div>
                                <p className="text-sm font-bold text-gray-800">"Changed my daily routine completely."</p>
                                <div className="flex gap-1 text-orange-400 mt-2">
                                    {[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        ),
        'AI': product.offer_show_ai_insights !== false && product.tags && product.tags.length > 0 ? (
            <section className="py-32 bg-gray-900 border-y border-white/10 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-20 space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full text-indigo-400 text-xs font-bold uppercase tracking-widest border border-indigo-500/20">
                            <Brain size={16} /> Engineering
                        </div>
                        <h2 className="text-5xl lg:text-7xl font-black text-white tracking-tighter">Precision Design</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {product.tags.slice(0, 4).map((tag, i) => (
                            <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-colors">
                                <Zap className="text-yellow-400 mb-6" size={32} />
                                <h3 className="text-xl font-bold text-white mb-2">{tag}</h3>
                                <p className="text-gray-400 text-sm">Engineered for peak performance and durability.</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        ) : <></>,
        'Gallery': Wrapper(product.offer_show_gallery, (
            <section className="py-32 bg-gray-50">
                <div className="max-w-7xl mx-auto px-6">
                    <h2 className="text-5xl lg:text-7xl font-black text-gray-900 tracking-tighter mb-16 text-center">Visual Details</h2>
                    <div className="columns-1 md:columns-3 gap-8 space-y-8">
                        {product.description_images?.map((img, i) => (
                            <div key={i} className="rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500">
                                <img src={img} className="w-full h-auto" alt="" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )),
        'Benefits': Wrapper(product.offer_show_benefits, (
            <section className="py-32 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                        {[
                            { icon: Zap, title: "Fast", desc: product.offer_shipping_time || "Lightning fast delivery" },
                            { icon: ShieldCheck, title: "Secure", desc: "Enterprise-grade protection" },
                            { icon: Gift, title: "Premium", desc: "Luxury unboxing experience" }
                        ].map((item, i) => (
                            <div key={i} className="text-center space-y-6 group">
                                <div className="w-24 h-24 mx-auto bg-gray-50 rounded-full flex items-center justify-center text-gray-900 group-hover:scale-110 transition-transform duration-500" style={{ color: accentColor }}>
                                    <item.icon size={40} />
                                </div>
                                <h3 className="text-2xl font-black uppercase tracking-tight">{item.title}</h3>
                                <p className="text-gray-500 font-medium">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )),
        'Testimonials': Wrapper(product.offer_show_testimonials, (
            <section className="py-32 bg-gray-900 text-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <h2 className="text-5xl lg:text-7xl font-black text-center mb-24">Client Stories</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {product.offer_testimonials?.map((t, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-sm">
                                <div className="flex gap-1 text-yellow-500 mb-6">
                                    {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                                </div>
                                <p className="text-lg font-medium leading-relaxed mb-8">"{t.text}"</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center font-bold">{t.name.charAt(0)}</div>
                                    <div>
                                        <div className="font-bold">{t.name}</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wider">Verified Buyer</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )),
        'FAQ': Wrapper(product.offer_show_faq, (
            <section className="py-32 bg-white">
                <div className="max-w-3xl mx-auto px-6 space-y-8">
                    <h2 className="text-4xl font-black text-center mb-16">Questions?</h2>
                    {product.offer_faq?.map((faq, i) => (
                        <details key={i} className="group bg-gray-50 rounded-2xl p-6 cursor-pointer">
                            <summary className="flex items-center justify-between font-bold text-xl list-none">
                                {faq.q}
                                <ChevronDown className="transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="pt-4 text-gray-500 leading-relaxed animate-in slide-in-from-top-2 fade-in">
                                {faq.a}
                            </div>
                        </details>
                    ))}
                </div>
            </section>
        )),
        'Checkout': (
            <section className="py-48 bg-black text-white text-center relative overflow-hidden">
                <div className="absolute inset-0 pattern-grid-xl opacity-30 animate-pulse pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

                <div className="max-w-5xl mx-auto px-6 relative z-10 space-y-16">
                    <motion.h2
                        initial={{ scale: 0.9, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        className="text-6xl lg:text-[10rem] font-black italic tracking-tighter leading-[0.75] uppercase"
                    >
                        Redefine<br />the standard.
                    </motion.h2>
                    <p className="text-gray-500 text-2xl font-medium tracking-tighter max-w-2xl mx-auto">Elevate your lifestyle with the singular engineering of the {product.title}.</p>
                    <Button
                        onClick={() => setIsLeadFormOpen(true)}
                        className="h-28 px-24 rounded-[3rem] bg-white text-black text-3xl font-black shadow-[0_40px_100px_-20px_rgba(255,255,255,0.2)] hover:bg-gray-100 hover:-translate-y-2 transition-all active:scale-95 uppercase tracking-widest"
                    >
                        {product.offer_checkout_title || 'Order Now'}
                    </Button>
                </div>
            </section>
        ),
        'Footer': (
            <footer className="py-20 border-t border-gray-100 bg-white">
                <div className="max-w-6xl mx-auto px-4 flex flex-col items-center gap-8">
                    {product.offer_show_social_links !== false && (
                        <div className="flex items-center gap-8">
                            {socialLinks.map(link => (
                                <a key={link.id} href={link.url} target="_blank" className="text-gray-400 hover:text-gray-900 transition-colors">
                                    <link.icon size={24} />
                                </a>
                            ))}
                        </div>
                    )}
                    <div className="text-center space-y-2">
                        <span className="font-black text-xl tracking-tighter" style={{ color: accentColor }}>{settings.storeName || 'Store'}</span>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            &copy; {new Date().getFullYear()} All Rights Reserved
                        </p>
                    </div>
                </div>
            </footer>
        )
    };

    return (
        <div
            className="min-h-screen font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden"
            style={{ backgroundColor: pageBgColor }}
        >
            {/* Sticky Header */}
            <div className="sticky top-0 z-[60] bg-white/80 backdrop-blur-xl border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="font-black text-2xl tracking-tighter" style={{ color: accentColor }}>
                        {settings.storeName || 'Store'}
                    </div>
                    <Button
                        onClick={() => setIsLeadFormOpen(true)}
                        className="rounded-xl px-8 h-12 font-bold shadow-lg transition-transform hover:-translate-y-0.5 hidden sm:flex"
                        style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                    >
                        {product.offer_title || t('storefront.order_now')}
                    </Button>
                </div>
            </div>

            {/* Render Sections based on Order */}
            {sectionOrder.map((sectionName) => (
                <div key={sectionName}>
                    {sections[sectionName] || sections['Hero']}
                </div>
            ))}

            {/* Mobile Sticky Action Bar */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] md:hidden z-[100]">
                <Button
                    onClick={() => setIsLeadFormOpen(true)}
                    className="w-full h-16 rounded-2xl font-black text-lg shadow-2xl uppercase tracking-tight"
                    style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                >
                    Order Now — {formatCurrency(currentPrice, settings.currency)}
                </Button>
            </div>

            <LeadForm
                product={{ ...product, selectedOptions, selectedVariant } as any}
                isOpen={isLeadFormOpen}
                onClose={() => setIsLeadFormOpen(false)}
                onSuccess={(id) => navigate('/shop?order=' + id)}
            />
        </div>
    );
}
