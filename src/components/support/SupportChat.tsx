import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, Sparkles, ChevronRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { cn, formatCurrency } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { useTranslation } from 'react-i18next';

interface Message {
    id: string;
    text: string;
    sender: 'ai' | 'user';
    timestamp: Date;
}

export const SupportChat = () => {
    const { t } = useTranslation();
    const { settings } = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initialize first message with translation
    useEffect(() => {
        setMessages([
            {
                id: '1',
                text: t('chat.initial_message', { storeName: settings.storeName }),
                sender: 'ai',
                timestamp: new Date()
            }
        ]);
    }, [t, settings.storeName]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        // Simulate AI thinking
        setTimeout(async () => {
            const response = await getAIResponse(inputValue);
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: response,
                sender: 'ai',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsTyping(false);
        }, 1500);
    };

    const getSupportedPayments = () => {
        const methods = settings.paymentMethods || {};
        const list: string[] = [];
        if (methods.cashOnDelivery) list.push(t('settings.payments.cash_on_delivery'));
        if (methods.edahabia || methods.baridiMob || methods.baridiPay) list.push(t('settings.payments.edahabia'));
        if (methods.cib) list.push(t('settings.payments.cib'));
        if (methods.creditCard) list.push(t('settings.payments.credit_card'));
        if (methods.bankTransfer) list.push(t('settings.payments.bank_transfer'));

        return list.length > 0 ? list.join(', ') : t('settings.payments.cash_on_delivery');
    };

    const getAIResponse = async (input: string): Promise<string> => {
        const query = input.toLowerCase();

        // Product query
        if (query.includes('product') || query.includes('item') || query.includes('buy') ||
            query.includes('منتج') || query.includes('شراء') || query.includes('produit') || query.includes('acheter')) {
            try {
                const { data } = await supabase
                    .from('products')
                    .select('title')
                    .eq('status', 'Active')
                    .limit(3);

                if (data && data.length > 0) {
                    const products = data.map(p => p.title).join(', ');
                    return t('chat.responses.products', { products });
                }
            } catch (e) { }
            return t('chat.responses.products_fallback');
        }

        // Free Shipping query
        if ((query.includes('free') && (query.includes('shipping') || query.includes('delivery'))) ||
            (query.includes('مجاني') && (query.includes('شحن') || query.includes('توصيل'))) ||
            (query.includes('gratuit') && query.includes('livraison'))) {
            if (settings.freeShippingEnabled) {
                return t('chat.responses.free_shipping', { threshold: formatCurrency(settings.freeShippingThreshold, settings.currency) });
            }
        }

        // Shipping query
        if (query.includes('shipping') || query.includes('delivery') || query.includes('time') ||
            query.includes('شحن') || query.includes('توصيل') || query.includes('livraison')) {
            const cost = settings.freeShippingEnabled ? t('storefront.free_delivery') : formatCurrency(settings.flatRateShipping, settings.currency);
            return t('chat.responses.shipping', { cost });
        }

        // Price query
        if (query.includes('price') || query.includes('cost') ||
            query.includes('سعر') || query.includes('ثمن') || query.includes('prix')) {
            return t('chat.responses.price');
        }

        // Offer / Discount query
        if (query.includes('offer') || query.includes('discount') || query.includes('promo') || query.includes('deal') ||
            query.includes('عرض') || query.includes('خصم') || query.includes('تخفيض') || query.includes('offre') || query.includes('réduction')) {
            if (settings.offerEnabled) {
                return t('chat.responses.offer', {
                    title: settings.offerTitle || '',
                    subtitle: settings.offerSubtitle || ''
                });
            }
        }

        // About / Store Name query
        if (query.includes('who are you') || query.includes('store name') || query.includes('about') ||
            query.includes('من أنت') || query.includes('اسم المتجر') || query.includes('qui es-tu')) {
            return t('chat.initial_message', { storeName: settings.storeName });
        }

        // Contact query
        if (query.includes('human') || query.includes('contact') || query.includes('phone') || query.includes('help') ||
            query.includes('مساعدة') || query.includes('اتصال') || query.includes('aide')) {
            const contactPhone = settings.supportPhone || settings.storePhone;
            const phoneRaw = contactPhone ? contactPhone.replace(/\D/g, '') : '';
            return contactPhone ? t('chat.responses.contact', { phone: contactPhone, phoneRaw }) : t('chat.responses.contact_fallback');
        }

        // Payment query
        if (query.includes('payment') || query.includes('pay') ||
            query.includes('دفع') || query.includes('paiement')) {
            return t('chat.responses.payment', { methods: getSupportedPayments() });
        }

        return t('chat.responses.fallback');
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100] font-sans isolate">
            <AnimatePresence mode="wait">
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.2 } }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="mb-6 w-[380px] h-[600px] flex flex-col overflow-hidden shadow-2xl rounded-[32px] border border-white/20 bg-white/80 backdrop-blur-xl ring-1 ring-black/5"
                    >
                        {/* Premium Header */}
                        <div className="relative p-6 text-white shrink-0 overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80 z-0"></div>

                            {/* Abstract Shapes in Header */}
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                            <div className="absolute top-10 -left-10 w-24 h-24 bg-black/10 rounded-full blur-xl"></div>

                            <div className="relative z-10 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-inner">
                                            <Bot size={24} className="text-white drop-shadow-md" />
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 flex h-4 w-4">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-primary"></span>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg leading-tight tracking-tight drop-shadow-sm">{t('chat.kyo_support')}</h3>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <Sparkles size={12} className="text-yellow-300" />
                                            <span className="text-xs font-medium text-white/90 tracking-wide">{t('chat.status_online')}</span>
                                        </div>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors border border-white/10"
                                >
                                    <X size={20} />
                                </motion.button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent bg-slate-50/50">
                            {messages.map((msg) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    className={cn(
                                        "flex gap-3 max-w-[85%]",
                                        msg.sender === 'user' ? "ml-auto flex-row-reverse" : ""
                                    )}
                                    key={msg.id}
                                >
                                    <div className={cn(
                                        "w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-black/5 mt-auto",
                                        msg.sender === 'ai' ? "bg-white text-primary" : "bg-white text-gray-600 hidden" // Hide user avatar for cleaner look
                                    )}>
                                        {msg.sender === 'ai' && <Bot size={18} />}
                                    </div>
                                    <div className={cn(
                                        "p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative group",
                                        msg.sender === 'ai'
                                            ? "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                                            : "bg-gradient-to-br from-primary to-indigo-600 text-white rounded-br-none shadow-indigo-200"
                                    )}>
                                        {msg.text}
                                        <span className={cn(
                                            "text-[10px] absolute -bottom-5 w-[max-content] opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 font-medium",
                                            msg.sender === 'user' ? "right-0" : "left-0"
                                        )}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex gap-3 max-w-[85%]"
                                >
                                    <div className="w-9 h-9 rounded-2xl bg-white text-primary flex items-center justify-center shrink-0 shadow-sm border border-black/5 mt-auto">
                                        <Bot size={18} />
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white border border-gray-100 rounded-bl-none shadow-sm flex items-center gap-1.5 h-[52px]">
                                        <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"></span>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Quick Suggestions - Floating Chips */}
                        {!isTyping && messages.length < 5 && (
                            <div className="px-5 pb-3 bg-slate-50/50">
                                <p className="text-xs font-medium text-gray-400 mb-2 pl-1 uppercase tracking-wider">Suggested actions</p>
                                <div className="flex gap-2 flex-wrap">
                                    {Object.entries(t('chat.suggestions', { returnObjects: true }) as Record<string, string>).map(([key, value], idx) => (
                                        <motion.button
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.1 }}
                                            key={key}
                                            onClick={() => {
                                                setInputValue(value);
                                                // Optional: Auto-send for smoother UX
                                            }}
                                            className="group flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-200/60 rounded-xl text-xs font-semibold text-gray-600 hover:text-primary hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all duration-300 active:scale-95"
                                        >
                                            {value}
                                            <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 -ml-2 group-hover:ml-0 transition-all duration-300" />
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Input Area */}
                        <div className="p-4 bg-white/80 backdrop-blur-md border-t border-gray-100">
                            <div className="relative group">
                                <input
                                    type="text"
                                    placeholder={t('chat.input_placeholder')}
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-5 pr-14 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 result-input transition-all duration-300 shadow-inner group-hover:bg-white"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleSend}
                                    disabled={!inputValue.trim() || isTyping}
                                    className="absolute right-2 top-1.5 p-2 bg-gradient-to-r from-primary to-indigo-600 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                                >
                                    <Send size={18} className={inputValue.trim() ? "ml-0.5" : ""} />
                                </motion.button>
                            </div>
                            <div className="flex justify-center mt-3">
                                <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1.5 bg-gray-100/50 px-3 py-1 rounded-full">
                                    <Bot size={10} />
                                    {t('chat.powered_by', { storeName: settings.storeName })}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-[68px] h-[68px] rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 relative group overflow-hidden z-[110]",
                    isOpen
                        ? "bg-white text-gray-800 rotate-90 ring-4 ring-gray-100"
                        : "bg-gradient-to-br from-primary to-indigo-600 text-white"
                )}
            >
                {/* Glow Effect */}
                {!isOpen && (
                    <div className="absolute inset-0 bg-white/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                )}

                <div className="relative z-10 transition-transform duration-500">
                    {isOpen ? <X size={32} /> : <MessageCircle size={32} strokeWidth={2.5} />}
                </div>

                {/* Notification Badge */}
                {!isOpen && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-0 right-0 w-6 h-6 bg-red-500 border-[3px] border-white rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm z-20"
                    >
                        1
                    </motion.span>
                )}

                {/* Pulse Ring */}
                {!isOpen && (
                    <span className="absolute -inset-1 rounded-full border border-primary/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-50"></span>
                )}
            </motion.button>

            {/* Enhanced Tooltip */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: 20, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 10, scale: 0.9 }}
                        className="absolute bottom-4 right-[88px] bg-white text-gray-800 px-5 py-3 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100/50 hidden group-hover:block transition-all origin-right"
                    >
                        <div className="text-sm font-bold flex items-center gap-2 whitespace-nowrap">
                            {t('chat.tooltip')}
                            <span className="text-xl">👋</span>
                        </div>
                        {/* Little triangle arrow */}
                        <div className="absolute top-1/2 -right-2 w-4 h-4 bg-white transform -translate-y-1/2 rotate-45 border-t border-r border-gray-100/50 shadow-sm clip-path-polygon"></div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
