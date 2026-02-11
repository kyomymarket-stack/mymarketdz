import { useState } from 'react';
import {
    Store, CreditCard, Users, Settings as SettingsIcon,
    Bell, MapPin, Shield, Globe, Box,
    CheckCircle2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { clsx } from 'clsx';

export default function Settings() {
    const [activeTab, setActiveTab] = useState('general');

    const menuItems = [
        { id: 'general', label: 'Store Details', icon: Store, description: 'View and update your store details' },
        { id: 'plan', label: 'Plan', icon: Shield, description: 'Manage your subscription and plan' },
        { id: 'billing', label: 'Billing', icon: CreditCard, description: 'Manage your billing information and history' },
        { id: 'users', label: 'Users and permissions', icon: Users, description: 'Manage what users can see or do in your store' },
        { id: 'payments', label: 'Payments', icon: Globe, description: 'Choose how your customers pay for orders' },
        { id: 'checkout', label: 'Checkout', icon: CheckCircle2, description: 'Customize your online checkout process' },
        { id: 'shipping', label: 'Shipping and delivery', icon: Box, description: 'Manage how you ship orders to customers' },
        { id: 'locations', label: 'Locations', icon: MapPin, description: 'Manage the places you stock inventory' },
        { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Manage notifications sent to you and your customers' },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <div className="space-y-6">
                        <section className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">Store name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        defaultValue="My Awesome Store"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">Store contact email</label>
                                    <input
                                        type="email"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        defaultValue="contact@mystore.com"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">Store industry</label>
                                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                        <option>Fashion</option>
                                        <option>Electronics</option>
                                        <option>Home & Garden</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Address</h2>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">Country/Region</label>
                                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                        <option>United States</option>
                                        <option>Canada</option>
                                        <option>United Kingdom</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">First name</label>
                                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">Last name</label>
                                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">Address</label>
                                    <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">City</label>
                                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">State</label>
                                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">ZIP code</label>
                                        <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="flex justify-end gap-3">
                            <Button variant="secondary">Discard</Button>
                            <Button>Save</Button>
                        </div>
                    </div>
                );
            case 'plan':
                return (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 space-y-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Current Plan</h3>
                                <p className="text-gray-500 text-sm mt-1">You are currently on the <span className="font-semibold text-blue-600">Basic</span> plan.</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Active</span>
                        </div>
                        <div className="border-t border-gray-100 pt-6">
                            <h4 className="text-sm font-medium text-gray-900 mb-4">Plan Details</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Monthly Price</p>
                                    <p className="text-xl font-bold text-gray-900 mt-1">$29.00 USD</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Transation Fee</p>
                                    <p className="text-xl font-bold text-gray-900 mt-1">2.0%</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Staff Accounts</p>
                                    <p className="text-xl font-bold text-gray-900 mt-1">2</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <Button variant="outline">Change Plan</Button>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg border border-gray-200 border-dashed">
                        <div className="p-4 bg-gray-50 rounded-full mb-4">
                            <SettingsIcon className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">Section Under Construction</h3>
                        <p className="text-gray-500 mt-2 text-center max-w-sm">
                            The {menuItems.find(m => m.id === activeTab)?.label} settings are currently being built. Check back soon!
                        </p>
                        <Button variant="outline" className="mt-6" onClick={() => setActiveTab('general')}>
                            Return to General Settings
                        </Button>
                    </div>
                );
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500 mt-2">Manage your store settings and preferences.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <aside className="w-full lg:w-64 flex-shrink-0">
                    <nav className="space-y-1">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={clsx(
                                        'w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                                        isActive
                                            ? 'bg-gray-100 text-gray-900'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    )}
                                >
                                    <Icon className={clsx('mr-3 h-5 w-5', isActive ? 'text-gray-900' : 'text-gray-400')} />
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                {/* Content Area */}
                <main className="flex-1 min-w-0">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
}
