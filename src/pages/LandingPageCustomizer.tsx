import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';
import LandingPage from './LandingPage';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ArrowLeft, Save, Loader2, Smartphone, Monitor, Undo, Eye, Palette, Layout, ShoppingBag, MessageSquare, HelpCircle, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { AIDesignAssistant } from '../components/products/AIDesignAssistant';

type Tab = 'content' | 'design' | 'layout' | 'checkout' | 'social';

export default function LandingPageCustomizer() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { t } = useTranslation();
    const [originalProduct, setOriginalProduct] = useState<Product | null>(null);
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
    const [activeTab, setActiveTab] = useState<Tab>('content');

    useEffect(() => {
        if (id) fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (data) {
            console.log('Fetched Product Data:', data);
            setOriginalProduct(data);
            setProduct({
                ...data,
                offer_faq: data.offer_faq || [],
                offer_testimonials: data.offer_testimonials || []
            });
        }
        setLoading(false);
    };

    const handleSave = async () => {
        if (!product || !id) return;
        setSaving(true);
        try {
            const { error } = await supabase
                .from('products')
                .update({
                    offer_enabled: product.offer_enabled,
                    offer_title: product.offer_title,
                    offer_subtitle: product.offer_subtitle,
                    offer_discount: product.offer_discount,
                    offer_timer_hours: product.offer_timer_hours,
                    offer_timer_minutes: product.offer_timer_minutes,
                    offer_bg_color: product.offer_bg_color,
                    offer_text_color: product.offer_text_color,
                    offer_page_bg_color: product.offer_page_bg_color,
                    offer_btn_bg_color: product.offer_btn_bg_color,
                    offer_btn_text_color: product.offer_btn_text_color,
                    offer_show_gallery: product.offer_show_gallery,
                    offer_show_ai_insights: product.offer_show_ai_insights,
                    offer_show_benefits: product.offer_show_benefits,
                    offer_show_social_proof: product.offer_show_social_proof,
                    offer_success_message: product.offer_success_message,
                    offer_checkout_title: product.offer_checkout_title,
                    offer_form_subtitle: product.offer_form_subtitle,
                    offer_show_faq: product.offer_show_faq,
                    offer_faq: product.offer_faq,
                    offer_show_testimonials: product.offer_show_testimonials,
                    offer_testimonials: product.offer_testimonials,
                    offer_allow_cod: product.offer_allow_cod,
                    offer_allow_card: product.offer_allow_card,
                    offer_show_social_links: product.offer_show_social_links,
                    // Extended Customization
                    offer_accent_color: product.offer_accent_color,
                    offer_typography_heading: product.offer_typography_heading,
                    offer_typography_body: product.offer_typography_body,
                    offer_typography_weight: product.offer_typography_weight,
                    offer_animation_enabled: product.offer_animation_enabled,
                    offer_animation_speed: product.offer_animation_speed,
                    offer_shipping_time: product.offer_shipping_time,
                    offer_shipping_message: product.offer_shipping_message,
                    offer_show_shipping_calc: product.offer_show_shipping_calc,
                    offer_guarantee_money_back: product.offer_guarantee_money_back,
                    offer_guarantee_warranty: product.offer_guarantee_warranty,
                    offer_guarantee_return: product.offer_guarantee_return,
                    offer_trust_badges: product.offer_trust_badges,
                    offer_conversion_boosters: product.offer_conversion_boosters,
                    offer_section_order: product.offer_section_order
                })
                .eq('id', id);

            if (error) throw error;
            toast(t('landing_page_customizer.messages.updated_success'), 'success');
            setOriginalProduct(product);
        } catch (error: any) {
            console.error('Failed to update landing page:', error);
            toast(`${t('landing_page_customizer.messages.update_failed')}: ${error.message || 'Unknown error'}`, 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: keyof Product, value: any) => {
        if (!product) return;
        setProduct({ ...product, [field]: value });
    };

    const addFaq = () => {
        const faqs = [...(product?.offer_faq || [])];
        faqs.push({ q: t('landing_page_customizer.social_tab.new_question'), a: t('landing_page_customizer.social_tab.new_answer') });
        handleChange('offer_faq', faqs);
    };

    const removeFaq = (index: number) => {
        const faqs = [...(product?.offer_faq || [])];
        faqs.splice(index, 1);
        handleChange('offer_faq', faqs);
    };

    const updateFaq = (index: number, field: 'q' | 'a', value: string) => {
        const faqs = [...(product?.offer_faq || [])];
        faqs[index] = { ...faqs[index], [field]: value };
        handleChange('offer_faq', faqs);
    };

    const addTestimonial = () => {
        const items = [...(product?.offer_testimonials || [])];
        items.push({ name: t('landing_page_customizer.social_tab.testimonial_default_name'), text: t('landing_page_customizer.social_tab.testimonial_default_text'), rating: 5 });
        handleChange('offer_testimonials', items);
    };

    const removeTestimonial = (index: number) => {
        const items = [...(product?.offer_testimonials || [])];
        items.splice(index, 1);
        handleChange('offer_testimonials', items);
    };

    const updateTestimonial = (index: number, field: string, value: any) => {
        const items = [...(product?.offer_testimonials || [])];
        items[index] = { ...items[index], [field]: value };
        handleChange('offer_testimonials', items);
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
    if (!product) return <div>{t('landing_page_customizer.messages.product_not_found')}</div>;

    const hasChanges = JSON.stringify(originalProduct) !== JSON.stringify(product);

    return (
        <div className="flex h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 overflow-hidden font-sans">
            {/* Sidebar Controls */}
            <div className="w-[480px] bg-white/95 backdrop-blur-xl border-r border-gray-200/60 flex flex-col z-20 shadow-2xl shadow-gray-900/5">
                <div className="p-6 border-b border-gray-100/80 flex items-center gap-4 bg-gradient-to-r from-white to-gray-50/50">
                    <Button variant="ghost" size="sm" onClick={() => navigate('/landing-pages')} className="p-2.5 hover:bg-gray-100 rounded-xl transition-all">
                        <ArrowLeft size={20} className="text-gray-700" />
                    </Button>
                    <div className="flex-1">
                        <h2 className="font-black text-xl tracking-tight text-gray-900">{t('landing_page_customizer.title')}</h2>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">{t('landing_page_customizer.subtitle')}</p>
                    </div>
                    {hasChanges && (
                        <Button variant="ghost" size="sm" onClick={() => setProduct(originalProduct)} className="text-xs font-bold text-amber-600 hover:bg-amber-50 rounded-xl px-3 py-2 transition-all">
                            <Undo size={14} className="mr-1.5" /> {t('landing_page_customizer.reset_all')}
                        </Button>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100/80 overflow-x-auto no-scrollbar bg-gray-50/30">
                    {(['content', 'design', 'layout', 'checkout', 'social'] as Tab[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-none min-w-[90px] p-4 text-[10px] font-black uppercase tracking-wider border-b-2 transition-all ${activeTab === tab ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'}`}
                        >
                            <div className="flex flex-col items-center gap-1">
                                {tab === 'content' && <Eye size={16} />}
                                {tab === 'design' && <Palette size={16} />}
                                {tab === 'layout' && <Layout size={16} />}
                                {tab === 'checkout' && <ShoppingBag size={16} />}
                                {tab === 'social' && <MessageSquare size={16} />}
                                {t(`landing_page_customizer.tabs.${tab}`)}
                            </div>
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-8 scroll-smooth custom-scrollbar bg-gradient-to-b from-white to-gray-50/30">
                    {activeTab === 'content' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-xl border border-indigo-100">
                                    <div>
                                        <label className="text-sm font-bold text-gray-900">{t('landing_page_customizer.content.enable_offer')}</label>
                                        <p className="text-xs text-gray-600 mt-0.5">{t('landing_page_customizer.content.enable_offer_desc')}</p>
                                    </div>
                                    <div className={`relative w-14 h-7 rounded-full transition-all cursor-pointer ${product.offer_enabled !== false ? 'bg-gradient-to-r from-indigo-600 to-violet-600' : 'bg-gray-300'}`}
                                        onClick={() => handleChange('offer_enabled', !product.offer_enabled)}>
                                        <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${product.offer_enabled !== false ? 'left-8' : 'left-1'}`} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                        {t('landing_page_customizer.content.offer_title')}
                                    </label>
                                    <Input
                                        value={product.offer_title || ''}
                                        onChange={(e) => handleChange('offer_title', e.target.value)}
                                        placeholder={t('landing_page_customizer.content.offer_title_placeholder')}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div>
                                        {t('landing_page_customizer.content.button_cta')}
                                    </label>
                                    <Input
                                        value={product.offer_discount || ''}
                                        onChange={(e) => handleChange('offer_discount', e.target.value)}
                                        placeholder={t('landing_page_customizer.content.button_cta_placeholder')}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-pink-500"></div>
                                        {t('landing_page_customizer.content.offer_subtitle')}
                                    </label>
                                    <Input
                                        value={product.offer_subtitle || ''}
                                        onChange={(e) => handleChange('offer_subtitle', e.target.value)}
                                        placeholder={t('landing_page_customizer.content.offer_subtitle_placeholder')}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.content.timer_hours')}</label>
                                        <Input
                                            type="number"
                                            value={product.offer_timer_hours || 4}
                                            onChange={(e) => handleChange('offer_timer_hours', parseInt(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.content.timer_minutes')}</label>
                                        <Input
                                            type="number"
                                            value={product.offer_timer_minutes || 0}
                                            onChange={(e) => handleChange('offer_timer_minutes', parseInt(e.target.value))}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Headline & Description */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    {t('landing_page_customizer.hero_section.title')}
                                </h3>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.hero_section.main_headline')}</label>
                                    <Input
                                        value={product.title || ''}
                                        onChange={(e) => handleChange('title', e.target.value)}
                                        placeholder={t('landing_page_customizer.hero_section.placeholders.headline')}
                                        className="font-bold text-lg"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.hero_section.product_description')}</label>
                                    <textarea
                                        value={product.description || ''}
                                        onChange={(e) => handleChange('description', e.target.value)}
                                        placeholder={t('landing_page_customizer.hero_section.placeholders.description')}
                                        className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] resize-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.hero_section.price_display')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input
                                            type="number"
                                            value={product.price || ''}
                                            onChange={(e) => handleChange('price', parseFloat(e.target.value))}
                                            placeholder={t('landing_page_customizer.hero_section.placeholders.price')}
                                        />
                                        <Input
                                            type="number"
                                            value={product.compare_at_price || ''}
                                            onChange={(e) => handleChange('compare_at_price', parseFloat(e.target.value))}
                                            placeholder={t('landing_page_customizer.hero_section.placeholders.compare_price')}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.hero_section.urgency_message')}</label>
                                    <Input
                                        placeholder={t('landing_page_customizer.hero_section.placeholders.urgency')}
                                        className="text-sm"
                                    />
                                    <p className="text-[10px] text-gray-500">{t('landing_page_customizer.hero_section.urgency_hint')}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'design' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                            {/* Color Palette */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Palette size={14} />
                                    {t('landing_page_customizer.design_tab.color_palette')}
                                </h3>

                                <div className="space-y-4">
                                    {[
                                        { label: t('landing_page_customizer.design.timer_background'), field: 'offer_bg_color', default: '#fff7ed', desc: t('landing_page_customizer.design_tab.descriptions.timer_bg') },
                                        { label: t('landing_page_customizer.design.timer_text'), field: 'offer_text_color', default: '#f97316', desc: t('landing_page_customizer.design_tab.descriptions.timer_text') },
                                        { label: t('landing_page_customizer.design.button_background'), field: 'offer_btn_bg_color', default: '#4f46e5', desc: t('landing_page_customizer.design_tab.descriptions.button_bg') },
                                        { label: t('landing_page_customizer.design.button_text'), field: 'offer_btn_text_color', default: '#ffffff', desc: t('landing_page_customizer.design_tab.descriptions.button_text') },
                                        { label: t('landing_page_customizer.design.page_background'), field: 'offer_page_bg_color', default: '#ffffff', desc: t('landing_page_customizer.design_tab.descriptions.page_bg') },
                                        { label: t('landing_page_customizer.design_tab.accent_color'), field: 'offer_accent_color', default: '#10b981', desc: t('landing_page_customizer.design_tab.descriptions.accent') }
                                    ].map((item) => (
                                        <div key={item.field} className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-bold text-gray-700">{item.label}</label>
                                                <span className="text-[10px] text-gray-500">{item.desc}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="h-12 w-12 rounded-xl border-2 border-gray-200 cursor-pointer relative overflow-hidden shadow-sm hover:scale-105 transition-transform"
                                                    style={{ backgroundColor: (product as any)[item.field] || item.default }}
                                                >
                                                    <input
                                                        type="color"
                                                        value={(product as any)[item.field] || item.default}
                                                        onChange={(e) => handleChange(item.field as any, e.target.value)}
                                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                                    />
                                                </div>
                                                <Input
                                                    value={(product as any)[item.field] || item.default}
                                                    onChange={(e) => handleChange(item.field as any, e.target.value)}
                                                    className="font-mono text-sm flex-1"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Typography */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.design_tab.typography')}</h3>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.design_tab.heading_size')}</label>
                                        <select
                                            value={product.offer_typography_heading || 'text-3xl'}
                                            onChange={(e) => handleChange('offer_typography_heading', e.target.value)}
                                            className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="text-4xl">{t('landing_page_customizer.typography_options.extra_large')}</option>
                                            <option value="text-3xl">{t('landing_page_customizer.typography_options.large')}</option>
                                            <option value="text-2xl">{t('landing_page_customizer.typography_options.medium')}</option>
                                            <option value="text-xl">{t('landing_page_customizer.typography_options.small')}</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.design_tab.body_size')}</label>
                                        <select
                                            value={product.offer_typography_body || 'text-base'}
                                            onChange={(e) => handleChange('offer_typography_body', e.target.value)}
                                            className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="text-lg">{t('landing_page_customizer.typography_options.large')}</option>
                                            <option value="text-base">{t('landing_page_customizer.typography_options.medium')}</option>
                                            <option value="text-sm">{t('landing_page_customizer.typography_options.small')}</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.design_tab.font_weight')}</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[{ label: t('landing_page_customizer.typography_options.normal'), value: 'font-normal' }, { label: t('landing_page_customizer.typography_options.medium'), value: 'font-medium' }, { label: t('landing_page_customizer.typography_options.bold'), value: 'font-bold' }].map((weight) => (
                                                <button
                                                    key={weight.value}
                                                    onClick={() => handleChange('offer_typography_weight', weight.value)}
                                                    className={`p-2 border rounded-lg text-xs font-bold transition-colors ${product.offer_typography_weight === weight.value ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-gray-200 hover:bg-gray-50'}`}
                                                >
                                                    {weight.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Animation Settings */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.design_tab.animations')}</h3>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer" onClick={() => handleChange('offer_animation_enabled', !product.offer_animation_enabled)}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-700">{t('landing_page_customizer.design_tab.enable_scroll')}</p>
                                            <p className="text-[10px] text-gray-500">{t('landing_page_customizer.design_tab.scroll_desc')}</p>
                                        </div>
                                        <div className={`w-12 h-6 rounded-full transition-colors relative ${product.offer_animation_enabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${product.offer_animation_enabled ? 'left-7' : 'left-1'}`} />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.design_tab.animation_speed')}</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={product.offer_animation_speed || 50}
                                            onChange={(e) => handleChange('offer_animation_speed', parseInt(e.target.value))}
                                            className="w-full accent-indigo-600"
                                        />
                                        <div className="flex justify-between text-[10px] text-gray-500">
                                            <span>{t('landing_page_customizer.design_tab.slow')}</span>
                                            <span>{t('landing_page_customizer.design_tab.fast')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'layout' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                            {/* Section Visibility */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Layout size={14} />
                                    {t('landing_page_customizer.layout_tab.section_visibility')}
                                </h3>

                                <div className="space-y-3">
                                    {[
                                        { label: t('landing_page_customizer.layout_tab.show_gallery'), field: 'offer_show_gallery', desc: t('landing_page_customizer.layout_tab.descriptions.gallery') },
                                        { label: t('landing_page_customizer.layout_tab.show_ai_insights'), field: 'offer_show_ai_insights', desc: t('landing_page_customizer.layout_tab.descriptions.ai_insights') },
                                        { label: t('landing_page_customizer.layout_tab.show_benefits'), field: 'offer_show_benefits', desc: t('landing_page_customizer.layout_tab.descriptions.benefits') },
                                        { label: t('landing_page_customizer.layout_tab.show_social_proof'), field: 'offer_show_social_proof', desc: t('landing_page_customizer.layout_tab.descriptions.social_proof') },
                                        { label: t('landing_page_customizer.layout_tab.show_faq'), field: 'offer_show_faq', desc: t('landing_page_customizer.layout_tab.descriptions.faq') },
                                        { label: t('landing_page_customizer.layout_tab.show_testimonials'), field: 'offer_show_testimonials', desc: t('landing_page_customizer.layout_tab.descriptions.testimonials') },
                                        { label: t('landing_page_customizer.layout_tab.show_social_links'), field: 'offer_show_social_links', desc: t('landing_page_customizer.layout_tab.descriptions.social_links') }
                                    ].map((item) => (
                                        <div key={item.field} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:from-gray-100 hover:to-gray-50 transition-all cursor-pointer border border-gray-100" onClick={() => handleChange(item.field as any, (product as any)[item.field] === false ? true : false)}>
                                            <div>
                                                <label className="text-sm font-bold text-gray-800 cursor-pointer">{item.label}</label>
                                                <p className="text-[10px] text-gray-500 mt-0.5">{item.desc}</p>
                                            </div>
                                            <div className={`w-12 h-6 rounded-full transition-all relative ${(product as any)[item.field] !== false ? 'bg-gradient-to-r from-indigo-600 to-violet-600' : 'bg-gray-300'}`}>
                                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${(product as any)[item.field] !== false ? 'left-7' : 'left-1'}`} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Trust Elements */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.layout_tab.trust_badges')}</h3>

                                <div className="space-y-3">
                                    {[
                                        { label: t('landing_page_customizer.layout_tab.badges.money_back'), icon: '💰', id: 'guarantee' },
                                        { label: t('landing_page_customizer.layout_tab.badges.free_shipping'), icon: '🚚', id: 'shipping' },
                                        { label: t('landing_page_customizer.layout_tab.badges.secure_checkout'), icon: '🔒', id: 'secure' },
                                        { label: t('landing_page_customizer.layout_tab.badges.support'), icon: '💬', id: 'support' }
                                    ].map((badge) => {
                                        const isSelected = (product.offer_trust_badges || []).includes(badge.id);
                                        return (
                                            <div
                                                key={badge.id}
                                                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"
                                                onClick={() => {
                                                    const current = product.offer_trust_badges || [];
                                                    const newValue = current.includes(badge.id)
                                                        ? current.filter(id => id !== badge.id)
                                                        : [...current, badge.id];
                                                    handleChange('offer_trust_badges', newValue);
                                                }}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl">{badge.icon}</span>
                                                    <span className="text-sm font-bold text-gray-700">{badge.label}</span>
                                                </div>
                                                <div className={`w-12 h-6 rounded-full transition-colors relative ${isSelected ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${isSelected ? 'left-7' : 'left-1'}`} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Section Ordering */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.layout_tab.section_order')}</h3>
                                <p className="text-xs text-gray-500">{t('landing_page_customizer.layout_tab.drag_reorder')}</p>

                                <div className="space-y-2">
                                    {[
                                        { id: 'Hero', label: t('landing_page_customizer.sections.hero') },
                                        { id: 'Gallery', label: t('landing_page_customizer.sections.gallery') },
                                        { id: 'Benefits', label: t('landing_page_customizer.sections.benefits') },
                                        { id: 'Testimonials', label: t('landing_page_customizer.sections.testimonials') },
                                        { id: 'FAQ', label: t('landing_page_customizer.sections.faq') },
                                        { id: 'Checkout', label: t('landing_page_customizer.sections.checkout') }
                                    ].map((section, i) => (
                                        <div key={section.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-move hover:bg-gray-100 transition-colors">
                                            <div className="text-gray-400">
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"></path>
                                                </svg>
                                            </div>
                                            <span className="text-sm font-bold text-gray-700 flex-1">{section.label}</span>
                                            <span className="text-xs text-gray-400">#{i + 1}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'checkout' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                            {/* Form Customization */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <ShoppingBag size={14} />
                                    {t('landing_page_customizer.checkout_tab.title')}
                                </h3>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.checkout_tab.form_title')}</label>
                                        <Input
                                            value={product.offer_checkout_title || ''}
                                            onChange={(e) => handleChange('offer_checkout_title', e.target.value)}
                                            placeholder={t('landing_page_customizer.checkout_tab.form_title_placeholder')}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.checkout_tab.form_subtitle')}</label>
                                        <Input
                                            value={product.offer_form_subtitle || ''}
                                            onChange={(e) => handleChange('offer_form_subtitle', e.target.value)}
                                            placeholder={t('landing_page_customizer.checkout_tab.form_subtitle_placeholder')}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('landing_page_customizer.checkout_tab.success_message')}</label>
                                        <Input
                                            value={product.offer_success_message || ''}
                                            onChange={(e) => handleChange('offer_success_message', e.target.value)}
                                            placeholder={t('landing_page_customizer.checkout_tab.success_message_placeholder')}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.checkout_tab.payment_availability')}</h3>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{t('landing_page_customizer.checkout_tab.allow_cod')}</p>
                                            <p className="text-[10px] text-gray-600 mt-0.5">{t('landing_page_customizer.checkout_tab.allow_cod_desc')}</p>
                                        </div>
                                        <div
                                            className={`w-14 h-7 rounded-full transition-all relative cursor-pointer ${product.offer_allow_cod !== false ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gray-300'}`}
                                            onClick={() => handleChange('offer_allow_cod', product.offer_allow_cod === false ? true : false)}
                                        >
                                            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${product.offer_allow_cod !== false ? 'left-8' : 'left-1'}`} />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{t('landing_page_customizer.checkout_tab.allow_card')}</p>
                                            <p className="text-[10px] text-gray-600 mt-0.5">{t('landing_page_customizer.checkout_tab.allow_card_desc')}</p>
                                        </div>
                                        <div
                                            className={`w-14 h-7 rounded-full transition-all relative cursor-pointer ${product.offer_allow_card !== false ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-300'}`}
                                            onClick={() => handleChange('offer_allow_card', product.offer_allow_card === false ? true : false)}
                                        >
                                            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${product.offer_allow_card !== false ? 'left-8' : 'left-1'}`} />
                                        </div>
                                    </div>

                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                                        <p className="text-[10px] text-amber-700 font-bold flex items-center gap-2">
                                            <span>⚠️</span>
                                            {t('landing_page_customizer.checkout_tab.payment_note')}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Shipping Options */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.checkout_settings.shipping_delivery')}</h3>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.checkout_settings.estimated_delivery')}</label>
                                        <Input
                                            value={product.offer_shipping_time || ''}
                                            onChange={(e) => handleChange('offer_shipping_time', e.target.value)}
                                            placeholder={t('landing_page_customizer.checkout_settings.placeholders.delivery')}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-700">{t('landing_page_customizer.checkout_settings.shipping_cost_msg')}</label>
                                        <Input
                                            value={product.offer_shipping_message || ''}
                                            onChange={(e) => handleChange('offer_shipping_message', e.target.value)}
                                            placeholder={t('landing_page_customizer.checkout_settings.placeholders.shipping_msg')}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer" onClick={() => handleChange('offer_show_shipping_calc', !product.offer_show_shipping_calc)}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-700">{t('landing_page_customizer.checkout_settings.show_calculator')}</p>
                                            <p className="text-[10px] text-gray-500">{t('landing_page_customizer.checkout_settings.calculator_desc')}</p>
                                        </div>
                                        <div className={`w-12 h-6 rounded-full transition-colors relative ${product.offer_show_shipping_calc ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${product.offer_show_shipping_calc ? 'left-7' : 'left-1'}`} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Guarantees */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.checkout_settings.guarantees_policies')}</h3>

                                <div className="space-y-3">
                                    {[
                                        { label: t('landing_page_customizer.checkout_settings.guarantee_money_back'), field: 'offer_guarantee_money_back', desc: t('landing_page_customizer.checkout_settings.placeholders.days_30') },
                                        { label: t('landing_page_customizer.checkout_settings.warranty'), field: 'offer_guarantee_warranty', desc: t('landing_page_customizer.checkout_settings.placeholders.year_1') },
                                        { label: t('landing_page_customizer.checkout_settings.return_policy'), field: 'offer_guarantee_return', desc: t('landing_page_customizer.checkout_settings.placeholders.days_14') }
                                    ].map((item) => (
                                        <div key={item.field} className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100">
                                            <div>
                                                <span className="text-sm font-bold text-gray-700 block">{item.label}</span>
                                                <span className="text-xs text-gray-400">{item.desc}</span>
                                            </div>
                                            <Input
                                                value={(product as any)[item.field] || ''}
                                                onChange={(e) => handleChange(item.field as any, e.target.value)}
                                                className="w-32 text-xs"
                                                placeholder={item.desc}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Conversion Boosters */}
                            <div className="space-y-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('landing_page_customizer.layout_tab.conversion_boosters')}</h3>

                                <div className="space-y-3">
                                    {[
                                        { label: t('landing_page_customizer.layout_tab.boosters.viewing'), desc: t('landing_page_customizer.layout_tab.boosters.viewing_desc'), id: 'view_counter' },
                                        { label: t('landing_page_customizer.layout_tab.boosters.purchased'), desc: t('landing_page_customizer.layout_tab.boosters.purchased_desc'), id: 'purchase_notif' },
                                        { label: t('landing_page_customizer.layout_tab.boosters.stock'), desc: t('landing_page_customizer.layout_tab.boosters.stock_desc'), id: 'stock_counter' },
                                        { label: t('landing_page_customizer.layout_tab.boosters.exit_intent'), desc: t('landing_page_customizer.layout_tab.boosters.exit_intent_desc'), id: 'exit_intent' }
                                    ].map((item) => {
                                        const isSelected = (product.offer_conversion_boosters || []).includes(item.id);
                                        return (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"
                                                onClick={() => {
                                                    const current = product.offer_conversion_boosters || [];
                                                    const newValue = current.includes(item.id)
                                                        ? current.filter(id => id !== item.id)
                                                        : [...current, item.id];
                                                    handleChange('offer_conversion_boosters', newValue);
                                                }}
                                            >
                                                <div>
                                                    <p className="text-sm font-bold text-gray-700">{item.label}</p>
                                                    <p className="text-[10px] text-gray-500">{item.desc}</p>
                                                </div>
                                                <div className={`w-12 h-6 rounded-full transition-colors relative ${isSelected ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${isSelected ? 'left-7' : 'left-1'}`} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'social' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b pb-2">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <HelpCircle size={14} /> {t('landing_page_customizer.social_tab.faq_title')}
                                    </h3>
                                    <Button size="sm" variant="ghost" onClick={addFaq} className="h-7 text-[10px] font-black uppercase">
                                        <Plus size={12} className="mr-1" /> {t('landing_page_customizer.social_tab.add_faq')}
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    {(product.offer_faq || []).map((faq, i) => (
                                        <div key={i} className="p-4 bg-gray-50 rounded-2xl space-y-3 relative group">
                                            <button onClick={() => removeFaq(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Trash2 size={14} />
                                            </button>
                                            <Input
                                                value={faq.q}
                                                onChange={(e) => updateFaq(i, 'q', e.target.value)}
                                                placeholder={t('landing_page_customizer.social_tab.question_placeholder')}
                                                className="bg-white font-bold"
                                            />
                                            <textarea
                                                value={faq.a}
                                                onChange={(e) => updateFaq(i, 'a', e.target.value)}
                                                placeholder={t('landing_page_customizer.social_tab.answer_placeholder')}
                                                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black min-h-[80px]"
                                            />
                                        </div>
                                    ))}
                                    {(!product.offer_faq || product.offer_faq.length === 0) && (
                                        <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-3xl text-gray-400 text-xs font-bold">
                                            {t('landing_page_customizer.social_tab.no_faqs')}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b pb-2">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                        <MessageSquare size={14} /> {t('landing_page_customizer.social_tab.testimonials_title')}
                                    </h3>
                                    <Button size="sm" variant="ghost" onClick={addTestimonial} className="h-7 text-[10px] font-black uppercase">
                                        <Plus size={12} className="mr-1" /> {t('landing_page_customizer.social_tab.add_testimonial')}
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    {(product.offer_testimonials || []).map((testimonial, i) => (
                                        <div key={i} className="p-4 bg-gray-50 rounded-2xl space-y-3 relative group">
                                            <button onClick={() => removeTestimonial(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Trash2 size={14} />
                                            </button>
                                            <div className="flex gap-2">
                                                <Input
                                                    value={testimonial.name}
                                                    onChange={(e) => updateTestimonial(i, 'name', e.target.value)}
                                                    placeholder={t('landing_page_customizer.social_tab.name_placeholder')}
                                                    className="flex-1 bg-white font-bold"
                                                />
                                                <Input
                                                    type="number"
                                                    value={testimonial.rating}
                                                    onChange={(e) => updateTestimonial(i, 'rating', parseInt(e.target.value))}
                                                    className="w-20 bg-white"
                                                    min="1" max="5"
                                                />
                                            </div>
                                            <textarea
                                                value={testimonial.text}
                                                onChange={(e) => updateTestimonial(i, 'text', e.target.value)}
                                                placeholder={t('landing_page_customizer.social_tab.testimonial_placeholder')}
                                                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-black h-24"
                                            />
                                        </div>
                                    ))}
                                    {(!product.offer_testimonials || product.offer_testimonials.length === 0) && (
                                        <div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-3xl text-gray-400 text-xs font-bold">
                                            {t('landing_page_customizer.social_tab.no_testimonials')}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-gray-200/80 bg-gradient-to-t from-white to-gray-50/50 sticky bottom-0 mt-auto backdrop-blur-sm">
                    <Button onClick={handleSave} disabled={saving} className="w-full h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xl shadow-indigo-500/20 hover:shadow-2xl hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98]">
                        {saving ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="animate-spin" size={20} />
                                <span>{t('landing_page_customizer.saving')}</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save size={20} />
                                <span>{t('landing_page_customizer.save_changes')}</span>
                            </div>
                        )}
                    </Button>
                </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 relative bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 flex flex-col h-full overflow-hidden">
                <div className="h-16 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 flex items-center justify-between px-8 shadow-sm z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50"></div>
                        <Monitor size={18} className="text-gray-600" />
                        <span className="text-sm font-black text-gray-700 uppercase tracking-wide">{t('landing_page_customizer.live_preview')}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-100/80 p-1.5 rounded-xl border border-gray-200/60">
                        <button
                            onClick={() => setDevice('desktop')}
                            className={`p-2.5 rounded-lg transition-all ${device === 'desktop' ? 'bg-white shadow-md text-indigo-600 border border-indigo-100' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                            title={t('landing_page_customizer.desktop_view')}
                        >
                            <Monitor size={18} />
                        </button>
                        <button
                            onClick={() => setDevice('mobile')}
                            className={`p-2.5 rounded-lg transition-all ${device === 'mobile' ? 'bg-white shadow-md text-indigo-600 border border-indigo-100' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                            title={t('landing_page_customizer.mobile_view')}
                        >
                            <Smartphone size={18} />
                        </button>
                    </div>
                    <div className="w-20" /> {/* Spacer */}
                </div>

                <div className="flex-1 overflow-hidden flex items-center justify-center p-10 bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.03),transparent_50%)] pointer-events-none" />
                    <div className="absolute inset-0 pattern-grid-lg opacity-[0.02] pointer-events-none" />

                    <div className={`
                        transition-all duration-500 bg-white overflow-hidden relative
                        ${device === 'mobile'
                            ? 'w-[375px] h-[812px] rounded-[3rem] border-[10px] border-gray-900 shadow-[0_60px_120px_-20px_rgba(0,0,0,0.4)] ring-8 ring-gray-900/5'
                            : 'w-full h-full max-w-[1400px] rounded-2xl border-2 border-gray-200/60 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)]'}
                     `}>
                        {/* Status Bar for mobile */}
                        {device === 'mobile' && (
                            <div className="absolute top-0 inset-x-0 h-6 bg-gray-900 z-50 flex justify-between px-6 items-center pointer-events-none">
                                <div className="w-16 h-4 bg-black rounded-b-xl mx-auto" />
                            </div>
                        )}

                        <div className="w-full h-full overflow-y-auto custom-scrollbar bg-white">
                            <LandingPage previewData={product || undefined} />
                        </div>
                    </div>
                </div>
                {product && (
                    <AIDesignAssistant
                        productTitle={product.title || ''}
                        productDescription={product.description || ''}
                        productImage={product.image_url}
                        onUpdateTitle={(title) => setProduct(prev => prev ? { ...prev, title } : null)}
                        onUpdateDescription={(description) => setProduct(prev => prev ? { ...prev, description } : null)}
                        onUpdateOptions={(options) => setProduct(prev => prev ? { ...prev, options } : null)}
                        onUpdateBlueprint={(items) => {
                            setProduct(prev => {
                                if (!prev) return null;
                                const newTags = [...(prev.tags || [])];
                                items.forEach(item => {
                                    const cleanedItem = item.replace(/🚀|🔋|📸|💬|⚡|🎨/g, '').trim();
                                    const strategyParts = cleanedItem.split(':');
                                    const strategyTitle = strategyParts[0].trim();
                                    const strategyDesc = strategyParts.slice(1).join(':').trim();
                                    const strategyTag = `Strategy: ${strategyTitle}${strategyDesc ? ` - ${strategyDesc}` : ''}`;
                                    if (!newTags.includes(strategyTag)) {
                                        newTags.push(strategyTag);
                                    }
                                });
                                return { ...prev, tags: newTags };
                            });
                            toast(`${items.length} ${t('landing_page_customizer.ai_assistant.strategy_applied')}`, "success");
                        }}
                        onUpdateOfferBranding={(branding) => {
                            setProduct(prev => prev ? {
                                ...prev,
                                offer_enabled: true,
                                offer_title: branding.offer_title,
                                offer_subtitle: branding.offer_subtitle,
                                offer_bg_color: branding.offer_bg_color,
                                offer_btn_bg_color: branding.offer_btn_bg_color,
                                offer_btn_text_color: branding.offer_btn_text_color
                            } : null);
                            toast(t('landing_page_customizer.ai_assistant.branding_applied'), "success");
                        }}
                        onUpdateFAQ={(faq) => {
                            setProduct(prev => prev ? { ...prev, offer_faq: faq } : null);
                            toast(t('landing_page_customizer.ai_assistant.faq_applied'), "success");
                        }}
                        onUpdateTestimonials={(testimonials) => {
                            setProduct(prev => prev ? { ...prev, offer_testimonials: testimonials } : null);
                            toast(t('landing_page_customizer.ai_assistant.testimonials_applied'), "success");
                        }}
                    />
                )}
            </div>
        </div>
    );
}
