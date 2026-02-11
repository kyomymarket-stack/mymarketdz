import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ALGERIA_WILAYAS, getCommunesForWilaya } from '../data/algeria_cities';
import { Input } from './ui/Input';
import { MapPin, Phone, User, Home } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';

interface AlgeriaAddressFormProps {
    onChange: (data: AlgeriaAddressData) => void;
    initialData?: Partial<AlgeriaAddressData>;
    shippingRates?: { home: number; stop: number };
    currencySymbol?: string;
    allowedShippingTypes?: { home: boolean; stop: boolean };
}

export interface AlgeriaAddressData {
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    address: string;
    shippingType: 'home' | 'stop';
    notes?: string;
}

export const AlgeriaAddressForm: React.FC<AlgeriaAddressFormProps> = ({ onChange, initialData, shippingRates, currencySymbol = 'DA', allowedShippingTypes = { home: true, stop: true } }) => {
    const { t, i18n } = useTranslation();
    const [formData, setFormData] = useState<AlgeriaAddressData>({
        fullName: initialData?.fullName || '',
        phone: initialData?.phone || '',
        wilaya: initialData?.wilaya || '',
        commune: initialData?.commune || '',
        address: initialData?.address || '',
        shippingType: (initialData?.shippingType as any) || (allowedShippingTypes.home ? 'home' : 'stop'),
        notes: initialData?.notes || '',
    });

    const [communes, setCommunes] = useState<string[]>([]);

    useEffect(() => {
        if (formData.wilaya) {
            const wilayaObj = ALGERIA_WILAYAS.find(w => w.name === formData.wilaya || w.id === formData.wilaya);
            if (wilayaObj) {
                const cityList = getCommunesForWilaya(wilayaObj.id);
                setCommunes(cityList);

                // If current commune is not in the new list, or is empty, set default
                if (!cityList.includes(formData.commune)) {
                    const defaultCommune = cityList.length > 0 ? cityList[0] : '';
                    setFormData(prev => ({ ...prev, commune: defaultCommune }));
                }
            }
        } else {
            setCommunes([]);
            setFormData(prev => ({ ...prev, commune: '' }));
        }
    }, [formData.wilaya]);

    useEffect(() => {
        // Enforce allowed shipping type
        if (allowedShippingTypes.home && !allowedShippingTypes.stop && formData.shippingType !== 'home') {
            setFormData(prev => ({ ...prev, shippingType: 'home' }));
        } else if (!allowedShippingTypes.home && allowedShippingTypes.stop && formData.shippingType !== 'stop') {
            setFormData(prev => ({ ...prev, shippingType: 'stop' }));
        }
    }, [allowedShippingTypes]);

    useEffect(() => {
        onChange(formData);
    }, [formData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">


            <div className="grid grid-cols-1 gap-4">
                <Input
                    label={<>{t('storefront.checkout.full_name_label')} <span className="text-red-500">*</span></>}
                    name="fullName"
                    placeholder={t('storefront.checkout.placeholders.full_name')}
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="capitalize bg-[#f8f9fa] border-blue-100/30"
                    icon={<User size={18} className="text-blue-500/70" />}
                    outsideIcon={true}
                    required
                />

                <Input
                    label={<>{t('storefront.checkout.phone_label')} <span className="text-red-500">*</span></>}
                    name="phone"
                    type="tel"
                    placeholder={t('storefront.checkout.placeholders.phone')}
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="bg-[#f8f9fa] border-blue-100/30"
                    icon={<Phone size={18} className="text-blue-500/70" />}
                    outsideIcon={true}
                    required
                />
            </div>

            <div className="grid grid-cols-1 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="wilaya-select" className="text-sm font-bold text-[#202223] mb-1">{t('storefront.checkout.wilaya_label')} <span className="text-red-500">*</span></label>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#e1e3e5] flex items-center justify-center text-gray-400 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                            <MapPin size={18} />
                        </div>
                        <div className="relative flex-1">
                            <select
                                id="wilaya-select"
                                name="wilaya"
                                className="w-full px-4 py-3 bg-white border border-[#e1e3e5] rounded-xl text-[#202223] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/50 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] appearance-none"
                                value={formData.wilaya}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">{t('storefront.checkout.placeholders.select_wilaya')}</option>
                                {ALGERIA_WILAYAS.map(w => (
                                    <option key={w.id} value={w.name}>{w.id} - {i18n.language === 'ar' ? w.ar_name : w.name}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="commune-select" className="text-sm font-bold text-[#202223] mb-1">{t('storefront.checkout.commune_label')} <span className="text-red-500">*</span></label>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#e1e3e5] flex items-center justify-center text-gray-400 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                            <MapPin size={18} />
                        </div>
                        <div className="relative flex-1">
                            <select
                                id="commune-select"
                                name="commune"
                                className="w-full px-4 py-3 bg-white border border-[#e1e3e5] rounded-xl text-[#202223] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/50 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] disabled:opacity-50 appearance-none"
                                value={formData.commune}
                                onChange={handleInputChange}
                                disabled={!formData.wilaya}
                                required
                            >
                                <option value="">{t('storefront.checkout.placeholders.select_commune')}</option>
                                {communes.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {(allowedShippingTypes.home || allowedShippingTypes.stop) && (
                <div className="flex flex-col gap-3 mb-4">
                    <label className="text-sm font-bold text-[#202223]">{t('storefront.checkout.delivery_type')}</label>
                    <div className={cn(
                        "grid gap-3",
                        (allowedShippingTypes.home && allowedShippingTypes.stop) ? "grid-cols-2" : "grid-cols-1"
                    )}>
                        {allowedShippingTypes.home && (
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, shippingType: 'home' }))}
                                className={cn(
                                    "flex flex-col items-center gap-1 p-4 rounded-2xl border-2 transition-all duration-200",
                                    formData.shippingType === 'home'
                                        ? "bg-primary/5 border-primary text-primary shadow-sm"
                                        : "bg-white border-[#e1e3e5] text-gray-400 hover:border-gray-300"
                                )}
                            >
                                <span className="text-sm font-bold uppercase tracking-wider">{t('storefront.checkout.home_delivery')}</span>
                                {shippingRates && (
                                    <span className="text-xs font-bold mt-0.5">
                                        {shippingRates.home === 0 ? t('storefront.cart.free_delivery') : formatCurrency(shippingRates.home, currencySymbol)}
                                    </span>
                                )}
                            </button>
                        )}
                        {allowedShippingTypes.stop && (
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, shippingType: 'stop' }))}
                                className={cn(
                                    "flex flex-col items-center gap-1 p-4 rounded-2xl border-2 transition-all duration-200",
                                    formData.shippingType === 'stop'
                                        ? "bg-primary/5 border-primary text-primary shadow-sm"
                                        : "bg-white border-[#e1e3e5] text-gray-400 hover:border-gray-300"
                                )}
                            >
                                <span className="text-sm font-bold uppercase tracking-wider">{t('storefront.checkout.stop_desk')}</span>
                                {shippingRates && (
                                    <span className="text-xs font-bold mt-0.5">
                                        {shippingRates.stop === 0 ? t('storefront.cart.free_delivery') : formatCurrency(shippingRates.stop, currencySymbol)}
                                    </span>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-1.5">
                <label htmlFor="address-input" className="text-sm font-bold text-[#202223] mb-1">
                    {formData.shippingType === 'home' ? t('storefront.checkout.detailed_address') : t('storefront.checkout.stop_desk_notes')}
                </label>
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#e1e3e5] flex items-center justify-center text-gray-400 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.05)] self-start">
                        <Home size={18} />
                    </div>
                    <div className="relative flex-1">
                        <textarea
                            id="address-input"
                            name="address"
                            className="w-full px-4 py-3 bg-white border border-[#e1e3e5] rounded-xl text-[#202223] placeholder:text-[#8c9196] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/50 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] min-h-[100px] resize-none"
                            placeholder={formData.shippingType === 'home'
                                ? t('storefront.checkout.placeholders.address_home')
                                : t('storefront.checkout.placeholders.address_stop')}
                            value={formData.address}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                </div>
            </div>

            {/* Order Notes - Conditionally shown if setting is active */}
            {/* We'll use the store context here or props. Let's use it from settings if available in context */}
            {/* Since this form is shared, we should probably pass a prop to show notes */}
            {initialData?.notes !== undefined || true && (
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="notes-input" className="text-sm font-bold text-[#202223] mb-1">
                        {t('order_details.notes', { defaultValue: 'Notes' })}
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#e1e3e5] flex items-center justify-center text-gray-400 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.05)] self-start">
                            <span className="text-sm">📝</span>
                        </div>
                        <div className="relative flex-1">
                            <textarea
                                id="notes-input"
                                name="notes"
                                className="w-full px-4 py-3 bg-white border border-[#e1e3e5] rounded-xl text-[#202223] placeholder:text-[#8c9196] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/50 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)] min-h-[80px] resize-none"
                                placeholder={t('order_details.notes', { defaultValue: 'Additional instructions...' })}
                                value={formData.notes}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                {t('storefront.checkout.cod_available_all')}
            </div>
        </div>
    );
};
