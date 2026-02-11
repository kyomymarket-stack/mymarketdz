import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';
import { CartLeadForm } from './CartLeadForm';
import { useNavigate } from 'react-router-dom';

export const CartDrawer = () => {
    const {
        isCartOpen,
        setIsCartOpen,
        cartItems,
        removeFromCart,
        updateQuantity,
        cartTotal
    } = useCart();
    const { settings } = useStore();
    const navigate = useNavigate();
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    if (!isCartOpen) return null;

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0a0a0a] border-l border-white/10 shadow-2xl z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/5">
                            <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                                <ShoppingBag size={24} className="text-primary" />
                                {settings.addToCartText || 'Your Cart'}
                                <span className="text-sm font-normal text-text-muted ml-2">({cartItems.length} items)</span>
                            </h2>
                            <button
                                onClick={() => setIsCartOpen(false)}
                                className="p-2 hover:bg-white/5 rounded-full transition-colors text-text-muted hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {cartItems.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-text-muted">
                                    <ShoppingBag size={48} className="opacity-20" />
                                    <p>Your cart is empty</p>
                                    <Button variant="secondary" onClick={() => setIsCartOpen(false)}>
                                        Continue Shopping
                                    </Button>
                                </div>
                            ) : (
                                cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-20 h-20 rounded-xl bg-white/5 overflow-hidden border border-white/5 flex-shrink-0">
                                            <img
                                                src={item.variant?.image_url || item.product.image_url}
                                                alt={item.product.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <h3 className="font-bold text-white leading-tight">{item.product.title}</h3>
                                            {item.variant && (
                                                <p className="text-xs text-text-muted">{item.variant.title}</p>
                                            )}
                                            {item.selectedOptions && Object.entries(item.selectedOptions).length > 0 && !item.variant && (
                                                <div className="flex gap-1 flex-wrap">
                                                    {Object.entries(item.selectedOptions).map(([key, val]) => (
                                                        <span key={key} className="text-xs text-text-muted bg-white/5 px-1.5 py-0.5 rounded">
                                                            {val}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between pt-2">
                                                <div className="flex items-center gap-3 bg-white/5 rounded-lg p-1">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <p className="font-bold text-primary">
                                                        {formatCurrency((item.variant?.price || item.product.price) * item.quantity, settings.currency)}
                                                    </p>
                                                    <button
                                                        onClick={() => removeFromCart(item.id)}
                                                        className="text-red-500 hover:text-red-400 p-1"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {cartItems.length > 0 && (
                            <div className="p-6 border-t border-white/5 space-y-4 bg-white/5 backdrop-blur">
                                <div className="space-y-4 mb-4">
                                    {/* Free Shipping Progress Bar */}
                                    {settings.freeShippingThreshold > 0 && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                                <span className="text-text-muted">
                                                    {cartTotal >= settings.freeShippingThreshold
                                                        ? "You've unlocked free shipping!"
                                                        : `Add ${formatCurrency(settings.freeShippingThreshold - cartTotal, settings.currency)} more for FREE shipping`}
                                                </span>
                                                <span className="text-primary">{Math.min(100, (cartTotal / settings.freeShippingThreshold) * 100).toFixed(0)}%</span>
                                            </div>
                                            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${Math.min(100, (cartTotal / settings.freeShippingThreshold) * 100)}%` }}
                                                    className="h-full bg-primary"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2 pt-2 border-t border-white/5">
                                        <div className="flex items-center justify-between text-text-muted">
                                            <span>Subtotal</span>
                                            <span className="text-white font-medium">
                                                {formatCurrency(cartTotal, settings.currency)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-text-muted">
                                            <div className="flex items-center gap-2">
                                                <Truck size={16} />
                                                <span>Delivery Fee</span>
                                            </div>
                                            <span className={cartTotal >= settings.freeShippingThreshold ? "text-green-500 font-bold" : "text-white font-medium"}>
                                                {cartTotal >= settings.freeShippingThreshold
                                                    ? 'FREE'
                                                    : formatCurrency(settings.flatRateShipping || 0, settings.currency)
                                                }
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-xl font-black text-white border-t border-white/10 pt-4">
                                            <span>TOTAL</span>
                                            <span className="text-primary">
                                                {formatCurrency(cartTotal + (cartTotal >= settings.freeShippingThreshold ? 0 : (settings.flatRateShipping || 0)), settings.currency)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center gap-2 text-[10px] text-text-muted font-bold uppercase tracking-widest mb-2">
                                    <ShieldCheck size={12} className="text-green-500" />
                                    Secure Checkout • Taxes Included
                                </div>
                                <Button
                                    fullWidth
                                    size="lg"
                                    className="h-14 text-lg font-bold shadow-xl shadow-primary/20"
                                    onClick={() => setIsCheckoutOpen(true)}
                                >
                                    Checkout
                                    <ArrowRight size={20} className="ml-2" />
                                </Button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}

            <CartLeadForm
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                onSuccess={(orderId) => {
                    setIsCheckoutOpen(false);
                    setIsCartOpen(false);
                    navigate('/shop?order=' + orderId);
                }}
            />
        </AnimatePresence>
    );
};
