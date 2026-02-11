import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Search,
    Save,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    TrendingUp,
    TrendingDown,
    Package,
    Download,
    Plus,
    Minus,
    History,
    Filter
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';

interface StockItem {
    id: string;
    variantId?: string;
    title: string;
    sku: string;
    currentStock: number;
    newStock: number;
    image?: string;
    isVariant: boolean;
    hasChanged: boolean;
    productTitle?: string;
    category?: string;
}

interface StockStats {
    totalProducts: number;
    lowStock: number;
    outOfStock: number;
    totalValue: number;
    totalUnits: number;
}

export default function StockManager() {
    useTranslation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [items, setItems] = useState<StockItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
    const [stats, setStats] = useState<StockStats>({
        totalProducts: 0,
        lowStock: 0,
        outOfStock: 0,
        totalValue: 0,
        totalUnits: 0
    });

    useEffect(() => {
        fetchStock();
    }, []);

    useEffect(() => {
        calculateStats();
    }, [items]);

    const calculateStats = () => {
        const totalProducts = items.length;
        const lowStock = items.filter(i => i.newStock > 0 && i.newStock <= 10).length;
        const outOfStock = items.filter(i => i.newStock <= 0).length;
        const totalUnits = items.reduce((sum, item) => sum + item.newStock, 0);

        setStats({
            totalProducts,
            lowStock,
            outOfStock,
            totalValue: 0, // Can be calculated if you have price data
            totalUnits
        });
    };

    const fetchStock = async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('title');

            if (error) throw error;

            const stockItems: StockItem[] = [];

            (data as Product[]).forEach(product => {
                if (product.has_variants && product.variants && product.variants.length > 0) {
                    product.variants.forEach(variant => {
                        stockItems.push({
                            id: product.id,
                            variantId: variant.id,
                            title: variant.title,
                            productTitle: product.title,
                            sku: variant.sku || product.sku,
                            currentStock: variant.stock_quantity || 0,
                            newStock: variant.stock_quantity || 0,
                            image: variant.image_url || product.image_url,
                            isVariant: true,
                            hasChanged: false,
                            category: product.category
                        });
                    });
                } else {
                    stockItems.push({
                        id: product.id,
                        title: product.title,
                        sku: product.sku,
                        currentStock: product.stock_quantity || 0,
                        newStock: product.stock_quantity || 0,
                        image: product.image_url,
                        isVariant: false,
                        hasChanged: false,
                        category: product.category
                    });
                }
            });

            setItems(stockItems);
        } catch (error) {
            console.error('Error fetching stock:', error);
            toast('Failed to load stock data', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleStockChange = (index: number, value: string) => {
        const newValue = parseInt(value);
        const validValue = isNaN(newValue) ? 0 : newValue;

        const newItems = [...items];
        newItems[index].newStock = validValue;
        newItems[index].hasChanged = validValue !== newItems[index].currentStock;
        setItems(newItems);
    };

    const quickAdjust = (index: number, delta: number) => {
        const newItems = [...items];
        const newValue = Math.max(0, newItems[index].newStock + delta);
        newItems[index].newStock = newValue;
        newItems[index].hasChanged = newValue !== newItems[index].currentStock;
        setItems(newItems);
    };

    const handleSave = async () => {
        const changedItems = items.filter(item => item.hasChanged);
        if (changedItems.length === 0) return;

        setIsSaving(true);
        try {
            const productIds = Array.from(new Set(changedItems.map(item => item.id)));
            const { data: currentProducts, error: fetchError } = await supabase
                .from('products')
                .select('*')
                .in('id', productIds);

            if (fetchError) throw fetchError;

            const productMap = new Map((currentProducts as Product[])?.map(p => [p.id, p]));

            const updates: Promise<any>[] = [];

            for (const item of changedItems) {
                const product = productMap.get(item.id);
                if (!product) continue;

                if (item.isVariant && item.variantId) {
                    const variants = product.variants || [];
                    const variantIndex = variants.findIndex((v: any) => v.id === item.variantId);

                    if (variantIndex !== -1) {
                        variants[variantIndex].stock_quantity = item.newStock;
                    }
                } else {
                    product.stock_quantity = item.newStock;
                }
            }

            for (const product of productMap.values()) {
                updates.push(
                    supabase
                        .from('products')
                        .update({
                            stock_quantity: product.stock_quantity,
                            variants: product.variants
                        })
                        .eq('id', product.id) as unknown as Promise<any>
                );
            }

            await Promise.all(updates);

            toast(`Updated ${changedItems.length} items successfully`, 'success');
            fetchStock();
        } catch (error) {
            console.error('Error saving stock:', error);
            toast('Failed to save stock updates', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const exportStock = () => {
        const csv = [
            ['SKU', 'Product', 'Variant', 'Category', 'Current Stock', 'Status'].join(','),
            ...items.map(item => [
                item.sku || '',
                item.productTitle || item.title,
                item.isVariant ? item.title : '',
                item.category || '',
                item.newStock,
                item.newStock === 0 ? 'Out of Stock' : item.newStock <= 10 ? 'Low Stock' : 'In Stock'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stock-inventory-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast('Stock inventory exported successfully', 'success');
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.productTitle?.toLowerCase().includes(searchTerm.toLowerCase())) ||
            item.sku.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = filter === 'all'
            ? true
            : filter === 'low'
                ? item.newStock <= 10 && item.newStock > 0
                : item.newStock <= 0;

        return matchesSearch && matchesFilter;
    });

    const changedCount = items.filter(i => i.hasChanged).length;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6 max-w-[1800px] mx-auto">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                            <Package className="text-white" size={24} />
                        </div>
                        Stock Manager
                    </h1>
                    <p className="text-sm text-gray-500 mt-2 ml-15">Centralized inventory control and monitoring</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <Button
                        variant="secondary"
                        onClick={exportStock}
                        className="bg-white hover:bg-gray-50 border border-gray-200 shadow-sm gap-2"
                    >
                        <Download size={16} />
                        <span className="hidden sm:inline">Export CSV</span>
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={fetchStock}
                        disabled={isLoading}
                        className="bg-white hover:bg-gray-50 border border-gray-200 shadow-sm gap-2"
                    >
                        <RefreshCw size={16} className={cn(isLoading && "animate-spin")} />
                        <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || changedCount === 0}
                        className={cn(
                            "transition-all duration-300 shadow-lg gap-2",
                            changedCount > 0
                                ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-indigo-500/30"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed shadow-none"
                        )}
                    >
                        <Save size={16} />
                        Save Changes {changedCount > 0 && `(${changedCount})`}
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Products</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProducts}</p>
                            <p className="text-xs text-gray-400 mt-1">{stats.totalUnits} units total</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                            <Package className="text-blue-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Low Stock</p>
                            <p className="text-3xl font-bold text-amber-600 mt-2">{stats.lowStock}</p>
                            <p className="text-xs text-gray-400 mt-1">≤10 units</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                            <TrendingDown className="text-amber-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Out of Stock</p>
                            <p className="text-3xl font-bold text-red-600 mt-2">{stats.outOfStock}</p>
                            <p className="text-xs text-gray-400 mt-1">Needs restocking</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
                            <AlertCircle className="text-red-600" size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-lg shadow-indigo-500/30 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-indigo-100 uppercase tracking-wider">In Stock</p>
                            <p className="text-3xl font-bold mt-2">{stats.totalProducts - stats.outOfStock}</p>
                            <p className="text-xs text-indigo-100 mt-1">Ready to sell</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by product name, SKU, or variant..."
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full lg:w-auto">
                        <Filter size={18} className="text-gray-400 flex-shrink-0" />
                        <div className="flex gap-2 flex-1 lg:flex-none">
                            {(['all', 'low', 'out'] as const).map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={cn(
                                        "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 capitalize flex-1 lg:flex-none whitespace-nowrap",
                                        filter === f
                                            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30"
                                            : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                    )}
                                >
                                    {f === 'all' ? '📦 All Stock' : f === 'low' ? '⚠️ Low Stock' : '🔴 Out of Stock'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stock Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider">SKU</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider text-center">Stock Level</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase tracking-wider text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {isLoading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-gray-200" />
                                                <div className="space-y-2">
                                                    <div className="h-4 w-32 bg-gray-200 rounded" />
                                                    <div className="h-3 w-24 bg-gray-100 rounded" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                                        <td className="px-6 py-4"><div className="h-4 w-24 bg-gray-200 rounded" /></td>
                                        <td className="px-6 py-4"><div className="h-6 w-24 bg-gray-200 rounded-full" /></td>
                                        <td className="px-6 py-4"><div className="h-10 w-24 bg-gray-200 rounded-lg mx-auto" /></td>
                                        <td className="px-6 py-4"><div className="h-8 w-20 bg-gray-200 rounded-lg mx-auto" /></td>
                                    </tr>
                                ))
                            ) : filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                                                <Package className="text-gray-400" size={32} />
                                            </div>
                                            <div>
                                                <p className="text-gray-900 font-medium">No products found</p>
                                                <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item, _idx) => {
                                    const originalIndex = items.findIndex(i =>
                                        i.id === item.id &&
                                        i.variantId === item.variantId
                                    );

                                    return (
                                        <tr
                                            key={`${item.id}-${item.variantId || 'main'}`}
                                            className={cn(
                                                "hover:bg-gray-50/50 transition-colors group",
                                                item.hasChanged && "bg-indigo-50/30"
                                            )}
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-14 w-14 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0 shadow-sm">
                                                        {item.image ? (
                                                            <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                <Package size={24} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-semibold text-gray-900 truncate">
                                                            {item.productTitle && item.isVariant && (
                                                                <span className="text-gray-500 font-normal">{item.productTitle} / </span>
                                                            )}
                                                            {item.title}
                                                        </div>
                                                        {item.hasChanged && (
                                                            <span className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium mt-1">
                                                                <History size={12} />
                                                                Modified
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600 font-mono bg-gray-50 px-2 py-1 rounded border border-gray-200">
                                                    {item.sku || '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600">
                                                    {item.category || 'Uncategorized'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {item.newStock <= 0 ? (
                                                    <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                                                        <AlertCircle size={14} className="mr-1.5" />
                                                        Out of Stock
                                                    </div>
                                                ) : item.newStock <= 10 ? (
                                                    <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                        <TrendingDown size={14} className="mr-1.5" />
                                                        Low Stock
                                                    </div>
                                                ) : (
                                                    <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                                                        <CheckCircle2 size={14} className="mr-1.5" />
                                                        In Stock
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => quickAdjust(originalIndex, -1)}
                                                        className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center text-gray-600"
                                                        title="Decrease by 1"
                                                    >
                                                        <Minus size={16} />
                                                    </button>
                                                    <Input
                                                        type="number"
                                                        value={item.newStock}
                                                        onChange={(e) => handleStockChange(originalIndex, e.target.value)}
                                                        className={cn(
                                                            "w-20 text-center font-semibold transition-all text-sm",
                                                            item.hasChanged
                                                                ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/50"
                                                                : "border-gray-200"
                                                        )}
                                                        min={0}
                                                    />
                                                    <button
                                                        onClick={() => quickAdjust(originalIndex, 1)}
                                                        className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center text-gray-600"
                                                        title="Increase by 1"
                                                    >
                                                        <Plus size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => quickAdjust(originalIndex, 10)}
                                                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 border border-green-200 text-green-700 text-xs font-semibold transition-all"
                                                        title="Add 10 units"
                                                    >
                                                        +10
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer Info */}
            {filteredItems.length > 0 && (
                <div className="flex items-center justify-between text-sm text-gray-500 px-2">
                    <p>Showing {filteredItems.length} of {items.length} products</p>
                    {changedCount > 0 && (
                        <p className="text-indigo-600 font-medium">
                            {changedCount} unsaved change{changedCount !== 1 ? 's' : ''}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
