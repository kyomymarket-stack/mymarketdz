import { useState, useMemo, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { SearchInput } from '../components/ui/SearchInput'
import {
    PieChart, Pie, Cell, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import {
    DollarSign, TrendingDown, Receipt, Plus, Search,
    ArrowUpRight, ArrowDownRight, Calendar, Tag,
    Briefcase, Lightbulb, ShoppingCart, Coffee, MoreHorizontal, Pencil
} from 'lucide-react'
import { Skeleton } from '../components/ui/Skeleton';
import { useStore } from '../context/StoreContext'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../lib/utils'

interface Expense {
    id: number | string
    description: string
    category: string
    amount: number
    date: string
    status: 'paid' | 'pending'
}

const CATEGORIES = [
    { id: 'rent', icon: Briefcase, color: '#FF8042' },
    { id: 'salaries', icon: Briefcase, color: '#0088FE' },
    { id: 'utilities', icon: Lightbulb, color: '#00C49F' },
    { id: 'marketing', icon: Tag, color: '#FFBB28' },
    { id: 'inventory', icon: ShoppingCart, color: '#FF4444' },
    { id: 'operations', icon: Coffee, color: '#8884d8' },
    { id: 'other', icon: MoreHorizontal, color: '#6d7175' },
]

const INITIAL_EXPENSES: Expense[] = [
    { id: 1, description: 'Office Rent - March', category: 'rent', amount: 2000.00, date: '2024-03-01', status: 'paid' },
    { id: 2, description: 'Employee Salaries', category: 'salaries', amount: 4500.00, date: '2024-03-05', status: 'paid' },
    { id: 3, description: 'Google Ads', category: 'marketing', amount: 450.00, date: '2024-03-14', status: 'pending' },
    { id: 4, description: 'Electricity Bill', category: 'utilities', amount: 230.00, date: '2024-03-12', status: 'paid' },
    { id: 5, description: 'Restocking SKU-123', category: 'inventory', amount: 1200.00, date: '2024-03-10', status: 'paid' },
    { id: 6, description: 'Office Supplies', category: 'operations', amount: 125.50, date: '2024-03-15', status: 'paid' },
    { id: 7, description: 'Cleaning Service', category: 'operations', amount: 80.00, date: '2024-03-08', status: 'paid' },
]

const MONTHLY_TREND = [
    { month: 'Oct', amount: 8200 },
    { month: 'Nov', amount: 7800 },
    { month: 'Dec', amount: 11000 },
    { month: 'Jan', amount: 9500 },
    { month: 'Feb', amount: 8900 },
    { month: 'Mar', amount: 10450 },
]

export default function Costs() {
    const { t } = useTranslation()
    const { settings } = useStore()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Simulate loading
        const timer = setTimeout(() => setLoading(false), 800)
        return () => clearTimeout(timer)
    }, [])

    // State
    const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<number | string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [newExpense, setNewExpense] = useState<{
        description: string;
        category: string;
        amount: string;
        date: string;
        status: 'paid' | 'pending';
    }>({
        description: '',
        category: 'other',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        status: 'paid'
    })

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: settings.currency || 'USD'
        }).format(amount)
    }

    // Calculations
    const filteredExpenses = useMemo(() => {
        return expenses.filter(exp => {
            const matchesSearch = exp.description.toLowerCase().includes(searchTerm.toLowerCase())
            const matchesCategory = selectedCategory === 'all' || exp.category === selectedCategory
            return matchesSearch && matchesCategory
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }, [expenses, searchTerm, selectedCategory])

    const totalExpenses = useMemo(() => expenses.reduce((acc, curr) => acc + curr.amount, 0), [expenses])

    const categoryData = useMemo(() => {
        return CATEGORIES.map(cat => ({
            name: t(`costs.categories.${cat.id}`),
            value: expenses.filter(e => e.category === cat.id).reduce((acc, curr) => acc + curr.amount, 0),
            color: cat.color
        })).filter(cat => cat.value > 0)
    }, [expenses, t])

    // Handlers
    const handleSaveExpense = (e: React.FormEvent) => {
        e.preventDefault()
        const amount = parseFloat(newExpense.amount) || 0

        if (editingId) {
            setExpenses(expenses.map(exp =>
                exp.id === editingId
                    ? {
                        ...exp,
                        description: newExpense.description,
                        category: newExpense.category,
                        amount: amount,
                        date: newExpense.date,
                        status: newExpense.status
                    }
                    : exp
            ))
        } else {
            const expense: Expense = {
                id: Date.now(),
                description: newExpense.description,
                category: newExpense.category,
                amount: amount,
                date: newExpense.date,
                status: newExpense.status
            }
            setExpenses([expense, ...expenses])
        }

        handleCloseModal()
    }

    const handleEdit = (expense: Expense) => {
        setEditingId(expense.id)
        setNewExpense({
            description: expense.description,
            category: expense.category,
            amount: expense.amount.toString(),
            date: expense.date,
            status: expense.status
        })
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingId(null)
        setNewExpense({
            description: '',
            category: 'other',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            status: 'paid'
        })
    }

    return (
        <div className="space-y-6 pb-12">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <h1 className="text-3xl font-extrabold text-[#202223] tracking-tight">{t('costs.title')}</h1>
                    <p className="text-[#6d7175] mt-1 flex items-center gap-2">
                        <Calendar size={14} />
                        Showing activity for March 2024
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex gap-2 w-full md:w-auto"
                >
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#202223] hover:bg-[#303030] text-white px-6 py-2.5 rounded-xl shadow-lg transition-all active:scale-95"
                    >
                        <Plus size={18} />
                        {t('costs.add_expense')}
                    </Button>
                </motion.div>
            </div>

            {/* KPI Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <KPICard
                    title={t('costs.total_expenses')}
                    value={loading ? <Skeleton className="h-9 w-32" /> : formatCurrency(totalExpenses)}
                    trend="+12.5%"
                    trendUp={true}
                    icon={DollarSign}
                    color="red"
                    delay={0.1}
                />
                <KPICard
                    title={t('costs.fixed_costs')}
                    value={loading ? <Skeleton className="h-9 w-32" /> : formatCurrency(7300)}
                    trend="-2.4%"
                    trendUp={false}
                    icon={Receipt}
                    color="blue"
                    delay={0.2}
                />
                <KPICard
                    title={t('costs.variable_costs')}
                    value={loading ? <Skeleton className="h-9 w-32" /> : formatCurrency(3150.50)}
                    trend="+5.1%"
                    trendUp={true}
                    icon={TrendingDown}
                    color="green"
                    delay={0.3}
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Monthly Trend Bar Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#e1e3e5] pro-shadow"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg text-[#202223]">{t('costs.monthly_trend')}</h3>
                        <div className="flex items-center gap-2 text-xs font-medium text-[#6d7175] bg-[#f1f2f4] px-3 py-1 rounded-full">
                            <span className="w-2 h-2 rounded-full bg-primary" /> Last 6 Months
                        </div>
                    </div>
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MONTHLY_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f2f4" />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#999', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#999', fontSize: 12 }}
                                    tickFormatter={(value) => `${settings.currency === 'USD' ? '$' : settings.currency}${value}`}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f9fafb' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                />
                                <Bar
                                    dataKey="amount"
                                    fill={settings.primaryColor || '#202223'}
                                    radius={[6, 6, 0, 0]}
                                    barSize={40}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Categories Pie Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white p-6 rounded-2xl border border-[#e1e3e5] pro-shadow"
                >
                    <h3 className="font-bold text-lg text-[#202223] mb-2">{t('costs.breakdown')}</h3>
                    <p className="text-xs text-[#6d7175] mb-6">Distribution by category</p>
                    <div className="h-[240px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-xs font-medium text-[#6d7175]">Total</span>
                            <span className="text-xl font-bold text-[#202223]">{formatCurrency(totalExpenses)}</span>
                        </div>
                    </div>
                    <div className="space-y-3 mt-4 overflow-y-auto max-h-[120px] scrollbar-thin pr-2">
                        {categoryData.map((cat, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                                    <span className="text-[#202223] font-medium">{cat.name}</span>
                                </div>
                                <span className="text-[#6d7175]">{formatCurrency(cat.value)}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* List Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-2xl border border-[#e1e3e5] pro-shadow overflow-hidden"
            >
                {/* Filters */}
                <div className="p-4 border-b border-[#e1e3e5] flex flex-col md:flex-row gap-4 justify-between md:items-center bg-white">
                    <div className="w-full md:w-72 lg:w-96 flex-shrink-0">
                        <SearchInput
                            placeholder={t('costs.search_placeholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-10"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 items-center justify-start md:justify-end w-full md:w-auto">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                        >
                            <option value="all">All Categories</option>
                            {CATEGORIES.map(cat => (
                                <option key={cat.id} value={cat.id}>{t(`costs.categories.${cat.id}`)}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#f9fafb]">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider">Expense</th>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider text-right">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-[#6d7175] uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f1f2f4]">
                            <AnimatePresence>
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={i} className="border-b border-[#f1f2f4]">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <Skeleton className="w-10 h-10 rounded-full" />
                                                    <Skeleton className="h-4 w-32" />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                                            <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
                                            <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                                            <td className="px-6 py-4 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                                            <td className="px-6 py-4 text-right"><Skeleton className="h-4 w-8 ml-auto" /></td>
                                        </tr>
                                    ))
                                ) : filteredExpenses.map((exp) => (
                                    <motion.tr
                                        key={exp.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="hover:bg-[#f9fafb] transition-colors group cursor-default"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-[#f1f2f4] flex items-center justify-center text-[#202223]">
                                                    <ExpenseIcon category={exp.category} />
                                                </div>
                                                <span className="font-semibold text-[#202223]">{exp.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#f1f2f4] text-[#6d7175] capitalize">
                                                {t(`costs.categories.${exp.category}`)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-[#6d7175]">
                                            {exp.date}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-[#202223]">
                                            {formatCurrency(exp.amount)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                                exp.status === 'paid' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                                            )}>
                                                {exp.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleEdit(exp)}
                                                className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>

                    {filteredExpenses.length === 0 && (
                        <div className="py-12 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#f1f2f4] text-[#999] mb-3">
                                <Search size={24} />
                            </div>
                            <p className="text-[#6d7175]">No expenses match your search.</p>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-[#f1f2f4] bg-[#fcfcfc] flex justify-center">
                    <Button variant="ghost" className="text-sm font-bold text-primary">{t('common.view_all_expenses')}</Button>
                </div>
            </motion.div>

            {/* Add/Edit Expense Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Edit Expense' : t('costs.add_expense')}
            >
                <form onSubmit={handleSaveExpense} className="space-y-4">
                    <Input
                        label={t('costs.description')}
                        placeholder="e.g. Monthly Internet Bill"
                        value={newExpense.description}
                        onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                        required
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-[#202223] mb-1">{t('costs.category')}</label>
                            <select
                                value={newExpense.category}
                                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                                className="w-full px-3 py-2 bg-white border border-[#babfc3] rounded-lg text-[#202223] focus:outline-none focus:ring-2 focus:ring-[#303030] shadow-sm appearance-none"
                            >
                                {CATEGORIES.map(cat => (
                                    <option key={cat.id} value={cat.id}>{t(`costs.categories.${cat.id}`)}</option>
                                ))}
                            </select>
                        </div>
                        <Input
                            type="date"
                            label={t('costs.date')}
                            value={newExpense.date}
                            onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            type="number"
                            step="0.01"
                            label={t('costs.amount')}
                            placeholder="0.00"
                            value={newExpense.amount}
                            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                            required
                        />
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-[#202223] mb-1">Status</label>
                            <select
                                value={newExpense.status}
                                onChange={(e) => setNewExpense({ ...newExpense, status: e.target.value as 'paid' | 'pending' })}
                                className="w-full px-3 py-2 bg-white border border-[#babfc3] rounded-lg text-[#202223] focus:outline-none focus:ring-2 focus:ring-[#303030] shadow-sm appearance-none"
                            >
                                <option value="paid">Paid</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseModal}
                        >
                            {t('common.cancel')}
                        </Button>
                        <Button
                            type="submit"
                            className="bg-[#202223] text-white"
                        >
                            {editingId ? 'Update Expense' : t('costs.add_expense')}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

function KPICard({ title, value, trend, trendUp, icon: Icon, color, delay }: any) {
    const colorClasses = {
        red: "bg-red-50 text-red-500",
        blue: "bg-blue-50 text-blue-500",
        green: "bg-green-50 text-green-500",
        purple: "bg-purple-50 text-purple-500"
    }[color as 'red' | 'blue' | 'green' | 'purple']

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="panel p-6 bg-white flex flex-col justify-between"
        >
            <div className="flex justify-between items-start">
                <div className={cn("p-3 rounded-2xl", colorClasses)}>
                    <Icon size={24} />
                </div>
                <div className={cn(
                    "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                    trendUp ? "text-red-600 bg-red-50" : "text-green-600 bg-green-50"
                )}>
                    {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {trend}
                </div>
            </div>
            <div className="mt-6">
                <p className="text-sm font-bold text-[#6d7175] uppercase tracking-wider">{title}</p>
                <h3 className="text-3xl font-black text-[#202223] mt-2 tracking-tight">{value}</h3>
            </div>
        </motion.div>
    )
}

function ExpenseIcon({ category }: { category: string }) {
    const cat = CATEGORIES.find(c => c.id === category) || CATEGORIES[CATEGORIES.length - 1]
    const Icon = cat.icon
    return <Icon size={20} style={{ color: cat.color }} />
}
