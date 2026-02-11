import { useState, useEffect } from 'react';
import axios from 'axios';
import CustomerTable from '../components/CustomerTable';
import { Plus } from 'lucide-react';

export default function CustomerList() {
    const [customers, setCustomers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:3000/customers');
            setCustomers(res.data);
        } catch (error) {
            console.error('Failed to fetch customers', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    <Plus className="w-5 h-5 mr-2" />
                    Add Customer
                </button>
            </div>
            <CustomerTable customers={customers} isLoading={isLoading} />
        </div>
    );
}
