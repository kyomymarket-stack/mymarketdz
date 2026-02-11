import { useState } from 'react';
import { Upload, Wand2, ExternalLink, Sparkles, Check, Copy } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface GeneratedPage {
    productName: string;
    headline: string;
    subheadline: string;
    price: string;
    features: string[];
    description: string;
    cta: string;
    imageUrl: string;
}

export default function EdoukStyleBuilder() {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedPage, setGeneratedPage] = useState<GeneratedPage | null>(null);
    const [copied, setCopied] = useState(false);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.size <= 2 * 1024 * 1024) { // 2MB limit like edouk
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            alert('الصورة كبيرة جداً. الحد الأقصى 2MB');
        }
    };

    const handleGenerate = async () => {
        if (!selectedImage || !imagePreview) return;

        setIsGenerating(true);

        try {
            // Import AI analysis
            const { analyzeProductImage } = await import('../lib/aiLandingAnalysis');

            const analysis = await analyzeProductImage({
                imageDataUrl: imagePreview,
                style: 'budget' // Default to mass-market style like edouk
            });

            // Transform to simple page structure
            const page: GeneratedPage = {
                productName: analysis.data.name,
                headline: analysis.landingPageCopy.hero,
                subheadline: analysis.landingPageCopy.subheadline,
                price: '2,999 دج', // Default price, user can edit
                features: analysis.landingPageCopy.benefits.slice(0, 6),
                description: analysis.description.long,
                cta: analysis.landingPageCopy.cta,
                imageUrl: imagePreview
            };

            setGeneratedPage(page);
        } catch (error) {
            console.error('Generation error:', error);

            // Fallback demo content
            const fallbackPage: GeneratedPage = {
                productName: 'منتج مميز',
                headline: '✨ اكتشف الحل المثالي لاحتياجاتك اليومية!',
                subheadline: 'منتج عصري بجودة عالية وسعر مناسب - مصمم للسوق الجزائري',
                price: '2,999 دج',
                features: [
                    '💎 جودة عالمية مضمونة',
                    '⏰ توفير الوقت والجهد',
                    '🛡️ ضمان سنة كاملة',
                    '✨ تصميم عصري',
                    '💰 سعر مناسب',
                    '🚚 توصيل مجاني'
                ],
                description: 'هل تبحث عن الحل المثالي؟ 🤔\n\nهذا المنتج صُمم خصيصاًلتلبية احتياجاتك اليومية بأفضل جودة وسعر مناسب.',
                cta: 'اطلب الآن - الدفع عند الاستلام',
                imageUrl: imagePreview
            };

            setGeneratedPage(fallbackPage);
        } finally {
            setIsGenerating(false);
        }
    };

    const copyPageUrl = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Edouk-style simple landing page preview
    const renderGeneratedPage = () => {
        if (!generatedPage) return null;

        return (
            <div className="space-y-8">
                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-4 p-6 bg-white rounded-2xl shadow-lg border-2 border-gray-100">
                    <div>
                        <h3 className="text-xl font-black text-gray-900">صفحتك جاهزة! 🎉</h3>
                        <p className="text-sm text-gray-600">يمكنك تحرير ومشاركة الصفحة الآن</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={copyPageUrl}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-900 shadow-sm"
                        >
                            {copied ? <Check size={18} /> : <Copy size={18} />}
                            <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                        </Button>
                        <Button className="bg-green-600 hover:bg-green-700 shadow-lg">
                            <ExternalLink size={18} />
                            <span>مشاركة</span>
                        </Button>
                    </div>
                </div>

                {/* Mobile Preview */}
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-8 rounded-3xl">
                    <div className="max-w-md mx-auto">
                        {/* Phone Frame */}
                        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-8 border-gray-800">
                            {/* Status Bar */}
                            <div className="bg-gray-900 px-6 py-2 flex items-center justify-between text-white text-xs">
                                <span>9:41</span>
                                <span>●●●●●</span>
                            </div>

                            {/* Page Content */}
                            <div className="bg-white">
                                {/* Hero Image */}
                                <div className="relative h-80 bg-gradient-to-br from-indigo-100 to-purple-100">
                                    <img
                                        src={generatedPage.imageUrl}
                                        alt={generatedPage.productName}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                </div>

                                {/* Product Info */}
                                <div className="p-6 space-y-6">
                                    {/* Title & Price */}
                                    <div>
                                        <h1 className="text-2xl font-black text-gray-900 mb-2">
                                            {generatedPage.headline}
                                        </h1>
                                        <p className="text-gray-600 mb-4">{generatedPage.subheadline}</p>
                                        <div className="flex items-center gap-3">
                                            <span className="text-3xl font-black  text-green-600">{generatedPage.price}</span>
                                            <span className="text-sm text-gray-500 line-through">3,999 دج</span>
                                        </div>
                                    </div>

                                    {/* CTA Button */}
                                    <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-black text-lg py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all">
                                        {generatedPage.cta} 🛒
                                    </button>

                                    {/* Trust Badges */}
                                    <div className="grid grid-cols-3 gap-2 py-4 border-y border-gray-200">
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">🚚</div>
                                            <div className="text-xs font-bold text-gray-600">توصيل مجاني</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">💳</div>
                                            <div className="text-xs font-bold text-gray-600">دفع عند الاستلام</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">🛡️</div>
                                            <div className="text-xs font-bold text-gray-600">ضمان سنة</div>
                                        </div>
                                    </div>

                                    {/* Features */}
                                    <div>
                                        <h3 className="font-black text-lg mb-3">المميزات:</h3>
                                        <div className="space-y-2">
                                            {generatedPage.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-start gap-2 p-3 bg-gray-50 rounded-xl">
                                                    <span className="text-sm">{feature}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <h3 className="font-black text-lg mb-3">الوصف:</h3>
                                        <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                                            {generatedPage.description}
                                        </p>
                                    </div>

                                    {/* Final CTA */}
                                    <button className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-black text-lg py-4 rounded-2xl shadow-xl">
                                        اطلب الآن 📞
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit / Regenerate */}
                <div className="flex gap-4">
                    <Button
                        onClick={() => { setGeneratedPage(null); setSelectedImage(null); setImagePreview(''); }}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-900"
                    >
                        <Upload size={20} />
                        <span>تحميل صورة جديدة</span>
                    </Button>
                    <Button
                        onClick={handleGenerate}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                    >
                        <Wand2 size={20} />
                        <span>إعادة إنشاء</span>
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500">
            <div className="max-w-4xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full mb-6">
                        <Sparkles className="text-yellow-300" size={20} />
                        <span className="text-white font-black">AI Powered</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black text-white mb-4">
                        أنشئ صفحة هبوط في ثوان
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                        فقط ارفع صورة المنتج وسيقوم الذكاء الاصطناعي بإنشاء صفحة مبيعات احترافية لك
                    </p>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
                    {!generatedPage ? (
                        <>
                            {!imagePreview ? (
                                // Upload Section (Edouk Style)
                                <label className="block cursor-pointer group">
                                    <div className="border-3 border-dashed border-gray-300 rounded-3xl p-12 hover:border-blue-500 hover:bg-blue-50/50 transition-all">
                                        <div className="text-center space-y-6">
                                            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl">
                                                <Upload className="text-white" size={40} />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-gray-900 mb-2">
                                                    اسحب الصورة هنا أو اضغط للتحميل
                                                </h3>
                                                <p className="text-gray-600">
                                                    PNG, JPG, WEBP • حتى 2MB
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                </label>
                            ) : (
                                // Image Preview + Generate
                                <div className="space-y-6">
                                    <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                                        <img src={imagePreview} alt="Preview" className="w-full h-auto" />
                                        <button
                                            onClick={() => { setImagePreview(''); setSelectedImage(null); }}
                                            className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg transition-colors"
                                        >
                                            حذف
                                        </button>
                                    </div>

                                    <Button
                                        onClick={handleGenerate}
                                        disabled={isGenerating}
                                        className="w-full h-16 text-xl font-black bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-2xl text-white rounded-2xl"
                                    >
                                        {isGenerating ? (
                                            <>
                                                <Wand2 className="animate-spin" size={24} />
                                                <span>جاري إنشاء صفحتك...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles size={24} />
                                                <span>إنشاء صفحة المنتج ← </span>
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </>
                    ) : (
                        renderGeneratedPage()
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-12 text-white/80 text-sm">
                    <p>Powered by AI • Optimized for Algerian Market 🇩🇿</p>
                </div>
            </div>
        </div>
    );
}
