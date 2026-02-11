import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Truck, CheckCircle2, ShieldCheck, Timer, Package, Loader2, CreditCard, Banknote, AlertCircle } from 'lucide-react';
import { AlgeriaAddressForm } from '../AlgeriaAddressForm';
import { PaymentGateway } from '../PaymentGateway';
import { Button } from '../ui/Button';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { cn, formatCurrency } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

interface CartLeadFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (orderId: string) => void;
}

export const CartLeadForm: React.FC<CartLeadFormProps> = ({ isOpen, onClose, onSuccess }) => {
    const { settings } = useStore();
    const { cartItems, cartTotal, clearCart } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);

    // Sync timeLeft with settings
    useEffect(() => {
        if (settings.offerTimerHours !== undefined || settings.offerTimerMinutes !== undefined) {
            setTimeLeft((settings.offerTimerHours || 0) * 3600 + (settings.offerTimerMinutes || 0) * 60);
        }
    }, [settings.offerTimerHours, settings.offerTimerMinutes]);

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
    const subtotal = cartTotal;
    const totalPrice = subtotal + shippingCost;

    useEffect(() => {
        // Calculate shipping based on settings
        if (settings.freeShippingEnabled && subtotal >= settings.freeShippingThreshold) {
            setShippingCost(0);
        } else if (guestInfo.wilaya && settings.wilayaShippingRates && settings.wilayaShippingRates[guestInfo.wilaya] !== undefined) {
            const rate = settings.wilayaShippingRates[guestInfo.wilaya];
            const type = guestInfo.shippingType === 'stop' ? 'desk' : 'home';

            if (typeof rate === 'number') {
                setShippingCost(rate);
            } else {
                setShippingCost(rate[type] || settings.flatRateShipping);
            }
        } else {
            setShippingCost(settings.flatRateShipping || 0);
        }
    }, [subtotal, guestInfo.wilaya, guestInfo.shippingType, settings]);

    useEffect(() => {
        if (settings.paymentMethods) {
            if (settings.paymentMethods.cashOnDelivery === false) {
                if (settings.paymentMethods.edahabia || settings.paymentMethods.cib || settings.paymentMethods.creditCard) {
                    setPaymentMethod('card');
                }
            } else {
                setPaymentMethod('cod');
            }
        }
    }, [settings.paymentMethods]);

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
            setValidationError("Veuillez remplir tous les champs obligatoires (Nom, Téléphone, Wilaya, Commune).");
            return;
        }

        if (cartItems.length === 0) {
            setValidationError("Votre panier est vide.");
            return;
        }

        setIsProcessing(true);

        try {
            const randomSuffix = Math.floor(1000 + Math.random() * 9000);
            const orderNum = `${settings.orderPrefix}${Date.now().toString().slice(-6)}${randomSuffix}`;



            // Check if customer is blacklisted
            const { data: blacklistedCustomer } = await supabase
                .from('customers')
                .select('is_blacklisted')
                .eq('phone', guestInfo.phone)
                .eq('is_blacklisted', true)
                .maybeSingle();

            if (blacklistedCustomer) {
                setValidationError("Votre numéro est bloqué. Veuillez nous contacter.");
                setIsProcessing(false);
                return;
            }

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

            // 2. Create Order Items
            const orderItemsData = cartItems.map(item => {
                let variantDetails = '';
                if (item.variant?.title) {
                    variantDetails = item.variant.title;
                } else {
                    const optionsParts: string[] = [];
                    // Check for loose options if not a structured variant
                    if (item.selectedOptions) {
                        Object.entries(item.selectedOptions).forEach(([key, value]) => {
                            optionsParts.push(`${key}: ${value}`);
                        });
                    }
                    variantDetails = optionsParts.join(', ');
                }

                const finalProductTitle = variantDetails ? `${item.product.title} (${variantDetails})` : item.product.title;

                return {
                    order_id: order.id,
                    product_id: item.product.id,
                    product_title: finalProductTitle,
                    quantity: item.quantity,
                    price: item.variant ? item.variant.price : item.product.price
                };
            });

            const { error: itemError } = await supabase
                .from('order_items')
                .insert(orderItemsData);

            if (itemError) throw itemError;

            if (paymentMethod === 'card') {
                setLastOrderInfo({ id: order.id, number: orderNum });
                setShowPaymentGateway(true);
            } else {
                clearCart();
                onSuccess(orderNum);
            }
        } catch (error) {
            console.error('CartLeadForm order failed:', error);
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
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
                    />

                    {/* Form Container */}
                    <motion.div
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: '100%', opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-x-0 bottom-0 md:inset-x-auto md:right-0 md:top-0 md:w-[500px] z-[101] bg-white text-gray-900 shadow-2xl flex flex-col h-[90vh] md:h-screen rounded-t-[32px] md:rounded-none overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-20">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center">
                                    <ShoppingCart size={20} />
                                </div>
                                <div>
                                    <h2 className="font-black text-xl tracking-tight leading-none">COMMANDER MAINTENANT</h2>
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                                        {paymentMethod === 'cod' ? 'Paiement à la livraison' : 'Paiement Sécurisé'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth custom-scrollbar">

                            {/* Cart Summary */}
                            <div className="space-y-4">
                                <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Package size={18} className="text-gray-400" />
                                    VOTRE PANIER ({cartItems.length} ARTICLES)
                                </h4>
                                <div className="space-y-3">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="flex gap-4 items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
                                            <div className="w-16 h-16 bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex-shrink-0">
                                                <img src={item.variant?.image_url || item.product.image_url} alt={item.product.title} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-gray-900 leading-tight truncate">{item.product.title}</h3>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    {item.variant && (
                                                        <span className="text-[9px] font-bold bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded uppercase">
                                                            {item.variant.title}
                                                        </span>
                                                    )}
                                                    {item.selectedOptions && Object.entries(item.selectedOptions).map(([name, value]) => (
                                                        <span key={name} className="text-[9px] font-bold bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded uppercase">
                                                            {name}: {value}
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="text-sm font-bold text-gray-500">Qty: {item.quantity}</span>
                                                    <span className="font-black text-green-600">
                                                        {formatCurrency((item.variant?.price || item.product.price) * item.quantity, settings.currency)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {settings.offerEnabled !== false && (
                                    <div
                                        className="flex items-center justify-center gap-2 p-2 rounded-xl text-sm font-bold animate-pulse"
                                        style={{
                                            backgroundColor: settings.offerBackgroundColor + '20',
                                            color: settings.offerBackgroundColor
                                        }}
                                    >
                                        <Timer size={16} />
                                        <span>{(settings.offerSubtitle || 'L\'OFFRE SE TERMINE DANS :').toUpperCase()} {formatTime(timeLeft)}</span>
                                    </div>
                                )}
                            </div>

                            {/* Shipping Details */}
                            <div className="space-y-4">
                                <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Truck size={18} className="text-gray-400" />
                                    1. INFORMATIONS DE LIVRAISON
                                </h4>
                                <div className="bg-gray-50 p-6 rounded-[24px] border border-gray-100">
                                    <AlgeriaAddressForm
                                        onChange={(data) => setGuestInfo({
                                            name: data.fullName,
                                            phone: data.phone,
                                            wilaya: data.wilaya,
                                            commune: data.commune,
                                            address: data.address,
                                            shippingType: data.shippingType,
                                            notes: data.notes ?? guestInfo.notes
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
                                    />
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="space-y-4">
                                <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Banknote size={18} className="text-gray-400" />
                                    2. MODE DE PAIEMENT
                                </h4>
                                <div className="grid grid-cols-1 gap-3">
                                    {/* Cash on Delivery */}
                                    {(settings.paymentMethods?.cashOnDelivery !== false) && (
                                        <button
                                            onClick={() => setPaymentMethod('cod')}
                                            className={cn(
                                                "relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left",
                                                paymentMethod === 'cod'
                                                    ? "border-green-500 bg-green-50/50"
                                                    : "border-gray-100 hover:border-gray-200 bg-white"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-10 h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0",
                                                paymentMethod === 'cod' ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"
                                            )}>
                                                <Banknote size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-bold text-gray-900">Paiement à la livraison</div>
                                                <div className="text-xs text-gray-500">Payer en espèces à la livraison de votre commande</div>
                                            </div>
                                            {paymentMethod === 'cod' && (
                                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                                    <CheckCircle2 size={12} className="text-white" />
                                                </div>
                                            )}
                                        </button>
                                    )}

                                    {/* Edahabia / CIB / Credit Card */}
                                    {(settings.paymentMethods?.edahabia || settings.paymentMethods?.cib || settings.paymentMethods?.creditCard) && (
                                        <button
                                            onClick={() => setPaymentMethod('card')}
                                            className={cn(
                                                "relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left",
                                                paymentMethod === 'card'
                                                    ? "border-green-500 bg-green-50/50"
                                                    : "border-gray-100 hover:border-gray-200 bg-white"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-10 h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0",
                                                paymentMethod === 'card' ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"
                                            )}>
                                                <CreditCard size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-bold text-gray-900">
                                                    {settings.paymentMethods?.creditCard ? 'Carte Bancaire / CIB / Edahabia' : 'Carte Edahabia / CIB'}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {settings.paymentMethods?.creditCard ? 'Paiement sécurisé par carte (Visa, Mastercard, CIB)' : 'Paiement sécurisé par carte bancaire'}
                                                </div>
                                            </div>
                                            {paymentMethod === 'card' && (
                                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                                    <CheckCircle2 size={12} className="text-white" />
                                                </div>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Trust Badges */}
                            <div className="grid grid-cols-1 gap-4 py-4">
                                <div className="flex items-center gap-3 p-3 bg-blue-50/50 rounded-2xl border border-blue-100">
                                    <ShieldCheck className="text-blue-600 flex-shrink-0" size={20} />
                                    <span className="text-[11px] font-bold text-blue-800 leading-tight">GARANTIE DE SATISFACTION</span>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-2xl border border-orange-100">
                                    <Truck className="text-orange-600 flex-shrink-0" size={20} />
                                    <span className="text-[11px] font-bold text-orange-800 leading-tight">LIVRAISON RAPIDE 58 WILAYAS</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer / Submit */}
                        <div className="p-6 border-t border-gray-100 bg-white sticky bottom-0 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total à payer</p>
                                    <p className="text-3xl font-black text-gray-900 leading-none">
                                        {formatCurrency(totalPrice, settings.currency)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className={cn("text-xs font-bold flex items-center justify-end gap-1", shippingCost === 0 ? "text-green-600" : "text-gray-500")}>
                                        {shippingCost === 0 ? (
                                            <>
                                                <CheckCircle2 size={12} />
                                                Livraison Gratuite
                                            </>
                                        ) : (
                                            <>
                                                <Truck size={12} />
                                                + {formatCurrency(shippingCost, settings.currency)} Livraison
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>

                            {validationError && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 animate-in slide-in-from-bottom-2 fade-in duration-300">
                                    <AlertCircle size={20} className="flex-shrink-0" />
                                    <p className="text-xs font-bold leading-tight">{validationError}</p>
                                </div>
                            )}

                            <Button
                                className="w-full h-16 rounded-[20px] text-lg font-black tracking-wide shadow-2xl shadow-green-500/30 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transform transition-all active:scale-95 flex items-center justify-center gap-3 group relative overflow-hidden text-white"
                                onClick={handleOrder}
                                disabled={isProcessing}
                            >
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-[-20deg]" />
                                {isProcessing ? (
                                    <Loader2 className="animate-spin" size={24} />
                                ) : (
                                    <>
                                        {settings.orderNowText?.toUpperCase() || 'COMMANDER MAINTENANT'}
                                        <ShoppingCart size={20} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </Button>

                            <p className="text-center text-[10px] text-gray-400 mt-4 flex items-center justify-center gap-1 font-medium">
                                <ShieldCheck size={12} />
                                VOS DONNÉES SONT SÉCURISÉES ET PROTÉGÉES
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
                            clearCart();
                        }}
                        onCancel={() => setShowPaymentGateway(false)}
                    />
                </div>
            )}
        </AnimatePresence>
    );
};
