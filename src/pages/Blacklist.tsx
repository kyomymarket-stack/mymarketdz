import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { ShieldAlert, UserX, Settings2, Phone, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Customer } from '../types';

export default function Blacklist() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [phoneToBlock, setPhoneToBlock] = useState('');
    const [blacklistedCustomers, setBlacklistedCustomers] = useState<Customer[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(true);

    // Local settings state
    const [localSettings, setLocalSettings] = useState(settings);
    const [hasChanges, setHasChanges] = useState(false);

    // Sync local settings when store settings change (initial load)
    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    // Fetch blacklisted customers
    useEffect(() => {
        fetchBlacklistedCustomers();
    }, []);

    const fetchBlacklistedCustomers = async () => {
        setIsLoadingList(true);
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('is_blacklisted', true)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching blacklisted customers:', error);
        } else {
            setBlacklistedCustomers(data || []);
        }
        setIsLoadingList(false);
    };

    const handleSaveSettings = async () => {
        setIsLoading(true);
        try {
            await updateSettings(localSettings);
            setHasChanges(false);
            toast(t('settings.save_success') || 'Settings saved successfully', 'success');
        } catch (err) {
            toast('Failed to save settings', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSettingChange = (updates: Partial<typeof settings>) => {
        setLocalSettings(prev => ({ ...prev, ...updates }));
        setHasChanges(true);
    };

    const handleBlockByPhone = async () => {
        if (!phoneToBlock) return;
        setIsLoading(true);
        try {
            // Find customers with this phone
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .ilike('phone', `%${phoneToBlock}%`);

            if (error) throw error;

            if (!data || data.length === 0) {
                // If no customer found, create a new blacklisted entry
                const fakeEmail = `blocked_${phoneToBlock.replace(/\D/g, '')}@blacklisted.local`;

                const { error: insertError } = await supabase
                    .from('customers')
                    .insert([{
                        full_name: 'Blacklisted Guest',
                        phone: phoneToBlock,
                        email: fakeEmail,
                        status: 'Inactive',
                        is_blacklisted: true,
                        ltv: 0,
                        orders_count: 0
                    }]);

                if (insertError) throw insertError;

                toast(`Number ${phoneToBlock} has been added to the blacklist`, 'success');
            } else {
                // Block existing customers
                const ids = data.map(c => c.id);
                const { error: updateError } = await supabase
                    .from('customers')
                    .update({ is_blacklisted: true })
                    .in('id', ids);

                if (updateError) throw updateError;

                toast(`Blocked ${ids.length} existing customer(s) with phone matching "${phoneToBlock}"`, 'success');
            }

            setPhoneToBlock('');
            fetchBlacklistedCustomers();
        } catch (err) {
            console.error(err);
            toast('Failed to block phone number', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUnblock = async (id: string) => {
        try {
            const { error } = await supabase
                .from('customers')
                .update({ is_blacklisted: false })
                .eq('id', id);

            if (error) throw error;
            toast('Customer unblocked', 'success');
            setBlacklistedCustomers(blacklistedCustomers.filter(c => c.id !== id));
        } catch (err) {
            toast('Failed to unblock customer', 'error');
        }
    };

    const Toggle = ({ enabled, onChange, label, description }: { enabled: boolean; onChange: (val: boolean) => void; label: string; description?: string }) => (
        <div className="flex items-center justify-between py-4 border-b border-[#e1e3e5] last:border-0">
            <div className="flex-1 pr-4">
                <p className="font-medium text-[#202223]">{label}</p>
                {description && <p className="text-sm text-[#6d7175] mt-0.5">{description}</p>}
            </div>
            <button
                onClick={() => onChange(!enabled)}
                className={cn(
                    "relative w-12 h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#008060] focus:ring-offset-2",
                    enabled ? "bg-[#008060]" : "bg-[#8c9196]"
                )}
            >
                <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 shadow-sm",
                    enabled ? "left-7" : "left-1"
                )} />
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#202223]">Blacklist Management</h1>
                    <p className="text-[#6d7175] mt-1">Manage blocking rules and blacklisted customers</p>
                </div>
                {hasChanges && (
                    <Button onClick={handleSaveSettings} isLoading={isLoading}>
                        <Save size={16} className="mr-2" />
                        Save Changes
                    </Button>
                )}
            </div>

            {/* Automatic Blacklist Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-red-50 rounded-lg text-red-600">
                        <Settings2 size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-[#202223]">Automatic Blacklist</h2>
                        <p className="text-sm text-[#6d7175]">Configure how customers are automatically blacklisted</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <Toggle
                        enabled={localSettings.autoBlacklistEnabled ?? false}
                        onChange={(val) => handleSettingChange({ autoBlacklistEnabled: val })}
                        label={t('settings.orders.enable_blacklist') || 'Enable Automatic Blacklist'}
                        description={t('settings.orders.enable_blacklist_desc') || 'Automatically blacklist customers when they reach a certain number of cancelled orders.'}
                    />

                    {(localSettings.autoBlacklistEnabled) && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <Input
                                label={t('settings.orders.blacklist_threshold') || 'Blacklist Threshold'}
                                type="number"
                                value={(localSettings.blacklistThreshold ?? 3).toString()}
                                onChange={e => handleSettingChange({ blacklistThreshold: parseInt(e.target.value) || 1 })}
                                helpText={t('settings.orders.blacklist_threshold_help') || 'Number of cancelled orders before a customer is blacklisted.'}
                                placeholder="e.g. 3"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Manual Block */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                        <Phone size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-[#202223]">Block by Phone Number</h2>
                        <p className="text-sm text-[#6d7175]">Manually block customers matching a phone number</p>
                    </div>
                </div>

                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <Input
                            label="Phone Number"
                            value={phoneToBlock}
                            onChange={(e) => setPhoneToBlock(e.target.value)}
                            placeholder="Enter phone number to block..."
                        />
                    </div>
                    <Button onClick={handleBlockByPhone} disabled={!phoneToBlock || isLoading} className="mb-[2px] bg-red-600 hover:bg-red-700">
                        <UserX size={18} className="mr-2" />
                        Block
                    </Button>
                </div>
            </div>

            {/* Blacklisted Customers List */}
            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-6 border-b border-[#e1e3e5] flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-[#202223]">Blacklisted Customers</h2>
                            <p className="text-sm text-[#6d7175]">{blacklistedCustomers.length} customers blocked</p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchBlacklistedCustomers}>Refresh</Button>
                </div>

                {isLoadingList ? (
                    <div className="p-12 text-center text-[#6d7175]">Loading...</div>
                ) : blacklistedCustomers.length === 0 ? (
                    <div className="p-12 text-center text-[#6d7175]">No blacklisted customers found.</div>
                ) : (
                    <div className="divide-y divide-[#e1e3e5]">
                        {blacklistedCustomers.map(customer => (
                            <div key={customer.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                                <div>
                                    <p className="font-semibold text-[#202223]">{customer.full_name}</p>
                                    <div className="flex items-center gap-2 text-sm text-[#6d7175]">
                                        <div className="flex items-center gap-1.5">
                                            <span>{customer.phone || 'No phone'}</span>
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
                                        <span>•</span>
                                        <span>{customer.email || 'No email'}</span>
                                    </div>
                                    <p className="text-xs text-red-500 mt-1">Cancelled Orders: {customer.cancelled_orders_count || 0}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                    onClick={() => handleUnblock(customer.id)}
                                >
                                    Unblock
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
