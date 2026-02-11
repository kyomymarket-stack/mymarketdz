import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Package, Image as ImageIcon, X, Loader2, Plus, Trash2, Sparkles } from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';
import { AIDesignAssistant } from '../components/products/AIDesignAssistant';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { cn, formatCurrency } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { SearchInput } from '../components/ui/SearchInput';
import { exportToCSV } from '../lib/exportUtils';
import { parseCSV } from '../lib/importUtils';

import type { Product, ProductOption, ProductVariant } from '../types';

const INITIAL_PRODUCTS: Product[] = [];

export default function Products() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { settings } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Draft' | 'Archived'>('All');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [stockFilter, setStockFilter] = useState<'All' | 'Low' | 'Out'>('All');
    const [vendorFilter, setVendorFilter] = useState('All');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'stock-asc' | 'stock-desc' | 'name-asc' | 'name-desc'>('newest');
    const [isCreating, setIsCreating] = useState(false);
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const importFileInputRef = useRef<HTMLInputElement>(null);

    // New Product Form State
    const [newProduct, setNewProduct] = useState<Partial<Product>>({
        status: 'Active',
        category: '',
        price: 0,
        stock_quantity: 0,
        options: [],
        variants: [],
        has_variants: false,
        tags: []
    });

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

    const generateVariants = (options: ProductOption[]) => {
        if (!options.length) return [];

        const combinations = options.reduce((acc, option) => {
            const result: any[] = [];
            const values = option.values.length ? option.values : ['Default'];

            if (acc.length === 0) {
                return values.map(val => ({ [option.name]: val }));
            }

            acc.forEach(prev => {
                values.forEach(val => {
                    result.push({ ...prev, [option.name]: val });
                });
            });
            return result;
        }, [] as any[]);

        return combinations.map((combo, idx) => {
            const title = Object.values(combo).join(' / ');
            return {
                id: crypto.randomUUID(),
                title,
                sku: `${newProduct.sku || 'SKU'}-${idx + 1}`,
                price: newProduct.price || 0,
                stock_quantity: 0,
                options: combo,
            };
        });
    };

    const handleAddOption = () => {
        const newOptions = [...(newProduct.options || []), { name: 'Size', values: [] }];
        const newVariants = generateVariants(newOptions);
        setNewProduct({
            ...newProduct,
            options: newOptions,
            variants: newVariants,
            has_variants: true
        });
    };

    const handleRemoveOption = (index: number) => {
        const newOptions = (newProduct.options || []).filter((_, i) => i !== index);
        const newVariants = generateVariants(newOptions);
        setNewProduct({
            ...newProduct,
            options: newOptions,
            variants: newVariants,
            has_variants: newOptions.length > 0
        });
    };

    const handleUpdateOption = (index: number, field: keyof ProductOption, value: any) => {
        const newOptions = [...(newProduct.options || [])];
        newOptions[index] = { ...newOptions[index], [field]: value };
        const newVariants = generateVariants(newOptions);
        setNewProduct({ ...newProduct, options: newOptions, variants: newVariants });
    };

    const handleUpdateVariant = (index: number, field: keyof ProductVariant, value: any) => {
        const newVariants = [...(newProduct.variants || [])];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setNewProduct({ ...newProduct, variants: newVariants });
    };

    const handleCreateProduct = async () => {
        if (!newProduct.title) return; // Basic validation
        setIsSaving(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .insert([{
                    title: newProduct.title,
                    description: newProduct.description || 'No description',
                    sku: newProduct.sku,
                    price: newProduct.price,
                    stock_quantity: newProduct.stock_quantity,
                    status: newProduct.status,
                    category: newProduct.category || 'Uncategorized',
                    vendor: newProduct.vendor || 'MyStore',
                    image_url: newProduct.image_url || null,
                    options: newProduct.options || [],
                    variants: newProduct.variants || [],
                    has_variants: newProduct.has_variants || false
                }])
                .select()
                .single();

            if (error) throw error;

            setProducts([data, ...products]);
            setIsCreating(false);
            setNewProduct({ status: 'Active', price: 0, stock_quantity: 0, options: [], variants: [], has_variants: false });
        } catch (error) {
            console.error('Error creating product:', error);
            const errorMessage = (error as any).message || 'Failed to create product';
            alert(`Error: ${errorMessage}. Please try again.`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        // Read file as base64 for fallback
        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64 = e.target?.result as string;

            try {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                let { error: uploadError } = await supabase.storage
                    .from('product-images')
                    .upload(filePath, file);

                if (!uploadError) {
                    // Upload successful - use public URL
                    const { data } = supabase.storage
                        .from('product-images')
                        .getPublicUrl(filePath);
                    setNewProduct({ ...newProduct, image_url: data.publicUrl });
                } else {
                    // Upload failed - use base64 as fallback
                    console.warn('Storage bucket not available, using base64:', uploadError);
                    setNewProduct({ ...newProduct, image_url: base64 });
                }
            } catch (error) {
                // Any other error - still use base64 as fallback
                console.error('Error uploading image:', error);
                setNewProduct({ ...newProduct, image_url: base64 });
            } finally {
                setIsUploading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = (product.title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (product.sku?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || product.status === statusFilter;
        const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
        const matchesVendor = vendorFilter === 'All' || product.vendor === vendorFilter;
        const matchesStock = stockFilter === 'All' ||
            (stockFilter === 'Low' && product.stock_quantity > 0 && product.stock_quantity <= 10) ||
            (stockFilter === 'Out' && product.stock_quantity <= 0);
        return matchesSearch && matchesStatus && matchesCategory && matchesVendor && matchesStock;
    }).sort((a, b) => {
        switch (sortBy) {
            case 'oldest': return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
            case 'price-asc': return a.price - b.price;
            case 'price-desc': return b.price - a.price;
            case 'stock-asc': return a.stock_quantity - b.stock_quantity;
            case 'stock-desc': return b.stock_quantity - a.stock_quantity;
            case 'name-asc': return a.title.localeCompare(b.title);
            case 'name-desc': return b.title.localeCompare(a.title);
            case 'newest':
            default: return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        }
    });

    const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
    const vendors = Array.from(new Set(products.map(p => p.vendor).filter(Boolean)));

    const handleExport = () => {
        if (products.length === 0) {
            alert('No products to export');
            return;
        }

        const exportData = products.map(product => ({
            'Title': product.title,
            'SKU': product.sku,
            'Price': product.price.toFixed(2),
            'Currency': settings.currency,
            'Stock': product.stock_quantity,
            'Status': product.status,
            'Category': product.category,
            'Vendor': product.vendor,
            'Description': product.description,
            'Image URL': product.image_url
        }));

        exportToCSV(exportData, `products_export_${new Date().toISOString().split('T')[0]}`);
    };

    const handleImportClick = () => {
        importFileInputRef.current?.click();
    };

    const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        const reader = new FileReader();

        reader.onload = async (e) => {
            const text = e.target?.result as string;
            try {
                const data = await parseCSV(text);

                if (data.length === 0) {
                    alert('No data found in CSV file');
                    setIsImporting(false);
                    return;
                }

                const productsToInsert = data.map(row => ({
                    title: row['Title'] || 'Untitled Product',
                    description: row['Description'] || '',
                    sku: row['SKU'] || '',
                    price: parseFloat(row['Price']) || 0,
                    stock_quantity: parseInt(row['Stock']) || 0,
                    status: row['Status'] || 'Draft',
                    category: row['Category'] || 'Uncategorized',
                    vendor: row['Vendor'] || '',
                    image_url: row['Image URL'] || null,
                    options: [],
                    variants: [],
                    has_variants: false
                }));

                const { error } = await supabase
                    .from('products')
                    .insert(productsToInsert);

                if (error) throw error;

                alert(`Successfully imported ${productsToInsert.length} products`);
                fetchProducts();
            } catch (error) {
                console.error('Error importing products:', error);
                alert('Failed to import products. Please check the CSV format.');
            } finally {
                setIsImporting(false);
                if (importFileInputRef.current) {
                    importFileInputRef.current.value = '';
                }
            }
        };

        reader.readAsText(file);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'bg-[#c3e6cb] text-[#006041]'; // Polaris Success/Active Green
            case 'Draft': return 'bg-[#e4e5e7] text-[#4a5056]'; // Polaris Gray
            case 'Archived': return 'bg-[#fff5ea] text-[#8a6116]'; // Polaris Warning/Archived
            default: return 'bg-[#e4e5e7] text-[#4a5056]';
        }
    };

    if (isCreating) {
        return (
            <div className="max-w-4xl mx-auto pb-20">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4 md:mb-6">
                    <Button variant="ghost" onClick={() => setIsCreating(false)} className="h-8 w-8 p-0 rounded-lg hover:bg-black/5 shrink-0 self-start">
                        <X size={20} />
                    </Button>
                    <h1 className="text-lg md:text-xl font-bold text-[#202223]">{t('products.add_product')}</h1>
                    <div className="flex gap-2 sm:ml-auto w-full sm:w-auto">
                        <Button variant="secondary" onClick={() => setIsCreating(false)} className="flex-1 sm:flex-none">{t('common.cancel')}</Button>
                        <Button onClick={handleCreateProduct} disabled={isSaving} className="flex-1 sm:flex-none bg-primary text-white">
                            {isSaving ? <Loader2 className="animate-spin" /> : t('common.add')}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <div className="space-y-4">
                                <Input
                                    label="Title"
                                    placeholder="Short sleeve t-shirt"
                                    value={newProduct.title || ''}
                                    onChange={e => setNewProduct({ ...newProduct, title: e.target.value })}
                                />
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-[#202223]">Description</label>
                                    <textarea
                                        className="w-full h-32 bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#303030] focus:border-[#303030] transition-all resize-none shadow-sm"
                                        placeholder="Product description..."
                                        value={newProduct.description || ''}
                                        onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <h3 className="text-sm font-semibold mb-3 text-[#202223]">Media</h3>
                            <div
                                className="border border-dashed border-[#babfc3] rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-[#f6f6f7] transition-colors cursor-pointer relative"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {isUploading ? (
                                    <div className="flex flex-col items-center">
                                        <Loader2 className="animate-spin text-[#008060] mb-2" />
                                        <p className="text-sm text-[#6d7175]">Uploading...</p>
                                    </div>
                                ) : newProduct.image_url ? (
                                    <div className="relative w-full h-full min-h-[160px] flex items-center justify-center bg-[#f1f2f4] rounded">
                                        <img
                                            src={newProduct.image_url}
                                            alt="Preview"
                                            className="max-h-[200px] w-auto object-contain"
                                        />
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="absolute top-2 right-2 shadow-sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setNewProduct({ ...newProduct, image_url: '' });
                                            }}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <Button variant="secondary" size="sm" type="button" onClick={() => fileInputRef.current?.click()}>
                                            Add files
                                        </Button>
                                        <p className="text-xs text-[#6d7175] mt-2">Accepts images, videos, or 3D models</p>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <h3 className="text-sm font-semibold mb-3 text-[#202223]">Pricing</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="relative">
                                    <Input
                                        label="Price"
                                        type="number"
                                        placeholder="0.00"
                                        value={newProduct.price?.toString()}
                                        onChange={e => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
                                        className="pl-8"
                                    />
                                    <span className="absolute left-3 top-[32px] text-[#6d7175]">{settings.currency === 'USD' ? '$' : settings.currency}</span>
                                </div>
                                <Input
                                    label="Compare-at price"
                                    type="number"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-[#202223]">Variants & Options</h3>
                                <Button variant="secondary" size="sm" onClick={handleAddOption} className="gap-2 text-[#008060] border-[#008060] hover:bg-[#008060]/5">
                                    <Plus size={16} /> Add Option
                                </Button>
                            </div>

                            <div className="space-y-6">
                                {newProduct.options?.map((option, idx) => (
                                    <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-[#e1e3e5] relative group">
                                        <button
                                            onClick={() => handleRemoveOption(idx)}
                                            className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input
                                                label="Option Name"
                                                value={option.name}
                                                onChange={(e) => handleUpdateOption(idx, 'name', e.target.value)}
                                                placeholder="e.g. Size, Color, Material"
                                            />
                                            <div className="space-y-1">
                                                <label className="text-sm font-medium text-[#202223]">Option Values (comma separated)</label>
                                                <input
                                                    type="text"
                                                    className="w-full h-9 px-3 bg-white border border-[#babfc3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all text-sm"
                                                    value={(option.values || []).join(', ')}
                                                    onChange={(e) => handleUpdateOption(idx, 'values', e.target.value.split(',').map(v => v.trim()).filter(Boolean))}
                                                    placeholder="e.g. Small, Medium, Large"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {newProduct.variants && newProduct.variants.length > 0 && (
                                    <div className="overflow-x-auto border rounded-xl border-[#e1e3e5] shadow-sm">
                                        <table className="w-full text-left border-collapse min-w-[500px]">
                                            <thead>
                                                <tr className="border-b border-[#e1e3e5] bg-[#f9fafb]">
                                                    <th className="px-4 py-2.5 text-[10px] font-bold text-[#5c5f62] uppercase tracking-wider">Variant</th>
                                                    <th className="px-4 py-2.5 text-[10px] font-bold text-[#5c5f62] uppercase tracking-wider">Price ({settings.currency})</th>
                                                    <th className="px-4 py-2.5 text-[10px] font-bold text-[#5c5f62] uppercase tracking-wider">SKU</th>
                                                    <th className="px-4 py-2.5 text-[10px] font-bold text-[#5c5f62] uppercase tracking-wider">Stock</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#e1e3e5] bg-white">
                                                {newProduct.variants.map((variant, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="px-4 py-3 text-sm font-medium text-[#202223]">{variant.title}</td>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="number"
                                                                className="w-24 px-2 py-1.5 bg-white border border-[#babfc3] rounded-lg focus:ring-2 focus:ring-[#303030] outline-none text-sm transition-all"
                                                                value={variant.price}
                                                                onChange={(e) => handleUpdateVariant(idx, 'price', parseFloat(e.target.value))}
                                                            />
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="text"
                                                                className="w-full min-w-[120px] px-2 py-1.5 bg-white border border-[#babfc3] rounded-lg focus:ring-2 focus:ring-[#303030] outline-none text-sm transition-all"
                                                                value={variant.sku}
                                                                onChange={(e) => handleUpdateVariant(idx, 'sku', e.target.value)}
                                                            />
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <input
                                                                type="number"
                                                                className="w-20 px-2 py-1.5 bg-white border border-[#babfc3] rounded-lg focus:ring-2 focus:ring-[#303030] outline-none text-sm transition-all"
                                                                value={variant.stock_quantity}
                                                                onChange={(e) => handleUpdateVariant(idx, 'stock_quantity', parseInt(e.target.value))}
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {!newProduct.has_variants && (
                                    <div className="flex items-center gap-2 p-4 bg-[#f6f6f7] rounded-lg border border-dashed border-[#babfc3] justify-center text-[#6d7175]">
                                        <Package size={16} />
                                        <p className="text-xs">No variations added. This product will be sold as a single item.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <h3 className="text-sm font-semibold mb-3 text-[#202223]">Status</h3>
                            <select
                                className="w-full bg-white border border-[#babfc3] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#303030] focus:border-[#303030] transition-all"
                                value={newProduct.status}
                                onChange={e => setNewProduct({ ...newProduct, status: e.target.value as any })}
                            >
                                <option value="Active">Active</option>
                                <option value="Draft">Draft</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>

                        <div className="bg-white p-4 rounded-lg shadow-sm border border-[#e1e3e5]">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold text-[#202223]">Marketing Strategy</h3>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                        // Open assistant
                                    }}
                                    className="h-8 px-2 text-indigo-600 hover:bg-indigo-50 border-indigo-100 flex items-center gap-1.5"
                                >
                                    <Sparkles size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Build with AI</span>
                                </Button>
                            </div>
                            <div className="space-y-4">
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {(newProduct.tags || []).filter(t => t.startsWith('Strategy:')).map((tag, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 text-[10px] font-bold uppercase tracking-wider group animate-in fade-in zoom-in duration-300">
                                            <span className="max-w-[200px] truncate">{tag.replace('Strategy: ', '')}</span>
                                            <button
                                                onClick={() => {
                                                    setNewProduct(prev => ({
                                                        ...prev,
                                                        tags: (prev.tags || []).filter(t => t !== tag)
                                                    }));
                                                }}
                                                className="hover:text-indigo-900 transition-colors"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                    ))}
                                    {(!newProduct.tags || !newProduct.tags.some(t => t.startsWith('Strategy:'))) && (
                                        <p className="text-[10px] text-gray-400 italic">No marketing strategies applied yet.</p>
                                    )}
                                </div>
                                <div className="space-y-3">
                                    <Input
                                        label="Category"
                                        value={newProduct.category || ''}
                                        onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                                    />
                                    <Input
                                        label="Vendor"
                                        value={newProduct.vendor || ''}
                                        onChange={e => setNewProduct({ ...newProduct, vendor: e.target.value })}
                                    />
                                    <Input
                                        label="Tags"
                                        placeholder="Separate tags with commas"
                                        value={(newProduct.tags || []).filter(t => !t.startsWith('Strategy:')).join(', ')}
                                        onChange={e => {
                                            const otherTags = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                                            const strategyTags = (newProduct.tags || []).filter(t => t.startsWith('Strategy:'));
                                            setNewProduct({ ...newProduct, tags: [...strategyTags, ...otherTags] });
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <AIDesignAssistant
                    productTitle={newProduct.title || ''}
                    productDescription={newProduct.description || ''}
                    productImage={newProduct.image_url}
                    onUpdateTitle={(title) => setNewProduct(prev => ({ ...prev, title }))}
                    onUpdateDescription={(description) => setNewProduct(prev => ({ ...prev, description }))}
                    onUpdateOptions={(options) => {
                        const newVariants = generateVariants(options);
                        setNewProduct(prev => ({
                            ...prev,
                            options: options,
                            variants: newVariants,
                            has_variants: options.length > 0
                        }));
                    }}
                    onUpdateBlueprint={(items) => {
                        if (items.length > 0) {
                            setNewProduct(prev => {
                                const currentTags = (prev as any).tags || [];
                                const newTags = [...currentTags];

                                items.forEach(item => {
                                    // Remove existing emojis and "Strategy:" prefix to avoid doubles
                                    const cleanedItem = item.replace(/🚀|🔋|📸|💬|⚡/g, '').replace(/^Strategy:\s*/i, '').trim();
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
                        }
                    }}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 md:gap-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 className="text-lg md:text-xl font-bold text-[#202223]">{t('common.products')}</h1>
                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2 hidden sm:flex"
                        onClick={handleExport}
                    >
                        Export
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2 hidden sm:flex"
                        onClick={handleImportClick}
                        disabled={isImporting}
                    >
                        {isImporting ? <Loader2 className="animate-spin" size={16} /> : null}
                        Import
                    </Button>
                    <input
                        type="file"
                        ref={importFileInputRef}
                        className="hidden"
                        accept=".csv"
                        onChange={handleImportFile}
                    />
                    <Button size="sm" className="gap-2 flex-1 sm:flex-none justify-center" onClick={() => setIsCreating(true)}>
                        <span className="sm:hidden">+ Product</span>
                        <span className="hidden sm:inline">{t('products.add_product')}</span>
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-[#e1e3e5] overflow-hidden">
                <div className="p-4 border-b border-[#e1e3e5] flex flex-col xl:flex-row gap-4 justify-between xl:items-center">
                    <div className="w-full xl:w-96 flex-shrink-0">
                        <SearchInput
                            placeholder={t('products.search')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-10"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 items-center justify-start xl:justify-end">
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as any)}
                        >
                            <option value="All">All statuses</option>
                            <option value="Active">Active</option>
                            <option value="Draft">Draft</option>
                            <option value="Archived">Archived</option>
                        </select>
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <option value="All">All categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value as any)}
                        >
                            <option value="All">All stock</option>
                            <option value="Low">Low stock (≤10)</option>
                            <option value="Out">Out of stock (≤0)</option>
                        </select>
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={vendorFilter}
                            onChange={(e) => setVendorFilter(e.target.value)}
                        >
                            <option value="All">All vendors</option>
                            {vendors.map(v => (
                                <option key={v} value={v}>{v}</option>
                            ))}
                        </select>
                        <select
                            className="h-10 px-3 bg-white border border-[#babfc3] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#303030] transition-all cursor-pointer hover:bg-gray-50 flex-grow sm:flex-grow-0 w-full sm:w-auto"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                        >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="stock-asc">Stock: Low to High</option>
                            <option value="stock-desc">Stock: High to Low</option>
                            <option value="name-asc">Name: A-Z</option>
                            <option value="name-desc">Name: Z-A</option>
                        </select>
                    </div>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-[#e1e3e5]">
                    {isLoading ? (
                        <div className="flex flex-col items-center gap-2 py-12">
                            <Loader2 size={24} className="animate-spin text-[#008060]" />
                            <p className="text-sm text-[#6d7175]">{t('common.loading')}</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-12">
                            <Package size={32} className="text-[#babfc3]" />
                            <p className="text-sm font-medium text-[#6d7175]">{t('products.no_products')}</p>
                            <Button variant="secondary" size="sm" onClick={() => { setSearchTerm(''); setStatusFilter('All'); setCategoryFilter('All'); setStockFilter('All'); }} className="mt-2">
                                Clear filters
                            </Button>
                        </div>
                    ) : (
                        filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="p-3 hover:bg-[#f1f2f4] transition-colors cursor-pointer active:bg-[#e1e3e5]"
                                onClick={() => navigate(`/products/${product.id}`)}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="h-12 w-12 rounded-lg bg-[#f1f2f4] border border-[#e1e3e5] overflow-hidden flex-shrink-0 flex items-center justify-center">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                                        ) : (
                                            <ImageIcon size={18} className="text-[#babfc3]" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-semibold text-sm text-[#202223] truncate">{product.title}</p>
                                                <p className="text-xs text-[#6d7175] mt-0.5">{product.sku}</p>
                                            </div>
                                            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", getStatusColor(product.status))}>
                                                {product.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-sm font-semibold text-[#202223]">
                                                {formatCurrency(product.price, settings.currency)}
                                            </span>
                                            <span className={cn(
                                                "text-xs",
                                                product.stock_quantity <= 0 ? "text-[#d82c0d]" : "text-[#6d7175]"
                                            )}>
                                                {product.stock_quantity} in stock
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-[#f7f8fa] border-b border-[#e1e3e5]">
                                <th className="px-4 py-3 w-10">
                                    <input type="checkbox" className="rounded border-[#babfc3] bg-white text-[#2a2c2e] focus:ring-0 cursor-pointer" />
                                </th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">{t('products.name')}</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">{t('products.status')}</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">{t('products.inventory')}</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Category</th>
                                <th className="px-4 py-3 text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">Vendor</th>
                                <th className="px-4 py-3 text-right text-xs font-semibold text-[#5c5f62] uppercase tracking-wide">{t('products.price')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e1e3e5]">
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="border-b border-[#e1e3e5]">
                                        <td className="px-4 py-4"><Skeleton className="h-4 w-4" /></td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                <Skeleton className="h-10 w-10 flex-shrink-0" />
                                                <div className="space-y-2 flex-1">
                                                    <Skeleton className="h-4 w-32" />
                                                    <Skeleton className="h-3 w-20" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4"><Skeleton className="h-6 w-16 rounded-full" /></td>
                                        <td className="px-4 py-4"><Skeleton className="h-4 w-20" /></td>
                                        <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                                        <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                                        <td className="px-4 py-4 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                                    </tr>
                                ))
                            ) : filteredProducts.map((product) => (
                                <tr
                                    key={product.id}
                                    className="hover:bg-[#f1f2f4] transition-colors group cursor-pointer"
                                    onClick={() => navigate(`/products/${product.id}`)}
                                >
                                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                        <input type="checkbox" className="rounded border-[#babfc3] bg-white text-[#2a2c2e] focus:ring-0 cursor-pointer" />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-[#f1f2f4] border border-[#e1e3e5] overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                {product.image_url ? (
                                                    <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
                                                ) : (
                                                    <ImageIcon size={16} className="text-[#babfc3]" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-sm text-[#202223] truncate max-w-[200px] hover:underline hover:text-[#008060]">{product.title}</p>
                                                    {product.has_variants && (
                                                        <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-50 text-blue-600 font-bold uppercase border border-blue-100">
                                                            Variants
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-[#6d7175]">{product.sku}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={cn("inline-flex items-center px-2 py-1 rounded-full text-xs font-medium", getStatusColor(product.status))}>
                                            {product.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className={cn(
                                            "text-sm",
                                            product.stock_quantity <= 0 ? "text-[#d82c0d]" : "text-[#202223]"
                                        )}>
                                            {product.stock_quantity} {t('products.in_stock')}
                                            {product.stock_quantity <= 10 && product.stock_quantity > 0 && (
                                                <span className="ml-2 text-xs text-[#8a6116]">Low stock</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-[#202223]">{product.category}</td>
                                    <td className="px-4 py-3 text-sm text-[#202223]">{product.vendor}</td>
                                    <td className="px-4 py-3 text-right text-sm text-[#202223]">{formatCurrency(product.price, settings.currency)}</td>
                                </tr>
                            ))}
                            {!isLoading && filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-[#6d7175]">
                                        <div className="flex flex-col items-center gap-2">
                                            <Package size={32} className="text-[#babfc3]" />
                                            <p className="text-sm font-medium">{t('products.no_products')}</p>
                                            <Button variant="secondary" size="sm" onClick={() => { setSearchTerm(''); setStatusFilter('All'); setCategoryFilter('All'); setStockFilter('All'); setVendorFilter('All'); setSortBy('newest'); }} className="mt-2">
                                                Clear filters
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-3 border-t border-[#e1e3e5] bg-white flex items-center justify-center text-sm text-[#6d7175]">
                    {/* Simple Pagination */}
                    <div className="flex gap-2">
                        <Button variant="ghost" size="sm" disabled className="text-[#babfc3]">Previous</Button>
                        <Button variant="ghost" size="sm" disabled className="text-[#babfc3]">Next</Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
