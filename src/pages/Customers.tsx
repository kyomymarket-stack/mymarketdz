import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Customer } from '../types'
import { supabase } from '../lib/supabase'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/ui/Button'
import { Mail, Phone } from 'lucide-react'
import { cn, formatCurrency } from '../lib/utils'
import { useStore } from '../context/StoreContext'
import { SearchInput } from '../components/ui/SearchInput'
import { exportToCSV } from '../lib/exportUtils'
import { ALGERIA_WILAYAS } from '../data/algeria_cities'



export default function Customers() {
    const { t } = useTranslation()
    const { settings } = useStore()
    const navigate = useNavigate()
    const [customers, setCustomers] = useState<Customer[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('All')
    const [wilayaFilter, setWilayaFilter] = useState<string>('All')
    const [sortBy, setSortBy] = useState<'name-asc' | 'name-desc' | 'ltv-desc' | 'orders-desc' | 'newest'>('newest')

    useEffect(() => {
        fetchCustomers()
    }, [])

    const fetchCustomers = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching customers:', error)
            // Fallback mock data if table doesn't exist yet
            setCustomers([
                {
                    id: '1',
                    full_name: 'John Doe',
                    email: 'john@example.com',
                    status: 'VIP',
                    ltv: 1250.50,
                    orders_count: 12,
                    location: 'New York, US',
                    last_order_at: '2024-01-20'
                },
                {
                    id: '2',
                    full_name: 'Jane Smith',
                    email: 'jane@smith.com',
                    status: 'Repeat',
                    ltv: 450.00,
                    orders_count: 4,
                    location: 'Toronto, CA',
                    last_order_at: '2024-01-15'
                },
                {
                    id: '3',
                    full_name: 'Ahmed Hassan',
                    email: 'ahmed@demo.ar',
                    status: 'New',
                    ltv: 0,
                    orders_count: 0,
                    location: 'Riyadh, SA',
                    last_order_at: null
                },
            ])
        } else {
            // Map or use data directly if schema matches
            setCustomers(data || [])
        }
        setLoading(false)
    }

    const filteredCustomers = customers.filter(c =>
        ((c.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (c.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())) &&
        (statusFilter === 'All' ? true : statusFilter === 'Blacklisted' ? c.is_blacklisted : c.status === statusFilter) &&
        (wilayaFilter === 'All' || (c.location && c.location.includes(wilayaFilter)))
    ).sort((a, b) => {
        switch (sortBy) {
            case 'name-asc': return a.full_name.localeCompare(b.full_name);
            case 'name-desc': return b.full_name.localeCompare(a.full_name);
            case 'ltv-desc': return b.ltv - a.ltv;
            case 'orders-desc': return b.orders_count - a.orders_count;
            case 'newest':
            default: return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        }
    })

    const handleExport = () => {
        if (customers.length === 0) {
            alert('No customers to export');
            return;
        }

        const exportData = customers.map(customer => ({
            'Name': customer.full_name,
            'Email': customer.email,
            'Status': customer.status,
            'Blacklisted': customer.is_blacklisted ? 'Yes' : 'No',
            'Cancelled Orders': customer.cancelled_orders_count || 0,
            'Location': customer.location || 'N/A',
            'Orders': customer.orders_count,
            'Total Spent': formatCurrency(customer.ltv, settings.currency),
            'Currency': settings.currency,
            'Last Order': customer.last_order_at || 'N/A'
        }));

        exportToCSV(exportData, `customers_export_${new Date().toISOString().split('T')[0]}`);
    };

    const getStatusColor = (status: string) => {
        // Shopify doesn't rigidly color customer statuses in the list, but we can use badges for VIP/etc.
        switch (status) {
            case 'VIP': return 'bg-[#e3f1df] text-[#006041]' // Green/Success
            case 'Repeat': return 'bg-[#ebf5fa] text-[#005bd3]' // Blue/Info
            case 'Inactive': return 'bg-[#e4e5e7] text-[#4a5056]' // Gray
            case 'New': return 'bg-[#fff5ea] text-[#8a6116]' // Warning/Yellow
            default: return 'bg-[#e4e5e7] text-[#4a5056]'
        }
    }

    const getBlacklistBadge = (customer: Customer) => {
        if (!customer.is_blacklisted) return null;
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                Blacklisted
            </span>
        );
    }

    return (
        <div className="flex flex-col gap-3 md:gap-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 className="text-lg md:text-xl font-bold text-[#202223]">{t('customers')}</h1>
                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2 hidden sm:flex"
                        onClick={handleExport}
                    >
                        Export
                    </Button>
                    <Button variant="secondary" size="sm" className="gap-2 hidden sm:flex">Import</Button>
                    <Button size="sm" className="gap-2 flex-1 sm:flex-none justify-center">
                        <span className="sm:hidden">+ Customer</span>
                        <span className="hidden sm:inline">Add customer</span>
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-4 border-b border-[#e1e3e5] flex flex-col md:flex-row gap-4 justify-between md:items-center">
                    <div className="w-full md:w-72 lg:w-96 flex-shrink-0">
                        <SearchInput
                            placeholder="Search customers"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-10"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 items-center justify-start md:justify-end w-full md:w-auto">
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={wilayaFilter}
                            onChange={(e) => setWilayaFilter(e.target.value)}
                        >
                            <option value="All">All Wilayas</option>
                            {ALGERIA_WILAYAS.map(w => (
                                <option key={w.id} value={w.name}>{w.id} - {w.name}</option>
                            ))}
                        </select>
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                        >
                            <option value="newest">Newest first</option>
                            <option value="name-asc">Name: A-Z</option>
                            <option value="name-desc">Name: Z-A</option>
                            <option value="ltv-desc">Total Spent: High</option>
                            <option value="orders-desc">Orders: Most</option>
                        </select>
                    </div>
                </div>

                {/* Tabs / Filters (Shopify style) */}
                <div className="flex px-2 sm:px-4 border-b border-[#e1e3e5] overflow-x-auto scrollbar-hide">
                    {['All', 'VIP', 'Repeat', 'New', 'Inactive', 'Blacklisted'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setStatusFilter(tab)}
                            className={cn(
                                "px-3 sm:px-4 py-2.5 sm:py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors shrink-0",
                                statusFilter === tab
                                    ? tab === 'Blacklisted' ? "border-red-500 text-red-600" : "border-[#008060] text-[#008060]"
                                    : "border-transparent text-[#5c5f62] hover:text-[#202223] hover:border-[#babfc3]"
                            )}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-[#e1e3e5]">
                    {loading ? (
                        <div className="text-center py-8 text-[#6d7175]">Loading...</div>
                    ) : filteredCustomers.length === 0 ? (
                        <div className="text-center py-8 text-[#6d7175]">No customers found</div>
                    ) : (
                        filteredCustomers.map((customer) => (
                            <div
                                key={customer.id}
                                className="p-3 hover:bg-[#f1f2f4] transition-colors cursor-pointer active:bg-[#e1e3e5]"
                                onClick={() => navigate(`/customers/${customer.id}`)}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-[#202223] hover:text-[#008060] hover:underline">{customer.full_name}</span>
                                            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", getStatusColor(customer.status))}>
                                                {customer.status}
                                            </span>
                                            {getBlacklistBadge(customer)}
                                        </div>
                                        {customer.email && (
                                            <div className="text-xs text-[#6d7175] flex items-center gap-1 mt-1">
                                                <Mail size={12} /> {customer.email}
                                            </div>
                                        )}
                                        {customer.phone && (
                                            <div className="text-xs text-[#008060] font-medium flex items-center gap-2 mt-0.5">
                                                <Phone size={12} className="shrink-0" />
                                                <span>{customer.phone}</span>
                                                <a
                                                    href={`https://wa.me/${customer.phone.replace(/\D/g, '').replace(/^0/, '213')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-green-500 hover:text-green-600 transition-colors"
                                                    onClick={(e) => e.stopPropagation()}
                                                    title="Chat on WhatsApp"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                                                        <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
                                                    </svg>
                                                </a>
                                            </div>
                                        )}
                                        {customer.location && (
                                            <div className="text-xs text-[#6d7175] mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis px-1 bg-gray-50 rounded inline-block max-w-full">
                                                {customer.location}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="font-semibold text-[#202223]">
                                            {formatCurrency(customer.ltv, settings.currency)}
                                        </div>
                                        <div className="text-xs text-[#6d7175] mt-0.5">{customer.orders_count} orders</div>
                                        {customer.cancelled_orders_count ? (
                                            <div className="text-[10px] text-red-500 font-medium">({customer.cancelled_orders_count} cancelled)</div>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-[#f7f8fa] border-b border-[#e1e3e5]">
                                <th className="px-4 py-3 w-10">
                                    <input type="checkbox" className="rounded border-[#babfc3] bg-white text-[#2a2c2e] focus:ring-0 cursor-pointer" />
                                </th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Customer Name</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Phone</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Location</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Orders</th>
                                <th className="px-4 py-3 text-right text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Total Spent</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e1e3e5]">
                            {loading ? (
                                <tr><td colSpan={7} className="text-center py-8 text-[#6d7175]">Loading...</td></tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-8 text-[#6d7175]">No customers found</td></tr>
                            ) : (
                                filteredCustomers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="hover:bg-[#f1f2f4] transition-colors group cursor-pointer"
                                        onClick={() => navigate(`/customers/${customer.id}`)}
                                    >
                                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                            <input type="checkbox" className="rounded border-[#babfc3] bg-white text-[#2a2c2e] focus:ring-0 cursor-pointer" />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#202223] group-hover:underline group-hover:text-[#008060] mb-0.5">
                                                {customer.full_name}
                                            </div>
                                            <div className="text-xs text-[#6d7175] flex items-center gap-1">
                                                <Mail size={12} /> {customer.email}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", getStatusColor(customer.status))}>
                                                {customer.status}
                                            </span>
                                            {getBlacklistBadge(customer)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-[#008060] font-medium">
                                            <div className="flex items-center gap-2">
                                                <span>{customer.phone || 'N/A'}</span>
                                                {customer.phone && (
                                                    <a
                                                        href={`https://wa.me/${customer.phone.replace(/\D/g, '').replace(/^0/, '213')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-green-500 hover:text-green-600 transition-colors"
                                                        onClick={(e) => e.stopPropagation()}
                                                        title="Chat on WhatsApp"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                                            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
                                                        </svg>
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-[#202223]">
                                            {customer.location || <span className="text-[#babfc3] italic">Unknown</span>}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-[#202223]">
                                            <div>{customer.orders_count} orders</div>
                                            {customer.cancelled_orders_count ? (
                                                <div className="text-[10px] text-red-500 font-medium uppercase tracking-tighter">{customer.cancelled_orders_count} cancelled</div>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3 text-right font-medium text-[#202223]">
                                            {formatCurrency(customer.ltv, settings.currency)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-3 border-t border-[#e1e3e5] bg-white flex items-center justify-center text-sm text-[#6d7175]">
                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" disabled className="text-[#babfc3]">Previous</Button>
                        <Button variant="ghost" size="sm" disabled className="text-[#babfc3]">Next</Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
