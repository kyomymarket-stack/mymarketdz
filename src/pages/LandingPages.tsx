import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Image as ImageIcon, Layout, ExternalLink, Sparkles, Eye, MousePointer2, ArrowRight, Settings } from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { cn, formatCurrency } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { SearchInput } from '../components/ui/SearchInput';

import type { Product } from '../types';

export default function LandingPages() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { settings } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching products:', error);
            } else {
                setProducts(data || []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = (product.title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (product.sku?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    return (
        <div className="flex flex-col gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                        <Layout className="text-primary" size={24} />
                        {t('common.landing_pages')}
                    </h1>
                    <p className="text-sm text-gray-500 font-medium">Manage and preview high-conversion landing pages for your products.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={() => navigate('/ai-landing-builder')}
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold shadow-lg hover:shadow-xl transition-all gap-2"
                    >
                        <Sparkles size={16} className="animate-pulse" />
                        AI Landing Builder
                    </Button>
                    <div className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold border border-indigo-100 flex items-center gap-1.5 shadow-sm">
                        <Sparkles size={14} className="animate-pulse" />
                        AI Architect Ready
                    </div>
                </div>
            </div>

            {/* Quick Stats / Info Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { icon: Layout, label: 'Active Pages', value: products.length, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { icon: MousePointer2, label: 'Optimization', value: 'High', color: 'text-purple-600', bg: 'bg-purple-50' },
                    { icon: Eye, label: 'Views Today', value: '1,284', color: 'text-green-600', bg: 'bg-green-50' },
                ].map((stat, i) => (
                    <div key={i} className={cn("p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 bg-white")}>
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg, stat.color)}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{stat.label}</p>
                            <p className="text-xl font-black text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <SearchInput
                        placeholder={t('products.search')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-gray-50/50 border-gray-100 focus:bg-white transition-all h-11"
                    />
                </div>
            </div>

            {/* Grid View */}
            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4 shadow-sm">
                            <Skeleton className="aspect-video w-full rounded-xl" />
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                    <Layout size={48} className="text-gray-200 mb-4" />
                    <p className="text-gray-500 font-medium">No products found to create landing pages.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product) => (
                        <div
                            key={product.id}
                            className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden flex flex-col"
                        >
                            {/* Preview Area */}
                            <div className="relative aspect-video bg-gray-50 overflow-hidden">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <ImageIcon size={40} strokeWidth={1} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <Button
                                        size="sm"
                                        className="w-full bg-white text-black hover:bg-gray-100 font-bold gap-2"
                                        onClick={() => window.open(`/#/landing/${product.id}`, '_blank')}
                                    >
                                        <Eye size={14} /> Preview Landing Page
                                    </Button>
                                </div>
                                {/* AI Enhanced Badge */}
                                {product.description && product.description.length > 100 && (
                                    <div className="absolute top-3 left-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1">
                                        <Sparkles size={10} className="animate-pulse" /> AI Enhanced
                                    </div>
                                )}
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur shadow-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                                    Conversion Optimized
                                </div>
                            </div>

                            {/* Content Area */}
                            <div className="p-5 flex-1 flex flex-col gap-4">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{product.title}</h3>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500 font-medium">{product.sku || 'No SKU'}</span>
                                        <span className="text-sm font-black text-primary">{formatCurrency(product.price, settings.currency)}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[11px] font-bold py-1 h-9 border-gray-100 hover:bg-gray-50 gap-1.5"
                                        onClick={() => navigate(`/landing-pages/${product.id}/customize`)}
                                    >
                                        <Settings size={14} /> Customize
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-[11px] font-bold py-1 h-9 border-gray-100 hover:bg-gray-50 gap-1.5"
                                        onClick={() => window.open(`/#/landing/${product.id}`, '_blank')}
                                    >
                                        View Live <ExternalLink size={12} />
                                    </Button>
                                </div>
                            </div>

                            {/* Design Link */}
                            <div
                                className="px-5 py-3 bg-gray-50 border-t border-gray-50 flex items-center justify-between cursor-pointer hover:bg-indigo-50/50 transition-colors"
                                onClick={() => navigate(`/products/${product.id}`)}
                            >
                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                                    <Sparkles size={12} /> Design Architect
                                </span>
                                <ArrowRight size={12} className="text-indigo-400 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
