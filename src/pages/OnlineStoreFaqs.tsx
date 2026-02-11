import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, Plus, Trash2, Save, MoveUp, MoveDown } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function OnlineStoreFaqs() {
    const { t } = useTranslation();
    const { settings, updateSettings } = useStore();
    const { toast } = useToast();

    const [faqItems, setFaqItems] = useState<{ question: string; answer: string }[]>(
        settings.faqItems || [
            { question: 'Do you offer delivery to all wilayas?', answer: 'Yes, we deliver to all 58 wilayas of Algeria.' },
            { question: 'How long does delivery take?', answer: 'Most orders arrive within 2-5 business days depending on your location.' },
            { question: 'Can I pay cash on delivery?', answer: 'Yes, cash on delivery (COD) is our primary payment method.' }
        ]
    );
    const [isSaving, setIsSaving] = useState(false);

    const handleAdd = () => {
        setFaqItems([...faqItems, { question: '', answer: '' }]);
    };

    const handleRemove = (index: number) => {
        setFaqItems(faqItems.filter((_, i) => i !== index));
    };

    const handleChange = (index: number, field: 'question' | 'answer', value: string) => {
        const next = [...faqItems];
        next[index] = { ...next[index], [field]: value };
        setFaqItems(next);
    };

    const moveItem = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === faqItems.length - 1) return;

        const next = [...faqItems];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
        setFaqItems(next);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateSettings({
                faqItems: faqItems.filter(item => item.question.trim() !== '')
            });
            toast('FAQs updated successfully', 'success');
        } catch (error) {
            toast('Failed to update FAQs', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 p-6 max-w-4xl mx-auto animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                        {t('common.faqs')}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage common questions for your customers</p>
                </div>
                <Button
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl gap-2 shadow-md shadow-indigo-600/20"
                >
                    <Plus size={18} /> Add Question
                </Button>
            </div>

            <div className="space-y-4">
                <AnimatePresence initial={false}>
                    {faqItems.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 group relative"
                        >
                            <div className="flex gap-4">
                                <div className="flex flex-col gap-2 pt-1">
                                    <button
                                        onClick={() => moveItem(index, 'up')}
                                        disabled={index === 0}
                                        className="p-1 hover:bg-gray-100 rounded-md text-gray-400 disabled:opacity-20"
                                    >
                                        <MoveUp size={14} />
                                    </button>
                                    <button
                                        onClick={() => moveItem(index, 'down')}
                                        disabled={index === faqItems.length - 1}
                                        className="p-1 hover:bg-gray-100 rounded-md text-gray-400 disabled:opacity-20"
                                    >
                                        <MoveDown size={14} />
                                    </button>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1.5">Question {index + 1}</label>
                                        <input
                                            value={item.question}
                                            onChange={(e) => handleChange(index, 'question', e.target.value)}
                                            placeholder="e.g. Do you offer free shipping?"
                                            className="w-full text-sm font-bold text-gray-900 bg-transparent border-none p-0 focus:ring-0 placeholder:text-gray-300"
                                        />
                                    </div>
                                    <div className="h-px bg-gray-50 w-full" />
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Answer</label>
                                        <textarea
                                            value={item.answer}
                                            onChange={(e) => handleChange(index, 'answer', e.target.value)}
                                            placeholder="Write your answer here..."
                                            rows={2}
                                            className="w-full text-sm text-gray-600 bg-transparent border-none p-0 focus:ring-0 placeholder:text-gray-300 resize-none"
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRemove(index)}
                                    className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl self-start md:opacity-0 md:group-hover:opacity-100 transition-all duration-200"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {faqItems.length === 0 && (
                    <div className="bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200 py-16 flex flex-col items-center justify-center text-center p-8">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center mb-4">
                            <HelpCircle className="w-8 h-8 text-indigo-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No FAQs defined</h3>
                        <p className="text-gray-500 text-sm max-w-xs mb-6">Start by adding common questions your customers frequently ask.</p>
                        <Button onClick={handleAdd} variant="outline" className="rounded-xl border-gray-200">
                            <Plus size={18} className="mr-2" /> Add first question
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-3 sticky bottom-6 z-20">
                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-gray-900 hover:bg-black text-white px-8 rounded-xl font-bold h-12 shadow-lg shadow-black/10 flex items-center gap-2"
                >
                    {isSaving ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white" /> : <Save size={18} />}
                    {t('common.save')}
                </Button>
            </div>
        </div>
    );
}
