import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Clock, CheckCircle2, XCircle, X, Plus, Trash2, ShoppingBag, Package, Truck,
    AlertCircle, RotateCcw, Search, Download, Phone, Pencil,
    ChevronLeft, ChevronRight, Copy, BarChart2, Bell, PhoneOff, Box, Calendar, Send, Activity, Zap, Printer, MapPin, Home
} from 'lucide-react';
import { Button } from '../components/ui/Button';

import { cn, formatCurrency } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { supabase } from '../lib/supabase';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { AlgeriaAddressForm } from '../components/AlgeriaAddressForm';
import { exportToCSV } from '../lib/exportUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleSheetsSync } from '../components/GoogleSheetsSync';
import { ALL_COMPANIES } from '../data/deliveryCompanies';
import { deliveryService } from '../lib/deliveryService';
import { ColumnCustomizer } from '../components/ColumnCustomizer';
import { useColumnCustomization, type ColumnConfig } from '../context/ColumnCustomizationContext';


interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone?: string;
    imageUrl?: string;
    date: string;
    amount: number;
    status: 'New' | 'Pending' | 'CallFailed1' | 'CallFailed2' | 'CallFailed3' | 'Confirmed' | 'Preparation' | 'Ready' | 'Processing' | 'Postponed' | 'Shipped' | 'Delivered' | 'Completed' | 'CancelledByShop' | 'CancelledByClient' | 'Cancelled' | 'Returned' | 'Failed';
    wilaya?: string;
    commune?: string;
    shipping_address?: string;
    shipping_type?: string;
    delivery_company?: string;
    items: OrderItem[];
    notes?: string;
}

interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    size?: string;
    color?: string;
    imageUrl?: string;
}

interface Product {
    id: string;
    title: string;
    price: number;
    stock_quantity: number;
    sizes?: string[];
    colors?: string[];
    image_url?: string;
}

type OrderStatus = Order['status'];

const ALL_STATUSES: OrderStatus[] = [
    'New', 'CallFailed1', 'CallFailed2', 'CallFailed3',
    'Confirmed', 'Preparation', 'Ready', 'Postponed', 'Shipped', 'Delivered',
    'CancelledByShop', 'CancelledByClient', 'Returned'
];

