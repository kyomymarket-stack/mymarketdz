import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/ui/Button';
import {
    ArrowLeft,
    Package,
    Calendar,
    User,
    Mail,
    Phone,
    MapPin,
    Truck,
    CreditCard,
    ShoppingBag,
    MessageSquare,
    ExternalLink,
    Clock,
    Hash,
    Receipt,
    FileText,
    CheckCircle2,
    X,
    Trash2,
    Pencil,
    Save,
    MapPin as MapPinIcon,
    User as UserIcon,
    Receipt as ReceiptIcon
} from 'lucide-react';
import { AlgeriaAddressForm } from '../components/AlgeriaAddressForm';
import type { AlgeriaAddressData } from '../components/AlgeriaAddressForm';
import { Input } from '../components/ui/Input';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';

interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_email?: string;
    customer_phone?: string;
    wilaya?: string;
    commune?: string;
    shipping_address?: string;
    shipping_type?: string;
    total_amount: number;
    status: string;
    created_at: string;
    payment_method?: string;
    notes?: string;
}

interface OrderItem {
    id: string;
    order_id: string;
    product_id?: string;
    product_title: string;
    quantity: number;
    price: number;
    created_at: string;
    products?: {
        image_url: string;
    };
    size?: string;
    color?: string;
    variant_id?: string;
    variant_title?: string;
}

const ALL_STATUSES = [
    'New', 'Pending', 'CallFailed1', 'CallFailed2', 'CallFailed3',
    'Confirmed', 'Ready', 'Processing', 'Postponed', 'Shipped',
    'Delivered', 'Completed', 'CancelledByShop', 'CancelledByClient',
    'Returned', 'Failed'
];

const STATUS_CONFIG: Record<string, { color: string; bgColor: string; borderColor: string; icon: React.ReactNode }> = {
    New: { color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', icon: <Package size={16} /> },
    Pending: { color: 'text-amber-700', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', icon: <Clock size={16} /> },
    CallFailed1: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <Phone size={16} /> },
    CallFailed2: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <Phone size={16} /> },
    CallFailed3: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <Phone size={16} /> },
    Confirmed: { color: 'text-emerald-700', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', icon: <CheckCircle2 size={16} /> },
    Ready: { color: 'text-cyan-700', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-200', icon: <Package size={16} /> },
    Processing: { color: 'text-indigo-700', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200', icon: <Truck size={16} /> },
    Postponed: { color: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200', icon: <Calendar size={16} /> },
    Shipped: { color: 'text-violet-700', bgColor: 'bg-violet-50', borderColor: 'border-violet-200', icon: <Truck size={16} /> },
    Delivered: { color: 'text-green-700', bgColor: 'bg-green-50', borderColor: 'border-green-200', icon: <CheckCircle2 size={16} /> },
    Completed: { color: 'text-emerald-800', bgColor: 'bg-emerald-100', borderColor: 'border-emerald-300', icon: <CheckCircle2 size={16} /> },
    Cancelled: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <FileText size={16} /> },
    CancelledByShop: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <FileText size={16} /> },
    CancelledByClient: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <FileText size={16} /> },
    Returned: { color: 'text-rose-600', bgColor: 'bg-rose-50', borderColor: 'border-rose-200', icon: <Package size={16} /> },
    Failed: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <FileText size={16} /> },
};

