import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';

export default function OnlineStoreHome() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [homePageTitle, setHomePageTitle] = useState(settings.homePageTitle || settings.storeName);
    const [homePageSubtitle, setHomePageSubtitle] = useState(settings.homePageSubtitle || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                homePageTitle,
                homePageSubtitle
            });
            toast('Home page updated successfully', 'success');
        } catch (error) {
            toast('Failed to update home page', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                        {t('common.homepage')}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Customize your store's home page content</p>
                </div>
                <Link to="/shop" target="_blank">
                    <Button variant="secondary" className="gap-2">
                        <Eye size={16} />
                        Preview
                    </Button>
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Homepage Title
                        </label>
                        <input
                            type="text"
                            value={homePageTitle}
                            onChange={(e) => setHomePageTitle(e.target.value)}
                            placeholder="Welcome to our store"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                        <p className="text-xs text-gray-500 mt-1">The main headline shown on your store's homepage</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Homepage Subtitle
                        </label>
                        <textarea
                            value={homePageSubtitle}
                            onChange={(e) => setHomePageSubtitle(e.target.value)}
                            placeholder="Discover our amazing products"
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">A brief description or tagline for your store</p>
                    </div>
                </div>

                {/* Preview */}
                <div className="border-t border-gray-100 pt-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Preview</h3>
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 text-center">
                        <h2 className="text-3xl font-bold text-gray-900 mb-3">{homePageTitle || 'Your Title'}</h2>
                        <p className="text-lg text-gray-600">{homePageSubtitle || 'Your subtitle will appear here'}</p>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-3">
                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6"
                >
                    {isSaving ? 'Saving...' : t('common.save')}
                </Button>
            </div>
        </div>
    );
}
