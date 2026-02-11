import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
    Loader2, ArrowLeft, ShieldCheck, Truck, Star,
    CheckCircle2, Package, ShoppingCart, Timer, ShoppingBag
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { cn, formatCurrency } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { PublicLayout } from '../components/layout/PublicLayout';
import { LeadForm } from '../components/LeadForm';
import { Button } from '../components/ui/Button';

import type { Product, ProductVariant } from '../types';

export default function PublicProduct() {
    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { settings, loadPublicSettings } = useStore();
    const { addToCart, cartCount, setIsCartOpen } = useCart();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);
    const [activeImage, setActiveImage] = useState<string>('');
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);

    // Calculate effective offer settings
    const effectiveOfferValues = useMemo(() => {
        if (!product || !settings) return null;

        // 1. Determine if offer is enabled
        let isEnabled = false;

        // Explicit product override
        if (typeof product.offer_enabled === 'boolean') {
            isEnabled = product.offer_enabled;
        } else {
            // Fallback to global settings
            if (settings.offerEnabled !== false) { // Default to true if undefined
                if (settings.offerScope === 'specific') {
                    isEnabled = settings.offerProductIds?.includes(product.id) || false;
                } else {
                    isEnabled = true; // Scope is 'all'
                }
            }
        }

        if (!isEnabled) return null;

        // 2. Resolve branding values (product overrides > global settings)
        // Helper to check for content (not empty string)
        const getVal = (prodVal: any, settingVal: any, defaultVal: any) => {
            return prodVal || settingVal || defaultVal;
        };

        return {
            title: getVal(product.offer_title, settings.offerTitle, 'Limited Offer'),
            subtitle: getVal(product.offer_subtitle, settings.offerSubtitle, 'Ends in:'),
            discount: getVal(product.offer_discount, settings.offerDiscount, '40% OFF'),
            bgColor: getVal(product.offer_bg_color, settings.offerBackgroundColor, '#ef4444'),
            textColor: getVal(product.offer_text_color, settings.offerTextColor, '#ffffff'),
            timerHours: product.offer_timer_hours ?? settings.offerTimerHours ?? 0,
            timerMinutes: product.offer_timer_minutes ?? settings.offerTimerMinutes ?? 0,
        };
    }, [product, settings]);

    // Update timeLeft when effective options change
    useEffect(() => {
        if (effectiveOfferValues) {
            setTimeLeft(effectiveOfferValues.timerHours * 3600 + effectiveOfferValues.timerMinutes * 60);
        }
    }, [effectiveOfferValues]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    useEffect(() => {
        if (id) fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching product:', error);
        }

        if (data) {
            setProduct(data);
            setActiveImage(data.image_url);

            // Load store owner's settings
            if (data.user_id) {
                await loadPublicSettings(data.user_id);
            }

            // Initialize selected options with first values
            if (data.options && data.options.length > 0) {
                const initial: Record<string, string> = {};
                data.options.forEach((opt: any) => {
                    if (opt.values && opt.values.length > 0) {
                        initial[opt.name] = opt.values[0];
                    }
                });
                setSelectedOptions(initial);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        if (product?.variants && Object.keys(selectedOptions).length > 0) {
            const variant = product.variants.find(v =>
                Object.entries(selectedOptions).every(([name, value]) => v.options[name] === value)
            );
            setSelectedVariant(variant || null);

            // Update image if variant has one
            if (variant?.image_url) {
                setActiveImage(variant.image_url);
            }
        } else {
            setSelectedVariant(null);
        }
    }, [selectedOptions, product]);

    const handleOptionSelect = (name: string, value: string) => {
        setSelectedOptions(prev => ({ ...prev, [name]: value }));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="animate-spin w-8 h-8 text-primary" />
            </div>
        );
    }

    if (!product) {
        return (
            <PublicLayout cartCount={0} onCartClick={() => { }}>
                <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-panel p-12 rounded-3xl max-w-md w-full space-y-6 flex flex-col items-center"
                    >
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-text-muted">
                            <Package size={40} className="opacity-50" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold">{t('storefront.product_not_found')}</h2>
                            <p className="text-text-muted">{t('storefront.product_not_found_desc')}</p>
                        </div>
                        <Button onClick={() => navigate('/shop')} className="w-full">
                            {t('storefront.back_to_shop')}
                        </Button>
                    </motion.div>
                </div>
            </PublicLayout>
        );
    }

    const allImages = [product.image_url, ...(product.description_images || [])].filter(Boolean);

    return (
        <PublicLayout cartCount={cartCount} onCartClick={() => setIsCartOpen(true)}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate('/shop')}
                    className="flex items-center gap-2 text-text-muted hover:text-white transition-colors mb-8 group"
                >
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    {t('storefront.back_to_collection')}
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left: Images */}
                    <div className="space-y-4">
                        <motion.div
                            layoutId={`product-image-${product.id}`}
                            className="aspect-square rounded-3xl overflow-hidden glass-panel border-white/5 bg-white/5"
                        >
                            <img src={activeImage} alt={product.title} className="w-full h-full object-cover" />
                        </motion.div>

                        {allImages.length > 1 && (
                            <div className="grid grid-cols-4 gap-4">
                                {allImages.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImage(img)}
                                        className={cn(
                                            "aspect-square rounded-xl overflow-hidden border-2 transition-all",
                                            activeImage === img ? "border-primary" : "border-transparent opacity-50 hover:opacity-100"
                                        )}
                                    >
                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Info */}
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                    {product.category || 'Premium'}
                                </span>
                                <div className="flex items-center gap-1 text-yellow-500">
                                    <Star size={14} fill="currentColor" />
                                    <span className="text-sm font-bold">{product.rating || 4.9}</span>
                                    <span className="text-text-muted text-xs">({product.reviews || 42} reviews)</span>
                                </div>
                            </div>

                            <h1 className="text-4xl md:text-5xl font-black tracking-tight">{product.title}</h1>

                            <div className="flex items-baseline gap-4">
                                <span className="text-4xl font-black text-primary">
                                    {formatCurrency(selectedVariant?.price || product.price || 0, settings.currency)}
                                </span>
                                {product.compare_at_price && product.compare_at_price > (selectedVariant?.price || product.price) && (
                                    <span className="text-lg text-text-muted line-through opacity-50">
                                        {formatCurrency(product.compare_at_price, settings.currency)}
                                    </span>
                                )}
                            </div>
                            {selectedVariant && selectedVariant.stock_quantity <= 5 && selectedVariant.stock_quantity > 0 && (
                                <p className="text-orange-500 font-bold text-sm animate-pulse">
                                    {t('storefront.only_left', { count: selectedVariant.stock_quantity })}
                                </p>
                            )}
                            {selectedVariant && selectedVariant.stock_quantity === 0 && (
                                <p className="text-red-500 font-bold text-sm">{t('storefront.out_of_stock')}</p>
                            )}
                        </div>

                        {/* Flash Sale Banner */}
                        {effectiveOfferValues && (
                            <div
                                className="border p-4 rounded-2xl flex items-center justify-between"
                                style={{
                                    backgroundColor: effectiveOfferValues.bgColor + '20',
                                    borderColor: effectiveOfferValues.bgColor + '40'
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="p-2 rounded-lg"
                                        style={{ backgroundColor: effectiveOfferValues.bgColor }}
                                    >
                                        <Timer size={20} style={{ color: effectiveOfferValues.textColor }} className="animate-pulse" />
                                    </div>
                                    <div>
                                        <p
                                            className="text-xs font-bold uppercase tracking-widest"
                                            style={{ color: effectiveOfferValues.bgColor }}
                                        >
                                            {effectiveOfferValues.title}
                                        </p>
                                        <p className="text-white font-black">{effectiveOfferValues.subtitle} {formatTime(timeLeft)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p
                                        className="text-2xl font-black"
                                        style={{ color: effectiveOfferValues.bgColor }}
                                    >
                                        {effectiveOfferValues.discount}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Package size={20} className="text-primary" />
                                {t('storefront.description')}
                            </h3>
                            <div className="text-text-muted leading-relaxed whitespace-pre-wrap">
                                {product.description || t('storefront.default_description')}
                            </div>
                        </div>

                        {/* Variants Selection */}
                        {product.options && product.options.length > 0 ? (
                            <div className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/5 shadow-inner">
                                {product.options.map(option => (
                                    <div key={option.name} className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-sm font-bold uppercase tracking-widest text-text-muted">
                                                {option.name}: <span className="text-white">{selectedOptions[option.name]}</span>
                                            </label>
                                        </div>
                                        <div className="flex flex-wrap gap-3">
                                            {option.values.map(value => (
                                                <button
                                                    key={value}
                                                    onClick={() => handleOptionSelect(option.name, value)}
                                                    className={cn(
                                                        "px-4 py-2 rounded-xl text-sm font-bold transition-all border-2",
                                                        selectedOptions[option.name] === value
                                                            ? "bg-primary border-primary text-black scale-105 shadow-lg shadow-primary/20"
                                                            : "bg-white/5 border-white/10 text-white hover:border-white/30"
                                                    )}
                                                >
                                                    {value}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {selectedVariant && (
                                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                        <span className="text-xs text-text-muted font-medium">SKU: {selectedVariant.sku}</span>
                                        <span className="text-xs text-text-muted font-medium">Variant: {selectedVariant.title}</span>
                                    </div>
                                )}
                            </div>
                        ) : null}

                        {/* Features */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-panel p-4 rounded-2xl flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-white leading-none">{t('storefront.security')}</p>
                                    <p className="text-[10px] text-text-muted mt-1 uppercase">{t('storefront.safe_payment')}</p>
                                </div>
                            </div>
                            <div className="glass-panel p-4 rounded-2xl flex items-center gap-3 border-green-500/20 bg-green-500/5">
                                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                                    <Truck size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-white leading-none">
                                        {settings.flatRateShipping === 0 ? t('storefront.free_delivery') : `${t('storefront.delivery')}: ${formatCurrency(settings.flatRateShipping, settings.currency)}`}
                                    </p>
                                    <p className="text-[10px] text-text-muted mt-1 uppercase">Vers 58 Wilayas</p>
                                </div>
                            </div>
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <Button
                                size="lg"
                                variant="secondary"
                                className="flex-1 h-16 rounded-2xl text-xl font-bold border-2 border-primary/20 hover:border-primary hover:bg-primary/5 transition-all"
                                onClick={() => {
                                    if (product) {
                                        addToCart(product, 1, selectedVariant, selectedOptions);
                                    }
                                }}
                            >
                                <ShoppingBag size={24} className="mr-2" />
                                {settings.addToCartText || 'Add to Cart'}
                            </Button>

                            <Button
                                size="lg"
                                className="flex-[2] h-16 rounded-2xl text-xl font-black shadow-2xl shadow-primary/20 bg-primary group"
                                onClick={() => setIsLeadFormOpen(true)}
                            >
                                <ShoppingCart size={24} className="mr-2 group-hover:scale-110 transition-transform" />
                                {settings.orderNowText || t('storefront.order_now')}
                            </Button>
                        </div>

                        {/* Small Trust Indicators */}
                        <div className="flex items-center justify-center gap-6 pt-4 text-text-muted text-xs font-bold border-t border-white/5">
                            <span className="flex items-center gap-1"><CheckCircle2 size={14} className="text-green-500" /> {t('storefront.cod')}</span>
                            <span className="flex items-center gap-1"><CheckCircle2 size={14} className="text-green-500" /> {t('storefront.high_quality')}</span>
                            <span className="flex items-center gap-1"><CheckCircle2 size={14} className="text-green-500" /> {t('storefront.returns')}</span>
                        </div>
                    </div>
                </div>

                {/* Additional Content - Description Images Gallery */}
                {product.description_images && product.description_images.length > 0 && (
                    <div className="mt-20 space-y-12">
                        <div className="text-center space-y-4">
                            <h2 className="text-3xl md:text-5xl font-black">{t('storefront.detail_showcase')}</h2>
                            <p className="text-text-muted max-w-2xl mx-auto">{t('storefront.showcase_subtitle')}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {product.description_images.map((img, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="rounded-3xl overflow-hidden border border-white/5 shadow-2xl"
                                >
                                    <img src={img} alt={`Showcase ${idx}`} className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700" />
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Lead Form Modal */}
            <LeadForm
                product={{
                    ...product,
                    selectedOptions,
                    selectedVariant
                } as any}
                isOpen={isLeadFormOpen}
                onClose={() => setIsLeadFormOpen(false)}
                onSuccess={(id) => {
                    navigate('/shop?order=' + id);
                    setIsLeadFormOpen(false);
                }}
            />
        </PublicLayout>
    );
}
