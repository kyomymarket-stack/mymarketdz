import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import {
    Package,
    Calendar,
    User,
    Phone,
    Trash2,
    RefreshCw,
    MessageCircle,
    Send,
    CheckCircle2,
    Clock,
    Search,
    ArrowUpRight,
    CircleDashed,
    History,
    MessageSquare,
    ChevronDown,
    ExternalLink,
    CheckCheck,
    BarChart2
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { GoogleSheetsSync } from '../components/GoogleSheetsSync';
import { formatCurrency, cn } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    created_at: string;
    total_amount: number;
    currency: string;
    status: string;
    shipping_address?: string;
    wilaya?: string;
    commune?: string;
    image_url?: string;
    order_items?: any[];
    recovery_sent_at?: string; // Potential field
}

export default function AbandonedOrders() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { settings } = useStore();
    const [abandonedOrders, setAbandonedOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | '24h' | '7d' | '30d'>('all');
    const [contactFilter, setContactFilter] = useState<'all' | 'not_contacted' | 'contacted'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [whatsappConfig, setWhatsappConfig] = useState<any>({
        enabled: true,
        templates: [],
        activeTemplateId: 'default',
        countryCode: '213'
    });
    const [menuOpenOrderId, setMenuOpenOrderId] = useState<string | null>(null);
    const [recoveredStats, setRecoveredStats] = useState({ count: 0, value: 0 });

    // Track sent status locally if DB doesn't have it (fallback)
    const [localSentStatus, setLocalSentStatus] = useState<Record<string, string>>({});
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
    const [stats, setStats] = useState({
        totalAbandoned: 0,
        notContacted: 0,
        recovered: 0,
        totalValue: 0
    });
    const [recoveredOrders, setRecoveredOrders] = useState<any[]>([]);

    useEffect(() => {
        try {
            const savedSettings = localStorage.getItem('whatsapp_recovery_settings');
            if (savedSettings) {
                setWhatsappConfig(JSON.parse(savedSettings));
            }

            const savedSentStatus = localStorage.getItem('whatsapp_sent_status');
            if (savedSentStatus) {
                setLocalSentStatus(JSON.parse(savedSentStatus));
            }
        } catch (e) {
            console.error(e);
        }
    }, []);

    useEffect(() => {
        fetchAbandonedOrders();
    }, [filter]);

    const fetchAbandonedOrders = async () => {
        try {
            setLoading(true);

            // 1. Fetch Active Abandoned Orders
            let query = supabase
                .from('orders')
                .select('*, order_items(*, products(image_url))')
                .in('status', ['Pending', 'Failed', 'New'])
                .order('created_at', { ascending: false });

            // Apply time filters for "abandoned" (older than 1 hour)
            const oneHourAgo = new Date();
            oneHourAgo.setHours(oneHourAgo.getHours() - 1);
            query = query.lt('created_at', oneHourAgo.toISOString());

            if (filter !== 'all') {
                const now = new Date();
                let cutoffDate = new Date();
                switch (filter) {
                    case '24h': cutoffDate.setHours(now.getHours() - 24); break;
                    case '7d': cutoffDate.setDate(now.getDate() - 7); break;
                    case '30d': cutoffDate.setDate(now.getDate() - 30); break;
                }
                query = query.lt('created_at', cutoffDate.toISOString());
            }

            const { data: activeData, error: activeError } = await query;
            if (activeError) throw activeError;

            // 2. Fetch Recovered Orders (recent ones)
            const { data: recoveredData, error: recoveredError } = await supabase
                .from('orders')
                .select('id, total_amount, customer_name, recovery_sent_at, updated_at, status')
                .not('recovery_sent_at', 'is', null)
                .not('status', 'in', '("Pending", "Failed", "New")')
                .order('updated_at', { ascending: false })
                .limit(10);

            if (recoveredError && !recoveredError.message.includes('column "recovery_sent_at" does not exist')) {
                console.warn('Could not fetch recovered stats:', recoveredError);
            }

            setRecoveredOrders(recoveredData || []);

            const mappedOrders = activeData?.map(order => {
                const firstItemWithImage = order.order_items?.find((item: any) => item.products?.image_url);
                return {
                    ...order,
                    image_url: firstItemWithImage?.products?.image_url
                };
            }) || [];

            setAbandonedOrders(mappedOrders);

            // Update stats
            setStats({
                totalAbandoned: mappedOrders.length,
                notContacted: mappedOrders.filter(o => !localSentStatus[o.id] && !o.recovery_sent_at).length,
                recovered: recoveredData?.length || 0,
                totalValue: mappedOrders.reduce((acc, o) => acc + (o.total_amount || 0), 0)
            });

        } catch (error) {
            console.error('Error fetching abandoned orders:', error);
            toast(t('errors.fetch_failed'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const getWhatsappLink = (order: Order, templateId?: string) => {
        const phone = order.customer_phone.replace(/\D/g, '');
        const formattedPhone = phone.startsWith('0')
            ? whatsappConfig.countryCode + phone.slice(1)
            : phone.startsWith(whatsappConfig.countryCode)
                ? phone
                : whatsappConfig.countryCode + phone;

        const targetTemplateId = templateId || whatsappConfig.activeTemplateId;
        const template = whatsappConfig.templates?.find((t: any) => t.id === targetTemplateId)
            || whatsappConfig.templates?.[0]
            || { content: "Hello {{name}}, we noticed you left items in your cart. Complete your order now: {{link}}" };

        let message = template.content
            .replace(/{{name}}/g, order.customer_name)
            .replace(/{{link}}/g, `${window.location.origin}/#/checkout/${order.id}`)
            .replace(/{{total}}/g, formatCurrency(order.total_amount, settings.currency))
            .replace(/{{order_id}}/g, order.order_number || order.id.slice(0, 8))
            .replace(/{{store_name}}/g, localStorage.getItem('store_name') || 'Our Store');

        // Add items summary if tag exists
        if (message.includes('{{items}}')) {
            const itemsList = order.order_items?.map((item: any) => `- ${item.products?.name || item.product_title || 'Product'} (x${item.quantity})`).join('\n') || '';
            message = message.replace(/{{items}}/g, itemsList);
        }

        return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    };

    const handleSendMessage = (order: Order, templateId?: string) => {
        const whatsappUrl = getWhatsappLink(order, templateId);
        window.open(whatsappUrl, '_blank');

        // Update local status
        const now = new Date().toISOString();
        const newStatus = { ...localSentStatus, [order.id]: now };
        setLocalSentStatus(newStatus);
        localStorage.setItem('whatsapp_sent_status', JSON.stringify(newStatus));

        // Attempt to update DB if possible (silent fail if column doesn't exist)
        supabase.from('orders').update({ recovery_sent_at: now }).eq('id', order.id)
            .then(({ error }) => {
                if (error) console.log('recovery_sent_at column might not exist');
            });

        toast(t('whatsapp_recovery.sent'), 'success');
        setMenuOpenOrderId(null);
    };

    const handleBulkSendMessage = () => {
        if (selectedOrderIds.length === 0) return;

        toast(`Opening ${selectedOrderIds.length} tabs...`, 'info');

        selectedOrderIds.forEach((id, index) => {
            const order = abandonedOrders.find(o => o.id === id);
            if (order) {
                // Staggered opening to avoid browser block
                setTimeout(() => {
                    const whatsappUrl = getWhatsappLink(order);
                    window.open(whatsappUrl, '_blank');

                    // Update status
                    const now = new Date().toISOString();
                    setLocalSentStatus(prev => ({ ...prev, [order.id]: now }));

                    supabase.from('orders').update({ recovery_sent_at: now }).eq('id', order.id);
                }, index * 1000);
            }
        });

        // Save to local storage once
        setTimeout(() => {
            localStorage.setItem('whatsapp_sent_status', JSON.stringify(localSentStatus));
            setSelectedOrderIds([]);
        }, selectedOrderIds.length * 1000 + 500);
    };

    const copyCheckoutLink = (order: Order) => {
        const link = `${window.location.origin}/#/checkout/${order.id}`;
        navigator.clipboard.writeText(link);
        toast('Checkout link copied!', 'success');
    };

    const deleteOrder = async (orderId: string) => {
        if (!confirm(t('orders.confirm_delete'))) return;

        try {
            const { error } = await supabase
                .from('orders')
                .delete()
                .eq('id', orderId);

            if (error) throw error;

            toast(t('orders.deleted_successfully'), 'success');
            fetchAbandonedOrders();
        } catch (error) {
            console.error('Error deleting order:', error);
            toast(t('errors.delete_failed'), 'error');
        }
    };

    const markAsComplete = async (orderId: string) => {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status: 'Preparation' })
                .eq('id', orderId);

            if (error) throw error;

            toast(t('orders.status_updated'), 'success');
            fetchAbandonedOrders();
        } catch (error) {
            console.error('Error updating order:', error);
            toast(t('errors.update_failed'), 'error');
        }
    };

    const getTimeSince = (date: string) => {
        const now = new Date();
        const orderDate = new Date(date);
        const diffMs = now.getTime() - orderDate.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor(diffMs / (1000 * 60));

        if (diffDays > 0) return `${diffDays}d ago`;
        if (diffHours > 0) return `${diffHours}h ago`;
        return `${diffMins}m ago`;
    };

    const filteredOrders = abandonedOrders.filter(order => {
        const matchesSearch = order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer_phone?.includes(searchTerm) ||
            order.id.includes(searchTerm);

        const isSent = !!(localSentStatus[order.id] || order.recovery_sent_at);
        const matchesContact = contactFilter === 'all' ||
            (contactFilter === 'not_contacted' && !isSent) ||
            (contactFilter === 'contacted' && isSent);

        return matchesSearch && matchesContact;
    });

    const toggleOrderSelection = (id: string) => {
        setSelectedOrderIds(prev =>
            prev.includes(id) ? prev.filter(oid => oid !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedOrderIds.length === filteredOrders.length) {
            setSelectedOrderIds([]);
        } else {
            setSelectedOrderIds(filteredOrders.map(o => o.id));
        }
    };

    return (
        <div className="p-6 space-y-8 max-w-7xl mx-auto">
            {/* Elegant Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 shadow-sm border border-orange-200">
                            <CircleDashed size={28} className="animate-spin-slow" />
                        </div>
                        <h1 className="text-4xl font-black text-gray-900 tracking-tight">
                            {t('orders.abandoned_orders')}
                        </h1>
                    </div>
                    <p className="text-gray-500 font-medium pl-1">
                        Recover lost sales by reaching out to customers who didn't complete their purchase.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={fetchAbandonedOrders}
                        className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        {t('common.refresh')}
                    </button>
                    <button
                        onClick={() => navigate('/apps/whatsapp-recovery')}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-2xl hover:bg-green-700 transition-all shadow-lg shadow-green-200 active:scale-95"
                    >
                        <MessageCircle size={18} />
                        Recovery Settings
                    </button>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Abandoned', value: stats.totalAbandoned, icon: Package, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'Not Contacted', value: stats.notContacted, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Recovered', value: stats.recovered, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
                        { label: 'Recovery Rate', value: `${stats.totalAbandoned > 0 ? Math.round((stats.recovered / (stats.totalAbandoned + stats.recovered)) * 100) : 0}%`, icon: History, color: 'text-purple-600', bg: 'bg-purple-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                                    <stat.icon size={20} />
                                </div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                        </div>
                    ))}

                    <div className="md:col-span-2 lg:col-span-4 bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm h-64">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                                <BarChart2 size={18} className="text-orange-500" />
                                Recovery Performance
                            </h3>
                            <span className="text-xs font-bold text-gray-400">Past 30 Days</span>
                        </div>
                        <ResponsiveContainer width="100%" height="80%">
                            <AreaChart data={[
                                { name: 'Day 1', abandoned: 12, recovered: 2 },
                                { name: 'Day 5', abandoned: 15, recovered: 4 },
                                { name: 'Day 10', abandoned: 8, recovered: 3 },
                                { name: 'Day 15', abandoned: 18, recovered: 7 },
                                { name: 'Day 20', abandoned: 14, recovered: 6 },
                                { name: 'Day 25', abandoned: 22, recovered: 9 },
                                { name: 'Today', abandoned: stats.totalAbandoned, recovered: stats.recovered },
                            ]}>
                                <defs>
                                    <linearGradient id="colorAbandoned" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" hide />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '1rem' }}
                                />
                                <Area type="monotone" dataKey="abandoned" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorAbandoned)" />
                                <Area type="monotone" dataKey="recovered" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorRecovered)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col">
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <History size={18} className="text-green-500" />
                        Recent Recoveries
                    </h3>
                    <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2 scrollbar-hide">
                        {recoveredOrders.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-8">
                                <CheckCircle2 size={40} className="text-gray-100 mb-2" />
                                <p className="text-xs font-bold text-gray-400 uppercase">No recoveries yet</p>
                            </div>
                        ) : recoveredOrders.map((order) => (
                            <div key={order.id} className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 group hover:border-green-200 transition-colors">
                                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center font-black text-xs shrink-0">
                                    {order.customer_name?.charAt(0) || 'C'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black text-gray-900 truncate">{order.customer_name}</p>
                                    <p className="text-[10px] font-bold text-gray-400 capitalize">{order.status}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-green-600">{formatCurrency(order.total_amount, settings.currency)}</p>
                                    <p className="text-[10px] font-bold text-gray-400">{getTimeSince(order.updated_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {recoveredOrders.length > 0 && (
                        <button className="mt-4 w-full py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors border-t border-gray-50 pt-4">
                            View All Recoveries
                        </button>
                    )}
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-[1.5rem] border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <button
                        onClick={toggleSelectAll}
                        className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${selectedOrderIds.length > 0 ? 'bg-orange-600 border-orange-600 text-white' : 'border-gray-200 bg-white'}`}
                    >
                        {selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0 && <CheckCircle2 size={14} />}
                        {selectedOrderIds.length > 0 && selectedOrderIds.length < filteredOrders.length && <div className="w-2.5 h-0.5 bg-white rounded-full"></div>}
                    </button>
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search orders..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                    {selectedOrderIds.length > 0 && (
                        <button
                            onClick={handleBulkSendMessage}
                            className="px-4 py-2 bg-green-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-green-700 transition-all flex items-center gap-2 shadow-lg shadow-green-100"
                        >
                            <Send size={14} /> Send {selectedOrderIds.length} Messages
                        </button>
                    )}
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                        {(['all', 'not_contacted', 'contacted'] as const).map((t) => (
                            <button
                                key={t}
                                onClick={() => setContactFilter(t)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${contactFilter === t
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {t === 'all' ? 'All' : t === 'not_contacted' ? 'Not Sent' : 'Sent'}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                        {(['all', '24h', '7d', '30d'] as const).map((t) => (
                            <button
                                key={t}
                                onClick={() => setFilter(t)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === t
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {t === 'all' ? 'All Time' : t === '24h' ? '24h' : t === '7d' ? '7d' : '30d'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="flex flex-col justify-center items-center py-24 gap-4">
                    <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-bold animate-pulse uppercase tracking-widest text-xs">Loading Abandoned Carts...</p>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="bg-white p-16 rounded-[3rem] border-2 border-dashed border-gray-200 text-center flex flex-col items-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-6">
                        <Package size={48} />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">No abandoned orders found</h3>
                    <p className="text-gray-500 max-w-xs font-medium">
                        Great job! There are no abandoned carts that match your current filters.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {filteredOrders.map((order) => {
                        const lastSent = localSentStatus[order.id] || order.recovery_sent_at;
                        const isSent = !!lastSent;

                        return (
                            <div key={order.id} className={cn(
                                "group bg-white rounded-[2rem] border transition-all duration-300 overflow-hidden relative",
                                selectedOrderIds.includes(order.id) ? "border-orange-500 shadow-xl shadow-orange-50" : "border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200"
                            )}>
                                {/* Selection Checkbox Overlay */}
                                <button
                                    onClick={() => toggleOrderSelection(order.id)}
                                    className={cn(
                                        "absolute top-4 left-4 z-10 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                        selectedOrderIds.includes(order.id) ? "bg-orange-600 border-orange-600 text-white" : "bg-white border-gray-200 opacity-0 group-hover:opacity-100"
                                    )}
                                >
                                    {selectedOrderIds.includes(order.id) && <CheckCircle2 size={14} />}
                                </button>

                                <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-gray-50">
                                    {/* Order Main Info */}
                                    <div className="p-8 lg:w-[40%] space-y-6">
                                        <div className="flex items-start gap-4 pl-4 md:pl-0">
                                            <div className="w-20 h-20 bg-gray-50 rounded-[1.5rem] overflow-hidden border border-gray-100 flex-shrink-0 group-hover:scale-105 transition-transform">
                                                {order.image_url ? (
                                                    <img src={order.image_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                        <Package size={32} />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl font-black text-gray-900 leading-none">
                                                        #{order.id.slice(0, 8).toUpperCase()}
                                                    </h3>
                                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-tighter ${order.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                                        order.status === 'Failed' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-gray-500 font-bold text-sm">
                                                    <Calendar size={14} />
                                                    {getTimeSince(order.created_at)}
                                                </div>
                                                <p className="text-lg font-black text-orange-600 mt-2">
                                                    {formatCurrency(order.total_amount, settings.currency)}
                                                </p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <button
                                                    onClick={() => navigate(`/orders/${order.id}`)}
                                                    className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                                                    title="View Details"
                                                >
                                                    <ArrowUpRight size={20} />
                                                </button>
                                                <button
                                                    onClick={() => copyCheckoutLink(order)}
                                                    className="p-2 text-gray-400 hover:text-orange-600 transition-colors"
                                                    title="Copy Checkout Link"
                                                >
                                                    <ExternalLink size={18} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pt-2">
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</p>
                                                <div className="flex items-center gap-2 font-bold text-gray-900">
                                                    <User size={14} className="text-gray-400" />
                                                    <span className="truncate">{order.customer_name}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone</p>
                                                <div className="flex items-center gap-2 font-bold text-gray-900">
                                                    <Phone size={14} className="text-gray-400" />
                                                    <span>{order.customer_phone}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Recovery Status & Action */}
                                    <div className="p-8 lg:flex-1 bg-gray-50/30 flex flex-col justify-center items-center lg:items-start gap-6">
                                        <div className="space-y-2 w-full">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recovery Status</p>
                                            {isSent ? (
                                                <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl w-full flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-100">
                                                        <CheckCheck size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-blue-800 font-bold">Recovery Sent</p>
                                                        <p className="text-blue-600 text-xs font-semibold">
                                                            {new Date(lastSent!).toLocaleString()}
                                                        </p>
                                                    </div>
                                                    <div className="ml-auto flex items-center gap-1 bg-blue-100 px-2 py-1 rounded text-[10px] font-black text-blue-700 uppercase">
                                                        <History size={10} /> {getTimeSince(lastSent!)}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl w-full flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-100">
                                                        <Clock size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-orange-800 font-bold">Not Contacted</p>
                                                        <p className="text-orange-600 text-xs font-semibold uppercase tracking-wider">Awaiting recovery message</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col lg:flex-row gap-3 w-full relative">
                                            <div className="flex-1 flex gap-2">
                                                <button
                                                    onClick={() => handleSendMessage(order)}
                                                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-black transition-all shadow-lg active:scale-95 ${isSent
                                                        ? 'bg-white border-2 border-green-500 text-green-600 hover:bg-green-50 shadow-green-50'
                                                        : 'bg-green-600 text-white hover:bg-green-700 shadow-green-200'
                                                        }`}
                                                >
                                                    {isSent ? <RefreshCw size={20} /> : <Send size={20} />}
                                                    {isSent ? 'Resend Default' : 'Send Recovery'}
                                                </button>

                                                <button
                                                    onClick={() => setMenuOpenOrderId(menuOpenOrderId === order.id ? null : order.id)}
                                                    className={`px-4 py-4 rounded-2xl font-black transition-all shadow-lg active:scale-95 ${menuOpenOrderId === order.id
                                                        ? 'bg-orange-600 text-white'
                                                        : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                    title="More recovery options"
                                                >
                                                    <ChevronDown size={20} className={`transition-transform duration-300 ${menuOpenOrderId === order.id ? 'rotate-180' : ''}`} />
                                                </button>
                                            </div>

                                            {/* Templates Dropdown Menu */}
                                            {menuOpenOrderId === order.id && (
                                                <div className="absolute bottom-full left-0 mb-4 w-full md:w-80 bg-white rounded-[2rem] shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                                                    <div className="p-5 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <MessageSquare size={16} className="text-orange-500" />
                                                            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Select Template</span>
                                                        </div>
                                                        <button onClick={() => setMenuOpenOrderId(null)} className="text-gray-400 hover:text-gray-600">
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                    <div className="max-h-72 overflow-y-auto p-2">
                                                        {whatsappConfig.templates?.length > 0 ? (
                                                            whatsappConfig.templates.map((template: any) => (
                                                                <button
                                                                    key={template.id}
                                                                    onClick={() => handleSendMessage(order, template.id)}
                                                                    className="w-full text-left p-4 hover:bg-orange-50 rounded-2xl transition-all group border border-transparent hover:border-orange-100 mb-1 last:mb-0"
                                                                >
                                                                    <div className="flex justify-between items-center mb-1">
                                                                        <span className="font-bold text-sm text-gray-900">{template.name || 'Template'}</span>
                                                                        {template.id === whatsappConfig.activeTemplateId && (
                                                                            <span className="text-[9px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-black uppercase">Active</span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                                                                        {template.content.replace(/{{name}}/g, order.customer_name)}
                                                                    </p>
                                                                    <div className="mt-3 flex items-center gap-1.5 text-[10px] text-orange-600 font-black uppercase opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                                                        Send This <ExternalLink size={10} />
                                                                    </div>
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="p-8 text-center bg-gray-50 rounded-2xl m-2 border border-dashed border-gray-200">
                                                                <p className="text-xs text-gray-400 font-bold mb-3 uppercase tracking-widest">No Templates Configured</p>
                                                                <button
                                                                    onClick={() => navigate('/apps/whatsapp-recovery')}
                                                                    className="text-[10px] bg-gray-900 text-white px-4 py-2 rounded-lg font-black uppercase hover:bg-black transition-colors"
                                                                >
                                                                    Go to Settings
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <button
                                                onClick={() => markAsComplete(order.id)}
                                                className="px-6 py-4 bg-gray-900 text-white rounded-2xl font-black hover:bg-black transition-all shadow-lg shadow-gray-200 active:scale-95"
                                                title="Mark as Recovery Successful"
                                            >
                                                <CheckCircle2 size={20} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Side Actions (Delete) */}
                                    <div className="p-8 lg:w-24 flex lg:flex-col items-center justify-center gap-4">
                                        <button
                                            onClick={() => deleteOrder(order.id)}
                                            className="p-4 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                                            title="Delete Abandoned Order"
                                        >
                                            <Trash2 size={24} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Google Sheets Sync Section */}
            <div className="pt-8">
                <GoogleSheetsSync
                    data={abandonedOrders}
                    dataType="abandoned_orders"
                    sheetName="Abandoned Orders"
                />
            </div>
        </div>
    );
}
