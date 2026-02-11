import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, Mail, MapPin, Globe, Facebook, Instagram, MessageCircle, Twitter, Linkedin, Youtube, Music2, Ghost, Image as ImageIcon } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function OnlineStoreContact() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [contactInfo, setContactInfo] = useState({
        phone: settings.contactPhone || '',
        email: settings.contactEmail || '',
        address: settings.contactAddress || '',
        website: settings.contactWebsite || '',
        facebook: settings.contactFacebook || '',
        instagram: settings.contactInstagram || '',
        whatsapp: settings.contactWhatsapp || '',
        twitter: settings.contactTwitter || '',
        linkedin: settings.contactLinkedin || '',
        youtube: settings.contactYoutube || '',
        tiktok: settings.contactTiktok || '',
        snapchat: settings.contactSnapchat || '',
        pinterest: settings.contactPinterest || ''
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (field: string, value: string) => {
        setContactInfo(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                contactPhone: contactInfo.phone,
                contactEmail: contactInfo.email,
                contactAddress: contactInfo.address,
                contactWebsite: contactInfo.website,
                contactFacebook: contactInfo.facebook,
                contactInstagram: contactInfo.instagram,
                contactWhatsapp: contactInfo.whatsapp,
                contactTwitter: contactInfo.twitter,
                contactLinkedin: contactInfo.linkedin,
                contactYoutube: contactInfo.youtube,
                contactTiktok: contactInfo.tiktok,
                contactSnapchat: contactInfo.snapchat,
                contactPinterest: contactInfo.pinterest
            });
            toast('Contact information updated successfully', 'success');
        } catch (error) {
            toast('Failed to update contact information', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                    {t('common.contact_info')}
                </h1>
                <p className="text-sm text-gray-500 mt-1">Manage your store's contact information</p>
            </div>

            {/* Contact Details */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Contact Details</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Phone size={16} />
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={contactInfo.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="+213 XX XX XX XX XX"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Mail size={16} />
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={contactInfo.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="contact@store.com"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <MapPin size={16} />
                            Physical Address
                        </label>
                        <textarea
                            value={contactInfo.address}
                            onChange={(e) => handleChange('address', e.target.value)}
                            placeholder="123 Main Street, Algiers, Algeria"
                            rows={2}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Globe size={16} />
                            Website URL
                        </label>
                        <input
                            type="url"
                            value={contactInfo.website}
                            onChange={(e) => handleChange('website', e.target.value)}
                            placeholder="https://www.yourstore.com"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Social Media */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Social Media</h2>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Facebook size={16} className="text-blue-600" />
                                {t('common.facebook')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.facebook}
                                onChange={(e) => handleChange('facebook', e.target.value)}
                                placeholder="https://facebook.com/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Instagram size={16} className="text-pink-600" />
                                {t('common.instagram')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.instagram}
                                onChange={(e) => handleChange('instagram', e.target.value)}
                                placeholder="https://instagram.com/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Twitter size={16} className="text-sky-500" />
                                {t('common.twitter')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.twitter}
                                onChange={(e) => handleChange('twitter', e.target.value)}
                                placeholder="https://twitter.com/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Linkedin size={16} className="text-blue-700" />
                                {t('common.linkedin')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.linkedin}
                                onChange={(e) => handleChange('linkedin', e.target.value)}
                                placeholder="https://linkedin.com/company/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Youtube size={16} className="text-red-600" />
                                {t('common.youtube')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.youtube}
                                onChange={(e) => handleChange('youtube', e.target.value)}
                                placeholder="https://youtube.com/@yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Music2 size={16} className="text-black" />
                                {t('common.tiktok')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.tiktok}
                                onChange={(e) => handleChange('tiktok', e.target.value)}
                                placeholder="https://tiktok.com/@yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Ghost size={16} className="text-yellow-400" />
                                {t('common.snapchat')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.snapchat}
                                onChange={(e) => handleChange('snapchat', e.target.value)}
                                placeholder="https://snapchat.com/add/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <ImageIcon size={16} className="text-red-700" />
                                {t('common.pinterest')}
                            </label>
                            <input
                                type="url"
                                value={contactInfo.pinterest}
                                onChange={(e) => handleChange('pinterest', e.target.value)}
                                placeholder="https://pinterest.com/yourstore"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <MessageCircle size={16} className="text-green-600" />
                                {t('common.whatsapp')}
                            </label>
                            <input
                                type="tel"
                                value={contactInfo.whatsapp}
                                onChange={(e) => handleChange('whatsapp', e.target.value)}
                                placeholder="+213XXXXXXXXX"
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter number without spaces or special characters</p>
                        </div>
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
