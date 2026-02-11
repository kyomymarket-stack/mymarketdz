import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { X, ShoppingCart, Truck, CheckCircle2, ShieldCheck, Timer, Package, Minus, Plus, Loader2, CreditCard, Banknote, AlertCircle, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { AlgeriaAddressForm } from './AlgeriaAddressForm';
import { PaymentGateway } from './PaymentGateway';
import { Button } from './ui/Button';
import { useStore } from '../context/StoreContext';
import { cn, formatCurrency } from '../lib/utils';
import { supabase } from '../lib/supabase';

import type { Product, ProductVariant } from '../types';

interface LeadFormProps {
    product: Product & {
        selectedSize?: string;
        selectedColor?: string;
        selectedOptions?: Record<string, string>;
        selectedVariant?: ProductVariant | null;
    };
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (orderId: string) => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({ product, isOpen, onClose, onSuccess }) => {
    const { settings } = useStore();
    const { t } = useTranslation();
    const [quantity, setQuantity] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);

    // Sync timeLeft with settings
    useEffect(() => {
        const hours = product.offer_timer_hours !== undefined ? product.offer_timer_hours : settings.offerTimerHours;
        const minutes = product.offer_timer_minutes !== undefined ? product.offer_timer_minutes : settings.offerTimerMinutes;

        if (hours !== undefined || minutes !== undefined) {
            setTimeLeft((hours || 0) * 3600 + (minutes || 0) * 60);
        }
    }, [settings.offerTimerHours, settings.offerTimerMinutes, product.offer_timer_hours, product.offer_timer_minutes]);
    const [guestInfo, setGuestInfo] = useState({
        name: '',
        phone: '',
        wilaya: '',
        commune: '',
        address: '',
        shippingType: 'home' as 'home' | 'stop',
        notes: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [validationError, setValidationError] = useState<string | null>(null);
    const [showPaymentGateway, setShowPaymentGateway] = useState(false);
    const [lastOrderInfo, setLastOrderInfo] = useState<{ id: string; number: string } | null>(null);
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(product.selectedOptions || {});
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(product.selectedVariant || null);
    const [selectedColor, setSelectedColor] = useState<string | null>(product.selectedColor || null);
    const [selectedSize, setSelectedSize] = useState<string | null>(product.selectedSize || null);

    useEffect(() => {
        if (product.selectedOptions) setSelectedOptions(product.selectedOptions);
        if (product.selectedVariant) setSelectedVariant(product.selectedVariant);
    }, [product.selectedOptions, product.selectedVariant]);

    // Update selectedVariant when options change within the form
    useEffect(() => {
        if (product.variants && Object.keys(selectedOptions).length > 0) {
            const variant = product.variants.find(v =>
                Object.entries(selectedOptions).every(([name, value]) => v.options[name] === value)
            );
            setSelectedVariant(variant || null);
        } else {
            // For legacy handling or no variants, we might want to keep the passed variant or null
            // But if options changed, we should probably reset if no variant matches
            // However, we want to respect the initial prop if options haven't changed effectively?
            // Actually, selectedOptions is initialized from props. So this logic will run on mount.
        }
    }, [selectedOptions, product.variants]);

    // Bundles / Quantity options
    const bundles = settings.quantityBundles || [
        { qty: 1, label: 'Standard', discount: 0 },
        { qty: 2, label: 'Eco Pack (Saved 10%)', discount: 0.1 },
        { qty: 3, label: 'Family Pack (Saved 20%)', discount: 0.2 },
    ];

    useEffect(() => {
        if (!isOpen) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isOpen]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const [shippingCost, setShippingCost] = useState(0);

    const currentBundle = bundles.find(b => b.qty === quantity) || { qty: quantity, label: 'Custom', discount: quantity >= 3 ? 0.2 : (quantity >= 2 ? 0.1 : 0) };
    const basePrice = selectedVariant ? selectedVariant.price : product.price;
    const unitPrice = basePrice * (1 - currentBundle.discount);
    const subtotal = unitPrice * quantity; // Define subtotal
    const totalPrice = subtotal + shippingCost; // Total now includes shipping

    useEffect(() => {
        // Calculate shipping based on settings and logic shared with Shop.tsx
        if (settings.freeShippingEnabled && subtotal >= settings.freeShippingThreshold) {
            setShippingCost(0);
        } else if (guestInfo.wilaya && settings.wilayaShippingRates && settings.wilayaShippingRates[guestInfo.wilaya] !== undefined) {
            const rate = settings.wilayaShippingRates[guestInfo.wilaya];
            const type = guestInfo.shippingType === 'stop' ? 'desk' : 'home';

            // Handle both legacy number and new object structure
            if (typeof rate === 'number') {
                setShippingCost(rate);
            } else {
                setShippingCost(rate[type] || settings.flatRateShipping);
            }
        } else {
            setShippingCost(settings.flatRateShipping);
        }
    }, [subtotal, guestInfo.wilaya, guestInfo.shippingType, settings]);

    useEffect(() => {
        if (settings.paymentMethods) {
            const isCodAllowed = settings.paymentMethods.cashOnDelivery !== false && product.offer_allow_cod !== false;
            const isCardAllowed = (settings.paymentMethods.edahabia || settings.paymentMethods.cib || settings.paymentMethods.creditCard) && product.offer_allow_card !== false;

            if (!isCodAllowed && isCardAllowed) {
                setPaymentMethod('card');
            } else if (isCodAllowed) {
                setPaymentMethod('cod');
            }
        }
    }, [settings.paymentMethods, product.offer_allow_cod, product.offer_allow_card]);

    const displayRates = React.useMemo(() => {
        if (!guestInfo.wilaya) return undefined;

        if (subtotal >= settings.freeShippingThreshold) {
            return { home: 0, stop: 0 };
        }

        if (settings.wilayaShippingRates && settings.wilayaShippingRates[guestInfo.wilaya] !== undefined) {
            const rate = settings.wilayaShippingRates[guestInfo.wilaya];
            if (typeof rate === 'number') {
                return { home: rate, stop: rate };
            } else {
                return {
                    home: rate.home ?? settings.flatRateShipping,
                    stop: rate.desk ?? settings.flatRateShipping
                };
            }
        }

        return { home: settings.flatRateShipping, stop: settings.flatRateShipping };
    }, [guestInfo.wilaya, settings, subtotal]);

    const handleOrder = async () => {
        setValidationError(null);
        if (!guestInfo.name || !guestInfo.phone || !guestInfo.wilaya || !guestInfo.commune) {
            setValidationError(t('common.error_fill_required')); // Ensure this exists or use a generic one
            return;
        }
        setIsProcessing(true);

        try {
            // Check if customer is blacklisted
            // Check if customer is blacklisted
            const { data: blacklistedCustomer } = await supabase
                .from('customers')
                .select('is_blacklisted')
                .eq('phone', guestInfo.phone)
                .eq('is_blacklisted', true)
                .maybeSingle();

            if (blacklistedCustomer) {
                setValidationError(t('storefront.checkout.blacklist_error') || "Your account has been restricted from placing orders due to multiple previous cancellations.");
                setIsProcessing(false);
                return;
            }

            const randomSuffix = Math.floor(1000 + Math.random() * 9000);
            const orderNum = `${settings.orderPrefix}${Date.now().toString().slice(-6)}${randomSuffix}`;

            // 1. Create Order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    order_number: orderNum,
                    customer_name: guestInfo.name,
                    customer_phone: guestInfo.phone,
                    wilaya: guestInfo.wilaya,
                    commune: guestInfo.commune,
                    total_amount: totalPrice,
                    status: 'Pending',
                    shipping_address: guestInfo.address,
                    shipping_type: guestInfo.shippingType,
                    payment_method: paymentMethod,
                    notes: guestInfo.notes
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Item
            // Construct a descriptive title since we lack separate columns for variants in the current schema
            let variantDetails = '';
            if (selectedVariant?.title) {
                variantDetails = selectedVariant.title;
            } else {
                const optionsParts = [];
                if (selectedSize) optionsParts.push(`Size: ${selectedSize}`);
                if (selectedColor) optionsParts.push(`Color: ${selectedColor}`);
                Object.entries(selectedOptions).forEach(([key, value]) => {
                    if (key !== 'Size' && key !== 'Color' && key !== 'Taille' && key !== 'Couleur') {
                        optionsParts.push(`${key}: ${value}`);
                    }
                });
                variantDetails = optionsParts.join(', ');
            }

            const finalProductTitle = variantDetails ? `${product.title} (${variantDetails})` : product.title;

            const { error: itemError } = await supabase
                .from('order_items')
                .insert([{
                    order_id: order.id,
                    product_id: product.id,
                    product_title: finalProductTitle,
                    quantity: quantity,
                    price: unitPrice
                }]);

            if (itemError) throw itemError;

            if (paymentMethod === 'card') {
                setLastOrderInfo({ id: order.id, number: orderNum });
                setShowPaymentGateway(true);
            } else {
                onSuccess(orderNum);
            }
        } catch (error) {
            console.error('LeadForm order failed:', error);
            alert(`Failed to place order: ${(error as any).message || 'Please check your connection.'}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-2xl z-[100]"
                    />

                    {/* Form Container */}
                    <motion.div
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed inset-x-0 bottom-0 md:inset-x-auto md:right-0 md:top-0 md:w-[540px] z-[101] bg-white text-gray-900 shadow-[0_-50px_100px_-20px_rgba(0,0,0,0.3)] flex flex-col h-[92vh] md:h-screen rounded-t-[3rem] md:rounded-none overflow-hidden"
                    >
                        {/* Header - Glassmorphic feel */}
                        <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shadow-black/5"
                                    style={{ backgroundColor: (product.offer_btn_bg_color || settings.primaryColor || '#000') + '15', color: product.offer_btn_bg_color || settings.primaryColor || '#000' }}
                                >
                                    <ShoppingCart size={28} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 className="font-black text-2xl tracking-tighter leading-none italic uppercase">
                                        {product.offer_checkout_title || t('storefront.checkout.order_now_header')}
                                    </h2>
                                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2">
                                        {product.offer_form_subtitle || (paymentMethod === 'cod' ? t('storefront.checkout.cod_label') : t('storefront.checkout.secure_payment_label'))}
                                    </p>
                                </div>
                            </div>
                            <button onClick={onClose} className="w-12 h-12 hover:bg-gray-50 rounded-2xl flex items-center justify-center transition-all active:scale-90 border border-gray-100">
                                <X size={24} strokeWidth={3} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-12 scroll-smooth custom-scrollbar">

                            {/* Product Info - Minimalist Card */}
                            <div className="space-y-6">
                                <div className="flex gap-6 items-center p-2 rounded-[2rem]">
                                    <div className="w-28 h-28 bg-gray-50 rounded-[2rem] overflow-hidden shadow-2xl border-[6px] border-white flex-shrink-0 relative group">
                                        {(selectedVariant?.image_url || product.image_url) ? (
                                            <img src={selectedVariant?.image_url || product.image_url} alt={product.title} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                        ) : (
                                            <ImageIcon size={32} className="text-gray-300" />
                                        )}
                                        <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[1.5rem]" />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <h3 className="font-black text-2xl text-gray-900 tracking-tighter leading-none italic uppercase">{product.title}</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {Object.entries(selectedOptions).map(([name, value]) => (
                                                <span key={name} className="text-[10px] font-black bg-gray-100 text-gray-500 px-3 py-1 rounded-full uppercase tracking-widest">
                                                    {name}: {value}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-3xl font-black tracking-tighter" style={{ color: product.offer_btn_bg_color || settings.primaryColor || '#4f46e5' }}>
                                                {formatCurrency(unitPrice, settings.currency)}
                                            </span>
                                            {currentBundle.discount > 0 && (
                                                <span className="text-gray-300 line-through text-lg font-bold">
                                                    {formatCurrency(product.price, settings.currency)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {product.offer_enabled !== false && (
                                    <div
                                        className="flex items-center justify-center gap-2.5 p-4 rounded-2xl text-xs font-black tracking-[0.2em] border-2 uppercase"
                                        style={{
                                            backgroundColor: (product.offer_bg_color || settings.offerBackgroundColor || '#000') + '08',
                                            color: product.offer_text_color || settings.offerBackgroundColor || '#000',
                                            borderColor: (product.offer_bg_color || settings.offerBackgroundColor || '#000') + '20'
                                        }}
                                    >
                                        <Timer size={18} className="animate-spin-slow" />
                                        <span>{(product.offer_subtitle || settings.offerSubtitle || t('storefront.checkout.offer_ends'))} {formatTime(timeLeft)}</span>
                                    </div>
                                )}

                                {/* Premium Description & Gallery */}
                                {(product.description || (product.description_images && product.description_images.length > 0)) && (
                                    <div className="space-y-8 pt-4">
                                        {product.description && (
                                            <div className="space-y-3">
                                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                                    <Package size={14} /> {t('storefront.checkout.product_description')}
                                                </h4>
                                                <div className="text-gray-500 text-xs leading-relaxed whitespace-pre-wrap bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 font-medium">
                                                    {product.description}
                                                </div>
                                            </div>
                                        )}

                                        {product.description_images && product.description_images.length > 0 && (
                                            <div className="space-y-3">
                                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                                    <ImageIcon size={14} /> {t('storefront.checkout.photo_gallery')}
                                                </h4>
                                                <div className="grid grid-cols-1 gap-4">
                                                    {product.description_images.map((img, idx) => (
                                                        <div key={idx} className="rounded-[2.5rem] overflow-hidden border-4 border-white shadow-xl">
                                                            <img src={img} alt={`${product.title} ${idx + 1}`} className="w-full h-auto object-cover" />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Bundles / Quantity - Luxury Selection */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                        <Package size={14} /> {t('storefront.checkout.choose_quantity')}
                                    </h4>
                                    <div className="flex items-center gap-4 bg-gray-50 p-1.5 rounded-full border border-gray-100">
                                        <button
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-100 transition-colors"
                                        >
                                            <Minus size={14} strokeWidth={3} />
                                        </button>
                                        <span className="font-black text-lg min-w-[24px] text-center">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(q => q + 1)}
                                            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-100 transition-colors"
                                        >
                                            <Plus size={14} strokeWidth={3} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {bundles.map((bundle) => {
                                        const isActive = quantity === bundle.qty;
                                        return (
                                            <button
                                                key={bundle.qty}
                                                onClick={() => setQuantity(bundle.qty)}
                                                className={cn(
                                                    "relative p-6 rounded-[2rem] border-2 transition-all group lg:hover:-translate-y-1 text-left",
                                                    isActive
                                                        ? "border-black bg-black text-white shadow-2xl shadow-black/20"
                                                        : "border-gray-100 bg-white hover:border-gray-300"
                                                )}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xl font-black italic uppercase tracking-tighter">Pack {bundle.qty}</span>
                                                            {bundle.discount > 0 && (
                                                                <span className={cn("text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-widest", isActive ? "bg-white text-black" : "bg-black text-white")}>
                                                                    SAVE {Math.round(bundle.discount * 100)}%
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className={cn("text-[10px] font-bold tracking-widest uppercase", isActive ? "text-gray-400" : "text-gray-400")}>{bundle.label}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-2xl font-black tracking-tighter">
                                                            {formatCurrency(product.price * bundle.qty * (1 - bundle.discount), settings.currency)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Option selection if not provided from public page (or for modification) */}
                            {((product.options && product.options.length > 0) || (product.sizes && product.sizes.length > 0) || (product.colors && product.colors.length > 0)) && (
                                <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
                                    {/* Dynamic Options */}
                                    {product.options?.map((option: any) => (
                                        <div key={option.name} className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">{t('storefront.checkout.choose_label')} {option.name}</label>
                                            <div className="flex flex-wrap gap-2">
                                                {option.values.map((value: string) => (
                                                    <button
                                                        key={value}
                                                        onClick={() => setSelectedOptions(prev => ({ ...prev, [option.name]: value }))}
                                                        className={cn(
                                                            "px-5 py-2.5 rounded-2xl text-xs font-black transition-all border-2",
                                                            selectedOptions[option.name] === value
                                                                ? "bg-black border-black text-white"
                                                                : "bg-white border-gray-100 text-gray-500 hover:border-gray-200"
                                                        )}
                                                    >
                                                        {value}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}

                                    {/* Legacy Colors */}
                                    {(!product.options || product.options.length === 0) && product.colors && product.colors.length > 0 && (
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">{t('storefront.checkout.choose_color')}</label>
                                            <div className="flex flex-wrap gap-2">
                                                {product.colors.map(color => (
                                                    <button
                                                        key={color}
                                                        onClick={() => setSelectedColor(color)}
                                                        className={cn(
                                                            "px-5 py-2.5 rounded-2xl text-xs font-black transition-all border-2",
                                                            selectedColor === color
                                                                ? "bg-black border-black text-white"
                                                                : "bg-white border-gray-100 text-gray-500 hover:border-gray-200"
                                                        )}
                                                    >
                                                        {color}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Legacy Sizes */}
                                    {(!product.options || product.options.length === 0) && product.sizes && product.sizes.length > 0 && (
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">{t('storefront.checkout.choose_size')}</label>
                                            <div className="flex flex-wrap gap-2">
                                                {product.sizes.map(size => (
                                                    <button
                                                        key={size}
                                                        onClick={() => setSelectedSize(size)}
                                                        className={cn(
                                                            "min-w-[50px] px-3 py-2.5 rounded-2xl text-xs font-black transition-all border-2",
                                                            selectedSize === size
                                                                ? "bg-black border-black text-white"
                                                                : "bg-white border-gray-100 text-gray-500 hover:border-gray-200"
                                                        )}
                                                    >
                                                        {size}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Section: Delivery Details */}
                            <div className="space-y-6">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                    <Truck size={14} /> {t('storefront.checkout.shipping_info_title')}
                                </h4>
                                <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border border-gray-100">
                                    <AlgeriaAddressForm
                                        onChange={(data) => setGuestInfo({
                                            name: data.fullName,
                                            phone: data.phone,
                                            wilaya: data.wilaya,
                                            commune: data.commune,
                                            address: data.address,
                                            shippingType: data.shippingType,
                                            notes: data.notes || ''
                                        })}
                                        initialData={{
                                            fullName: guestInfo.name,
                                            phone: guestInfo.phone,
                                            wilaya: guestInfo.wilaya,
                                            commune: guestInfo.commune,
                                            address: guestInfo.address,
                                            shippingType: guestInfo.shippingType
                                        }}
                                        shippingRates={displayRates}
                                        currencySymbol={settings.currency}
                                        allowedShippingTypes={settings.allowedShippingTypes}
                                    />
                                </div>
                            </div>

                            {/* Trust Section */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 bg-indigo-50/30 rounded-[2rem] border border-indigo-100 flex flex-col gap-4 text-center group hover:bg-indigo-50 transition-colors">
                                    <ShieldCheck size={32} className="mx-auto text-indigo-600 transition-transform group-hover:scale-110" />
                                    <span className="text-[10px] font-black text-indigo-800 uppercase tracking-widest leading-loose">Buyer<br />Protection</span>
                                </div>
                                <div className="p-6 bg-amber-50/30 rounded-[2rem] border border-amber-100 flex flex-col gap-4 text-center group hover:bg-amber-50 transition-colors">
                                    <Truck size={32} className="mx-auto text-amber-600 transition-transform group-hover:scale-110" />
                                    <span className="text-[10px] font-black text-amber-800 uppercase tracking-widest leading-loose">Priority<br />Handling</span>
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="space-y-6">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                    <Banknote size={14} /> {t('storefront.checkout.payment_method_title')}
                                </h4>
                                <div className="grid grid-cols-1 gap-3">
                                    {(settings.paymentMethods?.cashOnDelivery !== false && product.offer_allow_cod !== false) && (
                                        <button
                                            onClick={() => setPaymentMethod('cod')}
                                            className={cn(
                                                "relative flex items-center gap-5 p-5 rounded-[2rem] border-2 transition-all text-left",
                                                paymentMethod === 'cod'
                                                    ? "border-black bg-black text-white"
                                                    : "border-gray-100 bg-white hover:border-gray-200"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors flex-shrink-0 shadow-sm",
                                                paymentMethod === 'cod' ? "bg-white/10 text-white" : "bg-gray-100 text-gray-400"
                                            )}>
                                                <Banknote size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-black italic uppercase tracking-tighter text-lg">{t('storefront.checkout.cod_label')}</div>
                                                <div className={cn("text-[9px] font-bold uppercase tracking-widest", paymentMethod === 'cod' ? "text-gray-400" : "text-gray-400")}>{t('storefront.checkout.cod_description')}</div>
                                            </div>
                                            {paymentMethod === 'cod' && (
                                                <div className="w-6 h-6 bg-white text-black rounded-full flex items-center justify-center shadow-lg">
                                                    <CheckCircle2 size={14} strokeWidth={3} />
                                                </div>
                                            )}
                                        </button>
                                    )}

                                    {(settings.paymentMethods?.edahabia || settings.paymentMethods?.cib || settings.paymentMethods?.creditCard) && product.offer_allow_card !== false && (
                                        <button
                                            onClick={() => setPaymentMethod('card')}
                                            className={cn(
                                                "relative flex items-center gap-5 p-5 rounded-[2rem] border-2 transition-all text-left",
                                                paymentMethod === 'card'
                                                    ? "border-black bg-black text-white"
                                                    : "border-gray-100 bg-white hover:border-gray-200"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors flex-shrink-0 shadow-sm",
                                                paymentMethod === 'card' ? "bg-white/10 text-white" : "bg-gray-100 text-gray-400"
                                            )}>
                                                <CreditCard size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-black italic uppercase tracking-tighter text-lg">
                                                    {settings.paymentMethods?.creditCard ? t('storefront.checkout.card_full_label') : t('storefront.checkout.card')}
                                                </div>
                                                <div className={cn("text-[9px] font-bold uppercase tracking-widest", paymentMethod === 'card' ? "text-gray-400" : "text-gray-400")}>
                                                    {settings.paymentMethods?.creditCard ? t('storefront.checkout.card_description') : t('storefront.checkout.card_desc')}
                                                </div>
                                            </div>
                                            {paymentMethod === 'card' && (
                                                <div className="w-6 h-6 bg-white text-black rounded-full flex items-center justify-center shadow-lg">
                                                    <CheckCircle2 size={14} strokeWidth={3} />
                                                </div>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Footer Checkout Summary */}
                        <div className="p-8 border-t border-gray-100 bg-white/80 backdrop-blur-2xl sticky bottom-0 z-20 shadow-[0_-30px_70px_rgba(0,0,0,0.1)] space-y-6">
                            <div className="flex justify-between items-end">
                                <div className="space-y-1">
                                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em]">{t('storefront.checkout.total_to_pay')}</p>
                                    <p className="text-5xl font-black text-gray-900 tracking-tighter italic">
                                        {formatCurrency(totalPrice, settings.currency)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className={cn("px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2", shippingCost === 0 ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
                                        {shippingCost === 0 ? <><CheckCircle2 size={12} /> Free Shipping</> : <><Truck size={12} /> + {formatCurrency(shippingCost, settings.currency)}</>}
                                    </div>
                                </div>
                            </div>

                            {validationError && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 bg-red-50 text-red-600 rounded-[1.5rem] border border-red-100 flex items-center gap-3">
                                    <AlertCircle size={20} className="flex-shrink-0" />
                                    <p className="text-xs font-bold">{validationError}</p>
                                </motion.div>
                            )}

                            <Button
                                className="w-full h-20 rounded-[2rem] text-xl font-black tracking-tighter italic shadow-[0_25px_60px_-10px_rgba(0,0,0,0.3)] hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-4 group relative overflow-hidden"
                                onClick={handleOrder}
                                disabled={isProcessing}
                                style={{ backgroundColor: product.offer_btn_bg_color || settings.primaryColor || '#000', color: product.offer_btn_text_color || '#fff' }}
                            >
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-[-20deg]" />
                                {isProcessing ? (
                                    <Loader2 className="animate-spin" size={28} />
                                ) : (
                                    <>
                                        {product.offer_checkout_title || t('storefront.checkout.order_now_header').toUpperCase()}
                                        <ArrowRight size={24} strokeWidth={3} className="group-hover:translate-x-2 transition-transform" />
                                    </>
                                )}
                            </Button>

                            <p className="text-center text-[9px] text-gray-400 font-black uppercase tracking-[0.4em] flex items-center justify-center gap-2 opacity-50 pb-2">
                                <ShieldCheck size={12} /> {t('storefront.checkout.data_secure')}
                            </p>
                        </div>
                    </motion.div>
                </>
            )}

            {showPaymentGateway && lastOrderInfo && (
                <div className="fixed inset-0 z-[200] overflow-y-auto">
                    <PaymentGateway
                        orderId={lastOrderInfo.id}
                        orderNumber={lastOrderInfo.number}
                        amount={totalPrice}
                        paymentMethod="card"
                        customerName={guestInfo.name}
                        customerPhone={guestInfo.phone}
                        onSuccess={() => {
                            setShowPaymentGateway(false);
                            onSuccess(lastOrderInfo.number);
                        }}
                        onCancel={() => setShowPaymentGateway(false)}
                    />
                </div>
            )}
        </AnimatePresence>
    );
};
