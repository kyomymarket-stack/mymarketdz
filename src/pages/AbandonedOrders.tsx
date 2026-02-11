import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Package, Calendar, DollarSign, User, Phone, MapPin, Trash2, RefreshCw } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { GoogleSheetsSync } from '../components/GoogleSheetsSync';

interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    created_at: string;
    total_amount: number;
    currency: string;
    status: 'New' | 'Pending' | 'CallFailed1' | 'CallFailed2' | 'CallFailed3' | 'Confirmed' | 'Ready' | 'Processing' | 'Postponed' | 'Shipped' | 'Delivered' | 'Completed' | 'CancelledByShop' | 'CancelledByClient' | 'Cancelled' | 'Returned' | 'Failed';
    shipping_address?: string;
    wilaya?: string;
    commune?: string;
    image_url?: string;
    order_items?: any[];
}


export default function AbandonedOrders() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [abandonedOrders, setAbandonedOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | '24h' | '7d' | '30d'>('all');
    const [whatsappConfig, setWhatsappConfig] = useState<any>({
        enabled: true,
        templates: [],
        activeTemplateId: 'default',
        countryCode: '213'
    });

    useEffect(() => {
        try {
            const savedSettings = localStorage.getItem('whatsapp_recovery_settings');
            if (savedSettings) {
                setWhatsappConfig(JSON.parse(savedSettings));
            } else {
                // Fallback for legacy
                const savedMessage = localStorage.getItem('whatsapp_recovery_message');
                const savedEnabled = localStorage.getItem('whatsapp_recovery_enabled');
                setWhatsappConfig({
                    enabled: savedEnabled !== 'false',
                    templates: [{ id: 'default', content: savedMessage || "Hello {{name}}, we noticed you left items in your cart. Complete your order now: {{link}}" }],
                    activeTemplateId: 'default',
                    countryCode: '213'
                });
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
            let query = supabase
                .from('orders')
                .select('*, order_items(*, products(image_url))')
                .in('status', ['Pending', 'Failed'])
                .order('created_at', { ascending: false });

            // Apply time filters
            if (filter !== 'all') {
                const now = new Date();
                let cutoffDate = new Date();

                switch (filter) {
                    case '24h':
                        cutoffDate.setHours(now.getHours() - 24);
                        break;
                    case '7d':
                        cutoffDate.setDate(now.getDate() - 7);
                        break;
                    case '30d':
                        cutoffDate.setDate(now.getDate() - 30);
                        break;
                }

                query = query.lt('created_at', cutoffDate.toISOString());
            }

            const { data, error } = await query;

            if (error) throw error;

            const mappedOrders = data?.map(order => {
                const firstItemWithImage = order.order_items?.find((item: any) => item.products?.image_url);
                return {
                    ...order,
                    image_url: firstItemWithImage?.products?.image_url
                };
            }) || [];

            setAbandonedOrders(mappedOrders);
        } catch (error) {
            console.error('Error fetching abandoned orders:', error);
            toast(t('errors.fetch_failed'), 'error');
        } finally {
            setLoading(false);
        }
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

        if (diffDays > 0) {
            return `${diffDays} ${t('common.days_ago')}`;
        } else if (diffHours > 0) {
            return `${diffHours} ${t('common.hours_ago')}`;
        } else {
            return t('common.less_than_hour');
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                        {t('orders.abandoned_orders')}
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        {t('orders.abandoned_orders_description')}
                    </p>
                </div>

                <button
                    onClick={fetchAbandonedOrders}
                    className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                    <RefreshCw size={18} />
                    {t('common.refresh')}
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--text-secondary)]">{t('orders.total_abandoned')}</p>
                            <p className="text-2xl font-bold text-[var(--text-primary)]">{abandonedOrders.length}</p>
                        </div>
                        <Package className="text-orange-500" size={24} />
                    </div>
                </div>

                {['24h', '7d', '30d'].map((period) => (
                    <div
                        key={period}
                        className={`bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5] cursor-pointer transition-all hover:shadow-md ${filter === period ? 'ring-2 ring-[var(--primary)]' : ''
                            }`}
                        onClick={() => setFilter(period as any)}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-secondary)]">
                                    {period === '24h' ? t('orders.last_24h') :
                                        period === '7d' ? t('orders.last_7d') :
                                            t('orders.last_30d')}
                                </p>
                                <p className="text-2xl font-bold text-[var(--text-primary)]">
                                    {abandonedOrders.filter(order => {
                                        const now = new Date();
                                        const orderDate = new Date(order.created_at);
                                        const diffDays = (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);
                                        return period === '24h' ? diffDays >= 1 :
                                            period === '7d' ? diffDays >= 7 :
                                                diffDays >= 30;
                                    }).length}
                                </p>
                            </div>
                            <Calendar className="text-blue-500" size={24} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Google Sheets Sync */}
            <GoogleSheetsSync
                data={abandonedOrders}
                dataType="abandoned_orders"
                sheetName="Abandoned Orders"
            />

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-[var(--border-panel)]">
                {['all', '24h', '7d', '30d'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab as any)}
                        className={`px-4 py-2 font-medium transition-all ${filter === tab
                            ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                    >
                        {tab === 'all' ? t('common.all') :
                            tab === '24h' ? t('orders.older_24h') :
                                tab === '7d' ? t('orders.older_7d') :
                                    t('orders.older_30d')}
                    </button>
                ))}
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)]"></div>
                </div>
            ) : abandonedOrders.length === 0 ? (
                <div className="bg-white p-12 rounded-lg shadow-sm border border-[#e1e3e5] text-center">
                    <Package className="mx-auto mb-4 text-[var(--text-secondary)]" size={48} />
                    <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                        {t('orders.no_abandoned_orders')}
                    </h3>
                    <p className="text-[var(--text-secondary)]">
                        {t('orders.no_abandoned_orders_description')}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {abandonedOrders.map((order) => (
                        <div key={order.id} className="bg-white p-6 rounded-lg shadow-sm border border-[#e1e3e5] hover:shadow-lg transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-start gap-6">
                                {/* Product Image */}
                                <div className="w-20 h-20 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0 flex items-center justify-center">
                                    {order.image_url ? (
                                        <img src={order.image_url} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <Package size={32} className="text-gray-300" />
                                    )}
                                </div>

                                <div className="flex-1 space-y-3">
                                    {/* Order Header */}
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                                            {t('orders.order')} #{order.id.slice(0, 8)}
                                        </h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'Pending'
                                            ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-blue-100 text-blue-800'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>

                                    {/* Order Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <User size={16} className="text-[var(--text-secondary)]" />
                                            <span className="text-[var(--text-primary)]">{order.customer_name}</span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <Phone size={16} className="text-[var(--text-secondary)]" />
                                            <span className="text-[var(--text-primary)]">{order.customer_phone}</span>
                                            {order.customer_phone && (
                                                <a
                                                    href={`https://wa.me/${(order.customer_phone.startsWith('0') ? whatsappConfig.countryCode + order.customer_phone.slice(1) : order.customer_phone).replace(/\D/g, '')}?text=${encodeURIComponent(
                                                        whatsappConfig.enabled
                                                            ? (whatsappConfig.templates?.find((t: any) => t.id === whatsappConfig.activeTemplateId)?.content || "Hello {{name}}, please check your order: {{link}}")
                                                                .replace('{{name}}', order.customer_name)
                                                                .replace('{{link}}', `${window.location.origin}/product/${order.order_items?.[0]?.product_id || ''}`)
                                                                .replace('{{total}}', `${order.total_amount} ${order.currency}`)
                                                                .replace('{{order_id}}', order.order_number || order.id.slice(0, 8))
                                                            : ''
                                                    )}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-green-500 hover:text-green-600 transition-colors"
                                                    onClick={(e) => e.stopPropagation()}
                                                    title="Chat on WhatsApp"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                                        <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
                                                    </svg>
                                                </a>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <DollarSign size={16} className="text-[var(--text-secondary)]" />
                                            <span className="text-[var(--text-primary)] font-semibold">
                                                {order.total_amount} {order.currency}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <Calendar size={16} className="text-[var(--text-secondary)]" />
                                            <span className="text-[var(--text-secondary)]">
                                                {getTimeSince(order.created_at)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    {order.shipping_address && (
                                        <div className="flex items-start gap-2 text-sm">
                                            <MapPin size={16} className="text-[var(--text-secondary)] mt-0.5" />
                                            <span className="text-[var(--text-secondary)]">
                                                {order.shipping_address}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate(`/orders/${order.id}`)}
                                        className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                                    >
                                        {t('common.view_details')}
                                    </button>

                                    <button
                                        onClick={() => markAsComplete(order.id)}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                        title={t('orders.mark_complete')}
                                    >
                                        <RefreshCw size={18} />
                                    </button>

                                    <button
                                        onClick={() => deleteOrder(order.id)}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                                        title={t('common.delete')}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
