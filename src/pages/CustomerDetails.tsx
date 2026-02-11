import { useParams, useNavigate } from 'react-router-dom';
import type { Customer } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
    ArrowLeft,
    Edit2,
    Save,
    X,
    Loader2,
    Mail,
    ShoppingBag,
    DollarSign,
    Calendar,
    Home,
    Phone,
    ShieldAlert,
    ExternalLink,
    Clock,
    User,
    CheckCircle2,
    MessageSquare,
    Globe,
    Trash2
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn, formatCurrency } from '../lib/utils';

export default function CustomerDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { settings } = useStore();
    const { toast } = useToast();
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState<Partial<Customer>>({});

    useEffect(() => {
        fetchCustomer();
    }, [id]);

    const fetchCustomer = async () => {
        if (!id) return;
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching customer:', error);
            // Fallback mock data for development
            const mockCustomer: Customer = {
                id: id,
                full_name: 'John Doe',
                email: 'john@example.com',
                phone: '+1 234 567 8900',
                status: 'VIP',
                ltv: 1250.50,
                orders_count: 12,
                location: 'New York, US',
                address: '123 Main Street, New York, NY 10001',
                notes: 'Preferred customer, always pays on time.',
                last_order_at: '2024-01-20',
                created_at: '2023-06-15'
            };
            setCustomer(mockCustomer);
            setFormData(mockCustomer);
            toast('Using mock data - customer table may not exist', 'info');
        } else {
            setCustomer(data);
            setFormData(data);
        }
        setLoading(false);
    };

    const handleSave = async () => {
        if (!id || !formData) return;
        setIsSaving(true);
        try {
            const { error } = await supabase
                .from('customers')
                .update(formData)
                .eq('id', id);

            if (error) throw error;

            setCustomer({ ...customer, ...formData } as Customer);
            setIsEditing(false);
            toast('Customer updated successfully', 'success');
        } catch (error) {
            console.error('Error updating customer:', error);
            const errorMessage = (error as any)?.message || 'Unknown error';
            toast(`Failed to update customer: ${errorMessage}`, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData(customer || {});
        setIsEditing(false);
    };

    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'VIP': return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10';
            case 'Repeat': return 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10';
            case 'Inactive': return 'bg-gray-50 text-gray-700 border-gray-200 ring-gray-500/10';
            case 'New': return 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10';
            default: return 'bg-gray-50 text-gray-700 border-gray-200 ring-gray-500/10';
        }
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Loading profile...</p>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                    <User size={40} />
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900">Customer not found</h2>
                    <p className="text-gray-500 mt-1">The customer you're looking for doesn't exist.</p>
                </div>
                <Button variant="secondary" onClick={() => navigate('/customers')} className="rounded-full px-8">
                    Back to Customers
                </Button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700 pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
                <div className="space-y-4">
                    <button
                        onClick={() => navigate('/customers')}
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary transition-colors group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Customers
                    </button>
                    <div className="flex flex-wrap items-center gap-5">
                        <div className="relative">
                            <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl flex items-center justify-center text-2xl font-black text-primary shadow-inner border border-white/50">
                                {customer.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div className="absolute -bottom-1 -right-1 p-1.5 bg-white rounded-xl shadow-sm border border-gray-100">
                                <CheckCircle2 size={16} className="text-emerald-500" />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl font-black tracking-tight text-gray-900">
                                    {isEditing ? 'Edit Profile' : customer.full_name}
                                </h1>
                                {!isEditing && (
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black border ${getStatusStyles(customer.status)} ring-1 ring-inset uppercase tracking-wider`}>
                                        {customer.status}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 font-medium">
                                <span className="flex items-center gap-1.5">
                                    <Mail size={14} className="text-gray-400" />
                                    {customer.email}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Phone size={14} className="text-gray-400" />
                                    {customer.phone || 'No phone'}
                                </span>
                                <span className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-100 rounded-md text-[10px] uppercase font-bold text-gray-400 leading-none">
                                    #{customer.id.slice(0, 8)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {isEditing ? (
                        <>
                            <Button variant="secondary" onClick={handleCancel} disabled={isSaving} className="rounded-xl px-6 border-gray-200">
                                Cancel
                            </Button>
                            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl px-6 shadow-lg shadow-primary/20 bg-primary hover:bg-black">
                                {isSaving ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save size={16} className="mr-2" />}
                                Save Changes
                            </Button>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Button variant="secondary" onClick={() => setIsEditing(true)} className="rounded-xl px-6 border-gray-200 hover:bg-white hover:border-gray-300">
                                <Edit2 size={16} className="mr-2" />
                                Edit Profile
                            </Button>
                            <Button className="rounded-xl px-6 shadow-lg shadow-primary/20">
                                <ExternalLink size={16} className="mr-2" />
                                View History
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Details Card */}
                    <div className="panel overflow-hidden border-none shadow-xl shadow-black/5 bg-white/80 backdrop-blur-xl p-8">
                        <div className="flex items-center gap-2 font-black text-gray-900 mb-8 uppercase tracking-widest text-xs">
                            <User size={16} className="text-primary" />
                            <h2>Profile Details</h2>
                        </div>

                        {isEditing ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Full Name"
                                    value={formData.full_name || ''}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="rounded-xl p-3 border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20"
                                />
                                <Input
                                    label="Email Address"
                                    type="email"
                                    value={formData.email || ''}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                                <Input
                                    label="Phone Number"
                                    value={formData.phone || ''}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                                <Input
                                    label="Location (City, Country)"
                                    value={formData.location || ''}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Customer Status</label>
                                    <select
                                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                    >
                                        <option value="VIP">VIP</option>
                                        <option value="Repeat">Repeat Customer</option>
                                        <option value="New">New Customer</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Administrative Notes</label>
                                    <textarea
                                        className="w-full min-h-[120px] px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all text-sm font-medium"
                                        value={formData.notes || ''}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Internal notes about this customer..."
                                    />
                                </div>
                                <div className="md:col-span-2 p-4 bg-rose-50 rounded-2xl border border-rose-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <ShieldAlert size={20} className="text-rose-600" />
                                        <div>
                                            <p className="text-sm font-bold text-rose-900">Blacklist Customer</p>
                                            <p className="text-xs text-rose-600">This will flag the customer in all orders.</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={formData.is_blacklisted || false}
                                            onChange={(e) => setFormData({ ...formData, is_blacklisted: e.target.checked })}
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-rose-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                                    </label>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Mail size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Contact Email</p>
                                            <p className="text-sm font-bold text-gray-900">{customer.email}</p>
                                            <button className="text-[10px] text-primary font-bold hover:underline mt-1">Send Message</button>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Phone size={18} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-bold text-gray-900">{customer.phone || 'Not available'}</p>
                                                {customer.phone && (
                                                    <a
                                                        href={`https://wa.me/${customer.phone.replace(/\D/g, '').replace(/^0/, '213')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-7 h-7 bg-green-50 text-green-600 rounded-lg flex items-center justify-center border border-green-100 hover:bg-green-100 transition-colors"
                                                    >
                                                        <MessageSquare size={14} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Globe size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Location</p>
                                            <p className="text-sm font-bold text-gray-900">{customer.location || 'Global Explorer'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <Home size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Primary Address</p>
                                            <p className="text-sm font-bold text-gray-900 leading-relaxed italic truncate max-w-[200px]">{customer.address || 'Address not registered'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-2xl bg-amber-50/50 border border-amber-100 group">
                                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 group-hover:rotate-12 transition-transform">
                                            <Clock size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-0.5">Merchant Notes</p>
                                            <p className="text-sm font-medium text-amber-800 leading-relaxed">
                                                {customer.notes || 'No administrative notes available for this profile.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Danger Zone */}
                    {!isEditing && (
                        <div className="p-8 rounded-3xl bg-rose-50/50 border border-rose-100 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600 group-hover:animate-bounce">
                                    <Trash2 size={24} />
                                </div>
                                <div>
                                    <p className="font-bold text-rose-950">Remove Customer</p>
                                    <p className="text-sm text-rose-700 font-medium">Permanently delete this customer and their data.</p>
                                </div>
                            </div>
                            <Button variant="ghost" className="text-rose-600 hover:bg-rose-100 px-6 rounded-xl font-bold">
                                Delete Profile
                            </Button>
                        </div>
                    )}
                </div>

                {/* Sidebar Stats Area */}
                <div className="space-y-8">
                    {/* Insights Card */}
                    <div className="panel border-none shadow-xl shadow-black/5 bg-white overflow-hidden p-8">
                        <div className="flex items-center gap-2 font-black text-gray-900 mb-8 uppercase tracking-widest text-[10px]">
                            <ShoppingBag size={14} className="text-primary" />
                            <h3>Insights & Stats</h3>
                        </div>

                        <div className="space-y-5">
                            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-200 group relative overflow-hidden">
                                <DollarSign size={80} className="absolute -right-4 -bottom-4 text-white/10 group-hover:scale-125 transition-transform duration-700" />
                                <div className="relative z-10">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Lifetime Value</p>
                                    <h3 className="text-3xl font-black mt-1">
                                        {formatCurrency(customer.ltv, settings.currency)}
                                    </h3>
                                    <div className="mt-4 flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full w-fit">
                                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Top Tier Client</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 rounded-3xl bg-indigo-50 border border-indigo-100 group">
                                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-indigo-600 mb-4 shadow-sm group-hover:rotate-12 transition-transform">
                                        <ShoppingBag size={14} />
                                    </div>
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Total Orders</p>
                                    <h4 className="text-2xl font-black text-indigo-950 mt-1">{customer.orders_count}</h4>
                                </div>
                                <div className="p-5 rounded-3xl bg-violet-50 border border-violet-100 group">
                                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-violet-600 mb-4 shadow-sm group-hover:rotate-12 transition-transform">
                                        <Calendar size={14} />
                                    </div>
                                    <p className="text-[10px] font-black text-violet-400 uppercase tracking-widest">Signed Up</p>
                                    <h4 className="text-xs font-black text-violet-950 mt-2">{formatDate(customer.created_at || null)}</h4>
                                </div>
                            </div>

                            <div className="p-5 rounded-3xl bg-gray-50 border border-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Last Activity</p>
                                    <Clock size={12} className="text-gray-400" />
                                </div>
                                <p className="text-sm font-bold text-gray-900">{formatDate(customer.last_order_at || null)}</p>
                            </div>

                            {customer.cancelled_orders_count !== undefined && (
                                <div className={cn(
                                    "p-5 rounded-3xl border flex items-center gap-4 group",
                                    customer.cancelled_orders_count > 0 ? "bg-rose-50 border-rose-100 animate-pulse" : "bg-gray-50 border-gray-100"
                                )}>
                                    <div className={cn(
                                        "w-10 h-10 rounded-2xl flex items-center justify-center",
                                        customer.cancelled_orders_count > 0 ? "bg-rose-200 text-rose-700" : "bg-white text-gray-400 shadow-sm"
                                    )}>
                                        <X size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Cancellations</p>
                                        <p className={cn(
                                            "text-lg font-black",
                                            customer.cancelled_orders_count > 0 ? "text-rose-700" : "text-gray-900"
                                        )}>{customer.cancelled_orders_count}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Support / Contact Card */}
                    <div className="panel p-8 border-none shadow-lg shadow-black/5 bg-gradient-to-br from-indigo-900 to-primary text-white overflow-hidden relative">
                        <MessageSquare size={100} className="absolute -right-8 -top-8 text-white/5" />
                        <div className="relative z-10">
                            <h3 className="font-black text-lg mb-2">Internal Support</h3>
                            <p className="text-xs font-medium opacity-80 mb-6 leading-relaxed">Need help with this account? Connect with our team.</p>
                            <Button className="w-full bg-white text-primary hover:bg-gray-100 rounded-xl font-black py-4">
                                Notify Relationship Manager
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
