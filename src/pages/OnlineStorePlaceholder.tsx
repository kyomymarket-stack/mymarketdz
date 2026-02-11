import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Construction } from 'lucide-react';

const OnlineStorePlaceholder: React.FC = () => {
    const location = useLocation();
    const { t } = useTranslation();

    const getTitle = () => {
        const path = location.pathname;
        if (path.includes('logo')) return t('common.logo');
        if (path.includes('home')) return t('common.homepage');
        if (path.includes('contact')) return t('common.contact_info');
        if (path.includes('faqs')) return t('common.faqs');
        if (path.includes('about')) return t('common.about');
        if (path.includes('checkout-settings')) return t('common.checkout_settings');
        if (path.includes('preferences')) return t('common.store_settings');
        return t('common.online_store');
    };

    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Construction className="w-8 h-8 text-gray-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{getTitle()}</h1>
            <p className="text-gray-500 max-w-md">
                This page is currently under construction. Please check back later.
            </p>
        </div>
    );
};

export default OnlineStorePlaceholder;
