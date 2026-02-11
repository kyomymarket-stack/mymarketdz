import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import { Calendar, ChevronDown, ArrowUpRight, ArrowDownRight, RefreshCcw, Package } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';

const salesData = [
    { name: 'Feb 1', sales: 4000 },
    { name: 'Feb 2', sales: 3000 },
    { name: 'Feb 3', sales: 5000 },
    { name: 'Feb 4', sales: 2780 },
    { name: 'Feb 5', sales: 1890 },
    { name: 'Feb 6', sales: 2390 },
    { name: 'Feb 7', sales: 3490 },
];

const sessionsData = [
    { name: 'Feb 1', visitors: 240 },
    { name: 'Feb 2', visitors: 139 },
    { name: 'Feb 3', visitors: 980 },
    { name: 'Feb 4', visitors: 390 },
    { name: 'Feb 5', visitors: 480 },
    { name: 'Feb 6', visitors: 380 },
    { name: 'Feb 7', visitors: 430 },
];

export default function Analytics() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { settings } = useStore();
    const [dateRange, setDateRange] = useState('Last 30 days');
    const [showDateMenu, setShowDateMenu] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalSales: 0,
        sessions: 3450, // Still hardcoded as we don't track sessions yet
        returnRate: 15.4,
        avgOrderValue: 0
    });

    useEffect(() => {
        fetchAnalytics();
    }, [dateRange]);

    const fetchAnalytics = async () => {
        setIsRefreshing(true);
        try {
            // Fetch Top Products
            const { data: orderItems, error: itemsError } = await supabase
                .from('order_items')
                .select('product_title, quantity');

            if (itemsError) throw itemsError;

            if (orderItems) {
                const productSales: Record<string, number> = {};
                orderItems.forEach(item => {
                    const title = item.product_title;
                    productSales[title] = (productSales[title] || 0) + item.quantity;
                });

                const topProductsData = Object.entries(productSales)
                    .map(([name, count]) => ({ name, count }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5);

                const maxCount = topProductsData.length > 0 ? topProductsData[0].count : 1;
                const topProductsWithPercent = topProductsData.map(item => ({
                    ...item,
                    percent: (item.count / maxCount) * 100
                }));

                setTopProducts(topProductsWithPercent);
            }

            // Fetch Sales Stats
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('total_amount');

            if (ordersError) throw ordersError;

            if (orders) {
                const totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
                const avgOrderValue = orders.length > 0 ? totalSales / orders.length : 0;
                setStats(prev => ({
                    ...prev,
                    totalSales,
                    avgOrderValue
                }));
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast('Failed to load analytics data', 'error');
        } finally {
            setIsRefreshing(false);
        }
    };

    const dateOptions = [
        'Today',
        'Yesterday',
        'Last 7 days',
        'Last 30 days',
        'Last 90 days',
        'All time'
    ];

    const handleRefresh = () => {
        fetchAnalytics();
        toast('Analytics data refreshed', 'success');
    };

    return (
        <div className="flex flex-col gap-6 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-xl font-bold text-[#202223]">Analytics</h1>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Button
                            variant="secondary"
                            size="sm"
                            className="gap-2 min-w-[140px] justify-between"
                            onClick={() => setShowDateMenu(!showDateMenu)}
                        >
                            <div className="flex items-center gap-2">
                                <Calendar size={16} />
                                {dateRange}
                            </div>
                            <ChevronDown size={14} className={cn("transition-transform", showDateMenu && "rotate-180")} />
                        </Button>

                        {showDateMenu && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setShowDateMenu(false)} />
                                <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-lg shadow-lg border border-[#e1e3e5] py-1 z-20 animate-fadeIn">
                                    {dateOptions.map((option) => (
                                        <button
                                            key={option}
                                            className={cn(
                                                "w-full px-3 py-2 text-left text-sm hover:bg-[#f6f6f7] transition-colors",
                                                dateRange === option ? "bg-[#f1f2f4] font-bold text-[#008060]" : "text-[#202223]"
                                            )}
                                            onClick={() => {
                                                setDateRange(option);
                                                setShowDateMenu(false);
                                                handleRefresh();
                                            }}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                    >
                        <RefreshCcw size={16} className={isRefreshing ? "animate-spin" : ""} />
                        {isRefreshing ? 'Refreshing...' : 'Auto-refresh'}
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-lg shadow-sm border border-[#e1e3e5] relative group hover:border-[#babfc3] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-semibold text-[#5c5f62] border-b border-dashed border-[#5c5f62] cursor-help">Total Sales</h3>
                        <button className="text-[#babfc3] opacity-0 group-hover:opacity-100 transition-opacity"><ChevronDown size={14} /></button>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-xl font-bold text-[#202223]">
                            {formatCurrency(stats.totalSales, settings.currency)}
                        </span>
                        <span className="text-xs font-medium text-[#5c5f62] flex items-center">
                            <ArrowUpRight size={12} className="mr-0.5" /> 12%
                        </span>
                    </div>
                    <div className="h-16 w-full opacity-50">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesData}>
                                <Area type="monotone" dataKey="sales" stroke="#008060" fill="#e3f1df" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-lg shadow-sm border border-[#e1e3e5] relative group hover:border-[#babfc3] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-semibold text-[#5c5f62] border-b border-dashed border-[#5c5f62] cursor-help">Online Store Sessions</h3>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-xl font-bold text-[#202223]">3,450</span>
                        <span className="text-xs font-medium text-[#d82c0d] flex items-center">
                            <ArrowDownRight size={12} className="mr-0.5" /> 5%
                        </span>
                    </div>
                    <div className="h-16 w-full opacity-50">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sessionsData}>
                                <Bar dataKey="visitors" fill="#005bd3" radius={[2, 2, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-lg shadow-sm border border-[#e1e3e5] relative group hover:border-[#babfc3] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-semibold text-[#5c5f62] border-b border-dashed border-[#5c5f62] cursor-help">Returning Customer Rate</h3>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-xl font-bold text-[#202223]">15.4%</span>
                        <span className="text-xs font-medium text-[#5c5f62] flex items-center">
                            <ArrowUpRight size={12} className="mr-0.5" /> 2%
                        </span>
                    </div>
                    <div className="flex items-center gap-1 h-16 opacity-50 text-xs text-[#6d7175]">
                        <div className="h-full w-1/4 bg-[#e3f1df] rounded-t-sm relative group/bar"></div>
                        <div className="h-3/4 w-1/4 bg-[#e3f1df] rounded-t-sm"></div>
                        <div className="h-1/2 w-1/4 bg-[#ebf5fa] rounded-t-sm"></div>
                        <div className="h-full w-1/4 bg-[#e3f1df] rounded-t-sm"></div>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-lg shadow-sm border border-[#e1e3e5] relative group hover:border-[#babfc3] transition-colors">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-semibold text-[#5c5f62] border-b border-dashed border-[#5c5f62] cursor-help">Average Order Value</h3>
                    </div>
                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-xl font-bold text-[#202223]">
                            {formatCurrency(stats.avgOrderValue, settings.currency)}
                        </span>
                        <span className="text-xs font-medium text-[#5c5f62] flex items-center">~ 0%</span>
                    </div>
                    <div className="h-16 w-full opacity-50">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesData}>
                                <Area type="monotone" dataKey="sales" stroke="#8a6116" fill="#fff5ea" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Detailed Reports */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-[#202223]">Sales over time</h3>
                        <button
                            className="text-[#008060] text-sm hover:underline"
                            onClick={() => navigate('/orders')}
                        >
                            View report
                        </button>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#008060" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#008060" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e1e3e5" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6d7175' }} dy={10} />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6d7175' }}
                                    tickFormatter={(value) => formatCurrency(value, settings.currency)}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e1e3e5', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                                    itemStyle={{ color: '#202223', fontWeight: 600 }}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#008060" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-5">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-[#202223]">Top Products by Units Sold</h3>
                        <button
                            className="text-[#008060] text-sm hover:underline"
                            onClick={() => navigate('/products')}
                        >
                            View report
                        </button>
                    </div>
                    <div className="space-y-4">
                        {topProducts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-[#6d7175]">
                                <Package size={48} className="mb-2 opacity-20" />
                                <p className="text-sm">No sales data yet</p>
                            </div>
                        ) : (
                            topProducts.map((item, i) => (
                                <div key={i} className="group">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-[#202223] font-medium group-hover:underline group-hover:text-[#008060]">{item.name}</span>
                                        <span className="text-[#6d7175]">{item.count} units</span>
                                    </div>
                                    <div className="h-2 w-full bg-[#f6f6f7] rounded-full overflow-hidden">
                                        <div className="h-full bg-[#008060] rounded-full transition-all duration-500" style={{ width: `${item.percent}%` }}></div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
