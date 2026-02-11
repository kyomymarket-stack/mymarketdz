import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
    Search, Package, Clock, Truck, CheckCircle2,
    AlertCircle, Phone, ArrowRight, ShoppingBag,
    MessageSquare, Hash, Calendar, MapPin
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { formatCurrency, cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    total_amount: number;
    status: string;
    created_at: string;
    wilaya: string;
    commune: string;
    shipping_type: string;
    order_items: any[];
}

export default function Tracking() {
    const { t } = useTranslation();
    const { settings } = useStore();
    const navigate = useNavigate();

    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState('');

    const statusConfig: Record<string, { icon: any, color: string, label: string, step: number }> = {
        'New': { icon: Clock, color: 'text-blue-500', label: t('orders.new'), step: 1 },
        'Pending': { icon: Clock, color: 'text-amber-500', label: t('orders.pending'), step: 1 },
        'Confirmed': { icon: CheckCircle2, color: 'text-emerald-500', label: t('orders.confirmed'), step: 2 },
        'Processing': { icon: Package, color: 'text-indigo-500', label: t('orders.processing'), step: 3 },
        'Shipped': { icon: Truck, color: 'text-violet-500', label: t('orders.shipped'), step: 4 },
        'Delivered': { icon: CheckCircle2, color: 'text-green-500', label: t('orders.delivered'), step: 5 },
        'Cancelled': { icon: AlertCircle, color: 'text-red-500', label: t('orders.cancelled'), step: 0 },
        'Returned': { icon: AlertCircle, color: 'text-rose-500', label: t('orders.returned'), step: 0 },
    };

    // Update browser title and favicon based on store settings
    useEffect(() => {
        // Update document title
        const pageTitle = settings.storeName
            ? `${settings.trackingTitle || 'Track Order'} - ${settings.storeName}`
            : settings.trackingTitle || 'Track Your Order';
        document.title = pageTitle;

        // Update favicon if logo is available
        if (settings.logoUrl) {
            let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = settings.logoUrl;
        }
    }, [settings.storeName, settings.logoUrl, settings.trackingTitle]);

    const handleTrack = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!searchValue || searchValue.length < 4) {
            setError(t('storefront.tracking.invalid_query') || 'Please enter a valid search value');
            return;
        }

        setLoading(true);
        setError('');
        setSearched(true);

        try {
            let query = supabase.from('orders').select('*, order_items(*)');

            const method = settings.trackingSearchMethod || 'phone';

            if (method === 'phone') {
                query = query.eq('customer_phone', searchValue);
            } else if (method === 'order_number') {
                query = query.eq('order_number', searchValue);
            } else {
                if (/^\d{8,15}$/.test(searchValue)) {
                    query = query.or(`customer_phone.eq.${searchValue},order_number.eq.${searchValue}`);
                } else {
                    query = query.eq('order_number', searchValue);
                }
            }

            const { data, error: fetchError } = await query.order('created_at', { ascending: false });

            if (fetchError) throw fetchError;

            const filteredData = (data || []).filter(order => {
                if (settings.trackingHideStatuses?.includes(order.status.toLowerCase())) {
                    return false;
                }
                return true;
            });

            setOrders(filteredData);
        } catch (err: any) {
            console.error('Tracking error:', err);
            setError('Failed to fetch orders. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (settings.trackingPageEnabled === false) {
        return (
            <PublicLayout>
                <div className="max-w-3xl mx-auto py-20 px-4 text-center">
                    <AlertCircle className="w-16 h-16 mx-auto mb-4 text-white/20" />
                    <h1 className="text-2xl font-bold text-white mb-2">Tracking Unavailable</h1>
                    <p className="text-text-muted mb-8">The tracking feature is currently disabled for this store.</p>
                    <Button onClick={() => navigate('/shop')} className="bg-primary">Back to Shop</Button>
                </div>
            </PublicLayout>
        );
    }

    const searchPlaceholder = () => {
        const method = settings.trackingSearchMethod || 'phone';
        if (method === 'phone') return t('storefront.tracking.phone_placeholder');
        if (method === 'order_number') return 'Enter Order ID (e.g. #1234)';
        return 'Phone number or Order ID';
    };

    const SearchIcon = settings.trackingSearchMethod === 'order_number' ? Hash : Phone;

    return (
        <PublicLayout>
            <div className="max-w-3xl mx-auto py-8 px-4">
                {/* Store Logo and Name Header */}
                {(settings.logoUrl || settings.storeName) && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center gap-4 mb-8"
                    >
                        {settings.logoUrl && (
                            <div className="relative group">
                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                <img
                                    src={settings.logoUrl}
                                    alt={settings.storeName || 'Store Logo'}
                                    className="relative w-16 h-16 md:w-20 md:h-20 object-contain rounded-xl border-2 border-white/10 bg-white/5 p-2 shadow-xl"
                                />
                            </div>
                        )}
                        {settings.storeName && (
                            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                                {settings.storeName}
                            </h2>
                        )}
                    </motion.div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40">
                        {settings.trackingTitle || t('storefront.tracking.title')}
                    </h1>
                    <p className="text-text-muted text-lg max-w-xl mx-auto">
                        {settings.trackingSubtitle || t('storefront.tracking.subtitle')}
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-panel p-2 rounded-[2rem] border-white/5 shadow-2xl mb-12"
                >
                    <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-2">
                        <div className="flex-1 relative">
                            <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20" size={20} />
                            <Input
                                placeholder={searchPlaceholder()}
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="pl-14 h-16 bg-white/[0.03] border-white/10 text-white text-lg rounded-[1.5rem] focus:border-primary/50 focus:bg-white/[0.05] transition-all"
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-16 px-10 rounded-[1.5rem] bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Search size={22} />
                                    {t('storefront.tracking.search_btn')}
                                </>
                            )}
                        </Button>
                    </form>
                    {error && (
                        <p className="text-red-400 text-sm mt-3 ml-6 flex items-center gap-2">
                            <AlertCircle size={14} />
                            {error}
                        </p>
                    )}
                </motion.div>

                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-6"
                        >
                            {[1, 2].map(i => (
                                <div key={i} className="glass-panel p-8 rounded-3xl border-white/5 animate-pulse">
                                    <div className="flex justify-between mb-8">
                                        <div className="space-y-3 w-1/2">
                                            <div className="h-6 w-32 bg-white/10 rounded-md" />
                                            <div className="h-4 w-48 bg-white/5 rounded-md" />
                                        </div>
                                        <div className="h-12 w-24 bg-white/10 rounded-xl" />
                                    </div>
                                    <div className="h-2 w-full bg-white/5 rounded-full" />
                                </div>
                            ))}
                        </motion.div>
                    ) : searched ? (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-8"
                        >
                            {orders.length > 0 ? (
                                orders.map((order, idx) => {
                                    const status = statusConfig[order.status] || { icon: Package, color: 'text-white', label: order.status, step: 0 };
                                    const StatusIcon = status.icon;

                                    return (
                                        <motion.div
                                            key={order.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="group glass-panel rounded-[2rem] border-white/5 hover:border-primary/30 transition-all duration-500 overflow-hidden"
                                        >
                                            <div className="p-8">
                                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-primary/10 rounded-xl">
                                                                <Hash size={18} className="text-primary" />
                                                            </div>
                                                            <h3 className="text-2xl font-black text-white">
                                                                {order.order_number}
                                                            </h3>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-4 text-text-muted text-sm font-medium">
                                                            <span className="flex items-center gap-1.5">
                                                                <Calendar size={14} />
                                                                {new Date(order.created_at).toLocaleDateString(undefined, {
                                                                    year: 'numeric', month: 'long', day: 'numeric'
                                                                })}
                                                            </span>
                                                            {settings.trackingShowShippingAddress !== false && (
                                                                <span className="flex items-center gap-1.5">
                                                                    <MapPin size={14} />
                                                                    {order.wilaya}, {order.commune}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-end gap-2">
                                                        <span className={cn(
                                                            "px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 border shadow-lg shadow-black/20",
                                                            status.color.replace('text-', 'bg-').replace('500', '500/10'),
                                                            status.color,
                                                            status.color.replace('text-', 'border-').replace('500', '500/20')
                                                        )}>
                                                            <StatusIcon size={14} />
                                                            {status.label}
                                                        </span>
                                                        {settings.trackingShowTotal !== false && (
                                                            <p className="text-3xl font-black text-white mt-2">
                                                                {formatCurrency(order.total_amount, settings.currency)}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {(settings.trackingShowTimeline !== false && status.step > 0) && (
                                                    <div className="relative mt-12 mb-8 px-2">
                                                        <div className="absolute top-1/2 left-0 w-full h-1 bg-white/[0.03] -translate-y-1/2 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${(status.step - 1) * 25}%` }}
                                                                className="h-full bg-primary"
                                                            />
                                                        </div>
                                                        <div className="relative flex justify-between">
                                                            {[1, 2, 3, 4, 5].map((step) => {
                                                                const isActive = step <= status.step;
                                                                const isLast = step === status.step;
                                                                return (
                                                                    <div key={step} className="flex flex-col items-center">
                                                                        <div className={cn(
                                                                            "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 border-4",
                                                                            isActive ? "bg-primary border-[#1a1a1a] shadow-lg shadow-primary/20 scale-110" : "bg-[#1a1a1a] border-white/5",
                                                                            isLast && "ring-4 ring-primary/20"
                                                                        )}>
                                                                            {isActive ? <CheckCircle2 size={14} className="text-white" /> : <div className="w-2 h-2 rounded-full bg-white/10" />}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                        <div className="flex justify-between mt-4 text-[10px] font-black uppercase tracking-tighter text-text-muted opacity-50 px-0">
                                                            <span>Placed</span>
                                                            <span>Confirmed</span>
                                                            <span>Packing</span>
                                                            <span>Shipped</span>
                                                            <span>Delivered</span>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-8 border-t border-white/5">
                                                    {settings.trackingAllowSupportContact !== false && (
                                                        <Button
                                                            className="flex-1 h-12 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 font-bold gap-2"
                                                            onClick={() => {
                                                                const num = settings.trackingSupportNumber || settings.contactWhatsapp || '';
                                                                if (num) window.open(`https://wa.me/${num.replace(/\D/g, '')}?text=Hello, I have a question about my order ${order.order_number}`, '_blank');
                                                            }}
                                                        >
                                                            <MessageSquare size={16} />
                                                            Contact Support
                                                        </Button>
                                                    )}
                                                    <Button
                                                        variant="ghost"
                                                        className="flex-1 h-12 text-primary hover:bg-primary/10 rounded-xl font-bold group"
                                                        onClick={() => navigate('/shop')}
                                                    >
                                                        Continue Shopping
                                                        <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-all" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center py-20 bg-white/[0.02] rounded-[3rem] border-2 border-dashed border-white/5"
                                >
                                    <ShoppingBag className="w-16 h-16 mx-auto mb-6 text-white/10" />
                                    <h3 className="text-2xl font-black text-white mb-2">{t('storefront.tracking.no_orders')}</h3>
                                    <p className="text-text-muted mb-8 max-w-xs mx-auto">We couldn't find any orders matching those details. Check for typos and try again.</p>
                                    <Button
                                        variant="outline"
                                        className="h-12 px-8 border-white/10 hover:bg-white/5 text-text-muted rounded-xl transition-all"
                                        onClick={() => navigate('/shop')}
                                    >
                                        Return to Shop
                                    </Button>
                                </motion.div>
                            )}
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </div>
        </PublicLayout>
    );
}