const STATUS_CONFIG: Record<string, { color: string; bgColor: string; borderColor: string; icon: React.ReactNode; chipBg: string; chipText: string }> = {
    New: { color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', icon: <Bell size={16} />, chipBg: 'bg-blue-100', chipText: 'text-blue-700' },
    Pending: { color: 'text-amber-700', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', icon: <Clock size={16} />, chipBg: 'bg-amber-100', chipText: 'text-amber-700' },
    CallFailed1: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <PhoneOff size={16} />, chipBg: 'bg-orange-100', chipText: 'text-orange-600' },
    CallFailed2: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <PhoneOff size={16} />, chipBg: 'bg-orange-100', chipText: 'text-orange-600' },
    CallFailed3: { color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', icon: <PhoneOff size={16} />, chipBg: 'bg-orange-100', chipText: 'text-orange-600' },
    Confirmed: { color: 'text-emerald-700', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', icon: <CheckCircle2 size={16} />, chipBg: 'bg-emerald-100', chipText: 'text-emerald-700' },
    Preparation: { color: 'text-purple-700', bgColor: 'bg-purple-50', borderColor: 'border-purple-200', icon: <Package size={16} />, chipBg: 'bg-purple-100', chipText: 'text-purple-700' },
    Ready: { color: 'text-cyan-700', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-200', icon: <Box size={16} />, chipBg: 'bg-cyan-100', chipText: 'text-cyan-700' },
    Processing: { color: 'text-indigo-700', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200', icon: <Package size={16} />, chipBg: 'bg-indigo-100', chipText: 'text-indigo-700' },
    Postponed: { color: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200', icon: <Calendar size={16} />, chipBg: 'bg-gray-100', chipText: 'text-gray-600' },
    Shipped: { color: 'text-violet-700', bgColor: 'bg-violet-50', borderColor: 'border-violet-200', icon: <Truck size={16} />, chipBg: 'bg-violet-100', chipText: 'text-violet-700' },
    Delivered: { color: 'text-green-700', bgColor: 'bg-green-50', borderColor: 'border-green-200', icon: <CheckCircle2 size={16} />, chipBg: 'bg-green-100', chipText: 'text-green-700' },
    Completed: { color: 'text-emerald-800', bgColor: 'bg-emerald-100', borderColor: 'border-emerald-300', icon: <CheckCircle2 size={16} />, chipBg: 'bg-emerald-200', chipText: 'text-emerald-800' },
    Cancelled: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <XCircle size={16} />, chipBg: 'bg-red-100', chipText: 'text-red-700' },
    CancelledByShop: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <XCircle size={16} />, chipBg: 'bg-red-100', chipText: 'text-red-700' },
    CancelledByClient: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <XCircle size={16} />, chipBg: 'bg-red-100', chipText: 'text-red-700' },
    Returned: { color: 'text-rose-600', bgColor: 'bg-rose-50', borderColor: 'border-rose-200', icon: <RotateCcw size={16} />, chipBg: 'bg-rose-100', chipText: 'text-rose-600' },
    Failed: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: <AlertCircle size={16} />, chipBg: 'bg-red-100', chipText: 'text-red-700' },
};

const ITEMS_PER_PAGE = 25;

export default function Orders() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { settings } = useStore();
    const { toast } = useToast();

    // State
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchParams] = useSearchParams();
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>((searchParams.get('status') as OrderStatus) || 'All');

    useEffect(() => {
        const status = searchParams.get('status');
        if (status && ALL_STATUSES.includes(status as OrderStatus)) {
            setStatusFilter(status as OrderStatus);
        } else if (!status) {
            setStatusFilter('All');
        }
    }, [searchParams]);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
    const [statusModalOrderId, setStatusModalOrderId] = useState<string | null>(null);

    const [transferModalOrderId, setTransferModalOrderId] = useState<string | null>(null);
    const [showBulkStatusModal, setShowBulkStatusModal] = useState(false);

    const [connectedCompanies, setConnectedCompanies] = useState<string[]>(() => {
        const saved = localStorage.getItem('connectedDeliveryCompanies');
        return saved ? JSON.parse(saved) : ['yalidine'];
    });

    useEffect(() => {
        const handleStorageChange = () => {
            const saved = localStorage.getItem('connectedDeliveryCompanies');
            if (saved) setConnectedCompanies(JSON.parse(saved));
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Column Customization
    const { getColumns, updateColumns } = useColumnCustomization();

    const defaultColumns: ColumnConfig[] = useMemo(() => [
        { id: 'checkbox', label: '', visible: true, order: 0, width: '40px' },
        { id: 'orderNumber', label: t('orders_page.order_number', { defaultValue: 'Order Number' }), visible: true, order: 1 },
        { id: 'products', label: t('orders_page.products', { defaultValue: 'Products' }), visible: true, order: 2 },
        { id: 'fullName', label: t('orders_page.full_name', { defaultValue: 'Full Name' }), visible: true, order: 3 },
        { id: 'wilaya', label: t('orders_page.wilaya', { defaultValue: 'Wilaya' }), visible: true, order: 4 },
        { id: 'commune', label: t('orders_page.commune', { defaultValue: 'Commune' }), visible: true, order: 4 },
        { id: 'phone', label: t('orders_page.phone', { defaultValue: 'Phone N' }), visible: true, order: 5 },
        { id: 'address', label: t('orders_page.address', { defaultValue: 'Address' }), visible: true, order: 6 },
        { id: 'deliveryType', label: t('orders_page.delivery_type', { defaultValue: 'Delivery Type' }), visible: true, order: 8 },
        { id: 'status', label: t('orders_page.order_state', { defaultValue: 'Status' }), visible: true, order: 9 },
        { id: 'price', label: t('orders_page.total_price', { defaultValue: 'Price' }), visible: true, order: 10 },
        { id: 'date', label: t('orders_page.received_on', { defaultValue: 'Date' }), visible: true, order: 11 },
        { id: 'whatsapp', label: t('orders_page.whatsapp', { defaultValue: 'WhatsApp' }), visible: true, order: 12 },
        { id: 'transfer', label: t('orders_page.transfer', { defaultValue: 'Transfer' }), visible: true, order: 13 }
    ], [t]);

    // Sync columns: Ensure defaults are set or updated
    useEffect(() => {
        const savedColumns = getColumns('orders');
        if (savedColumns.length > 0) {
            // Filter out any saved columns that strictly don't exist in defaultColumns anymore (by ID)
            // This fixes issues where ID changes (e.g. order_number -> orderNumber) cause duplicates
            const defaultColumnIds = new Set(defaultColumns.map(c => c.id));
            const validSavedColumns = savedColumns.filter(c => defaultColumnIds.has(c.id));

            const savedIds = new Set(validSavedColumns.map(c => c.id));
            const missingColumns = defaultColumns.filter(c => !savedIds.has(c.id));

            // Update labels for existing columns
            const updatedSavedColumns = validSavedColumns.map(savedCol => {
                const defaultCol = defaultColumns.find(d => d.id === savedCol.id);
                // Preserve order and visibility from saved, but update label/width/others if needed
                if (defaultCol && defaultCol.label !== savedCol.label) {
                    return { ...savedCol, label: defaultCol.label };
                }
                return savedCol;
            });

            // Check if we need to update
            const hasChanges =
                savedColumns.length !== validSavedColumns.length || // We removed stale columns
                missingColumns.length > 0 || // We have new columns
                JSON.stringify(updatedSavedColumns) !== JSON.stringify(validSavedColumns); // Labels changed

            if (hasChanges) {
                updateColumns('orders', [...updatedSavedColumns, ...missingColumns]);
            }
        } else {
            // Initialize with default columns if empty
            updateColumns('orders', defaultColumns);
        }
    }, [getColumns, updateColumns, defaultColumns]);

    const columns = useMemo(() => {
        const savedColumns = getColumns('orders');
        if (savedColumns.length > 0) {
            return savedColumns.sort((a, b) => a.order - b.order);
        }
        return defaultColumns;
    }, [getColumns, defaultColumns]);

    const visibleColumns = useMemo(() => columns.filter(col => col.visible), [columns]);



    // Create order form
    const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [customerAddress, setCustomerAddress] = useState({
        phone: '', wilaya: '', commune: '', address: '', shippingType: 'home'
    });
    const [orderStatus, setOrderStatus] = useState<OrderStatus>('Pending');
    const [orderNotes, setOrderNotes] = useState('');
    const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);

    useEffect(() => { fetchOrders(); }, []);
    useEffect(() => { if (showModal) fetchProducts(); }, [showModal]);

    const fetchOrders = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*, products(image_url))')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching orders:', error);
        } else if (data) {
            console.log('Fetched Orders:', data);
            const mappedOrders: Order[] = data.map(o => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const firstItemWithImage = o.order_items?.find((item: any) => item.products?.image_url);
                return {
                    id: o.id,
                    orderNumber: o.order_number,
                    customerName: o.customer_name,
                    customerPhone: o.customer_phone,
                    imageUrl: firstItemWithImage?.products?.image_url,
                    date: o.created_at ? o.created_at.split('T')[0] : '',
                    amount: o.total_amount,
                    status: o.status,
                    wilaya: o.wilaya,
                    commune: o.commune,
                    shipping_address: o.shipping_address,
                    shipping_type: o.shipping_type,
                    delivery_company: o.delivery_company,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    items: o.order_items?.map((item: any) => ({
                        productId: item.product_id,
                        productName: item.product_title,
                        quantity: item.quantity,
                        price: item.price,
                        size: item.size,
                        color: item.color,
                        imageUrl: item.products?.image_url
                    })) || [],
                    notes: o.notes
                };
            });
            setOrders(mappedOrders);
        }
        setLoading(false);
    };

    const fetchProducts = async () => {
        const { data } = await supabase.from('products').select('id, title, price, stock_quantity, sizes, colors, image_url');
        if (data) setAvailableProducts(data);
    };

    // Status counts for summary bar
    const statusCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        ALL_STATUSES.forEach(s => { counts[s] = 0; });
        orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });
        return counts;
    }, [orders]);

    // Filtered orders
    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const matchesSearch = !searchTerm ||
                (order.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                (order.orderNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                (order.customerPhone || '').includes(searchTerm);
            const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
            const matchesDateFrom = !dateFrom || order.date >= dateFrom;
            const matchesDateTo = !dateTo || order.date <= dateTo;
            return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
        });
    }, [orders, searchTerm, statusFilter, dateFrom, dateTo]);

    // Pagination
    const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
    const paginatedOrders = filteredOrders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const paginationStart = filteredOrders.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const paginationEnd = Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length);

    // Order form helpers
    const addItemToOrder = () => {
        if (availableProducts.length === 0) return;
        const product = availableProducts[0];
        setSelectedItems([...selectedItems, {
            productId: product.id, productName: product.title, price: product.price, quantity: 1,
            size: product.sizes?.[0], color: product.colors?.[0], imageUrl: product.image_url
        }]);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateItem = (index: number, field: keyof OrderItem, value: any) => {
        const newItems = [...selectedItems];
        if (field === 'productId') {
            const product = availableProducts.find(p => p.id === value);
            if (product) {
                newItems[index] = { ...newItems[index], productId: product.id, productName: product.title, price: product.price, size: product.sizes?.[0], color: product.colors?.[0], imageUrl: product.image_url };
            }
        } else {
            newItems[index] = { ...newItems[index], [field]: value };
        }
        setSelectedItems(newItems);
    };

    const removeItem = (index: number) => setSelectedItems(selectedItems.filter((_, i) => i !== index));

    const calculateSubtotal = () => selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const calculateShipping = () => {
        const subtotal = calculateSubtotal();
        if (settings.freeShippingEnabled && subtotal >= settings.freeShippingThreshold) return 0;
        if (settings.shipping_rate_type === 'fixed') {
            const fixedHome = settings.fixed_shipping_rate ?? settings.flatRateShipping;
            const fixedStop = settings.fixed_shipping_rate_desk ?? settings.flatRateShippingDesk ?? fixedHome;

            if (customerAddress.shippingType === 'stop') return fixedStop;
            return fixedHome;
        }

        let rate = settings.flatRateShipping;
        if (customerAddress.wilaya && settings.wilayaShippingRates?.[customerAddress.wilaya]) {
            const specificRate = settings.wilayaShippingRates[customerAddress.wilaya];
            if (typeof specificRate === 'number') { rate = specificRate; }
            else { rate = customerAddress.shippingType === 'stop' ? (specificRate.desk ?? settings.flatRateShippingDesk ?? settings.flatRateShipping) : (specificRate.home ?? settings.flatRateShipping); }
        } else {
            // Default fallbacks if no wilaya match
            if (customerAddress.shippingType === 'stop') {
                rate = settings.flatRateShippingDesk ?? settings.flatRateShipping;
            }
        }
        return rate;
    };

    const currentShippingRates = useMemo(() => {
        // If shipping type is fixed, use the fixed rate for both
        if (settings.shipping_rate_type === 'fixed') {
            const home = settings.fixed_shipping_rate ?? settings.flatRateShipping;
            const stop = settings.fixed_shipping_rate_desk ?? settings.flatRateShippingDesk ?? home;
            return { home, stop };
        }

        // Otherwise (wilaya based), calculate per wilaya
        let home = settings.flatRateShipping;
        let stop = settings.flatRateShippingDesk ?? settings.flatRateShipping;

        if (customerAddress.wilaya && settings.wilayaShippingRates?.[customerAddress.wilaya]) {
            const rate = settings.wilayaShippingRates[customerAddress.wilaya];
            if (typeof rate === 'number') {
                home = rate;
                stop = rate;
            } else {
                home = rate.home ?? settings.flatRateShipping;
                stop = rate.desk ?? settings.flatRateShippingDesk ?? settings.flatRateShipping;
            }
        }
        return { home, stop };
    }, [customerAddress.wilaya, settings]);

    const calculateTotal = () => calculateSubtotal() + calculateShipping();

    const handleCreateOrder = async () => {
        if (!customerName) return;
        const total = calculateTotal();

        try {
            if (editingOrderId) {
                // Update existing order
                const { error: orderError } = await supabase.from('orders').update({
                    customer_name: customerName,
                    customer_phone: customerAddress.phone,
                    wilaya: customerAddress.wilaya,
                    commune: customerAddress.commune,
                    shipping_address: customerAddress.address,
                    shipping_type: customerAddress.shippingType,
                    total_amount: total,
                    status: orderStatus === 'Confirmed' ? 'Preparation' : orderStatus,
                    notes: orderNotes
                }).eq('id', editingOrderId);

                if (orderError) throw orderError;

                // Replace items (simpler than syncing)
                const { error: deleteError } = await supabase.from('order_items').delete().eq('order_id', editingOrderId);
                if (deleteError) throw deleteError;

                if (selectedItems.length > 0) {
                    const { error: itemsError } = await supabase.from('order_items').insert(selectedItems.map(item => ({
                        order_id: editingOrderId,
                        product_id: item.productId,
                        product_title: item.productName,
                        quantity: item.quantity,
                        price: item.price,
                        size: item.size || null,
                        color: item.color || null
                    })));
                    if (itemsError) throw itemsError;
                }

                toast(t('orders.update_success', { defaultValue: 'Order updated successfully' }), 'success');
            } else {
                // Create new order
                let nextNumber = settings.startingOrderNumber;
                if (orders.length > 0) {
                    const numberPart = orders[0].orderNumber.replace(settings.orderPrefix, '').replace(settings.orderSuffix, '');
                    const parsed = parseInt(numberPart, 10);
                    nextNumber = !isNaN(parsed) ? Math.max(settings.startingOrderNumber, parsed + 1) : settings.startingOrderNumber + orders.length;
                }
                const orderNumber = `${settings.orderPrefix}${nextNumber.toString().padStart(7, '0')}${settings.orderSuffix}`;

                const { data: newOrder, error: orderError } = await supabase.from('orders').insert([{
                    order_number: orderNumber, customer_name: customerName, customer_phone: customerAddress.phone,
                    wilaya: customerAddress.wilaya, commune: customerAddress.commune, shipping_address: customerAddress.address,
                    shipping_type: customerAddress.shippingType, total_amount: total, status: orderStatus === 'Confirmed' ? 'Preparation' : orderStatus,
                    notes: orderNotes
                }]).select().single();
                if (orderError) throw orderError;
                if (selectedItems.length > 0) {
                    const { error: itemsError } = await supabase.from('order_items').insert(selectedItems.map(item => ({
                        order_id: newOrder.id, product_id: item.productId, product_title: item.productName,
                        quantity: item.quantity, price: item.price, size: item.size || null, color: item.color || null
                    })));
                    if (itemsError) throw itemsError;
                }
                toast(t('orders.create_order') + ' ✓', 'success');
            }
            await fetchOrders();
            resetForm();
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('Failed to save order:', error);
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const resetForm = () => {
        setCustomerName('');
        setCustomerAddress({ phone: '', wilaya: '', commune: '', address: '', shippingType: 'home' });
        setOrderStatus('Pending');
        setOrderNotes('');
        setSelectedItems([]);
        setEditingOrderId(null);
        setShowModal(false);
    };

    const handleEditOrder = (order: Order) => {
        setEditingOrderId(order.id);
        setCustomerName(order.customerName);
        setCustomerAddress({
            phone: order.customerPhone || '',
            wilaya: order.wilaya || '',
            commune: order.commune || '',
            address: order.shipping_address || '',
            shippingType: (order.shipping_type as 'home' | 'stop') || 'home'
        });
        setOrderStatus(order.status);
        setOrderNotes(order.notes || '');
        setSelectedItems(order.items.map(item => ({
            ...item,
            size: item.size || undefined,
            color: item.color || undefined
        })));
        setShowModal(true);
    };

    const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
        try {
            // Auto-transition to Preparation when order is confirmed
            const finalStatus = newStatus === 'Confirmed' ? 'Preparation' : newStatus;

            const { error } = await supabase.from('orders').update({ status: finalStatus }).eq('id', orderId);
            if (error) throw error;
            setOrders(orders.map(order => order.id === orderId ? { ...order, status: finalStatus } : order));
            setStatusModalOrderId(null);
            toast(t('orders.status') + ' ✓', 'success');
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleTransferOrder = async (orderId: string, company: any) => {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        try {
            // Check if automation is possible
            const integration = settings.deliveryIntegrations?.[company.id];

            if (integration?.connected) {
                toast(`Connecting to ${company.name} API...`, 'info');

                // Debug: Log shipping type
                console.log('Order shipping_type:', order.shipping_type);
                console.log('Order full data:', order);

                // Check multiple possible values for stop desk
                const isStopDesk = order.shipping_type === 'stop' ||
                    order.shipping_type === 'stop_desk' ||
                    order.shipping_type === 'stopdesk';

                await deliveryService.transferOrder(company.id, integration.credentials, {
                    orderNumber: order.orderNumber,
                    customerName: order.customerName,
                    customerPhone: order.customerPhone || '',
                    wilaya: order.wilaya || '',
                    commune: order.commune || '',
                    address: order.shipping_address || order.notes || '',
                    amount: order.amount,
                    items: order.items,
                    isStopDesk: isStopDesk
                });
            }

            const { error } = await supabase
                .from('orders')
                .update({ delivery_company: company.name, status: 'Processing' })
                .eq('id', orderId);

            if (error) throw error;

            setOrders(orders.map(o => o.id === orderId ? { ...o, delivery_company: company.name, status: 'Processing' } : o));
            toast(`Order successfully transferred to ${company.name}`, 'success');
            setTransferModalOrderId(null);
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            console.error('Failed to transfer order:', error);
            toast(`Error: ${error.message}${error.message?.includes('CORS') ? ' (Check browser console)' : ''}`, 'error');
        }
    };

    const handleDeleteOrder = async (orderId: string) => {
        if (!confirm('Delete this order?')) return;
        try {
            await supabase.from('order_items').delete().eq('order_id', orderId);
            await supabase.from('orders').delete().eq('id', orderId);
            setOrders(orders.filter(order => order.id !== orderId));
            setStatusModalOrderId(null);
            if (selectedOrderIds.includes(orderId)) {
                setSelectedOrderIds(prev => prev.filter(id => id !== orderId));
            }
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(t('orders.confirm_delete_selected', { defaultValue: `Delete ${selectedOrderIds.length} selected orders?` }))) return;
        try {
            await supabase.from('order_items').delete().in('order_id', selectedOrderIds);
            await supabase.from('orders').delete().in('id', selectedOrderIds);
            setOrders(orders.filter(o => !selectedOrderIds.includes(o.id)));
            setSelectedOrderIds([]);
            toast(t('orders.bulk_delete_success', { defaultValue: 'Orders deleted successfully' }), 'success');
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleBulkStatusChange = async (newStatus: OrderStatus) => {
        try {
            const finalStatus = newStatus === 'Confirmed' ? 'Preparation' : newStatus;
            const { error } = await supabase.from('orders').update({ status: finalStatus }).in('id', selectedOrderIds);
            if (error) throw error;
            setOrders(orders.map(o => selectedOrderIds.includes(o.id) ? { ...o, status: finalStatus } : o));
            setSelectedOrderIds([]);
            setShowBulkStatusModal(false);
            toast(t('orders.bulk_status_success', { defaultValue: 'Status updated successfully' }), 'success');
        } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            toast(`Error: ${error.message}`, 'error');
        }
    };

    const handleBulkPrint = () => {
        // Placeholder for bulk print functionality
        toast(t('orders.bulk_print_info', { defaultValue: `Printing ${selectedOrderIds.length} orders...` }), 'info');
        // Logic to generate PDF or open print window for selected orders would go here
    };

    const handleExport = () => {
        if (orders.length === 0) return;
        exportToCSV(orders.map(order => ({
            'Order Number': order.orderNumber, 'Date': order.date, 'Customer': order.customerName,
            'Phone': order.customerPhone || '', 'Amount': order.amount, 'Status': order.status,
            'Wilaya': order.wilaya || '', 'Commune': order.commune || '', 'Notes': order.notes || ''
        })), `orders_export_${new Date().toISOString().split('T')[0]}`);
    };

    const formatWhatsAppNumber = (phone: string) => {
        let cleaned = phone.replace(/\D/g, '');
        if (cleaned.startsWith('0')) cleaned = '213' + cleaned.slice(1);
        if (!cleaned.startsWith('213')) cleaned = '213' + cleaned;
        return cleaned;
    };

    const getStatusLabel = (status: string) => t(`orders.${status.toLowerCase()}`, { defaultValue: status });

    // Helper for executing bulk selection
    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const newSelected = new Set(selectedOrderIds);
            paginatedOrders.forEach(order => newSelected.add(order.id));
            setSelectedOrderIds(Array.from(newSelected));
        } else {
            const pageOrderIds = new Set(paginatedOrders.map(o => o.id));
            setSelectedOrderIds(selectedOrderIds.filter(id => !pageOrderIds.has(id)));
        }
    };

    const handleSelectOrder = (orderId: string, checked: boolean) => {
        if (checked) {
            setSelectedOrderIds(prev => [...prev, orderId]);
        } else {
            setSelectedOrderIds(prev => prev.filter(id => id !== orderId));
        }
    };

    // Helper function to render table cells based on column
    const renderOrderCell = (column: ColumnConfig, order: Order) => {
        const isResponsive = column.id === 'location' || column.id === 'date';
        const hiddenClass = isResponsive ? (column.id === 'location' ? 'hidden lg:table-cell' : 'hidden xl:table-cell') : '';

        switch (column.id) {
            case 'checkbox':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <input
                            type="checkbox"
                            className="rounded border-gray-300"
                            checked={selectedOrderIds.includes(order.id)}
                            onChange={(e) => handleSelectOrder(order.id, e.target.checked)}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </td>
                );

            case 'orderNumber':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="flex flex-col gap-0.5">
                            <button onClick={() => navigate(`/orders/${order.id}`)} className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1.5 text-left">
                                {order.orderNumber}
                                <Copy size={12} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(order.orderNumber); toast('Copied!', 'success'); }} />
                            </button>
                            {order.delivery_company && (
                                <span className="text-[10px] text-gray-400 font-medium">{order.delivery_company}</span>
                            )}
                        </div>
                    </td>
                );

            case 'products':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleEditOrder(order); }}
                                    className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden flex items-center justify-center shrink-0 hover:border-blue-400 hover:ring-2 hover:ring-blue-200 transition-all cursor-pointer relative group"
                                    title={t('common.edit', { defaultValue: 'Modifier' })}
                                >
                                    {order.imageUrl ? (
                                        <img src={order.imageUrl} alt="" className="w-full h-full object-cover" />
                                    ) : <Package size={24} className="text-gray-300 group-hover:text-blue-500" />}
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <Pencil size={20} className="text-white drop-shadow-md" />
                                    </div>
                                </button>
                                {order.items.length > 0 && (
                                    <span className="text-sm font-black text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                                        x{order.items.reduce((sum, i) => sum + i.quantity, 0)}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-bold text-gray-800 line-clamp-2 max-w-[180px]">
                                {order.items[0]?.productName}
                            </span>
                        </div>
                    </td>
                );

            case 'fullName':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <span className="text-lg font-bold text-gray-700">{order.customerName}</span>
                    </td>
                );



            case 'wilaya':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                            <MapPin size={13} className="text-gray-400 shrink-0" />
                            <span className="text-sm font-bold text-gray-700">{order.wilaya}</span>
                        </div>
                    </td>
                );

            case 'commune':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <span className="text-sm text-gray-600 font-medium">{order.commune}</span>
                    </td>
                );

            case 'phone':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="flex items-center gap-2 group cursor-pointer" onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(order.customerPhone || ''); toast('Phone copied!', 'success'); }}>
                            <span className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-base font-mono text-gray-800 font-bold group-hover:border-blue-300 group-hover:bg-blue-50 transition-colors">
                                {order.customerPhone}
                            </span>
                            <Copy size={16} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" />
                        </div>
                    </td>
                );

            case 'address':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="max-w-[200px]" title={order.shipping_address}>
                            <span className="text-xs text-gray-500 italic truncate block">
                                {order.shipping_address}
                            </span>
                        </div>
                    </td>
                );

            case 'status':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="relative">
                            <button
                                onClick={(e) => { e.stopPropagation(); setStatusModalOrderId(statusModalOrderId === order.id ? null : order.id); }}
                                className={cn(
                                    "px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all hover:shadow-sm",
                                    STATUS_CONFIG[order.status]?.bgColor,
                                    STATUS_CONFIG[order.status]?.color,
                                    STATUS_CONFIG[order.status]?.borderColor
                                )}
                            >
                                {getStatusLabel(order.status)}
                                <ChevronRight size={12} className="rotate-90" />
                            </button>
                        </div>
                    </td>
                );

            case 'price':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-900">{formatCurrency(order.amount, settings.currency)}</span>
                            <span className="text-[10px] text-gray-500 font-medium">
                                + {formatCurrency(Math.max(0, order.amount - order.items.reduce((acc, i) => acc + i.price * i.quantity, 0)), settings.currency)} {t('orders_page.shipping_label', { defaultValue: 'Livraison' })}
                            </span>
                            {settings.freeShippingEnabled && order.amount >= settings.freeShippingThreshold && (
                                <span className="text-[10px] text-green-600 font-bold flex items-center gap-1">
                                    <Truck size={10} /> {t('orders_page.free_shipping')}
                                </span>
                            )}
                        </div>
                    </td>
                );

            case 'date':
                return (
                    <td key={column.id} className={cn("px-4 py-3", hiddenClass)}>
                        <span className="text-xs text-gray-500 font-medium">
                            {new Date(order.date).toLocaleDateString(i18n.language, { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </td>
                );

            case 'whatsapp':
                return (
                    <td key={column.id} className="px-4 py-3">
                        {order.customerPhone && (
                            <a
                                href={`https://wa.me/${formatWhatsAppNumber(order.customerPhone)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
                                onClick={e => e.stopPropagation()}
                                title="Whatsapp"
                            >
                                <Phone size={16} />
                            </a>
                        )}
                    </td>
                );

            case 'transfer':
                return (
                    <td key={column.id} className="px-4 py-3">
                        <button
                            onClick={(e) => { e.stopPropagation(); setTransferModalOrderId(order.id); }}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all hover:shadow-sm",
                                order.delivery_company
                                    ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-indigo-50 hover:text-indigo-600"
                            )}
                        >
                            <Send size={12} className={order.delivery_company ? "text-indigo-500" : "text-gray-400"} />
                            {order.delivery_company || t('orders_page.transfer_btn', { defaultValue: 'Transférer' })}
                        </button>
                    </td>
                );

            case 'deliveryType':
                const isStopDesk = order.shipping_type === 'stop' || order.shipping_type === 'stop_desk' || order.shipping_type === 'stopdesk';
                return (
                    <td key={column.id} className="px-4 py-3">
                        <span className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm transition-transform hover:scale-105",
                            isStopDesk
                                ? "bg-blue-50/80 text-blue-600 border-blue-200"
                                : "bg-emerald-50/80 text-emerald-600 border-emerald-200"
                        )}>
                            {isStopDesk ? <Package size={12} className="stroke-[3]" /> : <Home size={12} className="stroke-[3]" />}
                            {isStopDesk ? 'Stop Desk' : 'Home'}
                        </span>
                    </td>
                );

            default:
                return null;
        }
    };


    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5 p-1 md:p-2">

            {/* ─── Status Summary Bar ─── */}
            <div className="overflow-x-auto pb-2">
                <div className="flex items-center gap-2 min-w-max pb-1">
                    <span className="text-sm font-bold text-gray-600 mr-1 shrink-0">{t('orders_page.order_status', { defaultValue: 'Résumé des commandes' })}</span>
                    <button
                        onClick={() => setStatusFilter('All')}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap",
                            statusFilter === 'All'
                                ? "bg-gray-900 text-white border-gray-900 ring-2 ring-offset-1 ring-current/20 scale-105"
                                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:scale-105"
                        )}
                    >
                        {t('common.all')} ({orders.length}) <Activity size={16} />
                    </button>
                    {ALL_STATUSES.map(status => {
                        const cfg = STATUS_CONFIG[status];
                        const count = statusCounts[status] || 0;
                        const isActive = statusFilter === status;
                        return (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(isActive ? 'All' : status)}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap",
                                    isActive
                                        ? `${cfg.chipBg} ${cfg.chipText} ${cfg.borderColor} ring-2 ring-offset-1 ring-current/20 scale-105`
                                        : `bg-white ${cfg.chipText} ${cfg.borderColor} hover:${cfg.chipBg} hover:scale-105`
                                )}
                            >
                                {getStatusLabel(status)} ({count}) {cfg.icon}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ─── Filters Section ─── */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-4">
                <h3 className="text-sm font-bold text-gray-500">{t('orders_page.all_statuses', { defaultValue: 'Filtres' })}</h3>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {/* Status Filter */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">{t('orders_page.order_state', { defaultValue: 'État de commande' })}</label>
                        <select
                            value={statusFilter}
                            onChange={e => { setStatusFilter(e.target.value as OrderStatus | 'All'); setCurrentPage(1); }}
                            className="w-full h-10 bg-white border border-gray-200 rounded-lg px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        >
                            <option value="All">{t('orders_page.all_statuses', { defaultValue: 'tous' })}</option>
                            {ALL_STATUSES.map(s => (
                                <option key={s} value={s}>{getStatusLabel(s)}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date From */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">{t('orders_page.sort.date_oldest', { defaultValue: 'Date de début' })}</label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={e => { setDateFrom(e.target.value); setCurrentPage(1); }}
                            className="w-full h-10 bg-white border border-gray-200 rounded-lg px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>

                    {/* Date To */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">{t('orders_page.sort.date_newest', { defaultValue: 'Date de fin' })}</label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={e => { setDateTo(e.target.value); setCurrentPage(1); }}
                            className="w-full h-10 bg-white border border-gray-200 rounded-lg px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>

                    {/* Search */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">{t('common.search', { defaultValue: 'Rechercher' })}</label>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                placeholder={t('orders.search', { defaultValue: 'Rechercher par numéro de commande, nom...' })}
                                value={searchTerm}
                                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                className="w-full h-10 bg-white border border-gray-200 rounded-lg pl-9 pr-3 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Header Row ─── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-xl font-black text-gray-900">{t('common.orders')}</h1>
                <div className="flex items-center gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0 w-full md:w-auto scrollbar-none">
                    <Button variant="secondary" size="sm" className="gap-2 border-gray-200 text-gray-600 rounded-xl shrink-0" onClick={handleExport}>
                        <Download size={16} /> <span className="hidden sm:inline">{t('orders_page.export')}</span>
                    </Button>
                    <Button variant="secondary" size="sm" className="gap-2 border-gray-200 text-gray-600 rounded-xl shrink-0" onClick={() => navigate('/analytics')}>
                        <BarChart2 size={16} /> <span className="hidden sm:inline">{t('orders_page.admin_stats')}</span>
                    </Button>
                    <ColumnCustomizer tableName="orders" defaultColumns={defaultColumns} />
                    <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl border-none shadow-md shadow-blue-600/20 shrink-0" onClick={() => setShowModal(true)}>
                        <Plus size={16} strokeWidth={3} /> {t('orders.create_order')}
                    </Button>
                </div>
            </div>

            <GoogleSheetsSync
                data={orders}
                dataType="orders"
                onSync={() => { }}
            />

            {/* ─── Orders Table ─── */}
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden">
                {/* Pagination top */}
                <div className="flex items-center justify-end px-4 py-2 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500">
                            {t('orders_page.pagination_info', { start: paginationStart, end: paginationEnd, total: filteredOrders.length, defaultValue: `${paginationStart}-${paginationEnd} / ${filteredOrders.length}` })}
                        </span>
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30">
                            <ChevronLeft size={16} />
                        </button>
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/70 border-b border-gray-100">
                                {visibleColumns.map(column => {
                                    if (column.id === 'checkbox') {
                                        const allSelected = paginatedOrders.length > 0 && paginatedOrders.every(o => selectedOrderIds.includes(o.id));
                                        const isIndeterminate = paginatedOrders.some(o => selectedOrderIds.includes(o.id)) && !allSelected;
                                        return (
                                            <th key={column.id} className="px-4 py-3 text-[11px] font-black text-gray-400 uppercase tracking-widest w-8">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300"
                                                    checked={allSelected}
                                                    ref={input => { if (input) input.indeterminate = isIndeterminate; }}
                                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                                />
                                            </th>
                                        );
                                    }

                                    const isResponsive = column.id === 'location' || column.id === 'date';
                                    const hiddenClass = isResponsive ? (column.id === 'location' ? 'hidden lg:table-cell' : 'hidden xl:table-cell') : '';

                                    return (
                                        <th
                                            key={column.id}
                                            className={cn("px-4 py-3 text-[11px] font-black text-gray-400 uppercase tracking-widest", hiddenClass)}
                                            style={column.width ? { width: column.width } : undefined}
                                        >
                                            {column.label}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i}><td colSpan={visibleColumns.length} className="p-4"><Skeleton className="h-14 w-full rounded-xl" /></td></tr>
                                ))
                            ) : paginatedOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={visibleColumns.length} className="py-20 text-center">
                                        <ShoppingBag size={48} className="mx-auto text-gray-200 mb-3" />
                                        <p className="text-gray-400 font-bold">{t('orders.no_orders')}</p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedOrders.map(order => (
                                    <tr key={order.id} className="group hover:bg-blue-50/30 transition-colors">
                                        {visibleColumns.map(column => renderOrderCell(column, order))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination bottom */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
                        <ChevronLeft size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500">
                            {t('orders_page.pagination_info', { start: paginationStart, end: paginationEnd, total: filteredOrders.length, defaultValue: `${paginationStart}-${paginationEnd} / ${filteredOrders.length}` })}
                        </span>
                    </div>
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 text-gray-500">
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4 pb-20">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
                            <div className="flex justify-between">
                                <Skeleton className="h-6 w-24 rounded-lg" />
                                <Skeleton className="h-6 w-16 rounded-full" />
                            </div>
                            <div className="flex gap-3">
                                <Skeleton className="w-16 h-16 rounded-xl shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-4 w-3/4 rounded-lg" />
                                    <Skeleton className="h-3 w-1/2 rounded-lg" />
                                </div>
                            </div>
                        </div>
                    ))
                ) : paginatedOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                        <ShoppingBag size={40} className="mx-auto text-gray-200 mb-2" />
                        <p className="text-gray-400 font-bold text-sm">{t('orders.no_orders')}</p>
                    </div>
                ) : (
                    paginatedOrders.map(order => (
                        <div
                            key={order.id}
                            className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm"
                            onClick={() => navigate(`/orders/${order.id}`)}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-black text-gray-900">#{order.orderNumber}</span>
                                        <span className="text-xs text-gray-400 font-medium">
                                            {new Date(order.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                                        </span>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setStatusModalOrderId(statusModalOrderId === order.id ? null : order.id); }}
                                        className={cn(
                                            "px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 transition-all w-fit",
                                            STATUS_CONFIG[order.status]?.bgColor,
                                            STATUS_CONFIG[order.status]?.color,
                                            STATUS_CONFIG[order.status]?.borderColor
                                        )}
                                    >
                                        {STATUS_CONFIG[order.status]?.icon}
                                        {getStatusLabel(order.status)}
                                        <ChevronRight size={10} className="rotate-90 opacity-50" />
                                    </button>
                                </div>
                                <div className="text-right">
                                    <span className="block font-black text-gray-900">{formatCurrency(order.amount, settings.currency)}</span>
                                    <span className="text-[10px] text-gray-500 font-medium block">
                                        + {formatCurrency(Math.max(0, order.amount - order.items.reduce((acc, i) => acc + i.price * i.quantity, 0)), settings.currency)} {t('orders_page.shipping_label', { defaultValue: 'Livraison' })}
                                    </span>
                                    {order.delivery_company && (
                                        <span className="text-[10px] text-gray-400 flex items-center justify-end gap-1 mt-0.5">
                                            <Truck size={10} /> {order.delivery_company}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="py-3 border-t border-b border-gray-50 flex gap-3">
                                <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 shrink-0">
                                    {order.imageUrl ? (
                                        <img src={order.imageUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                                    ) : <Package size={20} className="text-gray-300" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold text-gray-800 line-clamp-1">
                                        {order.items[0]?.productName || order.customerName}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold">
                                            {order.items.reduce((acc, i) => acc + i.quantity, 0)} items
                                        </span>
                                        {order.customerPhone && (
                                            <a
                                                href={`https://wa.me/${formatWhatsAppNumber(order.customerPhone)}`}
                                                onClick={(e) => e.stopPropagation()}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-[10px] bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-bold flex items-center gap-1"
                                            >
                                                <Phone size={10} /> WhatsApp
                                            </a>
                                        )}
                                    </div>
                                    <div className="text-[11px] text-gray-400 mt-1 truncate">
                                        {order.wilaya} • {order.commune}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-3">

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="flex-1 h-9 text-xs"
                                    onClick={(e) => { e.stopPropagation(); setStatusModalOrderId(order.id); }}
                                >
                                    <Pencil size={14} className="mr-1" /> {t('orders_page.edit_status', { defaultValue: 'Statut' })}
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className={cn(
                                        "flex-1 h-9 text-xs",
                                        order.delivery_company
                                            ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-indigo-50 hover:text-indigo-600"
                                    )}
                                    onClick={(e) => { e.stopPropagation(); setTransferModalOrderId(order.id); }}
                                >
                                    <Send size={14} className={cn("mr-1", order.delivery_company ? "text-indigo-500" : "text-gray-400")} />
                                    {order.delivery_company || t('orders_page.transfer_btn', { defaultValue: 'Transférer' })}
                                </Button>
                            </div>
                        </div>
                    ))
                )}

                {/* Mobile Pagination */}
                <div className="flex items-center justify-between pt-2 px-1">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage <= 1}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-50"
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <span className="text-xs font-bold text-gray-500">
                        {currentPage} / {totalPages || 1}
                    </span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage >= totalPages}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-50"
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            {/* ─── Status Update Modal ─── */}
            <AnimatePresence>
                {statusModalOrderId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setStatusModalOrderId(null)}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100">
                                <h3 className="text-base font-bold text-gray-900">{t('orders_page.change_status', { defaultValue: 'Mettre à jour l\'état' })}</h3>
                            </div>
                            <div className="p-2 max-h-[60vh] overflow-y-auto">
                                {ALL_STATUSES.map(status => {
                                    const cfg = STATUS_CONFIG[status];
                                    const currentOrder = orders.find(o => o.id === statusModalOrderId);
                                    const isCurrentStatus = currentOrder?.status === status;
                                    return (
                                        <button
                                            key={status}
                                            onClick={() => handleStatusChange(statusModalOrderId, status)}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all",
                                                isCurrentStatus ? `${cfg.bgColor} ${cfg.borderColor} border` : "hover:bg-gray-50"
                                            )}
                                        >
                                            <span className={cn("text-base", cfg.color)}>{cfg.icon}</span>
                                            <span className={cn("text-sm font-bold", cfg.color)}>{getStatusLabel(status)}</span>
                                            {isCurrentStatus && <CheckCircle2 size={16} className="ml-auto text-green-500" />}
                                        </button>
                                    );
                                })}

                                {/* Delete */}
                                <div className="border-t border-gray-100 mt-2 pt-2 px-2 pb-1">
                                    <button
                                        onClick={() => handleDeleteOrder(statusModalOrderId)}
                                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-red-50 transition-all text-red-600"
                                    >
                                        <Trash2 size={16} />
                                        <span className="text-sm font-bold">{t('common.delete')}</span>
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 border-t border-gray-100 flex justify-end">
                                <Button variant="secondary" size="sm" onClick={() => setStatusModalOrderId(null)} className="rounded-xl px-6 font-bold uppercase text-xs tracking-wider">
                                    {t('common.close', { defaultValue: 'FERMER' })}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ─── Transfer Order Modal ─── */}
            <AnimatePresence>
                {transferModalOrderId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setTransferModalOrderId(null)}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-base font-bold text-gray-900">{t('orders_page.select_delivery_company', { defaultValue: 'Sélectionner une société de livraison' })}</h3>
                                <button onClick={() => setTransferModalOrderId(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X size={20} className="text-gray-400" />
                                </button>
                            </div>
                            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
                                {[...ALL_COMPANIES].sort((a, b) => {
                                    const aConn = connectedCompanies.includes(a.id);
                                    const bConn = connectedCompanies.includes(b.id);
                                    if (aConn && !bConn) return -1;
                                    if (!aConn && bConn) return 1;
                                    return 0;
                                }).map((company: any) => {
                                    const isConnected = connectedCompanies.includes(company.id);
                                    return (
                                        <button
                                            key={company.id}
                                            onClick={() => handleTransferOrder(transferModalOrderId, company)}
                                            className={cn(
                                                "flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all group relative overflow-hidden shadow-sm",
                                                isConnected
                                                    ? "border-emerald-500/30 bg-emerald-50/10 hover:border-emerald-500 hover:bg-emerald-50/20"
                                                    : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/20"
                                            )}
                                        >
                                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${company.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 ring-4 ring-white dark:ring-slate-800 relative`}>
                                                {company.logoUrl ? (
                                                    <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover rounded-2xl" />
                                                ) : (
                                                    <span className="text-white text-2xl font-black">{company.name.charAt(0)}</span>
                                                )}
                                                {isConnected && (
                                                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-lg z-10">
                                                        <Zap size={10} className="text-white fill-white" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs font-black text-slate-800 dark:text-white truncate max-w-[100px]">{company.name}</p>
                                                <div className="flex items-center justify-center gap-1">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{company.type}</p>
                                                    {isConnected && <span className="text-[8px] font-black text-emerald-500 uppercase tracking-tight">Active</span>}
                                                </div>
                                            </div>

                                            <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Send size={10} className={isConnected ? "text-emerald-500" : "text-indigo-500"} />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Activity size={12} className="text-emerald-500" /> {t('orders_page.assign_now', { defaultValue: 'Assignation immédiate' })}
                                </p>
                                <Button variant="secondary" size="sm" onClick={() => setTransferModalOrderId(null)} className="rounded-xl px-4 font-black uppercase text-[10px] tracking-wider border-none bg-white dark:bg-slate-800 shadow-sm">
                                    {t('common.cancel')}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ─── Create Order Modal ─── */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={resetForm} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                            <div className="p-5 border-b flex justify-between items-center">
                                <h2 className="text-lg font-black">{editingOrderId ? t('orders.edit_order', { defaultValue: 'Modifier la commande' }) : t('orders.create_order')}</h2>
                                <button onClick={resetForm} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                            </div>
                            <div className="p-6 overflow-y-auto space-y-6">
                                <AlgeriaAddressForm
                                    onChange={(data) => {
                                        setCustomerName(data.fullName);
                                        setCustomerAddress({ phone: data.phone, wilaya: data.wilaya, commune: data.commune, address: data.address, shippingType: data.shippingType });
                                    }}
                                    initialData={{
                                        fullName: customerName,
                                        phone: customerAddress.phone,
                                        wilaya: customerAddress.wilaya,
                                        commune: customerAddress.commune,
                                        address: customerAddress.address,
                                        shippingType: customerAddress.shippingType as 'home' | 'stop'
                                    }}
                                    shippingRates={currentShippingRates}
                                    currencySymbol={settings.currency}
                                />

                                {/* Order Status */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-bold text-gray-700 mb-2 block">{t('orders_page.order_status')}</label>
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        <select value={orderStatus} onChange={e => setOrderStatus(e.target.value as any)} className="w-full h-10 bg-white border border-gray-200 rounded-lg px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20">
                                            {ALL_STATUSES.map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-bold text-gray-700 mb-2 block">{t('order_details.notes')}</label>
                                        <input
                                            type="text"
                                            placeholder={t('order_details.notes')}
                                            value={orderNotes}
                                            onChange={e => setOrderNotes(e.target.value)}
                                            className="w-full h-10 bg-white border border-gray-200 rounded-lg px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
                                        />
                                    </div>
                                </div>

                                {/* Products */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-sm">{t('common.products')}</h3>
                                        <Button variant="ghost" size="sm" onClick={addItemToOrder} className="text-blue-600 text-xs"><Plus size={14} className="mr-1" /> {t('orders_page.add_item')}</Button>
                                    </div>
                                    {selectedItems.map((item, idx) => (
                                        <div key={idx} className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl">
                                            <div className="w-10 h-10 rounded-lg bg-gray-200 border border-gray-300 overflow-hidden flex items-center justify-center shrink-0">
                                                {item.imageUrl ? (
                                                    <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                                                ) : <Package size={16} className="text-gray-400" />}
                                            </div>
                                            <select className="flex-1 bg-transparent border-none text-sm font-bold outline-none" value={item.productId} onChange={e => updateItem(idx, 'productId', e.target.value)}>
                                                {availableProducts.map(p => <option key={p.id} value={p.id}>{p.title} — {formatCurrency(p.price, settings.currency)}</option>)}
                                            </select>
                                            <input type="number" className="w-16 bg-white border border-gray-200 rounded-lg px-2 py-1 text-center font-bold text-sm" value={item.quantity} onChange={e => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)} />
                                            <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="p-5 border-t bg-gray-50 flex flex-col gap-3">
                                <div className="w-full space-y-1.5">
                                    <div className="flex justify-between items-center text-xs font-bold text-gray-500">
                                        <span>{t('common.products', { defaultValue: 'Produits' })}</span>
                                        <span>{formatCurrency(calculateSubtotal(), settings.currency)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs font-bold text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Truck size={12} />
                                            {t('orders.shipping', { defaultValue: 'Livraison' })}
                                            <span className="text-gray-400 font-normal ml-1">
                                                ({customerAddress.shippingType === 'stop' ? t('orders_page.stop_desk', { defaultValue: 'Stop Desk' }) : t('orders_page.at_home', { defaultValue: 'Domicile' })})
                                            </span>
                                        </span>
                                        <span>{formatCurrency(calculateShipping(), settings.currency)}</span>
                                    </div>
                                </div>

                                <div className="w-full h-px bg-gray-200" />

                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="text-[10px] font-black text-gray-400 uppercase">{t('orders.total')}</span>
                                        <div className="text-2xl font-black text-gray-900 leading-none">{formatCurrency(calculateTotal(), settings.currency)}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="secondary" onClick={resetForm}>{t('common.cancel')}</Button>
                                        <Button onClick={handleCreateOrder} className="bg-blue-600 text-white" disabled={!customerName || selectedItems.length === 0}>
                                            {editingOrderId ? t('common.save', { defaultValue: 'Enregistrer' }) : t('orders.create_order')}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            {/* ─── Bulk Actions Bar ─── */}
            <AnimatePresence>
                {selectedOrderIds.length > 0 && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white border border-gray-200 shadow-xl rounded-full px-6 py-3 flex items-center gap-4 z-40"
                    >
                        <span className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                            {selectedOrderIds.length} {t('common.selected', { defaultValue: 'sélectionné(s)' })}
                        </span>
                        <div className="h-6 w-px bg-gray-200 mx-1" />

                        <button
                            onClick={() => setShowBulkStatusModal(true)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-full text-sm font-bold text-gray-700 transition-colors"
                        >
                            <CheckCircle2 size={16} />
                            <span className="hidden sm:inline">{t('orders_page.change_status', { defaultValue: 'Statut' })}</span>
                        </button>

                        <button
                            onClick={handleBulkPrint}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-full text-sm font-bold text-gray-700 transition-colors"
                        >
                            <Printer size={16} />
                            <span className="hidden sm:inline">{t('common.print', { defaultValue: 'Imprimer' })}</span>
                        </button>

                        <button
                            onClick={handleBulkDelete}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-red-50 text-red-600 rounded-full text-sm font-bold transition-colors"
                        >
                            <Trash2 size={16} />
                            <span className="hidden sm:inline">{t('common.delete', { defaultValue: 'Supprimer' })}</span>
                        </button>

                        <button
                            onClick={() => setSelectedOrderIds([])}
                            className="ml-2 p-1.5 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ─── Bulk Status Modal ─── */}
            <AnimatePresence>
                {showBulkStatusModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowBulkStatusModal(false)}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-5 border-b border-gray-100">
                                <h3 className="text-base font-bold text-gray-900">
                                    {t('orders_page.bulk_status_change', { count: selectedOrderIds.length, defaultValue: `Mettre à jour ${selectedOrderIds.length} commandes` })}
                                </h3>
                            </div>
                            <div className="p-2 max-h-[60vh] overflow-y-auto">
                                {ALL_STATUSES.map(status => {
                                    const cfg = STATUS_CONFIG[status];
                                    return (
                                        <button
                                            key={status}
                                            onClick={() => handleBulkStatusChange(status)}
                                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-gray-50 transition-all"
                                        >
                                            <span className={cn("text-base", cfg.color)}>{cfg.icon}</span>
                                            <span className={cn("text-sm font-bold", cfg.color)}>{getStatusLabel(status)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="p-4 border-t border-gray-100 flex justify-end">
                                <Button variant="secondary" size="sm" onClick={() => setShowBulkStatusModal(false)} className="rounded-xl px-6 font-bold uppercase text-xs tracking-wider">
                                    {t('common.close')}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