export default function OrderDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { settings } = useStore();
    const { toast } = useToast();
    const [order, setOrder] = useState<Order | null>(null);
    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Order>>({});

    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingCost = order ? (order.total_amount - subtotal) : 0;

    useEffect(() => {
        const fetchOrder = async () => {
            if (!id) return;

            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .select('*')
                .eq('id', id)
                .single();

            if (orderError) {
                console.error('Error fetching order:', orderError);
            } else {
                setOrder(orderData);
            }

            const { data: itemsData, error: itemsError } = await supabase
                .from('order_items')
                .select('*, products(image_url)')
                .eq('order_id', id);

            if (itemsError) {
                console.error('Error fetching order items:', itemsError);
            } else {
                setOrderItems(itemsData || []);
            }

            setLoading(false);
        };
        fetchOrder();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">{t('common.loading')}</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                    <Package size={40} />
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900">{t('order_details.not_found')}</h2>
                    <p className="text-gray-500 mt-1">The order you're looking for doesn't exist or has been removed.</p>
                </div>
                <Button variant="secondary" onClick={() => navigate('/orders')} className="rounded-full px-8">
                    {t('order_details.back_to_orders')}
                </Button>
            </div>
        );
    }

    const getStatusStyles = (status: string) => {
        const cfg = STATUS_CONFIG[status] || { color: 'text-gray-700', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' };
        return `${cfg.bgColor} ${cfg.color} ${cfg.borderColor} ring-gray-500/10`;
    };

    const handleStatusChange = async (newStatus: string) => {
        if (!order) return;
        try {
            const { error } = await supabase
                .from('orders')
                .update({ status: newStatus })
                .eq('id', order.id);

            if (error) throw error;

            setOrder({ ...order, status: newStatus });
            setShowStatusModal(false);
            toast(t('orders.status_updated', { defaultValue: 'Order status updated successfully' }), 'success');
        } catch (error: any) {
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleUpdateOrder = async () => {
        if (!order) return;
        try {
            const { error } = await supabase
                .from('orders')
                .update(editForm)
                .eq('id', order.id);

            if (error) throw error;

            setOrder({ ...order, ...editForm } as Order);
            setShowEditModal(false);
            toast(t('orders.updated_successfully', { defaultValue: 'Order updated successfully' }), 'success');
        } catch (error: any) {
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleDeleteOrder = async () => {
        if (!order || !confirm(t('orders.confirm_delete', { defaultValue: 'Are you sure you want to delete this order?' }))) return;
        try {
            await supabase.from('order_items').delete().eq('order_id', order.id);
            const { error } = await supabase.from('orders').delete().eq('id', order.id);
            if (error) throw error;

            toast(t('orders.deleted_successfully', { defaultValue: 'Order deleted successfully' }), 'success');
            navigate('/orders');
        } catch (error: any) {
            toast(`Error: ${error.message}`, 'error');
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
                <div className="space-y-4">
                    <button
                        onClick={() => navigate('/orders')}
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary transition-colors group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        {t('order_details.back_to_orders')}
                    </button>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="bg-primary/5 p-3 rounded-2xl">
                            <ShoppingBag className="text-primary" size={28} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl font-black tracking-tight text-gray-900">
                                    {order.order_number}
                                </h1>
                                <button
                                    onClick={() => setShowStatusModal(true)}
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyles(order.status)} ring-1 ring-inset uppercase tracking-wider hover:brightness-95 transition-all cursor-pointer`}
                                >
                                    {t(`orders.${order.status.toLowerCase()}`, { defaultValue: order.status })}
                                    <Clock size={12} className="ml-1.5 opacity-50" />
                                </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                                <span className="flex items-center gap-1.5">
                                    <Calendar size={14} />
                                    {new Date(order.created_at).toLocaleDateString(i18n.language, { dateStyle: 'long' })}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock size={14} />
                                    {new Date(order.created_at).toLocaleTimeString(i18n.language, { timeStyle: 'short' })}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Hash size={14} />
                                    ID: {order.id.slice(0, 8)}...
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        className="rounded-xl shadow-sm border-gray-200 hover:bg-white hover:border-gray-300"
                        onClick={() => window.print()}
                    >
                        <ExternalLink size={16} className="mr-2" />
                        {t('common.print', { defaultValue: 'Print' })}
                    </Button>
                    <Button
                        className="rounded-xl shadow-lg shadow-primary/20"
                        onClick={() => {
                            if (order) {
                                setEditForm({
                                    customer_name: order.customer_name,
                                    customer_email: order.customer_email,
                                    customer_phone: order.customer_phone,
                                    wilaya: order.wilaya,
                                    commune: order.commune,
                                    shipping_address: order.shipping_address,
                                    shipping_type: order.shipping_type,
                                    payment_method: order.payment_method,
                                    total_amount: order.total_amount,
                                    notes: order.notes
                                });
                            }
                            setShowEditModal(true);
                        }}
                    >
                        <Pencil size={16} className="mr-2" />
                        {t('common.edit', { defaultValue: 'Edit Order' })}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Products Card */}
                    <div className="panel overflow-hidden border-none shadow-xl shadow-black/5 bg-white/80 backdrop-blur-xl">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div className="flex items-center gap-2 font-bold text-gray-900">
                                <Package size={20} className="text-primary" />
                                <h2>{t('order_details.products', { defaultValue: 'Order Items' })}</h2>
                                <span className="ml-2 bg-gray-200 text-gray-700 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                    {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'}
                                </span>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-100 px-6">
                            {orderItems.length > 0 ? (
                                orderItems.map((item) => (
                                    <div key={item.id} className="py-6 group flex gap-6 items-center">
                                        <div className="relative w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-sm">
                                            {item.products?.image_url ? (
                                                <img src={item.products.image_url} alt={item.product_title} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                    <Package size={32} strokeWidth={1.5} />
                                                </div>
                                            )}
                                            <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-bl-lg">
                                                x{item.quantity}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-gray-900 text-lg leading-tight truncate group-hover:text-primary transition-colors">
                                                {item.product_title}
                                            </h4>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {item.variant_title && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200 uppercase tracking-wider">
                                                        {item.variant_title}
                                                    </span>
                                                )}
                                                {(item.size || item.color) && (
                                                    <div className="flex items-center gap-1">
                                                        {item.size && (
                                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100 uppercase">
                                                                S: {item.size}
                                                            </span>
                                                        )}
                                                        {item.color && (
                                                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-600 border border-purple-100 uppercase">
                                                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color.toLowerCase() }}></span>
                                                                {item.color}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-400 mt-2 font-medium">
                                                Unit Price: {formatCurrency(item.price, settings.currency)}
                                            </p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="font-black text-gray-900 text-lg">
                                                {formatCurrency(item.price * item.quantity, settings.currency)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-12 text-center">
                                    <Package size={48} className="mx-auto text-gray-200 mb-3" />
                                    <p className="text-gray-400 font-medium">{t('order_details.no_items')}</p>
                                </div>
                            )}
                        </div>
                        <div className="bg-gray-50/50 p-6 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">{t('order_details.subtotal', { defaultValue: 'Subtotal' })}</span>
                                <span className="text-gray-900 font-semibold">{formatCurrency(order.total_amount, settings.currency)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">
                                    {t('order_details.shipping', { defaultValue: 'Shipping' })}
                                    <span className="text-gray-400 text-[10px] ml-1 uppercase font-bold">
                                        ({order.shipping_type === 'stop' ? t('order_details.stop_desk', { defaultValue: 'Stop Desk' }) : t('order_details.home_delivery', { defaultValue: 'Home' })})
                                    </span>
                                </span>
                                <span className="text-emerald-600 font-semibold">{formatCurrency(shippingCost, settings.currency)}</span>
                            </div>
                            <div className="flex justify-between border-t border-gray-200 pt-3">
                                <span className="text-lg font-bold text-gray-900">{t('order_details.total')}</span>
                                <span className="text-2xl font-black text-primary">{formatCurrency(order.total_amount, settings.currency)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment & Shipping Combined */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Payment Method */}
                        <div className="panel p-6 border-none shadow-lg shadow-black/5 bg-white">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                                    <CreditCard size={20} />
                                </div>
                                <h3 className="font-bold text-gray-900">{t('order_details.payment_method')}</h3>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg shadow-sm">
                                        <Receipt size={24} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('order_details.method', { defaultValue: 'Method' })}</p>
                                        <p className="text-sm font-bold text-gray-900">
                                            {order.payment_method === 'cod'
                                                ? t('order_details.cash_on_delivery')
                                                : order.payment_method === 'card'
                                                    ? 'Credit/Debit Card'
                                                    : order.payment_method || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${order.payment_method === 'cod' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                    }`}>
                                    {order.payment_method || 'PENDING'}
                                </span>
                            </div>
                        </div>

                        {/* Shipping Details */}
                        <div className="panel p-6 border-none shadow-lg shadow-black/5 bg-white">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <Truck size={20} />
                                </div>
                                <h3 className="font-bold text-gray-900">{t('order_details.shipping_type')}</h3>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg shadow-sm">
                                        <MapPin size={24} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Type</p>
                                        <p className="text-sm font-bold text-gray-900">
                                            {order.shipping_type === 'stop' ? t('order_details.stop_desk') : t('order_details.home_delivery')}
                                        </p>
                                    </div>
                                </div>
                                <span className="px-2 py-1 rounded-md text-[10px] font-black bg-indigo-100 text-indigo-700 uppercase">
                                    {order.shipping_type}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info Area */}
                <div className="space-y-8">
                    {/* Customer Info Card */}
                    <div className="panel border-none shadow-xl shadow-black/5 bg-white overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2 font-bold text-gray-900 bg-gray-50/50">
                            <User size={20} className="text-primary" />
                            <h3>{t('order_details.customer_info')}</h3>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-xl font-black">
                                    {order.customer_name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 text-lg">{order.customer_name}</h4>
                                    <p className="text-sm text-gray-500 font-medium">{t('customers.customer_since', { defaultValue: 'Customer' })}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="group flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-primary group-hover:text-white transition-colors">
                                        <Mail size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('order_details.email')}</p>
                                        <p className="text-sm font-semibold text-gray-900 truncate">{order.customer_email || 'No email provided'}</p>
                                    </div>
                                </div>

                                <div className="group flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-green-500 group-hover:text-white transition-colors">
                                        <Phone size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('order_details.phone')}</p>
                                        <p className="text-sm font-semibold text-gray-900">{order.customer_phone || 'N/A'}</p>
                                    </div>
                                    {order.customer_phone && (
                                        <a
                                            href={`https://wa.me/${order.customer_phone.replace(/\D/g, '').replace(/^0/, '213')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100 transition-colors shadow-sm"
                                            title="WhatsApp"
                                        >
                                            <MessageSquare size={14} />
                                        </a>
                                    )}
                                </div>

                                <div className="group flex items-start gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-indigo-500 group-hover:text-white transition-colors mt-0.5">
                                        <MapPin size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {order.wilaya}, {order.commune}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2 italic">
                                            {order.shipping_address || 'No detailed address'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notes Card */}
                    <div className="panel p-6 border-none shadow-lg shadow-black/5 bg-white">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                                <FileText size={20} />
                            </div>
                            <h3 className="font-bold text-gray-900">{t('order_details.notes')}</h3>
                        </div>
                        <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 text-sm text-gray-600 min-h-[100px] flex flex-col items-center justify-center text-center gap-3">
                            {order.notes ? (
                                <p className="text-gray-900 font-medium">{order.notes}</p>
                            ) : (
                                <p className="italic">{t('order_details.no_notes')}</p>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary hover:bg-amber-100/50 h-8 font-bold"
                                onClick={async () => {
                                    const newNote = prompt('Enter note:', order.notes || '');
                                    if (newNote !== null) {
                                        const { error } = await supabase
                                            .from('orders')
                                            .update({ notes: newNote })
                                            .eq('id', order.id);
                                        if (!error) {
                                            setOrder({ ...order, notes: newNote });
                                        }
                                    }
                                }}
                            >
                                {order.notes ? 'Edit Note' : 'Add Note'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Order Modal */}
            <AnimatePresence>
                {showEditModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                            onClick={() => setShowEditModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Pencil size={18} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">{t('order_details.edit_order', { defaultValue: 'Edit Order Details' })}</h3>
                                </div>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={20} className="text-gray-400" />
                                </button>
                            </div>
                            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Order Settings */}
                                    <div className="space-y-4">
                                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <ReceiptIcon size={14} /> {t('order_details.order_settings', { defaultValue: 'Order Settings' })}
                                        </h4>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold text-gray-700">{t('order_details.payment_method')}</label>
                                            <select
                                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                                                value={editForm.payment_method || ''}
                                                onChange={e => setEditForm({ ...editForm, payment_method: e.target.value })}
                                            >
                                                <option value="cod">Cash on Delivery (COD)</option>
                                                <option value="card">Credit/Debit Card</option>
                                            </select>
                                        </div>
                                        <Input
                                            label={t('order_details.total')}
                                            type="number"
                                            value={editForm.total_amount || 0}
                                            onChange={e => setEditForm({ ...editForm, total_amount: parseFloat(e.target.value) })}
                                        />
                                    </div>

                                    {/* Additional Info */}
                                    <div className="space-y-4">
                                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <UserIcon size={14} /> {t('order_details.customer_contact', { defaultValue: 'Contact Information' })}
                                        </h4>
                                        <Input
                                            label={t('order_details.email')}
                                            value={editForm.customer_email || ''}
                                            onChange={e => setEditForm({ ...editForm, customer_email: e.target.value })}
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 pt-6">
                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                                        <MapPinIcon size={14} /> {t('order_details.shipping_info', { defaultValue: 'Shipping & Customer Details' })}
                                    </h4>
                                    <AlgeriaAddressForm
                                        initialData={{
                                            fullName: editForm.customer_name,
                                            phone: editForm.customer_phone,
                                            wilaya: editForm.wilaya,
                                            commune: editForm.commune,
                                            address: editForm.shipping_address,
                                            shippingType: editForm.shipping_type as any,
                                            notes: editForm.notes
                                        }}
                                        onChange={(data: AlgeriaAddressData) => {
                                            setEditForm(prev => ({
                                                ...prev,
                                                customer_name: data.fullName,
                                                customer_phone: data.phone,
                                                wilaya: data.wilaya,
                                                commune: data.commune,
                                                shipping_address: data.address,
                                                shipping_type: data.shippingType,
                                                notes: data.notes
                                            }));
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                                <Button variant="secondary" onClick={() => setShowEditModal(false)} className="rounded-xl px-6">
                                    {t('common.cancel')}
                                </Button>
                                <Button onClick={handleUpdateOrder} className="rounded-xl px-8 shadow-lg shadow-primary/20">
                                    <Save size={16} className="mr-2" />
                                    {t('common.save', { defaultValue: 'Save Changes' })}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Status Update Modal */}
            <AnimatePresence>
                {showStatusModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                            onClick={() => setShowStatusModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-base font-bold text-gray-900">{t('orders_page.change_status', { defaultValue: 'Update Order Status' })}</h3>
                                <button onClick={() => setShowStatusModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={20} className="text-gray-400" />
                                </button>
                            </div>
                            <div className="p-2 max-h-[60vh] overflow-y-auto">
                                {ALL_STATUSES.map(status => {
                                    const cfg = STATUS_CONFIG[status];
                                    const isCurrentStatus = order.status === status;
                                    return (
                                        <button
                                            key={status}
                                            onClick={() => handleStatusChange(status)}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all",
                                                isCurrentStatus ? `${cfg.bgColor} border border-transparent` : "hover:bg-gray-50"
                                            )}
                                        >
                                            <span className={cn("text-base", cfg.color)}>{cfg.icon}</span>
                                            <span className={cn("text-sm font-bold", cfg.color)}>
                                                {t(`orders.${status.toLowerCase()}`, { defaultValue: status })}
                                            </span>
                                            {isCurrentStatus && <CheckCircle2 size={16} className="ml-auto text-emerald-500" />}
                                        </button>
                                    );
                                })}

                                {/* Delete Option */}
                                <div className="border-t border-gray-100 mt-2 pt-2 px-2 pb-1">
                                    <button
                                        onClick={handleDeleteOrder}
                                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-rose-50 transition-all text-rose-600"
                                    >
                                        <Trash2 size={16} />
                                        <span className="text-sm font-bold">{t('common.delete')}</span>
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 border-t border-gray-100 flex justify-end">
                                <Button variant="secondary" size="sm" onClick={() => setShowStatusModal(false)} className="rounded-xl px-6 font-bold uppercase text-xs tracking-wider">
                                    {t('common.close')}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
