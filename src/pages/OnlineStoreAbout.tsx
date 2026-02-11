import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Info, FileText, Save, Globe, Target, Heart, History } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function OnlineStoreAbout() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();
    const [content, setContent] = useState(settings.aboutUsContent || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                aboutUsContent: content
            });
            toast('About us content updated successfully', 'success');
        } catch (error) {
            toast('Failed to update content', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent tracking-tight">
                        {t('common.about')}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium italic">Tell your brand story and build trust with your customers</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95 font-bold"
                    >
                        {isSaving ? 'Saving...' : <><Save size={18} className="mr-2" /> {t('common.save')}</>}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Editor Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-100/50 p-8 space-y-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                            <FileText size={120} />
                        </div>

                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                <FileText size={20} />
                            </div>
                            <h2 className="text-xl font-black text-gray-900 tracking-tight">Your Brand Story</h2>
                        </div>

                        <div className="relative">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write about your store history, mission, and what makes you special... 
Example:
We started in 2020 with a simple mission: to provide the highest quality products at fair prices. 
Our team is dedicated to sourcing the best materials and ensuring every customer has a great experience.

Support for Markdown is planned!"
                                rows={15}
                                className="w-full px-6 py-6 bg-gray-50/50 border border-gray-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all resize-none text-gray-700 leading-relaxed font-medium"
                            />
                            <div className="absolute bottom-4 right-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                <span>{content.length} characters</span>
                            </div>
                        </div>

                        <div className="flex gap-4 p-4 bg-amber-50/50 rounded-2xl border border-amber-100/50">
                            <div className="text-amber-600 shrink-0">
                                <Info size={20} />
                            </div>
                            <p className="text-xs text-amber-800 font-medium leading-relaxed">
                                Your 'About Us' page is one of the most visited pages on your store.
                                A compelling story can increase your conversion rate by building emotional connection and trust.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Sidebar Tips */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200">
                        <h3 className="text-lg font-black mb-4 flex items-center gap-2">
                            <Target size={20} />
                            Quick Tips
                        </h3>
                        <ul className="space-y-4 text-sm font-medium opacity-90">
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                                <span>Share your company's mission and values clearly.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                                <span>Explain the problem you solve for your customers.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                                <span>Keep it authentic and human - don't be afraid to show personality!</span>
                            </li>
                        </ul>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:border-pink-200 transition-colors">
                            <div className="p-3 bg-pink-50 rounded-2xl text-pink-600 group-hover:scale-110 transition-transform">
                                <Heart size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Core Values</p>
                                <p className="text-sm font-bold text-gray-700">Build Connection</p>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:border-blue-200 transition-colors">
                            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform">
                                <History size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Heritage</p>
                                <p className="text-sm font-bold text-gray-700">Share your History</p>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:border-emerald-200 transition-colors">
                            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 group-hover:scale-110 transition-transform">
                                <Globe size={20} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Impact</p>
                                <p className="text-sm font-bold text-gray-700">Your Reach</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
