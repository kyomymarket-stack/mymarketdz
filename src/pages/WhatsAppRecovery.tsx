import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, MessageCircle, Plus, Trash2, Globe, Smartphone, Clock, LayoutTemplate, Sparkles, Send, Zap, DollarSign, Settings } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface Template {
    id: string;
    name: string;
    content: string;
}

const DEFAULT_TEMPLATES: Template[] = [
    {
        id: 'default',
        name: 'Friendly Reminder',
        content: "Hello {{name}}, we noticed you left items in your cart. Complete your order now: {{link}}"
    },
    {
        id: 'urgent',
        name: 'Urgent Alert',
        content: "Hi {{name}}, your items are reserved for only 1 more hour! Don't miss out: {{link}}"
    },
    {
        id: 'offer',
        name: 'Special Offer',
        content: "Hey {{name}}, complete your order today and get free shipping! Click here: {{link}}"
    }
];

export default function WhatsAppRecovery() {
    const { t } = useTranslation();
    const { toast } = useToast();

    // State
    const [isEnabled, setIsEnabled] = useState(true);
    const [templates, setTemplates] = useState<Template[]>(DEFAULT_TEMPLATES);
    const [activeTemplateId, setActiveTemplateId] = useState('default');
    const [countryCode, setCountryCode] = useState('213');
    const [testPhoneNumber, setTestPhoneNumber] = useState('');

    // Automation Settings
    const [autoSend, setAutoSend] = useState(false);
    const [sendDelay, setSendDelay] = useState(24); // hours after abandonment
    const [minCartValue, setMinCartValue] = useState(0);
    const [messageSequence, setMessageSequence] = useState<{ templateId: string, delayHours: number }[]>([
        { templateId: 'default', delayHours: 24 }
    ]);

    // Load settings on mount
    useEffect(() => {
        try {
            const savedSettings = localStorage.getItem('whatsapp_recovery_settings');
            if (savedSettings) {
                const parsed = JSON.parse(savedSettings);
                setIsEnabled(parsed.enabled ?? true);
                setTemplates(parsed.templates?.length ? parsed.templates : DEFAULT_TEMPLATES);
                setActiveTemplateId(parsed.activeTemplateId || 'default');
                setCountryCode(parsed.countryCode || '213');
                setTestPhoneNumber(parsed.testPhoneNumber || '');

                // Load automation settings
                setAutoSend(parsed.autoSend ?? false);
                setSendDelay(parsed.sendDelay ?? 24);
                setMinCartValue(parsed.minCartValue ?? 0);
                setMessageSequence(parsed.messageSequence || [{ templateId: 'default', delayHours: 24 }]);
            } else {
                // Migration from old simple storage if exists
                const oldMsg = localStorage.getItem('whatsapp_recovery_message');
                const oldEnabled = localStorage.getItem('whatsapp_recovery_enabled');

                if (oldMsg) {
                    const newTemplates = [...DEFAULT_TEMPLATES];
                    newTemplates[0].content = oldMsg;
                    setTemplates(newTemplates);
                }
                if (oldEnabled !== null) setIsEnabled(oldEnabled === 'true');
            }
        } catch (e) {
            console.error('Failed to load settings', e);
        }
    }, []);

    const handleSave = () => {
        const settings = {
            enabled: isEnabled,
            templates,
            activeTemplateId,
            countryCode,
            testPhoneNumber,
            autoSend,
            sendDelay,
            minCartValue,
            messageSequence
        };
        localStorage.setItem('whatsapp_recovery_settings', JSON.stringify(settings));

        // Also update legacy keys for backward compatibility
        const activeTemplate = templates.find(t => t.id === activeTemplateId) || templates[0];
        localStorage.setItem('whatsapp_recovery_message', activeTemplate.content);
        localStorage.setItem('whatsapp_recovery_enabled', String(isEnabled));

        toast(t('common.success'), 'success');
    };

    const updateTemplate = (id: string, content: string) => {
        setTemplates(prev => prev.map(t => t.id === id ? { ...t, content } : t));
    };

    const insertVariable = (variable: string) => {
        const activeTemplate = templates.find(t => t.id === activeTemplateId);
        if (!activeTemplate) return;
        updateTemplate(activeTemplateId, activeTemplate.content + variable);
    };

    const deleteTemplate = (id: string) => {
        if (templates.length <= 1) {
            toast("Cannot delete the last template", "error");
            return;
        }
        setTemplates(prev => prev.filter(t => t.id !== id));
        if (activeTemplateId === id) {
            setActiveTemplateId(templates[0].id);
        }
    };

    const addNewTemplate = () => {
        const newId = `custom_${Date.now()}`;
        setTemplates([...templates, {
            id: newId,
            name: `New Template ${templates.length + 1}`,
            content: "Hello {{name}}, check out your cart: {{link}}"
        }]);
        setActiveTemplateId(newId);
    };

    return (
        <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-8 pb-24">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-100 transform rotate-3">
                        <MessageCircle size={36} strokeWidth={2} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('whatsapp_recovery.title')}</h1>
                        <p className="text-gray-500 mt-1.5 font-medium flex items-center gap-2">
                            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            {t('whatsapp_recovery.description')}
                        </p>
                    </div>
                </div>

                {/* Global Toggle */}
                <div className="flex items-center gap-4 bg-white px-5 py-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">{isEnabled ? 'Active' : 'Inactive'}</p>
                        <p className="text-xs text-gray-500 font-medium">{isEnabled ? 'Messages enabled' : 'Integration paused'}</p>
                    </div>
                    <button
                        className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${isEnabled ? 'bg-[#25D366]' : 'bg-gray-200'}`}
                        onClick={() => setIsEnabled(!isEnabled)}
                    >
                        <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${isEnabled ? 'translate-x-6' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Left Column: Settings (7 cols) */}
                <div className="xl:col-span-7 space-y-6">

                    {/* Localization Settings Card */}
                    <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6 md:p-8 hover:shadow-md transition-shadow duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                <Globe size={20} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Localization</h3>
                        </div>

                        <div className="max-w-md">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Default Country Code</label>
                            <p className="text-sm text-gray-500 mb-3">Auto-prefix for phone numbers without country code.</p>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-lg">+</span>
                                <input
                                    type="text"
                                    value={countryCode}
                                    onChange={(e) => setCountryCode(e.target.value.replace(/\D/g, ''))}
                                    className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none font-mono text-lg font-bold text-gray-900 transition-all focus:bg-white"
                                    placeholder="213"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Automation Settings Card */}
                    <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6 md:p-8 hover:shadow-md transition-shadow duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                                <Zap size={20} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900">Automation Settings</h3>
                                <p className="text-sm text-gray-500 mt-0.5">Configure when and how messages are sent</p>
                            </div>
                            <button
                                className={`w-14 h-8 rounded-full p-1 cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 ${autoSend ? 'bg-purple-600' : 'bg-gray-200'}`}
                                onClick={() => setAutoSend(!autoSend)}
                                title="Enable automatic message sending"
                            >
                                <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${autoSend ? 'translate-x-6' : ''}`} />
                            </button>
                        </div>

                        {autoSend && (
                            <div className="space-y-6 pt-4 border-t border-gray-100">
                                {/* Send Delay */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
                                        <Clock size={16} className="text-gray-400" />
                                        Send After (Hours)
                                    </label>
                                    <p className="text-sm text-gray-500 mb-3">How many hours after cart abandonment to send the first message</p>
                                    <div className="grid grid-cols-4 gap-2 mb-3">
                                        {[1, 3, 6, 12, 24, 48, 72].map((hours) => (
                                            <button
                                                key={hours}
                                                onClick={() => setSendDelay(hours)}
                                                className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${sendDelay === hours
                                                    ? 'bg-purple-600 text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {hours}h
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        type="number"
                                        value={sendDelay}
                                        onChange={(e) => setSendDelay(Math.max(1, parseInt(e.target.value) || 1))}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none font-bold text-gray-900 transition-all focus:bg-white"
                                        placeholder="24"
                                        min="1"
                                    />
                                </div>

                                {/* Minimum Cart Value */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
                                        <DollarSign size={16} className="text-gray-400" />
                                        Minimum Cart Value
                                    </label>
                                    <p className="text-sm text-gray-500 mb-3">Only send messages for carts above this value (set to 0 for all)</p>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={minCartValue}
                                            onChange={(e) => setMinCartValue(Math.max(0, parseFloat(e.target.value) || 0))}
                                            className="w-full pl-4 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none font-bold text-gray-900 transition-all focus:bg-white"
                                            placeholder="0"
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                </div>

                                {/* Message Sequence */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
                                        <Settings size={16} className="text-gray-400" />
                                        Message Sequence
                                    </label>
                                    <p className="text-sm text-gray-500 mb-3">Configure multiple messages to send at different intervals</p>

                                    <div className="space-y-3">
                                        {messageSequence.map((seq, index) => (
                                            <div key={index} className="flex gap-3 items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <div className="flex-1">
                                                    <select
                                                        value={seq.templateId}
                                                        onChange={(e) => {
                                                            const newSeq = [...messageSequence];
                                                            newSeq[index].templateId = e.target.value;
                                                            setMessageSequence(newSeq);
                                                        }}
                                                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm font-medium text-gray-700"
                                                    >
                                                        {templates.map(t => (
                                                            <option key={t.id} value={t.id}>{t.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="w-32">
                                                    <input
                                                        type="number"
                                                        value={seq.delayHours}
                                                        onChange={(e) => {
                                                            const newSeq = [...messageSequence];
                                                            newSeq[index].delayHours = Math.max(1, parseInt(e.target.value) || 1);
                                                            setMessageSequence(newSeq);
                                                        }}
                                                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm font-bold text-gray-700"
                                                        placeholder="24"
                                                        min="1"
                                                    />
                                                    <p className="text-xs text-gray-400 mt-1 text-center">hours</p>
                                                </div>
                                                {messageSequence.length > 1 && (
                                                    <button
                                                        onClick={() => {
                                                            setMessageSequence(messageSequence.filter((_, i) => i !== index));
                                                        }}
                                                        className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}

                                        {messageSequence.length < 5 && (
                                            <button
                                                onClick={() => {
                                                    setMessageSequence([...messageSequence, { templateId: templates[0].id, delayHours: 48 }]);
                                                }}
                                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-gray-200 text-gray-600 text-sm font-bold rounded-xl hover:border-purple-500 hover:text-purple-600 transition-all"
                                            >
                                                <Plus size={16} />
                                                Add Follow-up Message
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Info Box */}
                                <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 flex items-start gap-3">
                                    <Zap className="text-purple-600 flex-shrink-0 mt-0.5" size={18} />
                                    <div className="text-xs text-purple-800 font-medium leading-relaxed">
                                        <strong>Automation Active:</strong> Messages will be sent automatically {sendDelay} hour{sendDelay !== 1 ? 's' : ''} after cart abandonment
                                        {minCartValue > 0 && ` for orders above ${minCartValue}`}.
                                        {messageSequence.length > 1 && ` ${messageSequence.length} messages configured in sequence.`}
                                    </div>
                                </div>
                            </div>
                        )}

                        {!autoSend && (
                            <div className="pt-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500 italic">Enable automation to configure automatic message sending</p>
                            </div>
                        )}
                    </div>

                    {/* Template Editor Card */}
                    <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-[600px]">
                        <div className="p-6 md:p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                                    <LayoutTemplate size={20} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900">Templates</h3>
                            </div>
                            <button
                                onClick={addNewTemplate}
                                className="group flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:border-green-500 hover:text-green-600 transition-all shadow-sm"
                            >
                                <Plus size={16} className="text-gray-400 group-hover:text-green-500" />
                                Add New
                            </button>
                        </div>

                        {/* Template List & Editor Layout */}
                        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
                            {/* Sidebar List */}
                            <div className="w-full md:w-64 bg-gray-50/50 border-r border-gray-100 overflow-y-auto">
                                <div className="p-3 space-y-2">
                                    {templates.map(template => (
                                        <button
                                            key={template.id}
                                            onClick={() => setActiveTemplateId(template.id)}
                                            className={`w-full text-left p-4 rounded-xl transition-all duration-200 border-2 ${activeTemplateId === template.id
                                                ? 'bg-white border-green-500 shadow-sm'
                                                : 'border-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                                                }`}
                                        >
                                            <p className={`font-bold text-sm ${activeTemplateId === template.id ? 'text-gray-900' : 'text-gray-700'}`}>
                                                {template.name}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1 truncate">
                                                {template.content}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Editor Area */}
                            <div className="flex-1 p-6 md:p-8 flex flex-col overflow-y-auto">
                                <div className="mb-6 flex items-center gap-4">
                                    <div className="flex-1">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Template Name</label>
                                        <input
                                            value={templates.find(t => t.id === activeTemplateId)?.name || ''}
                                            onChange={(e) => {
                                                setTemplates(prev => prev.map(t => t.id === activeTemplateId ? { ...t, name: e.target.value } : t));
                                            }}
                                            className="w-full text-lg font-bold text-gray-900 bg-transparent border-b-2 border-gray-100 pb-2 focus:border-green-500 outline-none transition-colors"
                                            placeholder="Template Name"
                                        />
                                    </div>
                                    {templates.length > 1 && (
                                        <button
                                            onClick={() => deleteTemplate(activeTemplateId)}
                                            className="p-3 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                            title="Delete Template"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    )}
                                </div>

                                <div className="flex-1 flex flex-col">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 block">Message Content</label>
                                    <textarea
                                        value={templates.find(t => t.id === activeTemplateId)?.content || ''}
                                        onChange={(e) => updateTemplate(activeTemplateId, e.target.value)}
                                        className="flex-1 w-full p-5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none text-gray-700 leading-relaxed text-base mb-6"
                                        placeholder="Hi {{name}}, your order is waiting..."
                                    />

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                                            <Sparkles size={16} className="text-purple-500" />
                                            <span>Dynamic Variables</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {['{{name}}', '{{link}}', '{{total}}', '{{order_id}}', '{{items}}', '{{store_name}}'].map(variable => (
                                                <button
                                                    key={variable}
                                                    onClick={() => insertVariable(variable)}
                                                    className="group px-4 py-2 bg-white border border-gray-200 hover:border-green-500 text-gray-600 hover:text-green-600 text-xs font-bold rounded-lg transition-all shadow-sm flex items-center gap-2 hover:-translate-y-0.5"
                                                >
                                                    <Plus size={12} className="text-gray-400 group-hover:text-green-500" />
                                                    {variable}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Preview (5 cols) */}
                <div className="xl:col-span-5 space-y-8">
                    <div className="sticky top-8">
                        {/* Preview Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Smartphone size={20} className="text-gray-400" />
                                Live Preview
                            </h3>
                            <button
                                onClick={() => {
                                    if (!testPhoneNumber) {
                                        toast("Please enter a test phone number", "error");
                                        return;
                                    }
                                    const template = templates.find(t => t.id === activeTemplateId);
                                    if (!template) return;

                                    const message = template.content
                                        .replace('{{name}}', 'Test User')
                                        .replace('{{link}}', window.location.origin)
                                        .replace('{{total}}', '0.00')
                                        .replace('{{order_id}}', '#TEST');

                                    const phone = testPhoneNumber.replace(/\D/g, '');
                                    const finalPhone = phone.startsWith('0') ? countryCode + phone.slice(1) : phone;

                                    window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(message)}`, '_blank');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-full hover:bg-green-100 transition-colors"
                            >
                                <Send size={14} /> Send Test
                            </button>
                        </div>

                        {/* Test Number Input */}
                        <div className="mb-4 bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-xs">
                                +{countryCode}
                            </div>
                            <input
                                type="text"
                                value={testPhoneNumber}
                                onChange={(e) => setTestPhoneNumber(e.target.value)}
                                className="flex-1 font-mono text-sm font-bold text-gray-700 placeholder-gray-300 outline-none"
                                placeholder="Enter your phone number..."
                            />
                        </div>

                        {/* Phone Mockup */}
                        <div className="border-[12px] border-gray-900 rounded-[3rem] shadow-2xl bg-gray-800 overflow-hidden relative max-w-[340px] mx-auto aspect-[9/18]">
                            {/* Status Bar */}
                            <div className="absolute top-0 left-0 right-0 h-14 w-full bg-[#075e54] z-20 flex justify-between items-end px-6 pb-2 text-white">
                                <span className="text-xs font-medium">9:41</span>
                                <div className="flex gap-1.5 opacity-90">
                                    <div className="w-4 h-2.5 bg-white rounded-sm"></div>
                                    <div className="w-4 h-2.5 bg-white rounded-sm"></div>
                                    <div className="w-5 h-2.5 border border-white rounded-sm relative">
                                        <div className="absolute inset-0.5 bg-white w-[60%]"></div>
                                    </div>
                                </div>
                            </div>

                            {/* App Bar */}
                            <div className="absolute top-14 left-0 right-0 h-16 bg-[#075e54] z-10 flex items-center px-4 gap-3 shadow-md">
                                <div className="flex items-center gap-2">
                                    <div className="w-5 text-white">←</div>
                                    <div className="w-9 h-9 rounded-full bg-gray-300 border-2 border-white/20 overflow-hidden">
                                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <p className="text-white font-bold text-base leading-tight">Customer</p>
                                    <p className="text-white/80 text-[11px]">last seen today at 12:30</p>
                                </div>
                            </div>

                            {/* Screen Body */}
                            <div className="bg-[#E5DDD5] w-full h-full pt-32 pb-20 px-4 overflow-hidden relative">
                                <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }}></div>

                                {/* Date Bubble */}
                                <div className="flex justify-center mb-6">
                                    <span className="bg-[#DCF8C6] shadow-sm text-gray-600 text-[10px] font-bold px-3 py-1 rounded-lg uppercase tracking-wide">Today</span>
                                </div>

                                {/* Message Bubble */}
                                <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[85%] self-start text-[15px] text-gray-800 relative leading-snug mb-2 z-10 transition-all duration-300">
                                    {templates.find(t => t.id === activeTemplateId)?.content
                                        .replace('{{name}}', 'Ahmed')
                                        .replace('{{link}}', 'store.com/checkout')
                                        .replace('{{total}}', '4500 DZD')
                                        .replace('{{order_id}}', '#1234') || "..."}
                                    <div className="h-4"></div> {/* Spacer for time */}
                                    <span className="text-[10px] text-gray-400 absolute bottom-1 right-2 flex items-center gap-1">
                                        12:30 PM
                                    </span>
                                </div>
                            </div>

                            {/* Bottom Input Area */}
                            <div className="absolute bottom-4 left-0 right-0 h-16 bg-[#f0f0f0] flex items-center px-3 gap-2">
                                <div className="w-8 h-8 text-gray-400 flex items-center justify-center text-xl">+</div>
                                <div className="flex-1 bg-white h-10 rounded-full px-4 text-sm text-gray-300 flex items-center">Message</div>
                                <div className="w-10 h-10 bg-[#128C7E] rounded-full flex items-center justify-center text-white shadow-sm">
                                    <span className="text-sm transform rotate-[-45deg] translate-x-0.5 translate-y-0.5">➤</span>
                                </div>
                            </div>

                            {/* Home Bar */}
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/40 rounded-full z-20"></div>
                        </div>

                        {/* Save Actions */}
                        <div className="mt-8 space-y-4">
                            <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-start gap-3">
                                <Clock className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
                                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                                    <strong>Pro Tip:</strong> Messages sent within 24h of cart abandonment have a 45% higher conversion rate.
                                </p>
                            </div>

                            <button
                                onClick={handleSave}
                                className="w-full py-4 bg-gray-900 hover:bg-black text-white text-lg rounded-2xl font-bold shadow-xl shadow-gray-200 transition-all transform hover:-translate-y-1 flex justify-center items-center gap-3"
                            >
                                <Save size={22} className={isEnabled ? 'text-green-400' : 'text-gray-400'} />
                                {t('common.save')} Configuration
                            </button>
                        </div>
                    </div>
                </div>
            </div >
        </div >
    );
}
