import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Wand2, Image as ImageIcon, Bot, User, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    imageUrl?: string;
}

export default function AIPhotoStudio() {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: 'مرحباً! 👋 أنا مساعدك الذكي لإنشاء صور تسويقية احترافية.\n\nارفع صورة منتجك وسأقوم بتحويلها إلى بانر تسويقي احترافي خلال ثوان!'
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [productImage, setProductImage] = useState<string>('');
    const [generatedBanner, setGeneratedBanner] = useState<string>('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const imageUrl = reader.result as string;
                setProductImage(imageUrl);

                // Add user message with image
                setMessages(prev => [...prev, {
                    role: 'user',
                    content: 'قمت برفع صورة المنتج',
                    imageUrl
                }]);

                // Show analyzing message
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: '🔍 جاري تحليل الصورة بالذكاء الاصطناعي...'
                }]);

                try {
                    // Import and call AI analysis
                    const { analyzeProductImage } = await import('../lib/aiLandingAnalysis');
                    const analysis = await analyzeProductImage({
                        imageDataUrl: imageUrl,
                        style: 'budget' // Default style
                    });

                    // Extract title and description
                    const productTitle = analysis.data.name || 'منتج مميز';
                    const productDescription = analysis.description.short || analysis.description.long || 'وصف المنتج';

                    // Show analysis results
                    setMessages(prev => [...prev, {
                        role: 'assistant',
                        content: `✨ تم تحليل الصورة بنجاح!\n\n📌 **العنوان:**\n${productTitle}\n\n📝 **الوصف:**\n${productDescription}\n\n---\n\nيمكنني الآن إنشاء بانر احترافي لك. اختر أحد هذه الأساليب:\n\n1️⃣ خلفية فاخرة (Luxury)\n2️⃣ أسلوب عصري (Modern)\n3️⃣ أسلوب طبيعي (Natural)\n\nأو اكتب طلبك الخاص مثل: "أنشئ بانر فاخر مع عارضة أزياء"`
                    }]);

                } catch (error) {
                    console.error('Analysis error:', error);
                    // Fallback if AI analysis fails
                    setMessages(prev => [...prev, {
                        role: 'assistant',
                        content: 'تم استلام الصورة! 🎉\n\nيمكنني إنشاء بانر احترافي لك. اختر أحد هذه الأساليب:\n\n1️⃣ خلفية فاخرة (Luxury)\n2️⃣ أسلوب عصري (Modern)\n3️⃣ أسلوب طبيعي (Natural)\n\nأو اكتب طلبك الخاص مثل: "أنشئ بانر فاخر مع عارضة أزياء"'
                    }]);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const generateBanner = async (prompt: string) => {
        setIsProcessing(true);

        // Add processing message
        setMessages(prev => [...prev, {
            role: 'assistant',
            content: '⏳ جاري إنشاء البانر... هذا قد يستغرق 15-20 ثانية'
        }]);

        try {
            // Simulate AI banner generation (in production, this would call an AI image generation API)
            await new Promise(resolve => setTimeout(resolve, 3000));

            // For demo: create a styled banner overlay
            const banner = await createStyledBanner(productImage, prompt);
            setGeneratedBanner(banner);

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: '✨ تم إنشاء البانر بنجاح!\n\nيمكنك الآن:\n• تنزيل الصورة\n• طلب تعديلات\n• إنشاء نسخة جديدة بأسلوب مختلف',
                imageUrl: banner
            }]);

        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: '❌ حدث خطأ أثناء إنشاء البانر. الرجاء المحاولة مرة أخرى.'
            }]);
        } finally {
            setIsProcessing(false);
        }
    };

    const createStyledBanner = async (productImg: string, _style: string): Promise<string> => {
        // In production: Call an AI image generation API (Midjourney, DALL-E, Stable Diffusion)
        // For demo: Return product image with overlay
        return productImg;
    };

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || isProcessing) return;

        const userMessage = inputMessage.trim();
        setInputMessage('');

        // Add user message
        setMessages(prev => [...prev, {
            role: 'user',
            content: userMessage
        }]);

        // Check if this is a generation request
        const isGenerationRequest =
            userMessage.includes('أنشئ') ||
            userMessage.includes('generate') ||
            userMessage.includes('1') || userMessage.includes('2') || userMessage.includes('3') ||
            userMessage.includes('فاخر') || userMessage.includes('عصري') || userMessage.includes('طبيعي');

        if (isGenerationRequest && productImage) {
            await generateBanner(userMessage);
        } else if (!productImage) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: '📸 الرجاء رفع صورة المنتج أولاً حتى أتمكن من إنشاء بانر احترافي لك.'
                }]);
            }, 500);
        } else {
            // General response
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: 'فهمت طلبك! يمكنني مساعدتك في:\n\n• إنشاء بانرات تسويقية احترافية\n• تحسين الصور\n• إضافة خلفيات فاخرة\n• وضع نصوص ترويجية\n\nما الذي تريد أن نعمل عليه؟'
                }]);
            }, 500);
        }
    };

    return (
        <div className="h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex">
            {/* Chat Sidebar */}
            <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
                {/* Chat Header */}
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-indigo-600">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Bot className="text-white" size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-white">AI Photo Studio</h2>
                            <p className="text-xs text-purple-100">مساعدك الذكي للتصاميم</p>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((message, index) => (
                        <div key={index} className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            {/* Avatar */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${message.role === 'assistant'
                                ? 'bg-gradient-to-br from-purple-500 to-indigo-500'
                                : 'bg-gradient-to-br from-green-500 to-emerald-500'
                                }`}>
                                {message.role === 'assistant' ? (
                                    <Bot size={16} className="text-white" />
                                ) : (
                                    <User size={16} className="text-white" />
                                )}
                            </div>

                            {/* Message Content */}
                            <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                                <div className={`inline-block max-w-full p-4 rounded-2xl ${message.role === 'assistant'
                                        ? 'bg-gray-100 text-gray-900'
                                        : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                                    }`}>
                                    {/* Render formatted content */}
                                    <div className="text-sm leading-relaxed space-y-2">
                                        {message.content.split('\n').map((line, idx) => {
                                            // Check if line contains bold markdown **text**
                                            if (line.includes('**')) {
                                                const parts = line.split('**');
                                                return (
                                                    <p key={idx} className="whitespace-pre-line">
                                                        {parts.map((part, i) =>
                                                            i % 2 === 1 ? <strong key={i} className="font-black">{part}</strong> : part
                                                        )}
                                                    </p>
                                                );
                                            }
                                            return line ? <p key={idx} className="whitespace-pre-line">{line}</p> : <br key={idx} />;
                                        })}
                                    </div>
                                    {message.imageUrl && (
                                        <img
                                            src={message.imageUrl}
                                            alt="Product"
                                            className="mt-3 rounded-xl max-w-full h-auto shadow-lg"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {isProcessing && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                                <Loader2 size={16} className="text-white animate-spin" />
                            </div>
                            <div className="bg-gray-100 p-4 rounded-2xl">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Loader2 size={14} className="animate-spin" />
                                    <span>جاري المعالجة...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex gap-2 mb-3">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                        <Button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 bg-purple-100 hover:bg-purple-200 text-purple-700"
                        >
                            <ImageIcon size={18} />
                            <span className="text-sm">رفع صورة</span>
                        </Button>
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="اكتب رسالتك هنا..."
                            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-purple-500 text-sm"
                            disabled={isProcessing}
                        />
                        <Button
                            onClick={handleSendMessage}
                            disabled={!inputMessage.trim() || isProcessing}
                            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-6"
                        >
                            <Send size={18} />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto p-12">
                    {/* Live Preview Card */}
                    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                        {/* Preview Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-black text-white mb-1">معاينة مباشرة</h3>
                                    <p className="text-sm text-purple-100">Live Preview</p>
                                </div>
                                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2rounded-full">
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                                    <span className="text-xs font-bold text-white">LIVE</span>
                                </div>
                            </div>
                        </div>

                        {/* Preview Content */}
                        <div className="p-8">
                            {!productImage && !generatedBanner ? (
                                // Empty State
                                <div className="border-3 border-dashed border-gray-300 rounded-3xl p-16 text-center">
                                    <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center">
                                        <Bot className="text-purple-600" size={40} />
                                    </div>
                                    <h3 className="text-2xl font-black text-gray-900 mb-3">
                                        اطلب من المساعد إنشاء صورة
                                    </h3>
                                    <p className="text-gray-600 max-w-md mx-auto">
                                        ارفع صورة منتجك في الشات، واطلب من الذكاء الاصطناعي إنشاء بانر احترافي
                                    </p>
                                </div>
                            ) : generatedBanner ? (
                                // Generated Banner
                                <div className="space-y-6">
                                    <div className="relative rounded-3xl overflow-hidden shadow-2xl group">
                                        <img
                                            src={generatedBanner}
                                            alt="Generated Banner"
                                            className="w-full h-auto"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className="absolute bottom-6 left-6 right-6 flex gap-3">
                                                <Button className="flex-1 bg-white text-gray-900 hover:bg-gray-100">
                                                    <ImageIcon size={18} />
                                                    <span>تنزيل</span>
                                                </Button>
                                                <Button className="flex-1 bg-purple-600 hover:bg-purple-700">
                                                    <Wand2 size={18} />
                                                    <span>تعديل</span>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Banner Info */}
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-purple-50 p-4 rounded-2xl">
                                            <p className="text-xs font-bold text-purple-600 uppercase mb-1">الحالة</p>
                                            <p className="text-lg font-black text-gray-900">جاهز ✨</p>
                                        </div>
                                        <div className="bg-indigo-50 p-4 rounded-2xl">
                                            <p className="text-xs font-bold text-indigo-600 uppercase mb-1">الجودة</p>
                                            <p className="text-lg font-black text-gray-900">HD</p>
                                        </div>
                                        <div className="bg-green-50 p-4 rounded-2xl">
                                            <p className="text-xs font-bold text-green-600 uppercase mb-1">AI</p>
                                            <p className="text-lg font-black text-gray-900">Powered</p>
                                        </div>
                                    </div>
                                </div>
                            ) : productImage ? (
                                // Uploaded Product (before generation)
                                <div className="space-y-6">
                                    <div className="relative rounded-3xl overflow-hidden shadow-xl">
                                        <img
                                            src={productImage}
                                            alt="Product"
                                            className="w-full h-auto"
                                        />
                                        <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 px-4 py-2 rounded-full text-xs font-black shadow-lg">
                                            في انتظار التعليمات
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-2xl border-2 border-purple-200">
                                        <p className="text-sm text-gray-700">
                                            💡 <strong>نصيحة:</strong> اطلب من المساعد إنشاء بانر احترافي باختيار أحد الأساليب أو اكتب طلبك الخاص
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mt-8 grid grid-cols-3 gap-4">
                        {[
                            { icon: Sparkles, label: 'AI Powered', desc: 'إنشاء ذكي', color: 'purple' },
                            { icon: Wand2, label: 'Quick Edit', desc: 'تعديل سريع', color: 'indigo' },
                            { icon: ImageIcon, label: 'HD Quality', desc: 'جودة عالية', color: 'pink' },
                        ].map((feature, i) => (
                            <div key={i} className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${feature.color}-500 to-${feature.color}-600 flex items-center justify-center mb-4 shadow-lg`}>
                                    <feature.icon className="text-white" size={24} />
                                </div>
                                <p className="text-sm font-bold text-white mb-1">{feature.label}</p>
                                <p className="text-xs text-white/60">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
