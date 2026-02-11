import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
    Loader2, Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2, ShoppingCart,
    Truck, Banknote, ShieldCheck
} from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';
import { useTranslation } from 'react-i18next';

import { motion, AnimatePresence } from 'framer-motion';
import { AlgeriaAddressForm } from '../components/AlgeriaAddressForm';
import { LeadForm } from '../components/LeadForm';
import { SearchInput } from '../components/ui/SearchInput';
import { cn, formatCurrency } from '../lib/utils';

import type { Product, ProductVariant } from '../types';

interface CartItem extends Product {
    quantity: number;
    selectedOptions?: Record<string, string>;
    selectedVariant?: ProductVariant;
}

export default function Shop() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { settings } = useStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [toast, setToast] = useState<{ message: string, visible: boolean }>({ message: '', visible: false });

    // Checkout State
    const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
    const [guestInfo, setGuestInfo] = useState({
        name: '',
        email: '',
        phone: '',
        wilaya: '',
        commune: '',
        address: '',
        shippingType: 'home'
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderId, setOrderId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'cod' | 'cib' | 'bank_transfer' | 'edahabia'>('cod');

    // LeadForm State
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);

    // Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high'>('newest');

    const [shippingCost, setShippingCost] = useState(0);
    const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartTotal = cartSubtotal + shippingCost;

    useEffect(() => {
        fetchProducts();
    }, []);

    const currentShippingRates = useMemo(() => {
        if (settings.freeShippingEnabled && cartSubtotal >= settings.freeShippingThreshold) {
            return { home: 0, stop: 0 };
        }

        // Default rates
        let homeRate = settings.flatRateShipping;
        let stopRate = settings.flatRateShippingDesk ?? settings.flatRateShipping;

        if (guestInfo.wilaya && settings.wilayaShippingRates && settings.wilayaShippingRates[guestInfo.wilaya] !== undefined) {
            const rate = settings.wilayaShippingRates[guestInfo.wilaya];
            if (typeof rate === 'number') {
                homeRate = rate;
                stopRate = rate;
            } else {
                homeRate = rate.home ?? settings.flatRateShipping;
                stopRate = rate.desk ?? (settings.flatRateShippingDesk ?? settings.flatRateShipping);
            }
        }
        return { home: homeRate, stop: stopRate };
    }, [cartSubtotal, guestInfo.wilaya, settings]);

    useEffect(() => {
        // Calculate shipping based on settings
        if (settings.freeShippingEnabled && cartSubtotal >= settings.freeShippingThreshold) {
            setShippingCost(0);
        } else {
            // currentShippingRates is already calculated based on wilaya
            // We just need to pick the one based on type
            const type = guestInfo.shippingType === 'stop' ? 'stop' : 'home';
            setShippingCost(currentShippingRates[type]);
        }
    }, [cartSubtotal, guestInfo.shippingType, currentShippingRates, settings]);

    useEffect(() => {
        if (toast.visible) {
            const timer = setTimeout(() => setToast({ ...toast, visible: false }), 2000);
            return () => clearTimeout(timer);
        }
    }, [toast.visible]);

    useEffect(() => {
        if (settings.paymentMethods) {
            if (settings.paymentMethods.cashOnDelivery) setPaymentMethod('cod');
            else if (settings.paymentMethods.cib) setPaymentMethod('cib');
            else if (settings.paymentMethods.bankTransfer) setPaymentMethod('bank_transfer');
            else if (settings.paymentMethods.edahabia) setPaymentMethod('edahabia');
        }
    }, [settings.paymentMethods]);

    const fetchProducts = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('products')
            .select('*')
            .eq('status', 'Active')
            .gt('stock_quantity', 0)
            .order('created_at', { ascending: false });

        if (data) setProducts(data);
        setLoading(false);
    };

    const categories = useMemo(() => {
        const cats = new Set(products.map(p => p.category).filter((c): c is string => !!c));
        return ['All', ...Array.from(cats)];
    }, [products]);

    const filteredAndSortedProducts = useMemo(() => {
        let result = products.filter(product => {
            const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (product.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
            const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });

        if (sortBy === 'price-low') {
            result.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-high') {
            result.sort((a, b) => b.price - a.price);
        } else {
            // newest is handled by default order from supabase, but if we want to be sure:
            // result.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        return result;
    }, [products, searchTerm, selectedCategory, sortBy]);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(p => p.id === product.id);
            if (existing) {
                return prev.map(p => p.id === product.id
                    ? { ...p, quantity: Math.min(p.quantity + 1, product.stock_quantity) }
                    : p
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        // Show toast instead of forcing drawer open
        setToast({ message: `Added ${product.title} to cart`, visible: true });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = item.quantity + delta;
                if (newQty <= 0) return null;
                if (newQty > item.stock_quantity) return item;
                return { ...item, quantity: newQty };
            }
            return item;
        }).filter(Boolean) as CartItem[]);
    };


    const handleCheckout = async () => {
        if (!guestInfo.name || !guestInfo.phone || !guestInfo.wilaya || !guestInfo.commune) {
            setToast({ message: 'Please fill in all mandatory fields', visible: true });
            return;
        }
        setIsProcessing(true);

        try {
            // Check if customer is blacklisted
            if (settings.autoBlacklistEnabled) {
                const { data: blacklistedCustomer } = await supabase
                    .from('customers')
                    .select('is_blacklisted')
                    .eq('phone', guestInfo.phone)
                    .eq('is_blacklisted', true)
                    .maybeSingle();

                if (blacklistedCustomer) {
                    setToast({ message: "Your account has been restricted from placing orders.", visible: true });
                    setIsProcessing(false);
                    return;
                }
            }

            const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4 digit random
            const orderNum = `${settings.orderPrefix}${Date.now().toString().slice(-6)}${randomSuffix}`;

            // 1. Create Order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    order_number: orderNum,
                    customer_name: guestInfo.name,
                    customer_email: guestInfo.email || null,
                    customer_phone: guestInfo.phone,
                    wilaya: guestInfo.wilaya,
                    commune: guestInfo.commune,
                    total_amount: cartTotal,
                    status: 'Pending',
                    shipping_address: guestInfo.address,
                    shipping_type: guestInfo.shippingType,
                    payment_method: paymentMethod
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Items
            const itemsToInsert = cart.map(item => ({
                order_id: order.id,
                product_id: item.id,
                product_title: item.title,
                quantity: item.quantity,
                price: item.price
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(itemsToInsert);

            if (itemsError) throw itemsError;

            // 3. Success
            setOrderId(orderNum);
            setStep('success');
            setCart([]);
        } catch (error: any) {
            console.error('Checkout failed:', error);
            alert(`Checkout failed: ${error.message || 'Please check your connection'}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <PublicLayout cartCount={cart.reduce((a, b) => a + b.quantity, 0)} onCartClick={() => setIsCartOpen(true)}>
            {/* Toast Notification */}
            <AnimatePresence>
                {toast.visible && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 20, x: '-50%' }}
                        className="fixed bottom-8 left-1/2 z-[60] bg-primary text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2 pointer-events-none"
                    >
                        <CheckCircle2 size={18} />
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <div className="text-center mb-12 space-y-4">
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
                    {settings.storeName}
                </h1>
                <p className="text-text-muted text-lg max-w-2xl mx-auto">
                    {settings.welcomeMessage || t('storefront.showcase_subtitle')}
                </p>
            </div>

            {/* Filters & Search */}
            <div className="mb-12 space-y-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1 group">
                        <SearchInput
                            placeholder={t('storefront.search_products')}
                            value={searchTerm}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-primary/50 h-12 rounded-2xl pl-12"
                        />
                    </div>
                    <div className="flex gap-2 min-w-[300px]">
                        <select
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 text-white focus:outline-none focus:border-primary/50 appearance-none h-12"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="All" className="bg-[#0a0a0a]">{t('storefront.all_categories')}</option>
                            {categories.filter(c => c !== 'All').map(cat => (
                                <option key={cat} value={cat} className="bg-[#0a0a0a]">{cat}</option>
                            ))}
                        </select>
                        <select
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 text-white focus:outline-none focus:border-primary/50 appearance-none h-12"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                        >
                            <option value="newest" className="bg-[#0a0a0a]">{t('storefront.newest')}</option>
                            <option value="price-low" className="bg-[#0a0a0a]">{t('storefront.price_low_high')}</option>
                            <option value="price-high" className="bg-[#0a0a0a]">{t('storefront.price_high_low')}</option>
                        </select>
                    </div>
                </div>

                {/* Categories Pills */}
                <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap",
                                selectedCategory === cat
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "bg-white/5 text-text-muted hover:bg-white/10"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="glass-panel rounded-2xl overflow-hidden border-white/5 flex flex-col">
                            <Skeleton className="aspect-square w-full" />
                            <div className="p-5 space-y-3">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                                <div className="pt-4 flex gap-2">
                                    <Skeleton className="h-10 flex-1 rounded-xl" />
                                    <Skeleton className="h-10 flex-[2] rounded-xl" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredAndSortedProducts.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-text-muted">
                            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>{t('storefront.no_products_found')}</p>
                            <Button
                                variant="ghost"
                                className="mt-4 text-primary"
                                onClick={() => {
                                    setSearchTerm('');
                                    setSelectedCategory('All');
                                }}
                            >
                                {t('storefront.clear_filters')}
                            </Button>
                        </div>
                    ) : (
                        filteredAndSortedProducts.map(product => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="group relative glass-panel rounded-2xl overflow-hidden border-white/5 hover:border-primary/30 transition-all duration-300 flex flex-col"
                            >
                                <div
                                    className="aspect-square bg-white/5 relative overflow-hidden cursor-pointer"
                                    onClick={() => navigate(`/product/${product.id}`)}
                                >
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                                            <ShoppingBag className="w-12 h-12 opacity-20" />
                                        </div>
                                    )}
                                    {/* Badge */}
                                    {product.stock_quantity < 10 && (
                                        <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                            {t('storefront.low_stock')}
                                        </div>
                                    )}
                                </div>

                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex-1 space-y-1 mb-4">
                                        <h3
                                            className="font-bold text-lg leading-tight truncate cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => navigate(`/product/${product.id}`)}
                                        >
                                            {product.title}
                                        </h3>
                                        <p className="text-text-muted text-sm">{t('storefront.in_stock', { count: product.stock_quantity })}</p>
                                    </div>

                                    <div className="flex flex-col gap-1 mt-auto">
                                        <div className="flex items-baseline justify-between gap-2 mb-2">
                                            <span className="text-xl font-bold text-white">
                                                {formatCurrency(product.price, settings.currency)}
                                            </span>
                                            {product.compare_at_price && product.compare_at_price > product.price && (
                                                <span className="text-sm text-text-muted line-through">
                                                    {formatCurrency(product.compare_at_price, settings.currency)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => addToCart(product)}
                                                className="flex-1 rounded-xl border-white/10 hover:bg-white/5 transition-all text-white"
                                            >
                                                <ShoppingCart size={18} className="mr-2" />
                                                <span className="line-clamp-1">{settings.addToCartText || t('storefront.add_to_cart')}</span>
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedProduct(product);
                                                    setIsLeadFormOpen(true);
                                                }}
                                                className="flex-[2] rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all transform active:scale-95 bg-primary font-bold text-white"
                                            >
                                                {settings.orderNowText || t('storefront.order_now')}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            )}

            {/* LeadForm Modal */}
            {selectedProduct && (
                <LeadForm
                    product={selectedProduct}
                    isOpen={isLeadFormOpen}
                    onClose={() => setIsLeadFormOpen(false)}
                    onSuccess={(id) => {
                        setOrderId(id);
                        setStep('success');
                        setIsLeadFormOpen(false);
                        setIsCartOpen(true); // Open cart drawer to show success message
                    }}
                />
            )}

            {/* Cart Drawer / Modal */}
            <AnimatePresence>
                {isCartOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#0a0a0a] border-l border-white/10 shadow-2xl flex flex-col"
                        >
                            <div className="p-6 border-b border-white/10 flex items-center justify-between">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <ShoppingBag className="w-5 h-5 text-primary" />
                                    {t('storefront.cart.title')}
                                </h2>
                                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {step === 'success' ? (
                                    <div className="text-center py-12 space-y-4">
                                        <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <CheckCircle2 size={32} />
                                        </div>
                                        <h3 className="text-2xl font-bold">{t('storefront.cart.order_confirmed')}</h3>
                                        <p className="text-text-muted">
                                            {settings.successMessage || t('storefront.cart.thank_you')} {t('storefront.cart.order_number')} <strong className="text-white">{orderId}</strong>.
                                        </p>
                                        <div className="pt-2">
                                            <Button
                                                variant="ghost"
                                                className="text-primary text-sm font-bold flex items-center gap-2 mx-auto"
                                                onClick={() => { setStep('cart'); setIsCartOpen(false); navigate('/track'); }}
                                            >
                                                <Truck size={16} />
                                                {t('storefront.tracking.search_btn')}
                                            </Button>
                                        </div>
                                        <Button className="w-full mt-8" onClick={() => { setStep('cart'); setIsCartOpen(false); }}>
                                            {t('storefront.cart.continue_shopping')}
                                        </Button>
                                    </div>
                                ) : step === 'checkout' ? (
                                    <div className="space-y-6 animate-fadeIn overflow-y-auto max-h-[70vh] pr-2 pb-24 custom-scrollbar">
                                        <div className="bg-gradient-to-r from-primary to-primary/80 p-4 rounded-2xl text-white shadow-lg overflow-hidden relative">
                                            <div className="relative z-10">
                                                <h4 className="font-bold flex items-center gap-2">
                                                    <Truck className="animate-bounce" size={18} />
                                                    {t('storefront.checkout.fast_delivery')}
                                                </h4>
                                                <p className="text-white/80 text-xs">{t('storefront.checkout.fast_delivery_desc')}</p>
                                            </div>
                                            <div className="absolute top-0 right-0 p-2 opacity-10">
                                                <ShoppingBag size={80} />
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-4">
                                                <h3 className="font-bold text-lg border-b border-white/5 pb-2 flex items-center gap-2">
                                                    <Truck size={18} className="text-primary" />
                                                    1. {t('storefront.checkout.shipping_info')}
                                                </h3>

                                                <AlgeriaAddressForm
                                                    onChange={(data) => {
                                                        setGuestInfo({
                                                            ...guestInfo,
                                                            name: data.fullName,
                                                            phone: data.phone,
                                                            address: data.address,
                                                            wilaya: data.wilaya,
                                                            commune: data.commune,
                                                            shippingType: data.shippingType
                                                        });
                                                    }}
                                                    initialData={{
                                                        fullName: guestInfo.name,
                                                        phone: guestInfo.phone,
                                                        address: guestInfo.address,
                                                        wilaya: (guestInfo as any).wilaya,
                                                        commune: (guestInfo as any).commune,
                                                        shippingType: guestInfo.shippingType as any
                                                    }}
                                                    shippingRates={currentShippingRates}
                                                    currencySymbol={settings.currency}
                                                />

                                                <Input
                                                    label="Email Address (Optional)"
                                                    type="email"
                                                    placeholder="john@example.com"
                                                    value={guestInfo.email}
                                                    onChange={e => setGuestInfo({ ...guestInfo, email: e.target.value })}
                                                />
                                            </div>

                                        </div>

                                        {/* Payment Method Selection */}
                                        <div className="space-y-3 pt-4 border-t border-white/10">
                                            <h3 className="font-bold text-lg flex items-center gap-2">
                                                <Banknote size={18} className="text-primary" />
                                                2. {t('storefront.checkout.payment_method')}
                                            </h3>
                                            <div className="grid grid-cols-1 gap-2">
                                                {/* COD */}
                                                {(settings.paymentMethods?.cashOnDelivery !== false) && (
                                                    <button
                                                        onClick={() => setPaymentMethod('cod')}
                                                        className={cn(
                                                            "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                                                            paymentMethod === 'cod'
                                                                ? "bg-primary/20 border-primary text-white"
                                                                : "bg-white/5 border-white/10 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className={cn("w-4 h-4 rounded-full border flex items-center justify-center shrink-0", paymentMethod === 'cod' ? "border-primary" : "border-gray-500")}>
                                                            {paymentMethod === 'cod' && <div className="w-2 h-2 rounded-full bg-primary" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-bold text-white">{t('storefront.checkout.cod')}</div>
                                                            <div className="text-xs text-gray-400">{t('storefront.checkout.cod_desc')}</div>
                                                        </div>
                                                    </button>
                                                )}

                                                {/* Card */}
                                                {(settings.paymentMethods?.edahabia || settings.paymentMethods?.cib) && (
                                                    <button
                                                        onClick={() => setPaymentMethod('cib')}
                                                        className={cn(
                                                            "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                                                            paymentMethod === 'cib'
                                                                ? "bg-primary/20 border-primary text-white"
                                                                : "bg-white/5 border-white/10 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className={cn("w-4 h-4 rounded-full border flex items-center justify-center shrink-0", paymentMethod === 'cib' ? "border-primary" : "border-gray-500")}>
                                                            {paymentMethod === 'cib' && <div className="w-2 h-2 rounded-full bg-primary" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-bold text-white">{t('storefront.checkout.card')}</div>
                                                            <div className="text-xs text-gray-400">{t('storefront.checkout.card_desc')}</div>
                                                        </div>
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Trust Badges */}
                                        <div className="grid grid-cols-2 gap-3 py-2">
                                            <div className="flex items-center gap-2 p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                                                <ShieldCheck className="text-blue-400 flex-shrink-0" size={16} />
                                                <span className="text-[10px] font-bold text-blue-200 leading-tight">{t('storefront.checkout.satisfaction')}</span>
                                            </div>
                                            <div className="flex items-center gap-2 p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
                                                <Truck className="text-orange-400 flex-shrink-0" size={16} />
                                                <span className="text-[10px] font-bold text-orange-200 leading-tight">{t('storefront.checkout.quick_delivery')}</span>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 rounded-2xl p-5 space-y-3 border border-white/5">
                                            <div className="flex justify-between text-sm text-text-muted">
                                                <span>{t('storefront.cart.product_price')}</span>
                                                <span className="text-white font-medium">{formatCurrency(cartSubtotal, settings.currency)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm text-text-muted">
                                                <span>{t('storefront.cart.delivery_cost')}</span>
                                                <span className={cn("font-medium", shippingCost === 0 ? "text-green-400" : "text-white")}>
                                                    {shippingCost === 0
                                                        ? t('storefront.cart.free_delivery')
                                                        : formatCurrency(shippingCost, settings.currency)
                                                    }
                                                </span>
                                            </div>
                                            <div className="flex justify-between font-bold text-xl border-t border-white/10 pt-4 mt-2">
                                                <span>{t('storefront.cart.total')}</span>
                                                <span className="text-primary">{formatCurrency(cartTotal, settings.currency)}</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 sticky bottom-0 bg-[#0a0a0a] pt-4 pb-2">
                                            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setStep('cart')}>
                                                {t('storefront.checkout.back')}
                                            </Button>
                                            <Button
                                                className="flex-[2] rounded-xl shadow-lg shadow-primary/20 font-black tracking-wide"
                                                onClick={handleCheckout}
                                                disabled={isProcessing}
                                            >
                                                {isProcessing ? <Loader2 className="animate-spin" /> : (settings.orderNowText || t('storefront.checkout.complete_order'))}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    // Cart View
                                    cart.length === 0 ? (
                                        <div className="text-center py-12 text-text-muted">
                                            <p>{t('storefront.cart.empty')}</p>
                                            <Button variant="outline" className="mt-4" onClick={() => setIsCartOpen(false)}>
                                                {t('storefront.cart.start_shopping')}
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {cart.map(item => (
                                                <div key={item.id} className="flex gap-4">
                                                    <div className="w-20 h-20 bg-white/5 rounded-lg overflow-hidden flex-shrink-0">
                                                        {item.image_url ? (
                                                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <ShoppingBag size={20} className="opacity-20" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-bold truncate">{item.title}</h4>
                                                        <p className="text-primary text-sm font-medium">{formatCurrency(item.price, settings.currency)}</p>
                                                        <div className="flex items-center gap-3 mt-2">
                                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white/10 rounded">
                                                                <Minus size={14} />
                                                            </button>
                                                            <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white/10 rounded">
                                                                <Plus size={14} />
                                                            </button>
                                                            <button onClick={() => updateQuantity(item.id, -999)} className="ml-auto text-red-400 p-1 hover:bg-red-400/10 rounded">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                            </div>

                            {step === 'cart' && cart.length > 0 && (
                                <div className="p-6 border-t border-white/10 bg-white/2 space-y-4">
                                    <div className="flex justify-between items-center text-lg font-bold">
                                        <span>{t('storefront.cart.total')}</span>
                                        <span>{formatCurrency(cartTotal, settings.currency)}</span>
                                    </div>
                                    <Button className="w-full py-4 text-lg" onClick={() => setStep('checkout')}>
                                        {t('storefront.cart.proceed_checkout')}
                                    </Button>
                                    <p className="text-xs text-center text-text-muted">
                                        {t('storefront.cart.shipping_note')}
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </PublicLayout >
    );
}
