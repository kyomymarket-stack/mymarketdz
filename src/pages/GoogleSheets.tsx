import { useState, useEffect } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GoogleSheetsSync } from '../components/GoogleSheetsSync';

export default function GoogleSheets() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setOrders(data || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="flex flex-col gap-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 shadow-sm border border-green-100">
                            <FileSpreadsheet size={32} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Google Sheets</h1>
                            <p className="text-gray-500 font-medium">Sync your store orders directly to spreadsheets.</p>
                        </div>
                    </div>
                    <div className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider">
                        Active
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Orders Sync Card */}
                    <div className="md:col-span-2">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Orders Sync</h2>
                        {loading ? (
                            <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm text-center text-gray-400">
                                Loading data...
                            </div>
                        ) : (
                            <GoogleSheetsSync
                                data={orders}
                                dataType="orders"
                                sheetName="All Orders"
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
