import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertCircle, CheckCircle, Clock as ClockIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TicketList() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const res = await axios.get('http://localhost:3000/tickets');
            setTickets(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'OPEN': return <AlertCircle className="w-5 h-5 text-red-500" />;
            case 'RESOLVED': return <CheckCircle className="w-5 h-5 text-green-500" />;
            default: return <ClockIcon className="w-5 h-5 text-blue-500" />;
        }
    };

    if (loading) return <div className="p-8">Loading tickets...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Support Tickets</h1>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <ul className="divide-y divide-gray-200">
                    {tickets.map((ticket: any) => (
                        <li key={ticket.id} className="hover:bg-gray-50 flex items-center p-6 transition-colors">
                            <div className="mr-4">
                                {getStatusIcon(ticket.status)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-blue-600 truncate">{ticket.title}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Customer: <Link to={`/customers/${ticket.customerId}`} className="underline hover:text-blue-500">{ticket.customer.firstName} {ticket.customer.lastName}</Link>
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5">Created on {new Date(ticket.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="ml-4 text-right">
                                <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${ticket.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {ticket.priority}
                                </span>
                                <p className="mt-2 text-xs font-medium text-gray-600">{ticket.status}</p>
                            </div>
                        </li>
                    ))}
                    {tickets.length === 0 && <li className="p-8 text-center text-gray-500 italic">No tickets found.</li>}
                </ul>
            </div>
        </div>
    );
}
