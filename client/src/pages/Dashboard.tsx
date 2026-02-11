import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Users, ShoppingBag, MessageSquare, TrendingUp, Plus, ArrowRight } from 'lucide-react';

export default function Dashboard() {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const stats = [
        { label: 'Total Customers', value: '1,234', icon: Users, change: '+12%', trend: 'up' },
        { label: 'Total Orders', value: '56', icon: ShoppingBag, change: '+5%', trend: 'up' },
        { label: 'Active Tickets', value: '12', icon: MessageSquare, change: '-2%', trend: 'down' },
        { label: 'Revenue', value: '$12,345', icon: TrendingUp, change: '+8%', trend: 'up' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="mt-1 text-gray-500">Welcome back, {user?.email}</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => navigate('/customers')}>
                        View Reports
                    </Button>
                    <Button onClick={() => navigate('/customers')}>
                        <Plus className="w-4 h-4 mr-2" />
                        New Customer
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</h3>
                                </div>
                                <div className="p-2 bg-blue-50 rounded-lg">
                                    <Icon className="w-5 h-5 text-blue-600" />
                                </div>
                            </div>
                            <div className="mt-4 flex items-center text-sm">
                                <span className={stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}>
                                    {stat.change}
                                </span>
                                <span className="text-gray-400 ml-2">vs last month</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions & Recent Activity Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 text-left gap-4">
                        <Button variant="secondary" className="h-auto p-4 flex flex-col items-center justify-center gap-2 hover:border-blue-200" onClick={() => navigate('/customers')}>
                            <Users className="w-6 h-6 text-blue-600" />
                            <span>Manage Customers</span>
                        </Button>
                        <Button variant="secondary" className="h-auto p-4 flex flex-col items-center justify-center gap-2 hover:border-blue-200" onClick={() => navigate('/tickets')}>
                            <MessageSquare className="w-6 h-6 text-blue-600" />
                            <span>View Tickets</span>
                        </Button>
                    </div>
                </div>

                {/* System Status / Logout Panel */}
                <div className="bg-blue-900 text-white rounded-xl shadow-sm p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-lg font-semibold mb-2">System Status</h3>
                        <p className="text-blue-100 mb-6">All systems functioning normal.</p>

                        <div className="space-y-4">
                            <div className="flex justify-between text-sm border-b border-blue-800 pb-2">
                                <span className="text-blue-200">Database</span>
                                <span className="text-green-400">Connected</span>
                            </div>
                            <div className="flex justify-between text-sm border-b border-blue-800 pb-2">
                                <span className="text-blue-200">API Latency</span>
                                <span className="text-green-400">24ms</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 relative z-10">
                        <Button
                            variant="danger"
                            onClick={signOut}
                            className="w-full justify-between bg-red-500/10 hover:bg-red-500/20 text-white border-red-500/20"
                        >
                            <span>Logout Session</span>
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>

                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-blue-800 rounded-full opacity-50 blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-purple-900 rounded-full opacity-50 blur-2xl"></div>
                </div>
            </div>
        </div>
    );
}
