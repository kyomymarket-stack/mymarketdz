import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { User, ShoppingBag, MessageSquare } from 'lucide-react';

interface CustomerDetail {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    status: string;
    ltv: number;
    tags: string[];
    orders: { id: number; orderNumber: string; totalAmount: number; status: string; createdAt: string }[];
    tickets: { id: number; title: string; status: string; priority: string; createdAt: string }[];
}

export default function CustomerProfile() {
    const { id } = useParams<{ id: string }>();
    const [customer, setCustomer] = useState<CustomerDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/customers/${id}`);
                setCustomer(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomer();
    }, [id]);

    if (loading) return <div className="p-8">Loading...</div>;
    if (!customer) return <div className="p-8">Customer not found</div>;

    return (
        <div>
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{customer.firstName} {customer.lastName}</h1>
                    <p className="text-gray-500">{customer.email} • {customer.city}, {customer.country}</p>
                    <div className="mt-2 flex gap-2">
                        {customer.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-gray-100 text-xs font-medium text-gray-600 rounded">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Lifetime Value</p>
                    <p className="text-2xl font-bold text-green-600">${customer.ltv.toFixed(2)}</p>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Info Card */}
                <div className="bg-white p-6 rounded-lg shadow col-span-1">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <User className="w-5 h-5 mr-2" /> Details
                    </h3>
                    <div className="space-y-3">
                        <div><span className="text-sm text-gray-500 block">Phone</span> {customer.phone || 'N/A'}</div>
                        <div><span className="text-sm text-gray-500 block">Address</span> {customer.address || 'N/A'}</div>
                        <div><span className="text-sm text-gray-500 block">Status</span> {customer.status}</div>
                    </div>
                </div>

                {/* Orders Card */}
                <div className="bg-white p-6 rounded-lg shadow col-span-1">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <ShoppingBag className="w-5 h-5 mr-2" /> Recent Orders
                    </h3>
                    <div className="space-y-4">
                        {customer.orders.slice(0, 5).map(order => (
                            <div key={order.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                                <div>
                                    <p className="font-medium">{order.orderNumber}</p>
                                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">${order.totalAmount}</p>
                                    <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">{order.status}</span>
                                </div>
                            </div>
                        ))}
                        {customer.orders.length === 0 && <p className="text-gray-500 italic">No orders yet.</p>}
                    </div>
                </div>

                {/* Tickets Card */}
                <div className="bg-white p-6 rounded-lg shadow col-span-1">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2" /> Support Tickets
                    </h3>
                    <div className="space-y-4">
                        {customer.tickets.slice(0, 5).map(ticket => (
                            <div key={ticket.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                                <div>
                                    <p className="font-medium truncate w-32">{ticket.title}</p>
                                    <p className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${ticket.priority === 'HIGH' ? 'bg-red-50 text-red-700' : 'bg-gray-100'}`}>
                                        {ticket.priority}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {customer.tickets.length === 0 && <p className="text-gray-500 italic">No tickets yet.</p>}
                    </div>
                </div>

            </div>
        </div>
    );
}
